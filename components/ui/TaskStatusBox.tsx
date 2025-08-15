"use client"
import { useCallback } from "react";
import { Icon } from "semantic-ui-react";

import Task, { TaskAction } from "@/types/data/Task";
import { useAuth, useTasks } from "@/components/providers/data";
import { TaskActions } from "./TaskActions";


type TaskStates = { [key: string]: { text: string, actions: TaskAction[]; loading?: boolean } };
const states: TaskStates = {
	UNKNOWN: { text: 'UNKNOWN TASK STATE. THIS IS LIKELY A BUG', actions: [] },
	claiming: { text: 'Claiming task...', actions: [], loading: true },
	unclaiming: { text: 'Unclaiming task...', actions: [], loading: true },

	active_available: { text: 'This task is open for claiming', actions: ["Claim"] },
	claimed_mine: { text: 'You have claimed this task. Submit your work for approval', actions: ["Unclaim", "Submit"] },
	claimed_other: { text: 'There are currently no more claimable slots on this task', actions: [] },
	pending_approval: { text: 'This task is pending approval', actions: ["Approve"] },
	completed_mine: { text: 'You completed this task', actions: [] },
	completed_other: { text: 'This task has been completed', actions: [] },
} as const;
type TaskState = keyof typeof states;


export default function TaskStatusBox({ taskId }: { taskId: Task['id'] }) {
	const { user } = useAuth();
	const { isLoading, tasks } = useTasks();
	if (!user || !tasks[taskId]) return null;
		
	// Always compute status from task and user
	let taskState: TaskState = "UNKNOWN";
	const computeState = useCallback((): TaskState => {
		if (isLoading && taskState === "Claim") return "claiming";
		if (isLoading && taskState === "Unclaim") return "unclaiming";
		if (tasks[taskId].status === "Completed") {
			if (tasks[taskId].claimedBy === user.address) return "completed_mine";
			return "completed_other";
		}
		if (tasks[taskId].status === "Claimed") {
			if (tasks[taskId].claimedBy === user.address) return "claimed_mine";
			return "claimed_other";
		}
		if (tasks[taskId].status === "Pending") return "pending_approval";
		if (tasks[taskId].status === "Active" && tasks[taskId].slots > 0) return "active_available";
		return "UNKNOWN";
	}, [tasks[taskId], user, isLoading]);
	
	taskState = computeState();
	let availableActions = states[taskState].actions as TaskAction[];

	availableActions = availableActions.filter(action => {
		if (action === "Approve" || action === "Reject") return false;
		return true;
	});

	return (
		<div className="card">
			<div className="flex justify-between items-center gap-3">
				<h3 className="flex-1">
					{isLoading && <Icon name="spinner" loading />}
					{states[taskState].text}
				</h3>
				<div className="flex flex-col gap-2">
					<TaskActions taskId={taskId} actions={availableActions} />
				</div>
			</div>
		</div>
	);
}

