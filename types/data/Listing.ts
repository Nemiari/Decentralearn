import { DataColumn, parseTableDefinition } from "@/lib/db/types"

export default interface Listing {
	id: string
	title: string
	description: string
	type: "Grant" | "Hackathon" | "Job" | "Internship" | "Partnership"
	reward?: string
	deadline?: string
	organization: string
	link: string
	tags: string[]
	createdAt?: string
}

// Define DB columns following the User pattern
const listingColsRequired = [
	{ k: 'id',           t: 0 as number,  T: 'INTEGER', flags: 'PRIMARY KEY AUTOINCREMENT' },
	{ k: 'title',        t: "" as string, T: 'TEXT' },
	{ k: 'type',         t: "" as string, T: 'TEXT' },
	{ k: 'organization', t: "" as string, T: 'TEXT' },
	{ k: 'link',         t: "" as string, T: 'TEXT' },
] as const satisfies DataColumn[];

const listingColsOptional = [
	{ k: 'description', t: "" as string,   T: 'TEXT',     nullable: true },
	{ k: 'reward',      t: "" as string,   T: 'TEXT',     nullable: true },
	{ k: 'deadline',    t: {} as Date,      T: 'DATETIME', nullable: true },
	{ k: 'tags',        t: [] as string[],  T: 'TEXT',     nullable: true, encode: JSON.stringify, decode: JSON.parse },
] as const satisfies DataColumn[];

const listingDBCols = [
	...listingColsRequired,
	...listingColsOptional,
	{ k: 'created_at', t: {} as Date, T: 'DATETIME', default: 'CURRENT_TIMESTAMP', priviledged: true },
	{ k: 'updated_at', t: {} as Date, T: 'DATETIME', default: 'CURRENT_TIMESTAMP', priviledged: true },
];

export const listingsDB = parseTableDefinition('listings', listingDBCols);
export const listingFields: Record<DataColumn['k'], DataColumn> = Object.fromEntries(
	listingDBCols.map(col => [col.k, col])
);

export const listingsSchema = listingsDB.schema


// export const listingsSchema = `listings (
// 	id INTEGER PRIMARY KEY AUTOINCREMENT,
// 	title TEXT NOT NULL,
// 	description TEXT,
// 	type TEXT NOT NULL,
// 	reward TEXT,
// 	deadline DATETIME,
// 	organization TEXT,
// 	link TEXT,
// 	tags TEXT, -- JSON array as string
// 	created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
// 	updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
// )`