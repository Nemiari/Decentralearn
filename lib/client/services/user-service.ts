import User from '@/types/data/User'

// Client-side application service for user operations via REST API
const baseUrl = '/api/users';

/**
 * Get user by address
 * @param address User wallet address
 * @returns User data or null if not found
 */
export async function getUser(address: User['address']): Promise<User | null> {
	try {
		const response = await fetch(`${baseUrl}?address=${address}`)
		if (response.status === 404) return null
		if (!response.ok) throw new Error('Failed to fetch user')
		return await response.json()
	} catch (error) {
		console.error('Failed to fetch user:', error)
		return null
	}
}

export async function getAllUsers(): Promise<User[]> {
	try {
		const response = await fetch(baseUrl)
		if (!response.ok) throw new Error('Failed to fetch users')
		return await response.json()
	} catch (error) {
		console.error('Failed to fetch users:', error)
		return []
	}
}

export async function authenticate(walletType: string, walletAddress?: User['address']): Promise<User> {
	try {
		const response = await fetch(baseUrl, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ 
				action: 'authenticate', 
				walletType,
				walletAddress 
			})
		})
		
		if (!response.ok) { throw new Error('Authentication failed') }
		
		return await response.json()
	} catch (error) {
		console.error('Failed to authenticate user:', error)
		throw error
	}
}

export async function createUser(userData: Omit<User, 'address'>, address: User['address']): Promise<User> {
	try {
		const response = await fetch(baseUrl, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ 
				action: 'create', 
				address,
				...userData
			})
		})
		
		if (!response.ok) {
			const error = await response.json()
			throw new Error(error.error || 'Failed to create user')
		}
		
		const result = await response.json()
		return result.user
	} catch (error) {
		console.error('Failed to create user:', error)
		throw error
	}
}

export async function updateUser(address: User['address'], updates: Partial<User>): Promise<User> {
	try {
		const response = await fetch(`${baseUrl}/${address}`, {
			method: 'PUT',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify(updates)
		})
		
		if (!response.ok) {
			const error = await response.json()
			throw new Error(error.error || 'Failed to update user')
		}
		
		return await response.json()
	} catch (error) {
		console.error('Failed to update user:', error)
		throw error
	}
}

/** @deprecated import individual functions instead */
export class UserService {
	getUser = getUser;
	getAllUsers = getAllUsers;
	authenticate = authenticate;
	createUser = createUser;
	updateUser = updateUser;
}