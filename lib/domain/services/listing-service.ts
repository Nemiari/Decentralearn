import Listing from '@/types/data/Listing'
import Database from 'better-sqlite3'

export class ListingService {
	private db: Database.Database
	constructor(db: Database.Database) { this.db = db }

	async getAllListings(): Promise<Listing[]> {
		const stmt = this.db.prepare(`
			SELECT 
				id,
				title,
				description,
				type,
				reward,
				deadline,
				organization,
				link,
				tags,
				created_at as createdAt
			FROM listings
			ORDER BY created_at DESC
		`)
		
		const rows = stmt.all() as any[]
		return rows.map(row => ({
			...row,
			tags: row.tags ? JSON.parse(row.tags) : []
		}))
	}

	async getListingById(id: string): Promise<Listing | null> {
		const stmt = this.db.prepare(`
			SELECT 
				id,
				title,
				description,
				type,
				reward,
				deadline,
				organization,
				link,
				tags,
				created_at as createdAt
			FROM listings
			WHERE id = ?
		`)
		
		const row = stmt.get(id) as any
		if (!row) return null

		return {
			...row,
			tags: row.tags ? JSON.parse(row.tags) : []
		}
	}

	async createListing(oppData: Omit<Listing, "id" | "createdAt">): Promise<Listing> {
		const stmt = this.db.prepare(`
			INSERT INTO listings (
				title, description, type, reward, deadline,
				organization, link, tags
			) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
		`)

		const result = stmt.run(
			oppData.title,
			oppData.description,
			oppData.type,
			oppData.reward || null,
			oppData.deadline || null,
			oppData.organization,
			oppData.link,
			JSON.stringify(oppData.tags || [])
		)
		
		const id = result.lastInsertRowid.toString()
		return await this.getListingById(id) as Listing
	}

	async updateListing(id: string, updates: Partial<Listing>): Promise<void> {
		const setClause: string[] = []
		const values: any[] = []

		Object.entries(updates).forEach(([key, value]) => {
			if (key === 'id' || key === 'createdAt') return
			
			if (key === 'tags') {
				setClause.push('tags = ?')
				values.push(JSON.stringify(value))
			} else {
				setClause.push(`${key} = ?`)
				values.push(value)
			}
		})

		if (setClause.length === 0) return

		const stmt = this.db.prepare(`
			UPDATE listings 
			SET ${setClause.join(', ')}, updated_at = CURRENT_TIMESTAMP
			WHERE id = ?
		`)

		values.push(id)
		stmt.run(...values)
	}

	async deleteListing(id: string): Promise<void> {
		const stmt = this.db.prepare('DELETE FROM listings WHERE id = ?')
		stmt.run(id)
	}
}
