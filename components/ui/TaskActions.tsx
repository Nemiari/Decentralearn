"use client";
import Task, { TaskAction } from "@/types/data/Task";
// import SubmitTaskModal from "../modals/SubmitTaskModal";
import TaskSubmissionModal from "@/components/modals/TaskSubmissionModal";
import { useTasks } from "../providers/data";
import { useModal } from "../providers/modal-provider";

interface TaskActionData {
	display: string;
	onClick: () => void;
	disabled?: boolean;
	className?: string;
}
interface TaskActionsProps {
	taskId: Task['id'];
	actions: TaskAction[];
	actionOverrides?: Partial<Record<TaskAction, Partial<TaskActionData>>>;
}
export function TaskActions({ taskId, actions, actionOverrides }: TaskActionsProps) {
	if (actions.length === 0) return null;

	const { isLoading, claimTask, unclaimTask, submitTask, reviewTask, refresh } = useTasks();
	const { openModal } = useModal();
	const actionData: Record<TaskAction, TaskActionData> = {
		Claim: {
			display: "Claim",
			onClick: async () => { await claimTask(taskId); },
			...actionOverrides?.Claim,
		},
		Unclaim: {
			display: "Unclaim", className: 'destructive-faded',
			onClick: async () => { await unclaimTask(taskId); },
			...actionOverrides?.Unclaim,
		},
		Submit: {
			display: "Submit",
			// onClick: () => openModal(<SubmitTaskModal taskId={taskId} />),
			onClick: () => openModal(<TaskSubmissionModal 
				taskId={taskId}
				onSubmit={(taskId: Task['id'], proof: string) => {
					console.log('Task submitted:', { taskId, proof });
					submitTask(taskId, proof);
					refresh(taskId); // Refresh task data after submission
				}}
			/>),
			...actionOverrides?.Submit,
		},
		Approve: {
			display: "Approve",
			onClick: () => {reviewTask(taskId, true);},
			...actionOverrides?.Approve,
		},
		Reject: {
			display: "Reject", className: 'destructive',
			onClick: () => {reviewTask(taskId, false);},
			...actionOverrides?.Reject,
		},
		Deactivate: {
			display: "Deactivate",
			onClick: () => openModal(<>Deactivate Task</>),
			...actionOverrides?.Deactivate,
		},
	};

	async function handleAction(action: TaskAction) {
		actionData[action].onClick();
		await refresh(taskId);
	}
	return (<> {actions.map(action => (!actionData[action].disabled &&
		<button key={action} onClick={() => handleAction(action)}
			className={actionData[action].className || 'accent-positive'}
			disabled={isLoading}>
			{actionData[action].display}
		</button>
	))} </>);
}
