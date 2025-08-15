// Alfajores Testnet configuration
export const chainIdNumeric = 44787

const celoAlfajoresNetwork = {
	chainId: `0x${chainIdNumeric.toString(16)}`,
	chainName: 'Celo Alfajores Testnet',
	nativeCurrency: {
		name: 'Celo',
		symbol: 'A-CELO',
		decimals: 18,
	},
	rpcUrls: ['https://alfajores-forno.celo-testnet.org'],
	blockExplorerUrls: ['https://explorer.celo.org/alfajores'],
};
export default celoAlfajoresNetwork;