import { useEffect, useState } from "react"
import { Icon, Label, LabelProps } from "semantic-ui-react"
import { useAuth } from "./providers/data"
import { cn } from "@/lib/utils"

const symbols = {
	celo: "A-CELO",
	cusd: "cUSD",
}

export default function Balance(props: LabelProps) {
	const { getBalance } = useAuth()
	const [balance, setBalance] = useState<Record<string, any> | null>(null)
	const [currency, setCurrency] = useState<keyof typeof symbols>("celo")

	useEffect(() => {
		const fetchBalance = async () => {
			const bal = await getBalance()
			setBalance(bal)
		}
		fetchBalance()
	}, [getBalance])

	function switchCurrency() {
		setCurrency(currency === "cusd" ? "celo" : "cusd")
	}

	return (
		<Label {...props} className={cn("money", props.className)} >
			<Icon name="balance" />
			{balance ? <>{balance[currency.toLowerCase()]}</> : ""}
			{balance ? <Label.Detail className="cursor-pointer" onClick={switchCurrency} >
				{symbols[currency]}
			</Label.Detail> : "Loading..."}
		</Label>
	)
}
