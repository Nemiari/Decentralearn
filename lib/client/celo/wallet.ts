import { ContractKit, newKit } from '@celo/contractkit'
import { ethereum } from '@/lib/client'
import NETWORK, { chainIdNumeric } from '@/lib/client/celo/ALFAJORES'

export interface WalletConnection {
	kit: ContractKit
	account: string
	chainId: number
	isConnected: boolean
}

export class CeloWalletService {
	private kit: ContractKit | null = null
	private currentAccount: string | null = null

	constructor() {
		// if (!ethereum) throw new Error('Ethereum wallet not detected'); // DEBUG: Allow initialization without wallet
		this.kit = newKit(NETWORK.rpcUrls[0])
	}

	/**
	 * Connect to MiniPay wallet
	 */
	async connectMiniPay(): Promise<WalletConnection> {
		try {
			if (!ethereum?.isMiniPay) throw new Error('No MiniPay wallet detected')

			const accounts = await ethereum.request({ method: 'eth_requestAccounts' })

			if (accounts.length === 0) throw new Error('No accounts found')

			// Store account and setup kit for read operations
			this.currentAccount = accounts[0]

			return {
				kit: this.kit!,
				account: accounts[0],
				chainId: chainIdNumeric,
				isConnected: true,
			}
				
		} catch (error) {
			console.error('Failed to connect to MiniPay:', error)
			throw error
		}
	}

	/**
	 * Connect to MetaMask (for Celo)
	 */
	async connectMetaMask(): Promise<WalletConnection> {
		try {
			if (typeof window !== 'undefined' && (window as any).ethereum) {
				const ethereum = (window as any).ethereum

				if (ethereum.isMetaMask) {
					const accounts = await ethereum.request({
						method: 'eth_requestAccounts',
					})

					if (accounts.length === 0) throw new Error('No accounts found');

					const chainId = await ethereum.request({ method: 'eth_chainId' })
						.then((id: string) => parseInt(id, 16))
					;

					if (chainId !== chainIdNumeric) {
						await this.addNetwork(NETWORK)
					}

					this.currentAccount = accounts[0]
					// this.kit = createKit()

					return {
						kit: this.kit!,
						account: accounts[0],
						chainId: chainId,
						isConnected: true,
					}
				} else {
					throw new Error('MetaMask not detected')
				}
			} else {
				throw new Error('No wallet detected')
			}
		} catch (error) {
			console.error('Failed to connect to MetaMask:', error)
			throw error
		}
	}

	/**
	 * Add a network to wallet
	 */
	private async addNetwork(params: typeof NETWORK): Promise<void> {
		try {
			await ethereum.request({
				method: 'wallet_addEthereumChain',
				params: [params],
			})
		} catch (addError) {
			console.error(`Failed to add network: ${params.chainName}(${params.chainId})`, addError)
			throw addError
		}
	}

	/**
	 * Get account balance in CELO and cUSD
	 */
	async getBalances(address: string): Promise<{ celo: string; cusd: string }> {
		if (!this.kit) {
			throw new Error('Wallet not connected')
		}

		try {
			const stableToken = await this.kit.contracts.getStableToken()
			const goldToken = await this.kit.contracts.getGoldToken()

			const [celoBalance, cusdBalance] = await Promise.all([
				goldToken.balanceOf(address),
				stableToken.balanceOf(address),
			])

			return {
				celo: this.kit.connection.web3.utils.fromWei(celoBalance.toString(), 'ether'),
				cusd: this.kit.connection.web3.utils.fromWei(cusdBalance.toString(), 'ether'),
			}
		} catch (error) {
			console.error('Failed to get balances:', error)
			throw error
		}
	}

	/**
	 * Send cUSD transaction
	 */
	async sendCUSD(to: string, amount: string): Promise<string> {
		if (!this.kit || !this.currentAccount) {
			throw new Error('Wallet not connected')
		}

		try {
			// Use ContractKit for transaction
			const stableToken = await this.kit.contracts.getStableToken()
			const amountInWei = this.kit.connection.web3.utils.toWei(amount, 'ether')

			// Send transaction using ContractKit
			const result = await stableToken.transfer(to, amountInWei).send({ from: this.currentAccount })
			const receipt = await result.getHash()
			
			return receipt
		} catch (error) {
			console.error('Failed to send cUSD:', error)
			throw error
		}
	}

	/**
	 * Verify if address is connected to the network
	 */
	async verifyConnection(address: string): Promise<boolean> {
		try {
			if (!this.kit) return false
			// Try to get account info from the network
			const balance = await this.kit.connection.web3.eth.getBalance(address)
			return balance !== null

		} catch (error) {
			console.error('Failed to verify connection:', error)
			return false
		}
	}

	/**
	 * Disconnect wallet
	 */
	disconnect(): void {
		this.kit = null
		this.currentAccount = null
	}

	/**
	 * Get current connected account
	 */
	getConnectedAccount(): string | null {
		return this.currentAccount || (typeof window !== 'undefined' && (window as any).ethereum?.selectedAddress) || null
	}

	/**
	 * Check if wallet is connected
	 */
	isConnected(): boolean {
		return this.kit !== null && this.getConnectedAccount() !== null
	}
}

// Singleton instance
export const celoWallet = new CeloWalletService()
