"use client"
import { useEffect, useState } from "react"

import { useApp } from "@/components/providers/data/app-provider"
import { useAuth, useTasks } from "./providers/data"

import userBadges from "@/data/user-badges"
import Task from "@/types/data/Task"
import User from "@/types/data/User"
import Conditional from "./util/Conditional"
import { ethereum } from "@/lib/client"
import { Segment, Label, Icon } from "semantic-ui-react"
import { toast } from "sonner"

import Balance from "./Balance"
import WalletStatus from "./section/WalletStatus"
import Image from "next/image"

export default function ProfilePage({}) {
	const app = useApp()
	const { _tasks: tasks } = useTasks()
	const { user, logout } = useAuth()

	if (!user) {
		return (
			<div className="space-y-4 px-3 pb-6">
				<div className="pixel-card text-center py-8">
					<h2 className="pixel-text text-lg mb-4">👤 Profile & Progress</h2>
					<p className="pixel-text text-sm text-gray-600 mb-4">Connect your Celo wallet to view your profile and start earning</p>
				</div>
		</div>
		)
	}

	// console.log("Rendering profile for user:", user)

	const userTasks = tasks.filter((task) => task.claimedBy === user.address || task.createdBy === user.address)
	const completedTasks = userTasks.filter((task) => task.status === "Completed")
	const pendingTasks = userTasks.filter((task) => task.status === "Pending")
	const activeTasks = userTasks.filter((task) => task.status === "Claimed")

	// const progressStats = () => {
	// 	return [
	// 		{ label: "COMPLETED", value: user.tasksCompleted?.toString() || completedTasks.length.toString(), icon: "✅" },
	// 		{ label: "EARNED", value: `${user.totalEarned || 0} cUSD`, icon: "💰" },
	// 		{ label: "LEVEL", value: Math.floor((user.tasksCompleted || 0) / 5 + 1).toString(), icon: "⭐" },
	// 	]
	// }

	return (
		<main className="space-y-4 px-3">

			{/* 1. Profile Header */}
			<Segment.Group className="p-0 theme-card" as="section">
				<Segment>
					<div className="flex items-center gap-4">
						<Image src={user.profile?.avatar || "https://placehold.co/64"}
							width={64} height={64}
							className="raised framed" alt={user.profile?.name || "User Avatar"}
						/>
						<div className="flex-1">
							<h3>{user.profile?.name}</h3>
							<div className="flex items-center gap-2 mb-1">
								<_AdminBadge/>
								{/* {user.organization && (
									<span className="pixel-border bg-gray-100 px-2 py-1 text-xs pixel-text">{user.organization}</span>
								)} */}
							</div>
						</div>
					</div>
				</Segment>
				{user.profile?.bio && ( <Segment className="bio whitespace-pre-line text-sm" >
					<span>{user.profile.bio}</span>
				</Segment>)}
			{/* Progress Stats */}
			{/* <div className="grid grid-cols-3 gap-2">
				{progressStats.map((stat, index) => (
					<div key={index} className="text-center pixel-border bg-yellow-soft p-3">
						<div className="text-lg mb-1">{stat.icon}</div>
						<div className="pixel-text text-xl mb-1">{stat.value}</div>
						<div className="pixel-text text-xs">{stat.label}</div>
					</div>
				))}
			</div> */}
		</Segment.Group>
		<Segment className="theme-card raised p-3 mr-3 bg-minipay-faded" > <WalletStatus /> </Segment>

		{/* Minipay Integration */}
		{/* Celo Wallet Status */}
		{/* <Conditional if={ethereum?.isMiniPay || app.DEV.forceMinipay }> */}
			{/* <WalletStatus /> */}
		{/* </Conditional> */}


		{/* Banner: Create Organization */ app.DEV.demo_mode &&
		user.role !== "partner" && user.role !== "admin" && ( <_CreateOrg/> )}

		{/* In Progress */ app.DEV.demo_mode &&
		activeTasks.length > 0 && (<_ActiveTasks tasks={activeTasks} />)}

		{/* Pending Review */ app.DEV.demo_mode &&
		pendingTasks.length > 0 && ( <_PendingTasks tasks={pendingTasks} /> )}

		{/* Recent Achievements */ app.DEV.demo_mode &&
		( <_RecentAchievements tasks={completedTasks} />)}

		{/* Recent Activity */
		userTasks.length !== 0 && ( <_RecentActivity tasks={userTasks} /> )}

		{/* Achievement Badges */ app.DEV.demo_mode &&
		(	<_Badges user={user} />)}

		{/* Celo Star Rankings - Orkut Style */ /* app.DEV.demo_mode &&
		( <_UserRankings user={user} completedTasks={completedTasks} />) */}

		{/* No Tasks Message */ userTasks.length === 0 && user.role !== "admin" && (
		<section className="p-3 py-4 card text-center">
			<h3>🎯 Ready to Start?</h3>
			<p className="text-xs mb-4">
				You haven't claimed any tasks yet. Browse available tasks to start earning!
			</p>
			<button className="accent">Browse Tasks</button>
		</section>)}

		{/* 9. Settings */ app.DEV.demo_mode && (
		<div className="pixel-card">
			<h3 className="pixel-text text-sm mb-3">⚙️ Settings</h3>
			<div className="space-y-2">
				<button className="bg-blue-200 w-full text-left">🔔 Notification Settings</button>
				<button className="bg-green-200 w-full text-left">🔐 Security Settings</button>
				<button onClick={logout} className="bg-red-300 w-full text-center py-3">
					🚪 Logout
				</button>
			</div>
		</div>)}

		{/* Transient UI */}
		{/* {showCreateOrgModal && <CreateOrganizationModal onClose={() => setShowCreateOrgModal(false)} />} */}
	</main>
	)
}

