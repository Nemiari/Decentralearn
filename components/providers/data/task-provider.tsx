"use client"
import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import Task, { TaskOptions } from "@/types/data/Task"
import { TaskClientService } from "@/lib/client/services"

import { useAuth } from "./auth-provider"

interface TaskContextType {
	/** @deprecated */
	_tasks: Task[]
	tasks: Record<Task["id"], Task>
	isLoading: boolean
	createTask:  (task: TaskOptions) => Promise<void>
	claimTask:   (taskId: Task["id"]) => Promise<void>
	unclaimTask: (taskId: Task["id"]) => Promise<void>
	submitTask:  (taskId: Task["id"], proof: string, submissionData?: any) => Promise<void>
	reviewTask:  (taskId: Task["id"], approve: boolean, note?: string) => Promise<void>
	deleteTask:  (taskId: Task["id"]) => Promise<void>
	refresh:     (taskId?: Task["id"]) => Promise<void>
}

const TaskContext = createContext<TaskContextType | undefined>(undefined)

export function TaskProvider({ children }: { children: ReactNode }) {
	/** @deprecated */
	const [_tasks, _setTasks] = useState<TaskContextType["_tasks"]>([])

	const [tasks, __setTasks] = useState<TaskContextType["tasks"]>({})
	const [isLoading, setIsLoading] = useState(false)
	const { user } = useAuth()

	const setTasks = (newTasks: TaskContextType["tasks"]) => {
		__setTasks(newTasks)
		_setTasks(Object.values(newTasks).filter(Boolean) as TaskContextType["_tasks"])
	}

	const refreshTask = async (taskId: Task["id"]) => {
		try {
			const task = await TaskClientService.getTask(taskId)
			if (task) setTasks({ ...tasks, [task.id]: task })
			else throw new Error(`Task not found`)
		} catch (error) {
			console.error(`Failed to fetch task with id ${taskId}:`, error)
		}
	}

	const refreshTasks = async () => {
		try {
			const allTasks = await TaskClientService.getTasks()
			setTasks(allTasks)
		} catch (error) {
			console.error('Failed to fetch tasks:', error)
		}
	}

	const refresh = async (taskId?: Task["id"]) => {
		if (isLoading) return; // Prevent multiple refreshes
		setIsLoading(true);
		try {
			if (taskId) await refreshTask(taskId)
			else await refreshTasks()
		} finally {
			setIsLoading(false);
		}
	}

	useEffect(() => { refreshTasks() }, [])

	const createTask = async (taskData: TaskOptions) => {
		if (!user) throw new Error('User must be logged in to create tasks')
		
		try {
			const task = await TaskClientService.createTask(taskData, user.address)
			setTasks({ ...tasks, [task.id]: task })
		} catch (error) {
			console.error('Failed to create task:', error)
			throw error
		}
	}

	const claimTask = async (taskId: Task["id"]) => {
		if (!user) throw new Error('User must be logged in to claim tasks')
		
		try {
			const task = await TaskClientService.claimTask(taskId, user.address)
			setTasks({ ...tasks, [task.id]: task })
		} catch (error) {
			console.error('Failed to claim task:', error)
			throw error
		}
	}

	const unclaimTask = async (taskId: Task["id"]) => {
		if (!user) throw new Error('User must be logged in to unclaim tasks')
		
		try {
			const task = await TaskClientService.unclaimTask(taskId, user.address)
			setTasks({ ...tasks, [task.id]: task })
		} catch (error) {
			console.error('Failed to unclaim task:', error)
			throw error
		}
	}

	const submitTask = async (taskId: Task["id"], proof: string) => {
		if (!user) throw new Error('User must be logged in to submit tasks')

		try {
			const task = await TaskClientService.submitTask(taskId, user.address, proof)
			setTasks({ ...tasks, [task.id]: task })
		} catch (error) {
			console.error('Failed to submit task:', error)
			throw error
		}
	}

	const reviewTask = async (taskId: Task["id"], approve: boolean, note?: string) => {
		if (!user) throw new Error('User must be logged in to review tasks')
		if (!tasks[taskId]) throw new Error('Task not found')
		if (!tasks[taskId].claimedBy) throw new Error('Task claimant not found')

		try {
			const task = await TaskClientService.reviewTask(taskId,
				tasks[taskId].claimedBy, // will need changing once we implement slots
				user.address,
				approve, note)
			setTasks({ ...tasks, [task.id]: task })
		} catch (error) {
			console.error('Failed to review task:', error)
			throw error
		}
	}

	const deleteTask = async (taskId: Task["id"]) => {
		if (!user) throw new Error('User must be logged in to delete tasks')
		
		try {
			await TaskClientService.deleteTask(taskId, user.address)
			setTasks(Object.fromEntries(Object.entries(tasks).filter(([id]) => id !== taskId)))
		} catch (error) {
			console.error('Failed to delete task:', error)
			throw error
		}
	}

	return (
		<TaskContext.Provider
			value={{
				_tasks,
				tasks,
				isLoading,
				createTask,
				claimTask,
				submitTask,
				reviewTask,
				deleteTask,
				unclaimTask,
				refresh,
			}}
		>
			{children}
		</TaskContext.Provider>
	)
}

export const useTasks = () => {
	const context = useContext(TaskContext)
	if (context === undefined) {
		throw new Error("useTasks must be used within a TaskProvider")
	}
	return context
}
