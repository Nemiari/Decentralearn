import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
	const body = await request.json()
	console.log("Request body:", body)
	return NextResponse.json({ message: "Debugging info logged" })
}