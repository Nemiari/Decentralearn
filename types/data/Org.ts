import { DataColumn, parseTableDefinition } from "@/lib/db/types";

export default interface Organization {
	id: string
	name: string
	description: string
	website?: string
	location: string
	avatar: string
	category: "Technology" | "Education" | "Sustainability" | "Healthcare" | "Finance" | "Other"
	teamSize: number
	founded: string
	mission: string
	tags: string[]
	socialLinks: {
		twitter?: string
		discord?: string
		telegram?: string
		linkedin?: string
	}
	contactEmail: string
	isPublic: boolean
	createdBy: string
	createdAt: string
	totalTasks?: number
	completedTasks?: number
	totalRewardsDistributed?: number
	celoStarRankings?: {
		responsive: number
		shipper: number
		trustful: number
	}
}

// Define DB columns following the User pattern
const orgColsRequired = [
	{ k: 'id',         t: 0 as number,   T: 'INTEGER', flags: 'PRIMARY KEY AUTOINCREMENT' },
	{ k: 'name',       t: "" as string, T: 'TEXT' },
	{ k: 'category',   t: "" as string, T: 'TEXT' },
	{ k: 'created_by', t: "" as string, T: 'TEXT' },
] as const satisfies DataColumn[];

const orgColsOptional = [
	{ k: 'description',  t: "" as string,       T: 'TEXT',     nullable: true },
	{ k: 'website',      t: "" as string,       T: 'TEXT',     nullable: true },
	{ k: 'location',     t: "" as string,       T: 'TEXT',     nullable: true },
	{ k: 'avatar',       t: "" as string,       T: 'TEXT',     nullable: true },
	{ k: 'team_size',    t: 0 as number,         T: 'INTEGER',  nullable: true },
	{ k: 'founded',      t: "" as string,       T: 'TEXT',     nullable: true },
	{ k: 'mission',      t: "" as string,       T: 'TEXT',     nullable: true },
	{ k: 'tags',         t: [] as string[],      T: 'TEXT',     nullable: true, encode: JSON.stringify, decode: JSON.parse },
	{ k: 'social_links', t: {} as Record<string, string>, T: 'TEXT', nullable: true, encode: JSON.stringify, decode: JSON.parse },
	{ k: 'contact_email',t: "" as string,       T: 'TEXT',     nullable: true },
	{ k: 'is_public',    t: false as boolean,    T: 'BOOLEAN',  default: 'TRUE' },
	{ k: 'total_tasks',  t: 0 as number,         T: 'INTEGER',  default: '0' },
	{ k: 'completed_tasks', t: 0 as number,      T: 'INTEGER',  default: '0' },
	{ k: 'total_rewards_distributed', t: 0 as number, T: 'REAL', default: '0' },
	{ k: 'responsive_rating', t: 0 as number,    T: 'INTEGER',  default: '0' },
	{ k: 'shipper_rating',    t: 0 as number,    T: 'INTEGER',  default: '0' },
	{ k: 'trustful_rating',   t: 0 as number,    T: 'INTEGER',  default: '0' },
] as const satisfies DataColumn[];

const organizationDBCols = [
	...orgColsRequired,
	...orgColsOptional,
	{ k: 'created_at', t: {} as Date, T: 'DATETIME', default: 'CURRENT_TIMESTAMP', priviledged: true },
	{ k: 'updated_at', t: {} as Date, T: 'DATETIME', default: 'CURRENT_TIMESTAMP', priviledged: true },
];

export const organizationsDB = parseTableDefinition('organizations', organizationDBCols);
export const organizationFields: Record<DataColumn['k'], DataColumn> = Object.fromEntries(
	organizationDBCols.map(col => [col.k, col])
);

export const organizationsSchema = organizationsDB.schema;


// export const organizationsSchema = `organizations (
// 	id INTEGER PRIMARY KEY AUTOINCREMENT,
// 	name TEXT NOT NULL,
// 	description TEXT,
// 	website TEXT,
// 	location TEXT,
// 	avatar TEXT,
// 	category TEXT NOT NULL,
// 	team_size INTEGER,
// 	founded TEXT,
// 	mission TEXT,
// 	tags TEXT, -- JSON array as string
// 	social_links TEXT, -- JSON object as string
// 	contact_email TEXT,
// 	is_public BOOLEAN DEFAULT TRUE,
// 	created_by TEXT NOT NULL,
// 	total_tasks INTEGER DEFAULT 0,
// 	completed_tasks INTEGER DEFAULT 0,
// 	total_rewards_distributed REAL DEFAULT 0,
// 	responsive_rating INTEGER DEFAULT 0,
// 	shipper_rating INTEGER DEFAULT 0,
// 	trustful_rating INTEGER DEFAULT 0,
// 	created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
// 	updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
// 	FOREIGN KEY (created_by) REFERENCES users (address)
// )`;