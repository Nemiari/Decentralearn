import { Prettify, truncateAddress } from "@/lib/utils"
import { DataColumn, parseTableDefinition } from "@/lib/db/types";

// Default for new users must be the first entry
export const userRoles = [ 'user', 'admin' ] as const;
export type UserRole = typeof userRoles[number];
export type UserId = User['address'];

export type UserBadgeData = {
	name: string;
	icon: string;
	description: string;
	hasEarned: (user: User) => boolean;
};


// Types stored as JSON in the database (compile time) ==============================
export type CeloStarRankings = {
	responsive: number
	shipper: number
	trustful: number
}
export type UserProfile = {
	name?: string
	avatar?: string
	bio?: string
	links?: string[] // Array of URLs
	celoStarRankings?: CeloStarRankings
}


// User type definitions (compile time) =============================================
const userColsOptional = [
	{ k:'profile', t:{}as UserProfile,      T:'TEXT', nullable: true, encode: JSON.stringify, decode: JSON.parse },
	{ k:'stars',   t:{}as CeloStarRankings, T:'TEXT', nullable: true, encode: JSON.stringify, decode: JSON.parse },
] as const satisfies DataColumn[];

const userColsRequired = [
	{ k:'address', t:""as string, T:'TEXT', flags: 'PRIMARY KEY' },
	{ k:'role',    t:""as string, T:'TEXT' },
] as const satisfies DataColumn[];

// Automatically generate user type based on above definitions
type User = Prettify<({
	[K in typeof userColsRequired[number]['k']]: Extract<typeof userColsRequired[number], { k: K }>['t']
} & Partial<{
	[K in typeof userColsOptional[number]['k']]: Extract<typeof userColsOptional[number], { k: K }>['t']
}>)>;
export default User;


// SQL Schema =======================================================================
// NOTE: Data validation should happen at the service level
const userDBCols = [
	...userColsRequired,
	...userColsOptional,
	{ k: 'created_at', t:{}as Date, T:'DATETIME', default: 'CURRENT_TIMESTAMP', priviledged: true },
	{ k: 'updated_at', t:{}as Date, T:'DATETIME', default: 'CURRENT_TIMESTAMP', priviledged: true },
];

export const usersDB = parseTableDefinition('users', userDBCols);
export const userFields: Record<DataColumn['k'], DataColumn> = Object.fromEntries(
	userDBCols.map(col => [col.k, col])
);

// export const usersSchema = `users (
// 	address TEXT PRIMARY KEY,
// 	role TEXT NOT NULL,
// 	profile TEXT, -- JSON stringified UserProfile
// 	celo_star_rankings TEXT, -- JSON stringified CeloStarRankings

// 	created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
// 	updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
// )` as const;


// Helper functions =================================================================
export function newUser( id: UserId, usr?: Partial<Omit<User, 'address'>>) {
	const address = id;
	return {
		address,
		role: userRoles[0],
		name: truncateAddress(address),
		...usr
	}
}
