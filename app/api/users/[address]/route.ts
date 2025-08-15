import { NextRequest, NextResponse } from 'next/server'
import { db, UserService } from '@/lib/domain/services'

export async function GET(
	request: NextRequest,
	{ params }: { params: Promise<{ address: string }> }
) {
	try {		
		const { address } = await params
		const userService = new UserService(db)

		const user = await userService.getUser(address)

		console.log('Fetched user:', user)

		if (!user) {
			return NextResponse.json({ error: 'User not found' }, { status: 404 })
		}

		return NextResponse.json(user)
	} catch (error) {
		console.error('Failed to fetch user:', error)
		return NextResponse.json({ error: 'Failed to fetch user' }, { status: 500 })
	}
}

export async function PUT(
	request: NextRequest,
	{ params }: { params: Promise<{ address: string }> }
) {
	try {
		const { address } = await params
		const updates = await request.json()
		const userService = new UserService(db)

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