const _CreateOrg = () => {
	const [showCreateOrgModal, setShowCreateOrgModal] = useState(false)

	return (
		<div className="pixel-card bg-linear-to-r from-green-soft to-navy-dark text-white">
			<div className="text-center py-6">
				<div className="text-4xl mb-3">🏢</div>
				<h3 className="pixel-text text-sm mb-2">Create Your Organization</h3>
				<p className="text-xs mb-4">
					Start your own organization to create tasks, build your team, and make an impact in the Web3 space
				</p>
				<button onClick={() => setShowCreateOrgModal(true)} className="bg-yellow-soft text-black px-6 py-3">
					🚀 Create Organization
				</button>
			</div>
			{/* {showCreateOrgModal && <CreateOrganizationModal onClose={() => setShowCreateOrgModal(false)} />} */}
		</div>
	)
}

const _ActiveTasks = ({ tasks }: { tasks: Task[] }) => {
	return (
		<div className="pixel-card">
			<h3 className="pixel-text text-sm mb-3">🔄 In Progress ({tasks.length})</h3>
			<div className="space-y-2">
				{tasks.map((task) => (
					<div key={task.id} className="pixel-border bg-yellow-100 p-2">
						<h4 className="pixel-text text-xs font-bold">{task.title}</h4>
						<p className="text-xs text-gray-600">💰 {task.reward} cUSD</p>
					</div>
				))}
			</div>
		</div>
	)
}

const _PendingTasks = ({ tasks }: { tasks: Task[] }) => {
	return (
		<div className="pixel-card">
			<h3 className="pixel-text text-sm mb-3">⏳ Pending Review ({tasks.length})</h3>
			<div className="space-y-2">
				{tasks.map((task) => (
					<div key={task.id} className="pixel-border bg-orange-100 p-2">
						<h4 className="pixel-text text-xs font-bold">{task.title}</h4>
						<p className="text-xs text-gray-600">💰 {task.reward} cUSD • Under Review</p>
					</div>
				))}
			</div>
		</div>
	)
}

const _RecentActivity = ({ tasks }: { tasks: Task[] }) => {
	return (
		<div className="p-3 card">
			<h4>📊 Recent Activity</h4>
			<div className="space-y-2">
				{tasks.slice(0, 5).map((task) => (
					<div key={task.id} className="flex justify-between items-center p-2 bg-gray-50 pixel-border">
						<div>
							<h4 className="pixel-text text-xs font-bold">{task.title}</h4>
							<p className="text-xs text-gray-600">
								{task.category} • {task.reward} cUSD
							</p>
						</div>
						<div className="text-xs">
							{task.status === "Active" && "🟢"}
							{task.status === "Pending" && "🟡"}
							{task.status === "Completed" && "✅"}
							{task.status === "Claimed" && "🔄"}
						</div>
					</div>
				))}
				{tasks.length === 0 && <p className="text-xs text-gray-500 text-center py-4">No activity yet</p>}
			</div>
		</div>
)
}

const _RecentAchievements = ({ tasks }: { tasks: Task[] }) => {
	return (
		<div className="pixel-card">
			<h3 className="pixel-text text-sm mb-3">🏆 Recent Achievements</h3>
			<div className="space-y-2">
				{tasks.slice(0, 3).map((task) => (
					<div key={task.id} className="flex justify-between items-center p-2 bg-green-100 pixel-border">
						<div>
							<h4 className="pixel-text text-xs font-bold">{task.title}</h4>
							<p className="text-xs text-gray-600">Completed</p>
						</div>
						<div className="text-right">
							<div className="pixel-text text-xs font-bold text-green-700">+{task.reward} cUSD</div>
						</div>
					</div>
				))}
				{tasks.length === 0 && <p className="text-xs text-gray-500 text-center py-4">No recent achievements</p>}
			</div>
		</div>
	)
}

