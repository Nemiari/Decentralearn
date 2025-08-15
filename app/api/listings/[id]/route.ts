import { NextRequest, NextResponse } from 'next/server'
import { ListingService } from '@/lib/domain/services'

export async function GET(
	request: NextRequest,
	{ params }: { params: Promise<{ id: string }> }
) {
	try {
		const { id } = await params
		const opportunityService = new ListingService()
		const opportunity = await opportunityService.getListingById(id)

		if (!opportunity) {
			return NextResponse.json({ error: 'Opportunity not found' }, { status: 404 })
		}

		return NextResponse.json(opportunity)
	} catch (error) {
		console.error('Failed to fetch opportunity:', error)
		return NextResponse.json({ error: 'Failed to fetch opportunity' }, { status: 500 })
	}
}

export async function PUT(
	request: NextRequest,
	{ params }: { params: Promise<{ id: string }> }
) {
	try {
		const { id } = await params
		const body = await request.json()
		const { title, description, type, reward, deadline, organization, link, tags } = body

		const opportunityService = new ListingService()
		
		// Check if opportunity exists
		const existingOpportunity = await opportunityService.getListingById(id)
		if (!existingOpportunity) {
			return NextResponse.json({ error: 'Opportunity not found' }, { status: 404 })
		}

		// Validate type enum if provided
		if (type) {
			const validTypes = ["Grant", "Hackathon", "Job", "Internship", "Partnership"]
			if (!validTypes.includes(type)) {
				return NextResponse.json({ 
					error: 'Invalid opportunity type',
					details: `Type must be one of: ${validTypes.join(', ')}`
				}, { status: 400 })
			}
		}

		const opportunity = await opportunityService.updateListing(id, {
			title,
			description,
			type,
			reward,
			deadline,
			organization,
			link,
			tags
		})

		return NextResponse.json(opportunity)
	} catch (error) {
		console.error('Failed to update opportunity:', error)
		return NextResponse.json({ error: 'Failed to update opportunity' }, { status: 500 })
	}
}

export async function DELETE(
	request: NextRequest,
	{ params }: { params: Promise<{ id: string }> }
) {
	try {
		const { id } = await params
		const opportunityService = new ListingService()

		// Check if opportunity exists
		const existingOpportunity = await opportunityService.getListingById(id)
		if (!existingOpportunity) {
			return NextResponse.json({ error: 'Opportunity not found' }, { status: 404 })
		}

		await opportunityService.deleteListing(id)
		return NextResponse.json({ message: 'Opportunity deleted successfully' })
	} catch (error) {
		console.error('Failed to delete opportunity:', error)
		return NextResponse.json({ error: 'Failed to delete opportunity' }, { status: 500 })
	}
}
