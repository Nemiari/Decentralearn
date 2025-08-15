"use client"
import Task, { TaskSubmission } from "@/types/data/Task";
import TaskStatusBox from "@/components/ui/TaskStatusBox";
import { useTasks } from "../providers/data";
import { TaskSubmissionCard } from "../ui/TaskSubmisionCard";

interface TaskViewModalProps {
	taskId: Task['id']
}

export function TaskViewModal({ taskId }: TaskViewModalProps) {
	const { tasks, isLoading } = useTasks();
	// const task = tasks[taskId];
	if (!tasks[taskId]) {
		return <div className="p-4">Task with ID ({taskId}) not found</div>;
	}

	console.log("Viewing task", tasks[taskId])

	let submissions = tasks[taskId].submissions
	if (!submissions || !Array.isArray(submissions) || submissions.length === 0)
		submissions = null

	return (<>
		<h1>{tasks[taskId].title}</h1>
		<TaskStatusBox taskId={taskId} />
		<p className="mb-4 text-gray-700">{tasks[taskId].instructions}</p>
		<hr />
		{tasks[taskId].submissions && tasks[taskId].submissions.length > 0 && (
			<div className="mt-4">
				<h2 className="text-xl font-semibold mb-2">Submissions</h2>
				{!submissions ? <div>No submissions yet.</div> :
					(submissions.map((data, index) => <TaskSubmissionCard DEBUG key={index}
						taskId={taskId}
						data={data}
					/>))
				}
			</div>
		)}
		<hr />
		<div className="flex flex-col gap-2 text-gray-600">
			<div><strong>Category:</strong> {tasks[taskId].category}</div>
			<div><strong>Reward:</strong> {tasks[taskId].reward} cUSD</div>
			<div><strong>Complexity:</strong> {tasks[taskId].complexity}</div>
			<div><strong>Validation Type:</strong> {tasks[taskId].validationType}</div>
			<div><strong>Status:</strong> {tasks[taskId].status}</div>
			{tasks[taskId].deadline && <div><strong>Deadline:</strong> {new Date(tasks[taskId].deadline).toLocaleDateString()}</div>}
			<div><strong>Slots:</strong> {tasks[taskId].slots}</div>
			{tasks[taskId].tags.length > 0 && <div><strong>Tags:</strong> {tasks[taskId].tags.join(", ")}</div>}
		</div>
	</>)
}