const _Badges = ({ user }: {user: User}) => {
	return (
		<div className="pixel-card">
			<h3 className="pixel-text text-sm mb-3">🏆 Achievement Badges</h3>
			<div className="grid grid-cols-2 gap-2">
				{Object.values(userBadges).map((badge, index) => (
					<div
						key={index}
						className={`pixel-border p-3 text-center ${badge.hasEarned(user) ? "bg-yellow-soft" : "bg-gray-200 opacity-50"}`}
					>
						<div className="text-2xl mb-1">{badge.icon}</div>
						<div className="pixel-text text-xs font-bold mb-1">{badge.name}</div>
						<div className="text-xs text-gray-600">{badge.description}</div>
					</div>
				))}
			</div>
		</div>
	)
}

// // Orkut-style Celo Star Rankings
// const _UserRankings = ({ user, completedTasks }: { user: User, completedTasks: Task[] }) => {
// 	const celoStarRankings = [
// 		{
// 			name: "Responsive",
// 			icon: "💬",
// 			description: "Quick to respond and communicate",
// 			stars: Math.min(5, Math.floor((user.tasksCompleted || 0) / 3) + 2),
// 			maxStars: 5,
// 		},
// 		{
// 			name: "Shipper",
// 			icon: "🚀",
// 			description: "Always delivers on time",
// 			stars: Math.min(5, Math.floor(completedTasks.length / 2) + 1),
// 			maxStars: 5,
// 		},
// 		{
// 			name: "Trustful",
// 			icon: "🤝",
// 			description: "Reliable and trustworthy",
// 			stars: Math.min(5, Math.floor((user.totalEarned || 0) / 25) + 3),
// 			maxStars: 5,
// 		},
// 	]

// 	const renderCeloStars = (stars: number, maxStars: number) => {
// 		const starElements = []
// 		for (let i = 1; i <= maxStars; i++) {
// 			if (i <= stars) {
// 				starElements.push(
// 					<span key={i} className="text-yellow-400 text-lg">
// 						💚
// 					</span>, // Celo green heart instead of star
// 				)
// 			} else {
// 				starElements.push(
// 					<span key={i} className="text-gray-300 text-lg">
// 						🤍
// 					</span>, // Empty heart
// 				)
// 			}
// 		}
// 		return starElements
// 	}

// 	return (
// 		<div className="pixel-card">
// 			<h3 className="pixel-text text-sm mb-3">💚 Celo Star Rankings</h3>
// 			<p className="text-xs text-gray-600 mb-4">Community ratings based on your activity and contributions</p>
// 			<div className="space-y-3">
// 				{celoStarRankings.map((ranking, index) => (
// 					<div key={index} className="pixel-border bg-gray-50 p-3">
// 						<div className="flex items-center justify-between mb-2">
// 							<div className="flex items-center gap-2">
// 								<span className="text-lg">{ranking.icon}</span>
// 								<div>
// 									<h4 className="pixel-text text-xs font-bold">{ranking.name}</h4>
// 									<p className="text-xs text-gray-600">{ranking.description}</p>
// 								</div>
// 							</div>
// 							<div className="text-right">
// 								<div className="pixel-border bg-navy-dark text-white px-2 py-1 text-xs pixel-text mb-1">
// 									{ranking.name}
// 								</div>
// 								<div className="flex items-center gap-1">{renderCeloStars(ranking.stars, ranking.maxStars)}</div>
// 								<div className="text-xs text-gray-500 mt-1">
// 									{ranking.stars}/{ranking.maxStars}
// 								</div>
// 							</div>
// 						</div>
// 					</div>
// 				))}
// 			</div>
// 			<div className="mt-3 text-center">
// 				<p className="text-xs text-gray-500 mb-2">💚 = Celo Star • 🤍 = Not yet earned</p>
// 				<button className="bg-green-soft text-white text-xs">📊 View Full Rankings</button>
// 			</div>
// 		</div>
// 	)
// }

const _AdminBadge = ({}) => {
	const { user } = useAuth();
	const classes = "bg-admin";

	if (!user?.role ) return ("");
	if (user?.role === "user" ) return ("");

	return (
		<span
			className={`pixel-border p-1 text-xs pixel-text tag ${classes}`}
		>
			{user?.role?.toUpperCase()}
		</span>
	)
}