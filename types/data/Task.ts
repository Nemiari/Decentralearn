import { StateMachine } from '@/lib/utils';
import { UserId } from './User';
import Organization from './Org';
import { DataColumn, parseTableDefinition } from "@/lib/db/types";

export const taskCategoriesVisible = ["Education", "Research", "Other" ] as const;
export const taskCategoriesHidden = [ "Event", "Partner Task", "Test" ] as const;
export const taskCategories = [ ...taskCategoriesVisible, ...taskCategoriesHidden ] as const;

export const taskComplexities = ["Low", "Medium", "High"] as const;
export const taskValidationTypes = ["Manual", "File Upload", "Auto", "URL Submission"] as const;

export const taskStatuses = ["Active", "Claimed", "Pending", "Completed"] as const;
export type TaskStatus = typeof taskStatuses[number];

export const taskActions = ['Claim', 'Submit', 'Approve', "Reject", 'Unclaim', 'Deactivate'] as const;
export type TaskAction = typeof taskActions[number];

export const taskStatusStateMachine: StateMachine<TaskStatus, TaskAction> = {
	initial: "Active",
	states: {
		"Active": {
			"Claim": "Claimed",
		},
		"Claimed": {
			"Submit": "Pending",
			"Unclaim": "Active"
		},
		"Pending": {
			"Approve": "Completed",
			"Reject": "Claimed"
		},
		"Completed": {},
	}
} as const;

export type TaskSubmission = {
	data: string
	submitterId: UserId
	submissionTime: string
	status?: 'Approved' | 'Rejected'
	reviewTime?: string | null
	reviewedBy?: UserId | null
	reviewerComment?: string
}

export type TaskOptions = Omit<Task, "id" | "createdBy" | "status" | "createdAt">


export default interface Task {
	id: string
	title: string
	category: typeof taskCategories[number]
	reward: number
	complexity: typeof taskComplexities[number]
	validationType: typeof taskValidationTypes[number]
	instructions: string
	slots: number
	status: typeof taskStatuses[number]
	createdBy: UserId
	createdAt: string
	tags: string[]

	deadline?: string | null
	claimedBy?: UserId | null
	submissions?: TaskSubmission[] | null
	isLearningTask?: boolean
	organization?: Organization['id']
}


const taskColsRequired = [
	{ k: 'id',             t: 0 as number, T: 'INTEGER', flags: 'PRIMARY KEY AUTOINCREMENT' },
	{ k: 'title',          t: "" as string, T: 'TEXT' },
	{ k: 'category',       t: "" as string, T: 'TEXT' },
	{ k: 'reward',         t: 0 as number,   T: 'REAL' },
	{ k: 'complexity',     t: "" as Task['complexity'], T: 'TEXT' },
	{ k: 'validationType', t: "" as Task['validationType'], T: 'TEXT' },
	{ k: 'instructions',   t: "" as string, T: 'TEXT' },
	{ k: 'slots',          t: 0 as number,   T: 'INTEGER' },
	{ k: 'status',         t: "" as Task['status'], T: 'TEXT', default: `'${taskStatuses[0]}'` },
	{ k: 'createdBy',      t: "" as UserId, T: 'TEXT' },
] as const satisfies DataColumn[];

const taskColsOptional = [
	{ k: 'claimedBy',       t: "" as string, T: 'TEXT', nullable: true },
	{ k: 'deadline',        t: {} as Date, T: 'DATETIME', nullable: true },
	{ k: 'submissions',     t: [] as TaskSubmission[], T: 'TEXT', nullable: true, encode: JSON.stringify, decode: JSON.parse },
	{ k: 'tags',            t: [] as string[], T: 'TEXT', nullable: true, encode: JSON.stringify, decode: JSON.parse },
	{ k: 'isLearningTask',  t: false as boolean, T: 'BOOLEAN', nullable: true },
	{ k: 'organizationId',  t: 0 as number, T: 'INTEGER', nullable: true },
] as const satisfies DataColumn[];

const taskDBCols = [
	...taskColsRequired,
	...taskColsOptional,
	{ k: 'createdAt', t: {} as Date, T: 'DATETIME', default: 'CURRENT_TIMESTAMP', priviledged: true },
	{ k: 'updatedAt', t: {} as Date, T: 'DATETIME', default: 'CURRENT_TIMESTAMP', priviledged: true },
];

export const tasksDB = parseTableDefinition('tasks', taskDBCols);
export const taskFields: Record<DataColumn['k'], DataColumn> = Object.fromEntries(
	taskDBCols.map(col => [col.k, col])
);

export const tasksSchema = tasksDB.schema






// export const tasksSchema = `tasks (
// 	id INTEGER PRIMARY KEY AUTOINCREMENT,
// 	title TEXT NOT NULL,
// 	status TEXT CHECK (status IN (${taskStates.map(s => `'${s}'`).join(',')})) DEFAULT '${taskStates[0]}',
// 	created_by TEXT NOT NULL,
// 	claimed_by TEXT,
// 	category TEXT NOT NULL,
// 	reward REAL NOT NULL,
// 	deadline DATETIME,
// 	complexity TEXT NOT NULL,
// 	instructions TEXT NOT NULL,
// 	slots INTEGER NOT NULL,
// 	validation_type TEXT NOT NULL,
// 	submitted_proof TEXT,
// 	tags TEXT, -- JSON array as string
// 	is_learning_task BOOLEAN DEFAULT FALSE,
// 	organization_id INTEGER,
// 	created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
// 	updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
// 	FOREIGN KEY (created_by) REFERENCES users (address) ON DELETE CASCADE,
// 	FOREIGN KEY (claimed_by) REFERENCES users (address) ON DELETE SET NULL,
// 	FOREIGN KEY (organization_id) REFERENCES organizations (id) ON DELETE SET NULL
// )` as const;