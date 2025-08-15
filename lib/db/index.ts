import Database from 'better-sqlite3'
import path from 'path'
import fs from 'fs'
import { tasksSchema } from '@/types/data/Task'
import { usersDB } from '@/types/data/User'
import { listingsSchema } from '@/types/data/Listing'
import { organizationsSchema } from '@/types/data/Org'
import { seedMockData } from '../domain/mock'
// import { transfersDB } from '@/types/data/Transaction'

const dbPath = path.join(process.cwd(), 'data', 'db', 'app.db')

// Ensure data directory exists
const dataDir = path.dirname(dbPath)
if (!fs.existsSync(dataDir)) {
	fs.mkdirSync(dataDir, { recursive: true })
}

// Single database connection
export const db = new Database(dbPath)

// Enable foreign keys and WAL mode for better performance
db.pragma('foreign_keys = ON')
db.pragma('journal_mode = WAL')

// Track initialization to prevent multiple runs
let isInitialized = false;

// Initialize database schema
const initSchema = async () => {
	if (isInitialized) return;

	// Create tables if they don't exist
	db.exec(`CREATE TABLE IF NOT EXISTS ${usersDB.schema}`)
	db.exec(`CREATE TABLE IF NOT EXISTS ${tasksSchema}`)
	db.exec(`CREATE TABLE IF NOT EXISTS ${listingsSchema}`)
	// db.exec(`CREATE TABLE IF NOT EXISTS ${transfersDB.schema}`)
	db.exec(`CREATE TABLE IF NOT EXISTS ${organizationsSchema}`)

	// // Create indexes for better performance
	// db.exec(`
	// 	CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status);
	// 	CREATE INDEX IF NOT EXISTS idx_tasks_created_by ON tasks(createdBy);
	// 	CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
	// 	CREATE INDEX IF NOT EXISTS idx_organizations_created_by ON organizations(createdBy);
	// `)

	// Only seed if the users table is empty
	const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get() as { count: number };
	if (userCount.count === 0) {
		console.warn('Seeding mock data as no users found in the database.')
		await seedMockData();
	}
	
	isInitialized = true;

	// db.exec(`
	// 	CREATE TABLE IF NOT EXISTS users (
	// 		address TEXT PRIMARY KEY,
	// 		role TEXT NOT NULL CHECK (role IN ('admin', 'partner', 'contributor', 'builder', 'student', 'anon')),
	// 		name TEXT NOT NULL,
	// 		avatar TEXT,
	// 		organization_name TEXT,
	// 		total_earned REAL DEFAULT 0,
	// 		tasks_completed INTEGER DEFAULT 0,
	// 		tasks_created INTEGER DEFAULT 0,
	// 		rewards_distributed REAL DEFAULT 0,
	// 		users_managed INTEGER DEFAULT 0,
	// 		total_platform_value REAL DEFAULT 0,
	// 		contributor_badge_earned INTEGER DEFAULT 0,
	// 		responsive_rating INTEGER DEFAULT 0,
	// 		shipper_rating INTEGER DEFAULT 0,
	// 		trustful_rating INTEGER DEFAULT 0,
	// 		created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
	// 		updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
	// 	);
		
	// 	CREATE TABLE IF NOT EXISTS tasks (
	// 		id INTEGER PRIMARY KEY AUTOINCREMENT,
	// 		title TEXT NOT NULL,
	// 		description TEXT,
	// 		reward REAL NOT NULL,
	// 		created_by TEXT NOT NULL,
	// 		status TEXT DEFAULT 'active' CHECK (status IN ('active', 'claimed', 'pending', 'completed', 'cancelled')),
	// 		claimed_by TEXT,
	// 		submitted_proof TEXT,
	// 		target_role TEXT CHECK (target_role IN ('admin', 'partner', 'contributor', 'builder', 'student', 'anon')),
	// 		tags TEXT, -- JSON array
	// 		deadline DATETIME,
	// 		created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
	// 		updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
	// 		FOREIGN KEY (created_by) REFERENCES users (address),
	// 		FOREIGN KEY (claimed_by) REFERENCES users (address)
	// 	);
		
	// 	CREATE TABLE IF NOT EXISTS organizations (
	// 		id INTEGER PRIMARY KEY AUTOINCREMENT,
	// 		name TEXT NOT NULL,
	// 		description TEXT,
	// 		logo TEXT,
	// 		created_by TEXT NOT NULL,
	// 		created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
	// 		updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
	// 		FOREIGN KEY (created_by) REFERENCES users (address)
	// 	);

	// `)
}
// Initialize schema immediately
if (!isInitialized) {
	initSchema().catch(err => {
		console.error('Failed to initialize database schema:', err)
	})
}
