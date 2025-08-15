import Listing from '@/types/data/Listing'

// Client-side application service for listings via REST API
const baseUrl = '/api/listings'

export async function getAllListings(limit?: number): Promise<Listing[]> {
	try {
		const url = limit ? `${baseUrl}?limit=${limit}` : baseUrl
		const response = await fetch(url)
		if (!response.ok) throw new Error('Failed to fetch listings')
		return await response.json()
	} catch (error) {
		console.error('Failed to fetch listings:', error)
		return []
	}
}

export async function getListing(id: string): Promise<Listing | null> {
	try {
		const response = await fetch(`${baseUrl}/${id}`)
		if (response.status === 404) return null
		if (!response.ok) throw new Error('Failed to fetch listing')
		return await response.json()
	} catch (error) {
		console.error('Failed to fetch listing:', error)
		return null
	}
}

export async function createListing(listingData: Omit<Listing, 'id' | 'createdAt'>): Promise<Listing> {
	try {
		const response = await fetch(baseUrl, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify(listingData)
		})

		if (!response.ok) {
			const error = await response.json().catch(() => ({}))
			throw new Error(error.details || error.error || 'Failed to create listing')
		}

		return await response.json()
	} catch (error) {
		console.error('Failed to create listing:', error)
		throw error
	}
}

export async function updateListing(id: string, updates: Partial<Listing>): Promise<Listing> {
	try {
		const response = await fetch(`${baseUrl}/${id}`, {
			method: 'PUT',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify(updates)
		})

		if (!response.ok) {
			const error = await response.json().catch(() => ({}))
			throw new Error(error.details || error.error || 'Failed to update listing')
		}

		return await response.json()
	} catch (error) {
		console.error('Failed to update listing:', error)
		throw error
	}
}

export async function deleteListing(id: string): Promise<void> {
	try {
		const response = await fetch(`${baseUrl}/${id}`, { method: 'DELETE' })

		if (!response.ok) {
			const error = await response.json().catch(() => ({}))
			throw new Error(error.details || error.error || 'Failed to delete listing')
		}
	} catch (error) {
		console.error('Failed to delete listing:', error)
		throw error
	}
}

/** @deprecated import individual functions instead */
export class ListingService {
	getAllListings = getAllListings
	getListing = getListing
	createListing = createListing
	updateListing = updateListing
	deleteListing = deleteListing
}
