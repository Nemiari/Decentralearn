import User from "@/types/data/User"
import { UserBadgeData } from "@/types/data/User"

/**
 * Similar to an achievement system, UserBadge represents a badge that can be earned by users based on certain criteria.
 * Each badge has a name, an icon, a description, and a function to determine if the user has earned it.
 */
const badges: Record<string, UserBadgeData> = {
	early_adopter: { name: "Early Adopter", icon: "🌟",
		description: "One of the first users on the platform",
		hasEarned: () => true,
	},
	// task_master: { name: "Task Master", icon: "🏆",
	// 	description: "Completed more than 10 tasks",
	// 	hasEarned: (user: User) => (user.tasksCompleted || 0) > 10,
	// },
	// high_earner: { name: "High Earner", icon: "💎",
	// 	description: "Earned more than 50 cUSD",
	// 	hasEarned: (user: User) => (user.totalEarned || 0) > 50,
	// },
	// consistent: { name: "Consistent", icon: "🔥",
	// 	description: "Consistently completing tasks",
	// 	hasEarned: (user: User) => (user.tasksCompleted || 0) > 5,
	// },
};

export default badges