"use client"
import LatestTasks from "./section/SectionLatestTasks"
import SectionListings from "./section/SectionListings"
import PendingTasks from "./section/SectionPendingApproval"
import { ExampleModal } from "./modals/ExampleModal"
import { useAuth, useModal } from "@/components/providers/data"


export default function HomePage({}) {
	const { user } = useAuth();
	const { openModal } = useModal();
	// const { confirm, alert } = useModalHelpers();

	const handleOpenModal = () => {
		openModal(
			<ExampleModal 
				title="Welcome to the Modal System!" 
				message="This is an example modal. You can open more modals from here to see the stacking feature in action."
				onConfirm={() => console.log('Modal confirmed!')}
			/>
		);
	};

	return (
		<div className="space-y-6 mobile-container">
			
		{/* Modal Demo Section */}
		{/* <section className="bg-blue-50 p-4 rounded-lg">
			<h3 className="text-lg font-semibold mb-2">🎭 Modal System Demo</h3>
			<p className="text-sm text-gray-600 mb-3">
				Test the new modal system with stacking capabilities
			</p>
			<div className="flex gap-2 flex-wrap">
				<button 
					onClick={handleOpenModal}
					className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
				>
					Open Demo Modal
				</button>
			</div>
		</section> */}

		{/* Pending Tasks Section */ user?.role === "admin" && <section>
			<h2>⏳ Pending Approval</h2>
			{/* <Suspense fallback={<div className="text-center py-4">Loading tasks...</div>}> */}
				<PendingTasks />
			{/* </Suspense> */}
		</section>}

		{/* Latest Tasks Section */ /* user?.role !== "admin" && */ <section>
			<h2>📋 Latest Tasks Available</h2>
			{/* <Suspense fallback={<div className="text-center py-4">Loading tasks...</div>}> */}
				<LatestTasks numItems={4} availableOnly />
			{/* </Suspense> */}
		</section>}

			{/* Listings Section */}
			<section>
				<h2>🚀 Listings</h2>
				{/* <Suspense fallback={<div className="text-center py-4">Loading listings...</div>}> */}
					<SectionListings />
				{/* </Suspense> */}
			</section>

		</div>
	)
}

