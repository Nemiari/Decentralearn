import { useTasks } from '@/components/providers/data';
import Task from '@/types/data/Task'
import User from '@/types/data/User';

const baseUrl = '/api/tasks'

export async function getTasks(limit?: number, filters?: { organizationId?: string; userId?: string }): Promise<Record<Task["id"], Task>> {
	try {
		const params = new URLSearchParams()
		if (filters?.organizationId) params.set('organizationId', filters.organizationId)
		if (filters?.userId) params.set('userId', filters.userId)
		if (limit) params.set('limit', limit.toString())

		const url = params.toString() ? `${baseUrl}?${params}` : baseUrl
		const response = await fetch(url)
		
		if (!response.ok) throw new Error('Failed to fetch tasks')

		const tasks: Task[] = await response.json()
		return Object.fromEntries(tasks.map(task => [task.id, task]))
	}
	catch (error) {
		console.error('Failed to fetch tasks:', error)
		return {}
	}
}

export async function getTask(id: string): Promise<Task | null> {
	try {
		const response = await fetch(`${baseUrl}/${id}`)
		if (response.status === 404) return null
		if (!response.ok) throw new Error('Failed to fetch task')
		return await response.json()
	}
	catch (error) {
		console.error('Failed to fetch task:', error)
		return null
	}
}

export async function createTask(taskData: Omit<Task, "id" | "createdBy" | "status" | "createdAt">, createdBy: string): Promise<Task> {
	try {
		const response = await fetch(baseUrl, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ ...taskData, createdBy })
		})
		
		if (!response.ok) {
			const error = await response.json()
			throw new Error(error.details || error.error || 'Failed to create task')
		}
		
		return await response.json()
	} catch (error) {
		console.error('Failed to create task:', error)
		throw error
	}
}

export async function claimTask(taskId: string, userAddress: string): Promise<Task> {
	try {
		const response = await fetch(`${baseUrl}/${taskId}`, {
			method: 'PUT',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ 
				action: 'claim', 
				userAddress 
			})
		})
		
		if (!response.ok) {
			const error = await response.json()
			throw new Error(error.details || error.error || 'Failed to claim task')
		}
		
		return await response.json()
	} catch (error) {
		console.error('Failed to claim task:', error)
		throw error
	}
}

export async function unclaimTask(taskId: string, userAddress: string): Promise<Task> {
	try {
		const response = await fetch(`${baseUrl}/${taskId}`, {
			method: 'PUT',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ 
				action: 'unclaim', 
				userAddress 
			})
		})
		
		if (!response.ok) {
			const error = await response.json()
			throw new Error(error.details || error.error || 'Failed to unclaim task')
		}
		
		return await response.json()
	} catch (error) {
		console.error('Failed to unclaim task:', error)
		throw error
	}
}

export async function submitTask(taskId: Task["id"], userAddress: User["address"], proof: string): Promise<Task> {
	try {
		const response = await fetch(`${baseUrl}/${taskId}`, {
			method: 'PUT',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ 
				action: 'submit', 
				userAddress,
				proof
			})
		})
		
		if (!response.ok) {
			const error = await response.json()
			throw new Error(error.details || error.error || 'Failed to submit task')
		}
		
		return await response.json()
	} catch (error) {
		console.error('Failed to submit task:', error)
		throw error
	}
}

export async function reviewTask(
	taskId: Task['id'],
	submitter: User['address'],
	reviewer: User['address'],
	approve: boolean,
	note?: string
): Promise<Task> {
	try {
		const response = await fetch(`${baseUrl}/${taskId}`, {
			method: 'PUT',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ 
				action: 'review',
				submitter,
				reviewer,
				approve,
				note
			})
		})
		
		if (!response.ok) {
			const error = await response.json()
			throw new Error(error.details || error.error || 'Failed to approve task')
		}
		
		return await response.json()
	} catch (error) {
		console.error('Failed to approve task:', error)
		throw error
	}
}

export async function deleteTask(taskId: string, userAddress: string): Promise<void> {
	try {
		const response = await fetch(`${baseUrl}/${taskId}?userAddress=${userAddress}`, {
			method: 'DELETE'
		})
		
		if (!response.ok) {
			const error = await response.json()
			throw new Error(error.details || error.error || 'Failed to delete task')
		}
	} catch (error) {
		console.error('Failed to delete task:', error)
		throw error
	}
}

/** @deprecated import individual functions instead */
export class TaskService {
	getTasks = getTasks
	getTask = getTask
	createTask = createTask
	claimTask = claimTask
	unclaimTask = unclaimTask
	submitTask = submitTask
	approveTask = reviewTask
	deleteTask = deleteTask
}
