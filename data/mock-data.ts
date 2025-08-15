import User from '@/types/data/User'
import Task from '@/types/data/Task'
import Listing from '@/types/data/Listing'


export const mockUsers: Record<string, Omit<User, 'address'>> = {
	"0xa8b28c4e4809a09bc84bdd39e19e10700886da5b": { role: "admin", profile: {
		name: "Lira Nemiari",
		avatar: "https://cdn.bsky.app/img/avatar/plain/did:plc:jcc5ib6tn5fl5mgkjsfaq5pe/bafkreievvkukzyiqwnzccl2wjfqr4eat4miwyy4duk2wpyb7jihs64us4m@jpeg",
		bio: "Full-stack developer living in São Paulo, Brazil.\nSystems programmer, science enthusiast. Aspiring computer.",
		links: ["github.com/nemiari"],
	}},
	"0xf3e8acee8a96010b1b6573c8283c1817bb82871c": { role: "admin", profile: {
		name: "Marcelo Silva",
		avatar: "https://avatars.githubusercontent.com/u/87812026",	
		bio: "Blockchain enthusiast and very chill guy 🗲\nDeveloping socially aware Regenerative Finance technologies for a better future.",
		links: ["https://github.com/MarceloAllamistakeo/", "https://x.com/MarceloReFi"]
	}},
	"0x1555F25301C1E18b4e0B6989E4e1137E85Febf31": { role: "user",  profile: {
		name: "Anon User"
	}},
	"0xD22b90b461Eda82eF06d0595fA581B4d6e626fEb": { role: "admin", profile: {
		name: "Susanne Zapelao",
		// avatar: '/susanne.png',
		bio: "⚡️Diversity and Inclusion ● Social Impact ● ReFi ● Travel",
	}},
}

export const mockTasks: Omit<Task, "id" | "createdAt">[] = [
	{
		title: "Design a Decentralized App",
		instructions: "Create a DApp using Ethereum and IPFS",
		createdBy: "0xa8b28c4e4809a09bc84bdd39e19e10700886da5b",
		status: "Active",
		category: "Education",
		reward: 100,
		complexity: "High",
		validationType: "Manual",
		slots: 1,
		tags: ["DApp", "Ethereum", "IPFS"],
	}, {
		title: "Implement Smart Contracts",
		instructions: "Develop and deploy smart contracts on Ethereum",
		createdBy: "0xf3e8acee8a96010b1b6573c8283c1817bb82871c",
		status: "Active",
		category: "Education",
		reward: 100,
		complexity: "High",
		validationType: "Manual",
		slots: 1,
		tags: ["Smart Contracts", "Ethereum"],
	}, {
		title: "Conduct User Research",
		instructions: "Gather user feedback for the new DApp",
		createdBy: "0xf3e8acee8a96010b1b6573c8283c1817bb82871c",
		status: "Completed",
		category: "Research",
		reward: 50,
		complexity: "Low",
		validationType: "File Upload",
		slots: 3,
		tags: ["User Research", "Feedback"],
	}, {
		title: "Colher cogumelos",
		instructions: "Psilocybe cubensis",
		createdBy: "0xa8b28c4e4809a09bc84bdd39e19e10700886da5b",
		claimedBy: "0xf3e8acee8a96010b1b6573c8283c1817bb82871c",
		status: "Completed",
		category: "Education",
		reward: 42,
		complexity: "Medium",
		validationType: "Manual",
		slots: 1,
		tags: ["Fun"],
	}, {
		title: "Aprender sobre a API do MiniPay",
		instructions: "Implementar uma miniapp simples capaz de detectar que está rodando dentro do MiniPay e mostrar o balanço da carteira do usuário logado.",
		createdBy: "0xa8b28c4e4809a09bc84bdd39e19e10700886da5b",
		status: "Active",
		category: "Education",
		reward: 10,
		complexity: "Medium",
		validationType: "Manual",
		slots: 1,
		tags: ["coding", "minipay", "javascript"],
	}
]

export const mockListings: Omit<Listing, "id" | "createdAt">[] = [
	{
		title: "Celo Climate Collective Grant",
		description: "Funding for climate-focused projects on Celo blockchain",
		type: "Grant",
		reward: "Up to $50,000",
		deadline: "2024-03-15",
		organization: "Celo Foundation",
		link: "https://celo.org/grants",
		tags: ["Climate", "Grant", "Celo"],
	}, {
		title: "Web3 Developer Internship",
		description: "3-month internship program for blockchain developers",
		type: "Internship",
		reward: "$2,000/month",
		deadline: "2024-02-28",
		organization: "TheOffice Labs",
		link: "#",
		tags: ["Internship", "Developer", "Blockchain"],
	}, {
		title: "DeFi Innovation Hackathon",
		description: "Build the next generation of DeFi applications",
		type: "Hackathon",
		reward: "$25,000 prize pool",
		deadline: "2024-04-01",
		organization: "DeFi Alliance",
		link: "#",
		tags: ["Hackathon", "DeFi", "Innovation"],
	}, {
		title: "Partnership with Rural Schools",
		description: "Collaborate to bring Web3 education to rural communities",
		type: "Partnership",
		organization: "Education DAO",
		link: "#",
		tags: ["Partnership", "Education", "Rural"],
	},
]
