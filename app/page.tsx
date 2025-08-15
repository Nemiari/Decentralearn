"use client"
import { ReactNode, useState, useRef } from "react"

import { Menu, MenuItem, Segment } from "semantic-ui-react";
import SwipeableViews from 'react-swipeable-views-react-18-fix';

import Header from "@/components/Header"
import HomePage from "@/components/HomePage"
import TasksPage from "@/components/TasksPage"
import ProfilePage from "@/components/ProfilePage"
import AdminPanel from "@/components/WIP/AdminPanel"
import { ModalManager } from "@/components/ModalManager"
import { useApp } from "@/components/providers/data/app-provider";

interface TabConfig {
	name: string // For accessibility
	display: ReactNode
	content: ReactNode
	condition: () => boolean // Function to determine if the tab should be shown
	/** Allow switching to it via swipe, but do not show it in the tab bar */
	hidden?: boolean
}

export default function Home() {
	const app = useApp();
	const [activeTab, setActiveTab] = useState("home");
	const [viewIndex, setViewIndex] = useState(0); // For SwipeableViews
	const [views, tabs] = getEnabledTabs({
		home: {
			name: "Home",
			display: "🏠 HOME",
			content: <HomePage />,
			condition: () => true,
		},
		tasks: {
			name: "Tasks",
			display: "📋 TASKS",
			content: <TasksPage />,
			condition: () => true,
		},
		profile: {
			name: "Profile",
			display: "👤 PROFILE",
			content: <ProfilePage />,
			condition: () => true,
		},
		admin: {
			name: "Admin",
			display: "⚙️ ADMIN",
			content: <AdminPanel />,
			condition: () => app.user?.role === "admin" || app.DEV.admin_mode,
			// condition: () => false,
			hidden: true,
		},
	})

	function setView(name: string) {
		if (views[name]) {
			setViewIndex(Object.keys(views).indexOf(name));
			if (!views[name].hidden) setActiveTab(name);
		} else {
			console.warn(`Tab "${name}" does not exist.`);
		}
	}

	// const [renderedTabs, setRenderedTabs] = useState<Record<string, TabConfig>>({});

	const contextRef = useRef<HTMLDivElement>(null);
	return (
		<div className="app-container min-h-screen" ref={contextRef} >
			<Header />

			{/* Main Content */}
			<SwipeableViews enableMouseEvents index={viewIndex} className="min-h-screen"
				onChangeIndex={(index: number) => { setView(Object.keys(views)[index]); }}>
				{Object.values(views).map((tab, index) => (
					<div key={index} className="main-content">
						{tab.content}
					</div>
				))}
			</SwipeableViews>

			{/* Bottom Navigation */}
			<Menu as="navbar" className="navbar-bottom" fixed="bottom" widths={Object.keys(tabs).length as any} >
				{Object.entries(views).map(([key, tab]) => (
					// Only show non-hidden tabs in the menu
					!tab.hidden && (
						<Menu.Item key={key} name={key} active={activeTab === key}
							onClick={(_, {name}) => { setView(name as string); }}>
							{tab.display}
						</Menu.Item>
					)
				))}
			</Menu>

			{/* Modal Manager */}
			<ModalManager />
		</div>	
	)
}

function getEnabledTabs(tabs: Record<string, TabConfig>) {
	const enabledTabs = Object.fromEntries(
		Object.entries(tabs).filter(([_, tab]) => tab.condition())
	);

	const visibleTabs = Object.fromEntries(
		Object.entries(enabledTabs).filter(([_, tab]) => !tab.hidden)
	);

	return [enabledTabs, visibleTabs];
}