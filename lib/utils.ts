import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

// FUNCTIONS ========================================================================

/** Merge Tailwind classes */
export function cn(...inputs: ClassValue[]) {
	return twMerge(clsx(inputs))
}

/** Format a date as "time ago" */
export function getTimeAgo(dateString: string): string {
	const date = new Date(dateString)
	const now = new Date()
	const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60))

	if (diffInHours < 24) {
		return `${diffInHours}h ago`
	} else {
		const diffInDays = Math.floor(diffInHours / 24)
		return `${diffInDays}d ago`
	}
}

/** Send data from the client to the server for debugging */
export function LOG_TO_SERVER(message: any) {
	fetch('/api/DEBUG', {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({ message }),
	})
}

/** Truncate a wallet address for display */
export function truncateAddress(address: string, length = 6): string {
	if (!address || address.length <= length * 2) return address
	return `${address.slice(0, length)}...${address.slice(-length)}`
}


// TYPES ============================================================================

/** Flattens a type intersection to make it easier for intelisense */
export type Prettify<T> = { [K in keyof T]: T[K] } & {};

/** Represents a state machine, defining which actions can be taken in each state */
export type StateMachine<State extends string, Action extends string> = {
	initial: State;
	states: {
		[state in State]?: {
			[action in Action]?: State;
		};
	};
}