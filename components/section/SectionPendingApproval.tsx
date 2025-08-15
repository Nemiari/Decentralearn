import { Icon } from "semantic-ui-react";
import { useTasks } from "../providers/data";
import TaskCard from "../ui/TaskCard";

export default function PendingTasks({}) {
	const { isLoading, tasks } = useTasks();
	return (
		<div>
			{isLoading && <p><Icon loading /> Loading Tasks...</p>}
			{Object.values(tasks)
				.filter(task => task.status === "Pending")
				.map(task => ( <TaskCard compact key={task.id} task={task} /> ))
			}
			{/* {Object.keys(tasks).length === 0 && (
				<p className="text-center text-gray-500">No pending tasks at the moment.</p>
			)} */}
		</div>
	)
}
