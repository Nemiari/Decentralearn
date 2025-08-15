"use client"
import type React from "react"

import { useState } from "react"
import { useModal } from "@/components/providers/modal-provider"
import Task, { TaskSubmission } from "@/types/data/Task"
import { useTasks } from "../providers/data"
import TaskCard from "../ui/TaskCard"
import BaseModal from "./BaseModal"

interface TaskSubmissionModalProps {
	taskId: Task['id']
	onSubmit: (taskId: Task['id'], proof: string) => void
	modalId?: string
}

export default function TaskSubmissionModal({ taskId, onSubmit, modalId }: TaskSubmissionModalProps) {
	const { openModal, closeModal, getTopModal } = useModal()
	const [submissionData, setSubmissionData] = useState<TaskSubmission['data']>("")

	const task = useTasks().tasks[taskId]

	const [isSubmitting, setIsSubmitting] = useState(false)

	const handleClose = () => {
		// Close specific modal if ID provided, otherwise close top modal
		if (modalId) {
			closeModal(modalId)
		} else {
			const topModal = getTopModal()
			if (topModal) {
				closeModal(topModal.id)
			}
		}
	}

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault()
		setIsSubmitting(true)
		
		onSubmit(task.id, submissionData)

		setIsSubmitting(false)
		handleClose()
	}

	const isFormValid = () => {
		return true
	}

	return (
		<div className="pixel-card bg-white w-full max-w-lg border-4 border-black">
			<div className="flex justify-between items-center mb-4">
				<h2 className="pixel-text text-lg">📝 Submit Task</h2>
				<button
					onClick={handleClose}
					className="pixel-border bg-red-300 px-3 py-2 hover:bg-red-400 transition-colors min-h-[44px] min-w-[44px]"
				>
					<span className="pixel-text">✕</span>
				</button>
			</div>

				{/* Task Info */}
				<TaskCard task={task} displayOnly noDecoration >
					<TaskCard.Title title={task.title} />
					<div className="flex items-center gap-3 text-responsive-xs text-gray-500 mb-2 flex-wrap">
						<TaskCard.Reward rewardAmount={task.reward} />
						<TaskCard.IssuedDate date={task.createdAt} />
					</div>
					<TaskCard.Description description={task.instructions} lineClamp={0} />
					{/* <hr/> */}
					<TaskCard.Issuer issuerId={task.createdBy} />
				</TaskCard>

				{/* Submission Form */}
				<form onSubmit={handleSubmit} className="space-y-4 mt-4">
					<TaskSubmissionModal.Fields validationType={task.validationType}
						submissionData={submissionData} setSubmissionData={setSubmissionData}
					/>

					{/* Submission Guidelines */}
					<div className="callout p-3">
						<h4 className="text-xs mb-2">⚠️ Submission Guidelines:</h4>
						<ul className="text-xs text-foreground-faded space-y-1">
							<li>• Ensure your submission meets all task requirements</li>
							<li>• Double-check all links and files are accessible</li>
							<li>• Submissions cannot be edited after submission</li>
							<li>• Review will typically take 24-48 hours</li>
						</ul>
					</div>

					{/* Action Buttons */}
					<div className="flex gap-3 pt-4">
						<button onClick={() => {openModal(<BaseModal title="Opened a Test Modal"
							subtitle="Some explanatory text that describes this modal"
							actionButtons={[
								(<button>Button 1</button>),
								(<button>Button 2</button>),
							]}
						/>)}} >TEST</button>
						<button type="button" onClick={handleClose} className="bg-gray-200 flex-1" disabled={isSubmitting}>
							Cancel
						</button>
						<button
							type="submit"
							className="bg-green-soft text-white flex-1"
							disabled={!isFormValid() || isSubmitting}
						>
							{isSubmitting ? "Submitting..." : "🚀 Submit Task"}
						</button>
					</div>
				</form>

				{/* Help Section */}
				{/* <div className="mt-4 pt-4 border-t-2 border-gray-200">
					<h4 className="pixel-text text-xs font-bold mb-2">❓ Need Help?</h4>
					<div className="flex gap-2">
						<button className="bg-blue-200 text-xs flex-1">📞 Contact Support</button>
						<button className="bg-purple-200 text-xs flex-1">📚 View Guidelines</button>
					</div>
				</div> */}
			</div>
	)
}


