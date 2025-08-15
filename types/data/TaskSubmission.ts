// import { Prettify } from "@/lib/utils"
// import { DataColumn, parseTableDefinition } from "@/lib/db/types";
// import User from "./User";

// // Types stored as JSON in the database (compile time) ==============================

// export const transferTypes = ["TaskReward", "Direct", "Unknown"] as const;
// export type TransferType = typeof transferTypes[number];

// export type TransferContext = {
// 	transferType: TransferType
// 	notes?: string
// 	[key: string]: any // Additional context to the transfer
// };


// // Type definitions (compile time) ==================================================
// const colsOptional = [
// 	{ k:'scheduled', t:{}as Date, T:'DATETIME', nullable: true },
// ] as const satisfies DataColumn[];

// const colsRequired = [
// 	{ k:'id',       t:0 as number,          T:'INTEGER', flags: 'PRIMARY KEY AUTOINCREMENT' },
// 	{ k:'sender',   t:""as User['address'], T:'TEXT' },
// 	{ k:'receiver', t:""as User['address'], T:'TEXT' },
// 	{ k:'amount',   t:0 as number,          T:'FLOAT'},
// 	{ k:'context',  t:{}as TransferContext, T:'TEXT', encode: JSON.stringify, decode: JSON.parse },
// ] as const satisfies DataColumn[];

// // Automatically generate type based on above definitions
// type TaskSubmission = Prettify<({
// 	[K in typeof colsRequired[number]['k']]: Extract<typeof colsRequired[number], { k: K }>['t']
// } & Partial<{
// 	[K in typeof colsOptional[number]['k']]: Extract<typeof colsOptional[number], { k: K }>['t']
// }>)>;
// export default TaskSubmission;


// // SQL Schema =======================================================================
// // NOTE: Data validation should happen at the service level
// const transferDBCols = [
// 	...colsRequired,
// 	...colsOptional,
// 	{ k: 'created_at', t:{}as Date, T:'DATETIME', default: 'CURRENT_TIMESTAMP', priviledged: true },
// 	{ k: 'updated_at', t:{}as Date, T:'DATETIME', default: 'CURRENT_TIMESTAMP', priviledged: true },
// ];

// export const transfersDB = parseTableDefinition('transfers', transferDBCols);
// export const transferFields: Record<DataColumn['k'], DataColumn> = Object.fromEntries(
// 	transferDBCols.map(col => [col.k, col])
// );
