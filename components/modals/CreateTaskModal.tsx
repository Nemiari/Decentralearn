"use client"
import type React from "react"

// TODO: Refactor
// TODO: Modal should not close on click outside

import { useState } from "react"
import { useApp } from "@/components/providers/data/app-provider"
import { createTask } from "@/lib/client/services/task-service"
import Task, {
	taskCategoriesVisible,
	taskComplexities,
	taskStatuses,
	taskValidationTypes
} from "@/types/data/Task"
import TaskCard from "../ui/TaskCard"
import { toast } from "sonner"

interface CreateTaskModalProps {
	onClose: () => void
	onTaskCreated?: () => void
	taskPrefill?: Omit<Task, 'id' | 'status' | 'createdAt' | 'updatedAt' | 'createdBy'>
}

export default function CreateTaskModal({ onClose, onTaskCreated }: CreateTaskModalProps) {
	const { user } = useApp()
	const [taskData, setTaskData] = useState<NonNullable<CreateTaskModalProps['taskPrefill']>>({
		title: "",
		category: taskCategoriesVisible[0],
		reward: 0,
		complexity: taskComplexities[0],
		validationType: taskValidationTypes[0],
		instructions: "",
		slots: 1,
		deadline: "",
		tags: [] as Task['tags']
	})
	const [isSubmitting, setIsSubmitting] = useState(false)
	const [newTag, setNewTag] = useState("")
	const [deadline, setDeadline] = useState("")

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault()
		setIsSubmitting(true)

		try {
			// Prepare task data for API
			const taskPayload = {
				title: taskData.title,
				category: taskData.category,
				reward: taskData.reward,
				complexity: taskData.complexity,
				validationType: taskData.validationType,
				instructions: taskData.instructions,
				slots: taskData.slots,
				deadline: taskData.deadline || undefined,
				tags: taskData.tags,
				createdBy: user?.address,
				isLearningTask: false,
				organizationId: undefined,
			}

			// // Call API endpoint to create task
			// const response = await fetch("/api/tasks", {
			// 	method: "POST",
			// 	headers: { "Content-Type": "application/json" },
			// 	body: JSON.stringify(taskPayload),
			// })
			const response = await createTask(taskPayload, user?.address || "0xADMIN123456789");

			if (!response) toast.error("Failed to create task. Please try again.");

			// if (!response.ok) {
			// 	const errorData = await response.json()
			// 	throw new Error(errorData.error || "Failed to create task")
			// }

			// const newTask = await response.json()
			// console.log("Task created successfully:", newTask)

			// Call the callback to refresh the task list
			if (onTaskCreated) await onTaskCreated()

			// Close modal on success
			onClose()
		} catch (error) {
			console.error("Failed to create task:", error)
			// You might want to show an error message to the user here
			alert("Failed to create task. Please try again.")
		} finally {
			setIsSubmitting(false)
		}
	}

	const addTag = (newTag: Task["tags"][number]) => {
		if (newTag.trim() && !taskData.tags.includes(newTag.trim())) {
			setTaskData({
				...taskData,
				tags: [...taskData.tags, newTag.trim()],
			})
		}
		setNewTag("")
	}

	const removeTag = (tagToRemove: string) => {
		setTaskData({
			...taskData,
			tags: taskData.tags.filter((tag) => tag !== tagToRemove),
		})
	}

	const isFormValid = () => {
		return (
			taskData.title.trim() !== "" && taskData.instructions.trim() !== "" && taskData.reward > 0 && taskData.slots > 0
		)
	}

	return (
		<div className="bg-white w-full max-w-2xl">
			<div className="flex justify-between items-center mb-4">
				<h2 className="pixel-text text-lg">Create New Task</h2>
				<button
					onClick={onClose}
					className="pixel-border bg-red-300 px-3 py-2 hover:bg-red-400 transition-colors min-h-[44px] min-w-[44px]"
				>
					<span className="pixel-text">✕</span>
				</button>
			</div>

			<form onSubmit={handleSubmit} className="space-y-4">
				{/* Task Title */}
				<div>
					<label className="pixel-text text-sm mb-2 block">Task Title *</label>
					<input
						type="text"
						value={taskData.title}
						onChange={(e) => setTaskData({ ...taskData, title: e.target.value })}
						placeholder="Enter a clear, descriptive task title"
						className="pixel-input w-full"
						required
					/>
				</div>

				{/* Instructions */}
				<div>
					<label className="pixel-text text-sm mb-2 block">Task Instructions *</label>
					<textarea
						value={taskData.instructions}
						onChange={(e) => setTaskData({ ...taskData, instructions: e.target.value })}
						placeholder="Provide clear, detailed instructions for completing this task..."
						className="pixel-input w-full h-32 resize-none"
						required
					/>
					<p className="text-xs text-gray-600 mt-1">
						Be specific about requirements, deliverables, and success criteria.
					</p>
				</div>

				{/* Tags */}
				<div>
					<label className="pixel-text text-sm mb-2 block">Tags</label>
					<div className="flex gap-2 mb-2">
						<input
							type="text"
							value={newTag}
							onChange={(e) => setNewTag(e.target.value)}
							placeholder="Add a tag"
							className="pixel-input flex-1"
							onKeyUp={(e) => e.key === "Enter" && (e.preventDefault(), addTag(newTag))}
						/>
						<button type="button" onClick={() => addTag(newTag)} className="bg-green-soft text-white">
							Add
						</button>
					</div>
					<div className="flex flex-wrap gap-1">
						{taskData.tags.map((tag, index) => (
							<span
								key={index}
								className="pixel-border bg-gray-100 px-2 py-1 text-xs pixel-text flex items-center gap-1"
							>
								{tag}
								<button type="button" onClick={() => removeTag(tag)} className="text-red-500 hover:text-red-700">
									×
								</button>
							</span>
						))}
					</div>
				</div>

				<h2>Task Preview</h2>
				<TaskCard displayOnly task={{ ...taskData,
					id: "",
					createdAt: new Date().toISOString(),
					status: taskStatuses[0],
					createdBy: user?.address || "",
				}} />
				{/* <div className="pixel-border bg-blue-50 p-4">
					<h4 className="pixel-text text-sm font-bold mb-2">📋 Task Preview:</h4>
					<div className="space-y-2 text-xs">
						<div>
							<strong>Title:</strong> {taskData.title || "Task title will appear here"}
						</div>
						<div>
							<strong>Category:</strong> {taskData.category} | <strong>Complexity:</strong> {taskData.complexity}
						</div>
						<div>
							<strong>Reward:</strong> {taskData.reward} cUSD | <strong>Slots:</strong> {taskData.slots}
						</div>
						<div>
							<strong>Validation:</strong> {taskData.validationType}
						</div>
						{taskData.deadline && (
							<div>
								<strong>Deadline:</strong> {new Date(taskData.deadline).toLocaleDateString()}
							</div>
						)}
					</div>
				</div> */}

				{/* Category and Complexity */}
				<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
					<div>
						<label className="pixel-text text-sm mb-2 block">Category *</label>
						<select
							value={taskData.category}
							onChange={(e) =>
								setTaskData({
									...taskData,
									category: e.target.value as typeof taskData.category,
								})
							}
							className="pixel-input w-full"
						>
							<option value="Education">📚 Education</option>
							<option value="Research">🔍 Research</option>
							<option value="Other">📋 Other</option>
						</select>
					</div>

					<div>
						<label className="pixel-text text-sm mb-2 block">Complexity *</label>
						<select
							value={taskData.complexity}
							onChange={(e) => setTaskData({ ...taskData, complexity: e.target.value as "Low" | "Medium" | "High" })}
							className="pixel-input w-full"
						>
							<option value="Low">🟢 Low</option>
							<option value="Medium">🟡 Medium</option>
							<option value="High">🔴 High</option>
						</select>
					</div>
				</div>

				{/* Reward and Slots */}
				<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
					<div>
						<label className="pixel-text text-sm mb-2 block">Reward (cUSD) *</label>
						<input
							placeholder="0.1"
							type="number" step="0.01"
							value={taskData.reward}
							onChange={(e) => setTaskData({ ...taskData, reward: Number.parseFloat(e.target.value) || 0 })}
							min="0"
							className="pixel-input w-full"
							required
						/>
					</div>

					<div>
						<label className="pixel-text text-sm mb-2 block">Available Slots *</label>
						<input
							type="number"
							value={taskData.slots}
							onChange={(e) => setTaskData({ ...taskData, slots: Number.parseInt(e.target.value) || 1 })}
							min="1"
							max="100"
							className="pixel-input w-full"
							required
						/>
					</div>
				</div>

				{/* Validation Type and Deadline */}
				<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
					<div>
						<label className="pixel-text text-sm mb-2 block">Validation Method *</label>
						<select
							value={taskData.validationType}
							onChange={(e) =>
								setTaskData({
									...taskData,
									validationType: e.target.value as typeof taskData.validationType,
								})
							}
							className="pixel-input w-full"
						>
							<option value="Manual">📝 Manual Review</option>
							{/* <option value="File Upload">📁 File Upload</option> */}
							{/* <option value="URL Submission">🔗 URL Submission</option> */}
							{/* <option value="Auto">🤖 Auto Verification</option> */}
						</select>
					</div>

					<div>
						<label className="pixel-text text-sm mb-2 block">Deadline (Optional)</label>
						<input
							type="datetime-local"
							value={deadline}
							onChange={(e) => setDeadline(e.target.value)}
							className="pixel-input w-full"
						/>
					</div>
				</div>

				{/* Action Buttons */}
				<div className="flex gap-3 pt-4">
					<button type="button" onClick={onClose} className="bg-gray-200 flex-1" disabled={isSubmitting}>
						Cancel
					</button>
					<button
						type="submit"
						className="bg-green-soft text-white flex-1"
						disabled={!isFormValid() || isSubmitting}
					>
						{isSubmitting ? "Creating..." : "🚀 Create Task"}
					</button>
				</div>
			</form>

			{/* Help Section */}
			<div className="mt-4 pt-4 border-t-2 border-gray-200">
				<h4 className="pixel-text text-xs font-bold mb-2">💡 Task Creation Tips:</h4>
				<ul className="text-xs text-gray-600 space-y-1">
					<li>• Write clear, specific instructions to avoid confusion</li>
					<li>• Set appropriate rewards based on task complexity and time required</li>
					<li>• Use tags to help users find relevant tasks</li>
					<li>• Consider the validation method that best fits your task type</li>
				</ul>
			</div>
		</div>
	)

	// if (embedded) {
	// 	// Render only inner content when embedded in the global modal system
	// 	return InnerCard
	// }

	// return (
	// 	<div className="absolute inset-0 dimmer flex items-start justify-center p-4 z-50 overflow-y-auto">
	// 		{InnerCard}
	// 	</div>
	// )
}
