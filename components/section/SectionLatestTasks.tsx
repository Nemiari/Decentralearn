"use client"
import { useTasks } from "../providers/data"
import TaskCard from "../ui/TaskCard"

interface SectionLatestTasksProps {
	numItems: number
	refresh?: boolean
	availableOnly?: boolean
}

export default function SectionLatestTasks({ numItems, availableOnly }: SectionLatestTasksProps) {
	let { _tasks: tasks } = useTasks()

	if (availableOnly) {
		tasks = tasks.filter(task => task.status === "Active" && task.slots > 0)
	}


	return (
		<div className="grid gap-3 md:gap-4 lg:grid-cols-2">
			{tasks.slice(0, numItems).map((task) => {
				return (<TaskCard key={task.id} task={task} className="hover:raised"/>)
			})}
		</div>
	)
}
