"use client"
import React from "react"
import { cn, getTimeAgo } from "@/lib/utils"
import Task, { taskActions } from "@/types/data/Task"
import { useAuth, useModal } from "../providers/data"
import { TaskViewModal } from "@/components/modals/TaskViewModal"
import { TaskActions } from "./TaskActions"
import { TaskAction, taskStatusStateMachine } from "@/types/data/Task"
import { UserId } from "@/types/data/User"
import { useApp } from "../providers/data/app-provider"

/** Actions that should not be available from card view */
const cardHiddenActions: readonly TaskAction[] = ["Deactivate", "Approve", "Reject", "Unclaim"];

interface TaskCardProps {
	task: Task
	className?: string
	children?: React.ReactNode
	/** Do not show action buttons */
	displayOnly?: boolean;
	/** Clicking on the card opens the task details modal */
	compact?: boolean; // Compact variant
	noDecoration?: boolean;
	omit?: Set<string>; // Omit specific fields from display
	minimal?: boolean; // Simple variant for minimal display
	fullInstructions?: boolean; // Show full instructions
}

export default function TaskCard({ task, className, omit, ...props }: TaskCardProps) {
	const { user } = useAuth();
	const { openModal } = useModal();

	const isClaimant = user?.address === task.claimedBy
	const isIssuer = user?.address === task.createdBy
	const isFull = task.slots <= (task.claimedBy ? 1 : 0);

	// const isLate = task.deadline ? new Date(task.deadline) < new Date() : false

	const onViewTask = (taskId: string) => {
		openModal(<TaskViewModal taskId={taskId} />)
	}

	const availableActions = taskActions.filter((action) => {
		if (!user) return false; // No actions if not logged in
		if (cardHiddenActions.includes(action)) return false;

		// Check if the action is valid for the current task status
		if (!taskStatusStateMachine.states[task.status]?.[action]) return false;

		if (action === "Submit" && !isClaimant) return false;
		return true;
	});

	return (
		<div className={cn('card-task', (!props.noDecoration && `
			${task.status === "Pending" && (isClaimant ? "highlighted accented" : "")}
			${task.status === "Pending" && (isIssuer ? "accented" : "")}
			${task.status === "Claimed" && (isClaimant ? "highlighted-positive accented-positive" : "faded")}
			${task.status === "Completed" && `faded ${isClaimant && "accented-positive"}`}
		`),
		(props.noDecoration && 'bg-transparent'),
		className)} >
			<div className="flex justify-between items-start mb-2" >
				<div onClick={(e) => {if (!props.displayOnly) onViewTask(task.id)}}
					className={`flex-1 ${!props.displayOnly && "cursor-pointer"}`}
				>
					{props.children ? props.children : (<>
						<TaskCard.Title title={task.title} />
						<TaskCard.Description description={task.instructions}
							lineClamp={props.fullInstructions ? 0 : 2}
						/>
						{!props.minimal && <div className="flex items-center gap-3 text-responsive-xs text-gray-500 mb-2 flex-wrap">
							{!omit?.has("reward") && <TaskCard.Reward rewardAmount={task.reward} />}
							{!omit?.has("slots")  && <TaskCard.Slots slots={task.slots} occupied={task.claimedBy ? 1 : 0} />}
							{!omit?.has("issued") && <TaskCard.IssuedDate date={task.createdAt} />}
							{!omit?.has("status") && <TaskCard.StatusIndicator status={task.status} isIssuer={isIssuer} />}
						</div>}
						{!omit?.has("issuer") && <TaskCard.Issuer issuerId={task.createdBy} />}
					</>)}
				</div>
				{!props.displayOnly && <div className="flex flex-col gap-2">
					<TaskActions taskId={task.id} actions={availableActions} />
				</div>}
			</div>
		</div>
	)
}

TaskCard.Title = ({ title }: { title: string }) => {
	return ( <h3 className="font-bold mb-1">{title}</h3> )
}

TaskCard.Description = ({ description, lineClamp = 2 }: { description: string, lineClamp?: number }) => {
	return ( <p className={`text-sm text-gray-700
		${lineClamp > 0 ? `line-clamp-${lineClamp}` : ""}
	`}>{description}</p> )
}

TaskCard.Reward = ({ rewardAmount, currency = "cUSD" }: { rewardAmount: number, currency?: string }) => {
	return ( <span>💰 {rewardAmount} {currency}</span> )
}

TaskCard.Slots = ({ slots, occupied = 0 }: { slots: number, occupied: number }) => {
	if (slots - occupied <= 0) return <span className="text-accent-negative">❌ Full</span>;
	else return ( <span>👥 {occupied && `${occupied}/`}{slots} slots</span> )
}

TaskCard.IssuedDate = ({ date }: { date: string }) => {
	const timeAgo = getTimeAgo(date);
	return <span>⏰ {timeAgo}</span>;
}

TaskCard.StatusIndicator = ({ status, isIssuer = false }: { status: Task["status"], isIssuer?: boolean }) => {
	return (
		<span className={`px-2 py-1 rounded
			${status === "Active" ? "bg-accent-positive text-accent-positive-fg" : (
				(status === "Pending" && isIssuer) ? "bg-accent text-accent-fg" :
				"bg-amber-100"
			)}
		`}>
			{status}
		</span>
	);
}

TaskCard.Issuer = ({ issuerId }: { issuerId: UserId }) => {
	// const { getUserProfile } = useApp();
	// const profile = await getUserProfile(issuerId);
	// const profile = {};
	return (
		<span className="text-responsive-xs text-gray-500">
			Issued by <span className="font-mono">{issuerId}</span>
		</span>
	);
}