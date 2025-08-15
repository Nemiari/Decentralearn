import { NextRequest, NextResponse } from 'next/server'
import { db, TaskService } from '@/lib/domain/services'

function response(data: any, status: number) {
	return NextResponse.json(data, { status })
}

export async function GET(
	request: NextRequest,
	{ params }: { params: Promise<{ id: string }> }
) {
	try {
		const { id } = await params
		const taskService = new TaskService(db)

		const task = await taskService.getTaskById(id)
		if (!task) {
			return NextResponse.json({ error: 'Task not found' }, { status: 404 })
		}

		return NextResponse.json(task)
	} catch (error) {
		console.error('Failed to fetch task:', error)
		return NextResponse.json({ error: 'Failed to fetch task' }, { status: 500 })
	}
}

export async function PUT(
	request: NextRequest,
	{ params }: { params: Promise<{ id: string }> }
) {
	try {
		const { id: taskId } = await params
		const body = await request.json()
		const { action, ...data } = body

		const taskService = new TaskService(db)

		try {
			switch (action) {
				case 'claim':
					if (!data.userAddress) {
						// return NextResponse.json({ error: 'User address is required' }, { status: 400 })
						return response({ error: 'User address is required' }, 400)
					}
					await taskService.claimTask(taskId, data.userAddress)
					break
				
				case 'unclaim':
					if (!data.userAddress) {
						return response({ error: 'User address is required' }, 400)
					}
					await taskService.unclaimTask(taskId, data.userAddress)
					break

				case 'submit':
					const { userAddress, proof } = data
					if (!userAddress) return response({ error: 'User address is required' }, 400)
					if (!proof) return response({ error: 'Proof is required' }, 400)

					await taskService.submitProof(taskId, data.proof, data.userAddress)
					break

				case 'review':
					const { submitter, reviewer, approve, note } = data
					if (!submitter) return response({ error: 'Submitter is required' }, 400)
					if (!reviewer) return response({ error: 'Reviewer is required' }, 400)
					if (typeof approve !== 'boolean') return response({ error: 'Approve must be a boolean' }, 400)

					await taskService.reviewTask(taskId, submitter, reviewer, approve, note)
					break

				default:
					return response({ error: 'Invalid action' }, 400)
			}

			const updatedTask = await taskService.getTaskById(taskId)
			return response(updatedTask, 200)
		} catch (error) {
			if (error instanceof Error) {
				return response({ error: 'Failed to update task', details: error.message }, 400 )
			}
			throw error
		}
	} catch (error) {
		console.error('Failed to update task:', error)
		return NextResponse.json({ error: 'Failed to update task' }, { status: 500 })
	}
}

// export async function DELETE(
// 	request: NextRequest,
// 	{ params }: { params: Promise<{ id: string }> }
// ) {
// 	try {		
// 		const { id } = await params
// 		const { searchParams } = new URL(request.url)
// 		const userAddress = searchParams.get('userAddress')

// 		if (!userAddress) {
// 			return NextResponse.json({ error: 'User address is required' }, { status: 400 })
// 		}

// 		const taskService = new TaskService(db)

// 		try {
// 			await taskService.deleteTask(id, userAddress)
// 			return NextResponse.json({ success: true })
// 		} catch (error) {
// 			if (error instanceof Error) {
// 				return NextResponse.json({ 
// 					error: 'Failed to delete task', 
// 					details: error.message 
// 				}, { status: 400 })
// 			}
// 			throw error
// 		}
// 	} catch (error) {
// 		console.error('Failed to delete task:', error)
// 		return NextResponse.json({ error: 'Failed to delete task' }, { status: 500 })
// 	}
// }
