import Database from 'better-sqlite3'
import Task, { TaskAction, taskFields, taskStatusStateMachine, TaskSubmission } from '@/types/data/Task'
import User from '@/types/data/User'

type TaskId = Task['id']
type UserId = User['address']

export class TaskService {
	constructor(private db: Database.Database) {}

	async getTasks(limit: number): Promise<Task[]> {
		const stmt = this.db.prepare(`
			SELECT 
				id, title, category, reward, complexity,
				validationType, instructions, slots, deadline,
				status, createdBy as createdBy, claimedBy as claimedBy,
				submissions, tags, isLearningTask,
				organizationId, createdAt as createdAt
			FROM tasks
			ORDER BY createdAt DESC
			LIMIT ?
		`)
		const rows = stmt.all(limit) as any[]

		return rows.map(row => ({
			...row,
			tags: row.tags ? JSON.parse(row.tags) : [],
			submissions: row.submissions ? JSON.parse(row.submissions) : [],
			isLearningTask: Boolean(row.isLearningTask)
		}))
	}

	async getTaskById(id: TaskId): Promise<Task | null> {
		const stmt = this.db.prepare(`
			SELECT 
				id, title, category, reward, complexity,
				validationType, instructions, slots, deadline,
				status, createdBy, claimedBy,
				submissions, tags, isLearningTask,
				organizationId, createdAt
			FROM tasks WHERE id = ?
		`)
		
		const row = stmt.get(id) as any
		if (!row) return null
		
		return {
			...row,
			tags: row.tags ? JSON.parse(row.tags) : [],
			submissions: row.submissions ? JSON.parse(row.submissions) : [],
			isLearningTask: Boolean(row.isLearningTask)
		}
	}

	async createTask(taskData: Omit<Task, 'id' | 'createdAt'>, createdAt?: Date): Promise<Task> {
		// Business logic validation		
		if (taskData.reward <= 0) {
			throw new Error('Task reward must be positive')
		}

		const stmt = this.db.prepare(`
			INSERT INTO tasks (
				title, category, reward, complexity, validationType, instructions,
				slots, deadline, status, createdBy, claimedBy, submissions,
				tags, isLearningTask, organizationId
			) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
		`)
		
		const result = stmt.run(
			taskData.title,
			taskData.category,
			taskData.reward,
			taskData.complexity,
			taskData.validationType,
			taskData.instructions,
			taskData.slots || 1,
			taskData.deadline,
			taskData.status || 'Active',
			taskData.createdBy,
			taskData.claimedBy || null,
			taskData.submissions ? JSON.stringify(taskData.submissions) : null,
			taskData.tags ? JSON.stringify(taskData.tags) : null,
			taskData.isLearningTask ? 1 : 0,
			taskData.organization || null
		)
		const id = result.lastInsertRowid.toString()
		return await this.getTaskById(id) as Task
	}

	async updateTask(id: TaskId, updates: Partial<Task>): Promise<Task> {
		const existingTask = await this.getTaskById(id)
		if (!existingTask) {
			throw new Error('Task not found')
		}

		// Validate status transitions
		if (updates.status && !this.isValidStatusTransition(existingTask.status, updates.status)) {
			throw new Error(`Invalid status transition from ${existingTask.status} to ${updates.status}`)
		}

		const updateFields: string[] = []
		const values: any[] = []

		if (updates.title !== undefined) {
			updateFields.push('title = ?')
			values.push(updates.title)
		}
		if (updates.category !== undefined) {
			updateFields.push('category = ?')
			values.push(updates.category)
		}
		if (updates.reward !== undefined) {
			updateFields.push('reward = ?')
			values.push(updates.reward)
		}
		if (updates.status !== undefined) {
			updateFields.push('status = ?')
			values.push(updates.status)
		}
		if (updates.claimedBy !== undefined) {
			updateFields.push('claimedBy = ?')
			values.push(updates.claimedBy)
		}
		if (updates.submissions !== undefined) {
			updateFields.push('submissions = ?')
			values.push(taskFields['submissions'].encode!(updates.submissions))
		}
		if (updates.tags !== undefined) {
			updateFields.push('tags = ?')
			values.push(JSON.stringify(updates.tags))
		}

		if (updateFields.length === 0) {
			return existingTask
		}

		updateFields.push('updatedAt = CURRENT_TIMESTAMP')
		values.push(id)

		const stmt = this.db.prepare(`
			UPDATE tasks SET ${updateFields.join(', ')} WHERE id = ?
		`)
		
		stmt.run(...values)
		
		return await this.getTaskById(id) as Task
	}

