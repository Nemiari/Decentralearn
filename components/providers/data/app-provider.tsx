"use client"
import { createContext, ReactNode, useContext, useState } from "react"

// Combine all the individual hooks for backwards compat.
import { useAuth, useTasks } from "./index"
import User, { UserId, UserProfile } from "@/types/data/User"
import Task from "@/types/data/Task"
import { ethereum } from "@/lib/client"
import { getUser } from "@/lib/client/services/user-service"

const DEV_FLAGS = {
	debug: false,
	demo_mode: false,
	forceMinipay: false,
	admin_mode: false,
	indev: true,
}

interface AppContextType {
	// Development flags
	DEV: typeof DEV_FLAGS
	minipay: boolean

	// Auth (Everything here is deprecated, use `useAuth` instead)
	user: User | null
	connectWallet: (walletType: string) => Promise<void>
	logout: () => void
	
	// Tasks (Everything here is deprecated, use `useTasks` instead)
	tasks: Task[]
	createTask: (task: Omit<Task, "id" | "createdBy" | "status" | "createdAt">) => Promise<void>
	submitTask: (taskId: string, proof: string, submissionData?: any) => Promise<void>
	claimTask: (taskId: string) => Promise<void>
	approveTask: (taskId: string) => Promise<void>
	deleteTask: (taskId: string) => Promise<void>
	refreshTasks: () => Promise<void>

	// Users
	users: Record<UserId, UserProfile>,
	getUserProfile: (id: UserId) => Promise<UserProfile>
}

const AppContext = createContext<AppContextType | undefined>(undefined)
export function AppProvider({ children }: { children: ReactNode }) {
	const { user, connectWallet, logout } = useAuth()
	const tasks = useTasks()
	const [DEV, SET_DEV] = useState(DEV_FLAGS)

	const [isLoadingUsers, setIsLoadingUsers] = useState(false);
	const [users, setUsers] = useState<Record<UserId, UserProfile>>(() => {
		if (user) return { [user.address]: user.profile || {} }
		return {}
	})

	const getUserProfile = async (id: UserId): Promise<UserProfile> => {
		try {
			if (users[id]) return users[id];
			setIsLoadingUsers(true);
			const profile = (await getUser(id))?.profile;
			if (profile) {
				setUsers(prev => ({ ...prev, [id]: profile }));
				return profile;
			}
			else throw new Error(`User not found`);
		} catch (error) {
			console.error(`Failed to fetch user profile for ${id}:`, error);
			return {};
		} finally {
			setIsLoadingUsers(false);
		}
	}

	return ( <AppContext.Provider value={{
		DEV,
		minipay: DEV.forceMinipay || ethereum?.isMiniPay,

		// Auth
		/** @deprecated Use `useTasks` instead */
		user,
		/** @deprecated Use `useTasks` instead */
		connectWallet,
		/** @deprecated Use `useTasks` instead */
		logout,

		// Tasks
		/** @deprecated Use `useTasks` instead */
		tasks: tasks._tasks,
		/** @deprecated Use `useTasks` instead */
		createTask: tasks.createTask,
		/** @deprecated Use `useTasks` instead */
		claimTask: tasks.claimTask,
		/** @deprecated Use `useTasks` instead */
		submitTask: tasks.submitTask,
		/** @deprecated Use `useTasks` instead */
		approveTask: tasks.reviewTask,
		/** @deprecated Use `useTasks` instead */
		deleteTask: tasks.deleteTask,
		/** @deprecated Use `useTasks` instead */
		refreshTasks: tasks.refresh,

		// Users
		users,
		getUserProfile,
	}}> {children} </AppContext.Provider> )
}

export const useApp = () => {
	const context = useContext(AppContext)
	if (!context) {
		throw new Error("useApp must be used within an AppProvider")
	}
	return context
}


