"use client"
import { useAuth } from "@/components/providers/data/auth-provider"
import Balance from "../Balance"
import { Icon } from "semantic-ui-react"
import { toast } from "sonner"

interface WalletStatusProps {
	onConnect?: () => void
	className?: string
}

export default function WalletStatus({ onConnect, className }: WalletStatusProps) {
	const { user, walletConnection, isLoading } = useAuth()

	if (!user || !walletConnection) {
		return (
			<div className="p-3 card bg-orange text-center py-4">
				<h3 className="pixel-text text-sm mb-2">💳 Celo Wallet</h3>
				<p className="text-xs text-gray-700 mb-3">Connect your wallet to see balance and transact</p>
				<button 
					onClick={onConnect}
					className="bg-navy-dark text-white px-4 py-2"
					disabled={isLoading}
				>
					{isLoading ? "Connecting..." : "Connect Wallet"}
				</button>
			</div>
		)
	}

	return (<>
		{/* <div className="flex flex-col gap-2 p-3 mr-2 card bg-minipay-faded"> */}
			<div className="flex justify-between items-start">
				<h3>💳 Celo Wallet</h3>
				<div className="space-y-2">
					<Balance ribbon="right" />
				</div>
			</div>
			<span className="p-1 text-xs">
				<Icon name="globe" /> ALFAJORES TESTNET <span className="text-gray-600">(Chain ID: {walletConnection.chainId})</span>
			</span>

			{/* Wallet Address */}
			<div className="p-2 text-xs font-mono cursor-pointer" onClick={() => {
				navigator.clipboard.writeText(user.address)
				toast.success("Address copied to clipboard");
			}}>
				<span className="text-xs text-gray-600">Address:</span>
				<div className="text-xs font-mono break-all">
					{walletConnection.account} <Icon link name="copy" />
				</div>
			</div>
		{/* </div> */}
	</>)
}
