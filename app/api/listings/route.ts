import { NextRequest, NextResponse } from 'next/server'
import { db, ListingService } from '@/lib/domain/services'

const listingService = new ListingService(db)

export async function GET(request: NextRequest) {
	try {
		const { searchParams } = new URL(request.url)
		const limit = parseInt(searchParams.get('limit') || '0')

		const listings = await listingService.getAllListings()
		
		const result = limit > 0 ? listings.slice(0, limit) : listings
		return NextResponse.json(result)
	} catch (error) {
		console.error('Failed to fetch listings:', error)
		return NextResponse.json({ error: 'Failed to fetch listings' }, { status: 500 })
	}
}

export async function POST(request: NextRequest) {
	try {
		const body = await request.json()
		const { title, description, type, reward, deadline, organization, link, tags } = body

		// Validate required fields
		if (!title || !description || !type || !organization || !link) {
			return NextResponse.json({ 
				error: 'Missing required fields',
				details: 'title, description, type, organization, and link are required'
			}, { status: 400 })
		}

		// Validate type enum
		const validTypes = ["Grant", "Hackathon", "Job", "Internship", "Partnership"]
		if (!validTypes.includes(type)) {
			return NextResponse.json({ 
				error: 'Invalid opportunity type',
				details: `Type must be one of: ${validTypes.join(', ')}`
			}, { status: 400 })
		}

		const opportunity = await listingService.createListing({
			title,
			description,
			type,
			reward,
			deadline,
			organization,
			link,
			tags: tags || []
		})

		return NextResponse.json(opportunity, { status: 201 })
	} catch (error) {
		console.error('Failed to create opportunity:', error)
		return NextResponse.json({ error: 'Failed to create opportunity' }, { status: 500 })
	}
}
