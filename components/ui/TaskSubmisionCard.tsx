"use client";
import Task, { TaskSubmission } from "@/types/data/Task";
import { TaskActions } from "./TaskActions";

interface TaskSubmissionCardProps {
	taskId: Task['id']
	data: TaskSubmission
	displayOnly?: boolean
	DEBUG?: boolean
}
export const TaskSubmissionCard = ({ taskId, data, ...props }: TaskSubmissionCardProps) => {
	return (<div className="theme-card">
		<div>
			<h3 className="text-lg font-mono mb-0">{data.submitterId}</h3>
			<span className="text-foreground-faded">
				({new Date(data.submissionTime).toLocaleString()})
			</span>
		</div>
		{props.DEBUG && <>
			<pre className="text-xs">{JSON.stringify(data, null, 2)}</pre>
		</>}
		<hr />
		<div className="">{data.data}</div>
		{(!props.displayOnly && !data.reviewedBy) && <div className="flex gap-2 mt-3 justify-end">
			<TaskActions taskId={taskId} actions={["Approve", "Reject"]} />
		</div>}
	</div>);
};
