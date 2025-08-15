import { NextRequest, NextResponse } from 'next/server'
import type Task from '@/types/data/Task'
import { db, TaskService } from '@/lib/domain/services'

export async function GET(request: NextRequest) {
	try {
		const { searchParams } = new URL(request.url)
		const organizationId = searchParams.get('organizationId')
		const userId = searchParams.get('userId')
		const limit = parseInt(searchParams.get('limit') || '10')

		const taskService = new TaskService(db)

		if (userId) {
			// Get tasks for specific user (created or claimed by them)
			const tasks = await taskService.getTasksByUser(userId)
			return NextResponse.json(tasks)
		} else {
			// Get latest tasks
			const tasks = await taskService.getTasks(limit)
			// Filter by organizationId if provided
			const filteredTasks = organizationId 
				? tasks.filter(task => task.organization === organizationId)
				: tasks
			return NextResponse.json(filteredTasks)
		}
	} catch (error) {
		console.error('Failed to fetch tasks:', error)
		return NextResponse.json({ error: 'Failed to fetch tasks' }, { status: 500 })
	}
}

export async function POST(request: NextRequest) {
	try {
		const body = await request.json()
		
		// Validate required fields
		const { title, category, reward, complexity, validationType, instructions, slots, createdBy } = body

		if (!title || !category || reward === undefined || !complexity || !validationType || !instructions || slots === undefined || !createdBy) {
			console.error('Missing required fields:', { title, category, reward, complexity, validationType, instructions, slots, createdBy })
			return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
		}

		const taskService = new TaskService(db)

		// Create task using service
		const taskData: Omit<Task, 'id' | 'createdAt'> = {
			title,
			category,
			reward: Number(reward),
			complexity,
			validationType,
			instructions,
			slots: Number(slots),
			deadline: body.deadline,
			status: 'Active',
			createdBy,
			claimedBy: undefined,
			submissions: undefined,
			tags: body.tags || [],
			isLearningTask: body.isLearningTask || false,
			organization: body.organizationId || undefined
		}

		try {
			const newTask = await taskService.createTask(taskData)
			return NextResponse.json(newTask, { status: 201 })
		} catch (error) {
			if (error instanceof Error) {
				return NextResponse.json({ 
					error: 'Failed to create task', 
					details: error.message 
				}, { status: 400 })
			}
			throw error
		}
	} catch (error) {
		console.error('Failed to create task:', error)
		return NextResponse.json({ 
			error: 'Failed to create task', 
			details: error instanceof Error ? error.message : 'Unknown error' 
		}, { status: 500 })
	}
}

// export async function PUT(request: NextRequest) {
// 	try {
// 		const body = await request.json()
// 		const { id, action, ...data } = body

// 		if (!id) {
// 			return NextResponse.json({ error: 'Task ID is required' }, { status: 400 })
// 		}

// 		const taskService = new TaskService(db)

// 		try {
// 			switch (action) {
// 				case 'claim':
// 					if (!data.userAddress) {
// 						return NextResponse.json({ error: 'User address is required' }, { status: 400 })
// 					}
// 					const claimedTask = await taskService.claimTask(id, data.userAddress)
// 					return NextResponse.json(claimedTask)

// 				case 'submit':
// 					if (!data.userAddress || !data.proof) {
// 						return NextResponse.json({ error: 'User address and proof are required' }, { status: 400 })
// 					}
// 					const submittedTask = await taskService.submitProof(id, data.proof, data.userAddress)
// 					return NextResponse.json(submittedTask)

// 				case 'approve':
// 					if (!data.approverAddress) {
// 						return NextResponse.json({ error: 'Approver address is required' }, { status: 400 })
// 					}
// 					const approvedTask = await taskService.approveTask(id, data.approverAddress)
// 					return NextResponse.json(approvedTask)

// 				default:
// 					return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
// 			}
// 		} catch (error) {
// 			if (error instanceof Error) {
// 				return NextResponse.json({ 
// 					error: 'Failed to update task', 
// 					details: error.message 
// 				}, { status: 400 })
// 			}
// 			throw error
// 		}
// 	} catch (error) {
// 		console.error('Failed to update task:', error)
// 		return NextResponse.json({ error: 'Failed to update task' }, { status: 500 })
// 	}
// }
