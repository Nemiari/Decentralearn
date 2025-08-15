"use client"
import { type ReactNode } from "react"
import { AuthProvider } from "./auth-provider"
import { TaskProvider } from "./task-provider"
// import { OrganizationProvider } from "./organization-provider"
// import { ContentProvider } from "./content-provider"

export function AppProviders({ children }: { children: ReactNode }) {
	return (
		<AuthProvider>
			<TaskProvider>
				{children}
			</TaskProvider>
		</AuthProvider>
	)
}

// Re-export all the individual hooks for convenience
export { useAuth } from "./auth-provider"
export { useTasks } from "./task-provider"
export { useModal } from "../modal-provider"
// export { useOrganizations } from "./organization-provider"
// export { useContent } from "./content-provider"
