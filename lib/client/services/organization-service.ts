import Organization from '@/types/data/Org'

// Client-side application service for organization operations via REST API
const baseUrl = '/api/organizations'

export async function getAllOrganizations(): Promise<Organization[]> {
	try {
		const response = await fetch(baseUrl)
		if (!response.ok) throw new Error('Failed to fetch organizations')
		return await response.json()
	} catch (error) {
		console.error('Failed to fetch organizations:', error)
		return []
	}
}

export async function getOrganization(id: string): Promise<Organization | null> {
	try {
		const response = await fetch(`${baseUrl}/${id}`)
		if (response.status === 404) return null
		if (!response.ok) throw new Error('Failed to fetch organization')
		return await response.json()
	} catch (error) {
		console.error('Failed to fetch organization:', error)
		return null
	}
}

export async function createOrganization(orgData: Omit<Organization, 'id' | 'createdAt'>, createdBy: string): Promise<Organization> {
	try {
		const response = await fetch(baseUrl, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ 
				action: 'create', 
				org: orgData,
				createdBy 
			})
		})

		if (!response.ok) {
			const error = await response.json().catch(() => ({}))
			throw new Error(error.details || error.error || 'Failed to create organization')
		}

		return await response.json()
	} catch (error) {
		console.error('Failed to create organization:', error)
		throw error
	}
}

export async function updateOrganization(id: string, updates: Partial<Organization>, userAddress: string): Promise<Organization> {
	try {
		const response = await fetch(baseUrl, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ 
				action: 'update', 
				id,
				updates,
				userAddress 
			})
		})

		if (!response.ok) {
			const error = await response.json().catch(() => ({}))
			throw new Error(error.details || error.error || 'Failed to update organization')
		}

		return await response.json()
	} catch (error) {
		console.error('Failed to update organization:', error)
		throw error
	}
}

export async function deleteOrganization(id: string, userAddress: string): Promise<void> {
	try {
		const response = await fetch(baseUrl, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ 
				action: 'delete', 
				id,
				userAddress 
			})
		})

		if (!response.ok) {
			const error = await response.json().catch(() => ({}))
			throw new Error(error.details || error.error || 'Failed to delete organization')
		}
	} catch (error) {
		console.error('Failed to delete organization:', error)
		throw error
	}
}

/** @deprecated import individual functions instead */
export class OrgService {
	private readonly baseUrl = '/api/organizations'

	async getAllOrganizations(): Promise<Organization[]> {
		try {
			const response = await fetch(this.baseUrl)
			if (!response.ok) throw new Error('Failed to fetch organizations')
			return await response.json()
		} catch (error) {
			console.error('Failed to fetch organizations:', error)
			return []
		}
	}

	async getOrganization(id: string): Promise<Organization | null> {
		try {
			const response = await fetch(`${this.baseUrl}/${id}`)
			if (response.status === 404) return null
			if (!response.ok) throw new Error('Failed to fetch organization')
			return await response.json()
		} catch (error) {
			console.error('Failed to fetch organization:', error)
			return null
		}
	}

	async createOrganization(orgData: Omit<Organization, 'id' | 'createdAt'>, createdBy: string): Promise<Organization> {
		try {
			const response = await fetch(this.baseUrl, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ 
					action: 'create', 
					org: orgData,
					createdBy 
				})
			})
			
			if (!response.ok) {
				const error = await response.json()
				throw new Error(error.details || error.error || 'Failed to create organization')
			}
			
			return await response.json()
		} catch (error) {
			console.error('Failed to create organization:', error)
			throw error
		}
	}

	async updateOrganization(id: string, updates: Partial<Organization>, userAddress: string): Promise<Organization> {
		try {
			const response = await fetch(this.baseUrl, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ 
					action: 'update', 
					id,
					updates,
					userAddress 
				})
			})
			
			if (!response.ok) {
				const error = await response.json()
				throw new Error(error.details || error.error || 'Failed to update organization')
			}
			
			return await response.json()
		} catch (error) {
			console.error('Failed to update organization:', error)
			throw error
		}
	}

	async deleteOrganization(id: string, userAddress: string): Promise<void> {
		try {
			const response = await fetch(this.baseUrl, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ 
					action: 'delete', 
					id,
					userAddress 
				})
			})
			
			if (!response.ok) {
				const error = await response.json()
				throw new Error(error.details || error.error || 'Failed to delete organization')
			}
		} catch (error) {
			console.error('Failed to delete organization:', error)
			throw error
		}
	}
}
