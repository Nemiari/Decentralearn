"use client"

import React, { useState, useEffect } from "react"
import { useApp } from "@/components/providers/data/app-provider"
import User from "@/types/data/User"
import { getTimeAgo, truncateAddress } from "@/lib/utils"
import CreateTaskModal from "@/components/modals/CreateTaskModal"


interface AdminPanelProps {}

export default function AdminPanel({}: AdminPanelProps) {
	const { tasks, refreshTasks } = useApp()
	const [users, setUsers] = useState<User[]>([])
	const [activeView, setActiveView] = useState<"users" | "tasks">("users")
	const [loading, setLoading] = useState(false)
	const [showCreateTaskModal, setShowCreateTaskModal] = useState(false)

	useEffect(() => {
		const fetchUsers = async () => {
			try {
				const response = await fetch("/api/users")
				const data = await response.json()

				console.log("Fetched users:", data)
				setUsers(data)
			}
			catch (error) {
				console.error("Failed to fetch users:", error)
			}
			finally {
				setLoading(false)
			}
		}

		fetchUsers()
	}, [])

	if (loading) {
		return (
			<div className="space-y-4 mobile-container pb-6">
				<div className="pixel-card text-center py-8">
					<p className="pixel-text text-responsive-sm text-gray-600">Loading admin data...</p>
				</div>
			</div>
		)
	}

	return (
		<div className="space-y-4 mobile-container pb-6">
			{/* Admin Header */}
			<div className="pixel-card bg-purple-100">
				<div className="flex items-center gap-3 mb-4">
					<div>
						<h1 className="pixel-text text-responsive-lg font-bold">Database Overview</h1>
					</div>
				</div>

				{/* View Toggle */}
				<div className="responsive-grid-2 gap-2">
					<button
						onClick={() => setActiveView("users")}
						className={`py-3 ${
							activeView === "users" ? "bg-navy-dark text-white" : "bg-white"
						}`}
					>
						<span className="text-responsive-sm">USERS ({users.length})</span>
					</button>
					<button
						onClick={() => setActiveView("tasks")}
						className={`py-3 ${
							activeView === "tasks" ? "bg-navy-dark text-white" : "bg-white"
						}`}
					>
						<span className="text-responsive-sm">TASKS ({tasks.length})</span>
					</button>
				</div>

				{/* Users View */}
				{activeView === "users" && (
					<div className="space-y-3">
						{users.length === 0 ? (
							<div className="pixel-card text-center py-8">
								<p className="pixel-text text-responsive-sm text-gray-600">No users found</p>
							</div>
						) : (
							<div className="pixel-card">
								<table>
									<thead>
										<tr>
											<th>User</th>
											<th>Role</th>
											<th>Address</th>
											{/* <th>Tasks</th> */}
										</tr>
									</thead>
									<tbody>
										{users.map((user, index) => (
											<tr key={user.address || index}>
												<td>
													<div className="flex items-center gap-2">
														<div>
															<div className="pixel-text font-bold text-sm">
																{user.profile?.name || "Anon"}
															</div>
														</div>
													</div>
												</td>
												<td>
													<span
														className={`pixel-border px-2 py-1 text-xs pixel-text ${
															user.role === "admin"
																? "bg-navy-dark text-white"
																: user.role === "partner"
																? "bg-pink-soft text-black"
																: "bg-gray-100"
														}`}
													>
														{user.role}
													</span>
												</td>
												<td>
													<code className="text-xs bg-gray-100 px-1 py-0.5 rounded-sm">
														{truncateAddress(user.address)}
													</code>
												</td>
											</tr>
										))}
									</tbody>
								</table>
							</div>
						)}
					</div>
				)}

				{/* Tasks View */}
				{activeView === "tasks" && (
					<div className="space-y-3">
						{tasks.length === 0 ? (
							<div className="pixel-card text-center py-8">
								<p className="pixel-text text-responsive-sm text-gray-600">No tasks found</p>
							</div>
						) : (
							<div className="pixel-card">
								<table>
									<thead>
										<tr>
											<th>Task</th>
											<th>Reward</th>
											<th>Slots</th>
											<th>Created</th>
											<th>Creator</th>
											<th>Status</th>
										</tr>
									</thead>
									<tbody>
										{tasks.map((task) => (
											<tr key={task.id}>
												<td>
													<div>
														<div className="text-sm mb-1 overflow-ellipsis overflow-hidden whitespace-nowrap">
															{task.title}
														</div>
														{task.deadline && (
															<div className="text-xs text-gray-500 mt-1">
																📅 Due: {new Date(task.deadline).toLocaleDateString()}
															</div>
														)}
													</div>
												</td>
												<td>
													<div className="text-sm">
														${task.reward}
													</div>
												</td>
												<td>
													<div className="text-sm">
														{task.slots}
													</div>
												</td>
												<td>
													<div className="text-xs text-gray-500">
														{getTimeAgo(task.createdAt)}
													</div>
												</td>
												<td>
													<div className="text-xs">
														<div>{task.createdBy.slice(0, 8)}...</div>
														{task.claimedBy && (
															<div className="text-orange-600">
																🔒 {task.claimedBy.slice(0, 8)}...
															</div>
														)}
													</div>
												</td>
												<td>
													<span
														className={`pixel-border px-2 py-1 text-xs pixel-text text-center ${
															task.status === "Active"
																? "bg-green-soft text-white"
																: task.status === "Pending"
																? "bg-yellow-soft text-black"
																: task.status === "Completed"
																? "bg-navy-dark text-white"
																: task.status === "Claimed"
																? "bg-orange text-white"
																: "bg-gray-100 text-gray-700"
														}`}
													>
														{task.status}
													</span>
												</td>
											</tr>
										))}
									</tbody>
								</table>
							</div>
						)}
					</div>
				)}
			</div>
		</div>
	)
}
