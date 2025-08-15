import { NextRequest, NextResponse } from 'next/server'
import { db, UserService } from '@/lib/domain/services'
import { newUser } from '@/types/data/User'

const userService = new UserService(db)

export async function GET(request: NextRequest) {
	try {
		const { searchParams } = new URL(request.url)
		const address = searchParams.get('address')
		
		if (address) {
			// Return specific user or null
			let user = await userService.getUser(address) || newUser(address)
			return NextResponse.json(user)

		} else {
			// Return all users
			const users = await userService.getAllUsers()
			return NextResponse.json(users)
		}

	} catch (error) {
		console.error('Failed to fetch users:', error)
		return NextResponse.json({ error: 'Failed to fetch users' }, { status: 500 })
	}
}

export async function POST(request: NextRequest) {
	try {
		const body = await request.json()
		const { action, ...data } = body
		
		switch (action) {
			case 'authenticate':
				const { walletType, walletAddress } = data
				const authenticatedUser = await userService.authenticate(walletType, walletAddress)
				return NextResponse.json(authenticatedUser)
				
			case 'create':
				const { address, ...userData } = data
				
				if (!address || !userData.role || !userData.name) {
					return NextResponse.json({ error: 'Missing required fields: address, role, name' }, { status: 400 })
				}

				try {
					const newUser = await userService.createUser(userData, address)
					return NextResponse.json({ success: true, user: newUser })
				} catch (error) {
					if (error instanceof Error && error.message === 'User already exists') {
						return NextResponse.json({ error: 'User already exists' }, { status: 409 })
					}
					if (error instanceof Error && error.message === 'Invalid role') {
						return NextResponse.json({ error: 'Invalid role' }, { status: 400 })
					}
					throw error
				}
				
			case 'update':
				const { address: updateAddress, ...updates } = data
				
				if (!updateAddress) {
					return NextResponse.json({ error: 'User address is required' }, { status: 400 })
				}

				try {
					const updatedUser = await userService.updateProfile(updateAddress, updates)
					return NextResponse.json({ success: true, user: updatedUser })
				} catch (error) {
					if (error instanceof Error && error.message === 'User not found') {
						return NextResponse.json({ error: 'User not found' }, { status: 404 })
					}
					if (error instanceof Error && error.message === 'Invalid role') {
						return NextResponse.json({ error: 'Invalid role' }, { status: 400 })
					}
					throw error
				}
				
			default:
				return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
		}
	} catch (error) {
		console.error('Failed to handle user operation:', error)
		return NextResponse.json({ error: 'Failed to handle user operation' }, { status: 500 })
	}
}

export async function PUT(request: NextRequest) {
	try {
		const body = await request.json()
		const { address, ...updates } = body
		
		if (!address) {
			return NextResponse.json({ error: 'User address is required' }, { status: 400 })
		}

		try {
			const updatedUser = await userService.updateProfile(address, updates)
			return NextResponse.json(updatedUser)
		} catch (error) {
			if (error instanceof Error && error.message === 'User not found') {
				return NextResponse.json({ error: 'User not found' }, { status: 404 })
			}
			if (error instanceof Error && error.message === 'Invalid role') {
				return NextResponse.json({ error: 'Invalid role' }, { status: 400 })
			}
			throw error
		}
	} catch (error) {
		console.error('Failed to update user:', error)
		return NextResponse.json({ error: 'Failed to update user' }, { status: 500 })
	}
}
