import Database from 'better-sqlite3'
import User, { UserRole, userRoles, usersDB, newUser } from '@/types/data/User'

export class UsersDomain {
	constructor(private db: Database.Database) {}
	private publicFields = usersDB.publicFields.join(', ')
	private privFields = usersDB.priviledgedFields.join(', ')

	async getAllUsers(): Promise<User[]> {
		const stmt = this.db.prepare(`
			SELECT ${this.publicFields}
			FROM users ORDER BY created_at DESC
		`)
		const rows = stmt.all() as any[]
		
		return rows.map(row => ({
			...row,
			profile: row.profile ? JSON.parse(row.profile) : undefined,
			contributorBadgeEarned: Boolean(row.contributorBadgeEarned),
			celoStarRankings: {
				responsive: row.responsive_rating,
				shipper: row.shipper_rating,
				trustful: row.trustful_rating
			}
		}))
	}

	async getUser(address: string): Promise<User | null> {
		const stmt = this.db.prepare(`SELECT ${this.publicFields} FROM users WHERE address = ?`)
		const row = stmt.get(address) as any
		
		if (!row) return null
		
		return {
			...row,
			profile: row.profile ? JSON.parse(row.profile) : undefined,
			stars: row.stars ? JSON.parse(row.stars) : undefined,
		}
	}

	async registerUser({ address, ...userData }: User): Promise<User> {
		return this.createUser(userData, address)
	}
	async createUser(userData: Omit<User, 'address'>, address: string): Promise<User> {
		const statement = this.db.prepare(`
			INSERT INTO users (
				address,
				role,
				profile,
				stars
			) VALUES (?, ?, ?, ?)
		`)
		
		statement.run(
			address,
			userData.role,
			(userData.profile ? JSON.stringify(userData.profile) : null),
			(userData.stars ? JSON.stringify(userData.stars) : null)
		)

		return { ...userData, address }
	}

	async updateProfile(address: string, updates: Partial<User>): Promise<User> {
		const existingUser = await this.getUser(address)
		if (!existingUser) {
			throw new Error('User not found')
		}

		// Validate role if being updated
		if (!userRoles.includes(updates.role as UserRole)) {
			throw new Error('Invalid user role')
		}

		const updateFields: string[] = []
		const values: any[] = []

		if (updates.role !== undefined) {
			updateFields.push('role = ?')
			values.push(updates.role)
		}
		if (updates.profile !== undefined) {
			updateFields.push('profile = ?')
			values.push(JSON.stringify({
				...existingUser.profile,
				...updates.profile
			} as User['profile']))
		}
		if (updates.stars) {
			updateFields.push('stars = ?')
			values.push(JSON.stringify({
				...existingUser.stars,
				...updates.stars
			} as User['stars']))
		}

		if (updateFields.length === 0) { return existingUser }

		updateFields.push('updated_at = CURRENT_TIMESTAMP')
		values.push(address)

		const stmt = this.db.prepare(`
			UPDATE users SET ${updateFields.join(', ')} WHERE address = ?
		`)
		
		stmt.run(...values)
		
		return await this.getUser(address) as User
	}

	async authenticate(walletType: string, walletAddress?: string): Promise<User> {
		if (walletAddress) {
			// Check if user exists
			const existingUser = await this.getUser(walletAddress)
			if (existingUser) return existingUser

			// Create new user if doesn't exist
			return await this.registerUser(newUser(walletAddress));

		} else {
			throw new Error('Wallet address is required for authentication')
		}
	}

	async updateUser(address: string, updates: Partial<User>): Promise<void> {
		await this.updateProfile(address, updates)
	}

	async deleteUser(address: string): Promise<void> {
		const stmt = this.db.prepare('DELETE FROM users WHERE address = ?')
		stmt.run(address)
	}
}