	async claimTask(taskId: TaskId, userId: UserId): Promise<Task> {
		const task = await this.getTaskById(taskId)

	console.log("Claiming task:", taskId, "by user:", userId)

		if (!task) {
			console.log("Task not found")
			throw new Error('Task not found')
		}
		
		if (task.status !== 'Active') {
			console.log("Task is not available for claiming")
			throw new Error('Task is not available for claiming')
		}
		
		if (task.claimedBy) {
			console.log("Task is already claimed")
			throw new Error('Task is already claimed')
		}

		return await this.updateTask(taskId, {
			status: 'Claimed',
			claimedBy: userId
		})
	}

	async unclaimTask(taskId: TaskId, userId: UserId): Promise<Task> {
		const task = await this.getTaskById(taskId)

		console.log("Unclaiming task:", taskId, "by user:", userId)

		if (!task) {
			throw new Error('Task not found')
		}
		
		if (task.status !== 'Claimed' || task.claimedBy !== userId) {
			throw new Error('Only the person who claimed the task can unclaim it')
		}

		return await this.updateTask(taskId, {
			status: 'Active',
			claimedBy: null
		})
	}

	async submitProof(taskId: TaskId, proof: string, userId: UserId): Promise<Task> {

		console.log("Submitting proof for taskId:", taskId, "by user:", userId)

		const task = await this.getTaskById(taskId)
		if (!task) {
			throw new Error('Task not found')
		}
		
		if (task.claimedBy !== userId) {
			throw new Error('Only the person who claimed the task can submit proof')
		}
		
		if (task.status !== 'Claimed') {
			throw new Error('Task must be claimed before submitting proof')
		}

		return await this.updateTask(taskId, {
			status: 'Pending',
			submissions: [...(task.submissions || []), {
				data: proof,
				submitterId: userId,
				submissionTime: new Date().toISOString(),
			}]
		})
	}

	async reviewTask(
		taskId: TaskId,
		submitterId: UserId,
		reviewerId: UserId,
		approve: boolean,
		note?: TaskSubmission['reviewerComment']
	): Promise<Task> {
		const task = await this.getTaskById(taskId)

		if (!task) throw new Error('Task not found')
		if (task.createdBy !== reviewerId) throw new Error('Only the task creator can approve submissions')
		if (task.status !== 'Pending') throw new Error('Task must have submitted proof before approval')

		const submission = task.submissions?.find(s => s.submitterId === submitterId)
		if (!submission) throw new Error(`Submission by ${submitterId} not found for taskId ${taskId}`)

		const newStatus: Task['status'] = approve ? 'Completed' : 'Claimed';

		return await this.updateTask(taskId, {
			status: newStatus,
			submissions: [...(task.submissions?.filter(s => s.submitterId !== submitterId) || []), {
				...submission,
				status: approve ? 'Approved' : 'Rejected',
				reviewTime: new Date().toISOString(),
				reviewedBy: reviewerId,
				reviewerComment: note
			}] 
		})
	}

	async getTasksByUser(userId: UserId): Promise<Task[]> {
		const stmt = this.db.prepare(`
			SELECT 
				id, title, category, reward, complexity,
				validationType, instructions, slots, deadline,
				status, createdBy, claimedBy,
				submissions, tags, isLearningTask,
				organizationId, createdAt
			FROM tasks 
			WHERE createdBy = ? OR claimedBy = ?
			ORDER BY createdAt DESC
		`)
		
		const rows = stmt.all(userId, userId) as any[]
		return rows.map(row => ({
			...row,
			tags: row.tags ? JSON.parse(row.tags) : [],
			isLearningTask: Boolean(row.isLearningTask)
		}))
	}

	private isValidStatusTransition(currentStatus: Task['status'], newStatus: Task['status']): boolean {
		const validTransitions: Record<string, string[]> = {
			'Active': ['Claimed'],
			'Claimed': ['Pending', 'Active'], // can unclaim
			'Pending': ['Completed', 'Claimed'], // can reject
			'Completed': [], // final state
		}
		
		return validTransitions[currentStatus]?.includes(newStatus) || false
	}
}