TaskSubmissionModal.Fields = ({ validationType, submissionData, setSubmissionData }: {
	validationType: Task["validationType"],
	submissionData: TaskSubmission['data'],
	setSubmissionData: React.Dispatch<React.SetStateAction<TaskSubmission['data']>>
}) => {
	switch (validationType) {
		// case "URL Submission":
		// 	return (
		// 		<div className="space-y-4">
		// 			<div>
		// 				<label className="pixel-text text-sm mb-2 block">📎 Submission URL *</label>
		// 				<input
		// 					type="url"
		// 					value={submissionData.url}
		// 					onChange={(e) => setSubmissionData({ ...submissionData, url: e.target.value })}
		// 					placeholder="https://example.com/your-submission"
		// 					className="pixel-input w-full"
		// 					required
		// 				/>
		// 				<p className="text-xs text-gray-600 mt-1">
		// 					Provide the URL where your completed work can be viewed or accessed.
		// 				</p>
		// 			</div>
		// 			<div>
		// 				<label className="pixel-text text-sm mb-2 block">📝 Additional Notes</label>
		// 				<textarea
		// 					value={submissionData.notes}
		// 					onChange={(e) => setSubmissionData({ ...submissionData, notes: e.target.value })}
		// 					placeholder="Any additional information about your submission..."
		// 					className="pixel-input w-full h-20 resize-none"
		// 				/>
		// 			</div>
		// 		</div>
		// 	)

		// case "File Upload":
		// 	return (
		// 		<div className="space-y-4">
		// 			<div>
		// 				<label className="pixel-text text-sm mb-2 block">📁 File Upload Link *</label>
		// 				<input
		// 					type="url"
		// 					value={submissionData.fileLink}
		// 					onChange={(e) => setSubmissionData({ ...submissionData, fileLink: e.target.value })}
		// 					placeholder="https://drive.google.com/... or https://dropbox.com/..."
		// 					className="pixel-input w-full"
		// 					required
		// 				/>
		// 				<p className="text-xs text-gray-600 mt-1">
		// 					Upload your files to Google Drive, Dropbox, or similar service and paste the shareable link here.
		// 				</p>
		// 			</div>
		// 			<div className="pixel-border bg-blue-50 p-3">
		// 				<h4 className="pixel-text text-xs font-bold mb-2">📋 File Upload Instructions:</h4>
		// 				<ul className="text-xs text-gray-700 space-y-1">
		// 					<li>• Upload files to Google Drive, Dropbox, or OneDrive</li>
		// 					<li>• Make sure the link is publicly accessible or shared with the organization</li>
		// 					<li>• Include all required files as specified in the task description</li>
		// 					<li>• Name your files clearly (e.g., "TaskName_YourName_v1.pdf")</li>
		// 				</ul>
		// 			</div>
		// 			<div>
		// 				<label className="pixel-text text-sm mb-2 block">📝 File Description</label>
		// 				<textarea
		// 					value={submissionData.description}
		// 					onChange={(e) => setSubmissionData({ ...submissionData, description: e.target.value })}
		// 					placeholder="Describe the files you've uploaded and any important details..."
		// 					className="pixel-input w-full h-20 resize-none"
		// 				/>
		// 			</div>
		// 		</div>
		// 	)

		case "Manual":
			return (
				<div className="space-y-4">
					<div>
						<label className="pixel-text text-sm mb-2 block">Submission Description *</label>
						<textarea
							value={submissionData}
							onChange={(e) => setSubmissionData(e.target.value)}
							placeholder={`Describe your completed work in detail...\n\nInclude any relevant links or any other information that may help the reviewer.`}
							className="pixel-input w-full min-h-32 resize-y"
							required
						/>
						<p className="text-xs text-gray-600 mt-1">
							Provide a detailed description of the work you've completed for manual review.
						</p>
					</div>
					{/* <div>
						<label className="pixel-text text-sm mb-2 block">🔗 Supporting Links (Optional)</label>
						<input
							type="url"
							value={submissionData.url}
							onChange={(e) => setSubmissionData({ ...submissionData, url: e.target.value })}
							placeholder="https://example.com/supporting-evidence"
							className="pixel-input w-full"
						/>
						<p className="text-xs text-gray-600 mt-1">Any supporting links, screenshots, or evidence of your work.</p>
					</div> */}
				</div>
			)

		// case "Auto":
		// 	return (
		// 		<div className="space-y-4">
		// 			<div className="pixel-border bg-green-50 p-4 text-center">
		// 				<div className="text-3xl mb-2">🤖</div>
		// 				<h4 className="pixel-text text-sm font-bold mb-2">Automatic Verification</h4>
		// 				<p className="text-xs text-gray-600 mb-3">
		// 					This task will be automatically verified by the system. No manual submission required.
		// 				</p>
		// 				<div className="pixel-border bg-white p-2">
		// 					<span className="pixel-text text-xs">✅ System will verify completion automatically</span>
		// 				</div>
		// 			</div>
		// 			<div>
		// 				<label className="pixel-text text-sm mb-2 block">📝 Optional Notes</label>
		// 				<textarea
		// 					value={submissionData.notes}
		// 					onChange={(e) => setSubmissionData({ ...submissionData, notes: e.target.value })}
		// 					placeholder="Any additional notes or comments..."
		// 					className="pixel-input w-full h-20 resize-none"
		// 				/>
		// 			</div>
		// 		</div>
		// 	)

		default:
			return (
				<div className="text-center py-8">
					<p className="pixel-text text-sm text-gray-600">Unknown validation type</p>
				</div>
			)
	}

}