"use client"
import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react"
import User from "@/types/data/User"
import { UserClientService } from "@/lib/client/services"
import { celoWallet, WalletConnection } from "@/lib/client/celo/wallet"
import { ethereum } from "@/lib/client"

interface AuthContextType {
	user: User | null
	isLoading: boolean
	walletConnection: WalletConnection | null
	connectWallet: (walletType: string) => Promise<void>
	logout: () => void
	getBalance: () => Promise<{ celo: string; cusd: string } | null>
	sendCUSD: (to: string, amount: string) => Promise<string>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
	const [user, setUser] = useState<User | null>(null)
	const [isLoading, setIsLoading] = useState(false)
	const [walletConnection, setWalletConnection] = useState<WalletConnection | null>(null)
	const userService = new UserClientService()

	// Check for existing wallet connection on mount
	useEffect(() => {
		const checkExistingConnection = async () => {
			let accounts: string[] = []
			if (ethereum?.isMiniPay) {
				accounts = await ethereum.request({
					method: 'eth_accounts'
				}).catch(() => [])
			} else { // MOCK USER
				console.info('Ethereum provider not found. Using mock user for demo purposes.')
				// accounts = ['0xa8b28c4e4809a09bc84bdd39e19e10700886da5b']; // Nemi
				accounts = ['0xf3e8acee8a96010b1b6573c8283c1817bb82871c']; // Marcelo
				// accounts = ['0xD22b90b461Eda82eF06d0595fA581B4d6e626fEb']; // Suzanne
				// accounts = ['0x1555F25301C1E18b4e0B6989E4e1137E85Febf31']; // Anon
			}
			
			if (accounts.length > 0) {
				// Try to restore connection
				try {
					setIsLoading(true)
					const authenticatedUser = await userService.getUser(accounts[0])
					console.log('Restored user:', authenticatedUser)
					if (authenticatedUser) {
						setUser(authenticatedUser)
						// Set up a basic connection object for existing connections
						setWalletConnection({
							kit: celoWallet['kit']!,
							account: accounts[0],
							chainId: 44787, // Alfajores
							isConnected: true
						})
					}
				} catch (error) {
					console.error('Failed to restore wallet connection:', error)
				} finally {
					setIsLoading(false)
				}
			}
		}

		checkExistingConnection()
	}, [])

	const connectWallet = async (walletType: string) => {
		setIsLoading(true)
		try {
			let connection: WalletConnection

			switch (walletType.toLowerCase()) {
				case 'minipay': connection = await celoWallet.connectMiniPay(); break
				case 'metamask': connection = await celoWallet.connectMetaMask(); break
				default:
					throw new Error(`Unsupported wallet type: ${walletType}`)
			}

			setWalletConnection(connection)

			// Authenticate or create user
			const authenticatedUser = await userService.authenticate(walletType, connection.account)
			setUser(authenticatedUser)
		} catch (error) {
			console.error('Failed to connect wallet:', error)
			throw error
		} finally {
			setIsLoading(false)
		}
	}

	const logout = () => {
		setUser(null)
		setWalletConnection(null)
		celoWallet.disconnect()
	}

	const getBalance = useCallback(async (): Promise<{ celo: string; cusd: string } | null> => {
		if (!walletConnection) return null
		
		try {
			return await celoWallet.getBalances(walletConnection.account)
		} catch (error) {
			console.error('Failed to get balance:', error)
			return null
		}
	}, [walletConnection?.account]) // Memoize based on account

	const sendCUSD = async (to: string, amount: string): Promise<string> => {
		if (!walletConnection) {
			throw new Error('Wallet not connected')
		}
		
		return await celoWallet.sendCUSD(to, amount)
	}

	return (
		<AuthContext.Provider
			value={{
				user,
				isLoading,
				walletConnection,
				connectWallet,
				logout,
				getBalance,
				sendCUSD,
			}}
		>
			{children}
		</AuthContext.Provider>
	)
}

export const useAuth = () => {
	const context = useContext(AuthContext)
	if (context === undefined) {
		throw new Error("useAuth must be used within an AuthProvider")
	}
	return context
}
