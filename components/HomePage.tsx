"use client"
import LatestTasks from "./section/SectionLatestTasks"
import SectionListings from "./section/SectionListings"
import PendingTasks from "./section/SectionPendingApproval"
import { useAuth, useModal } from "@/components/providers/data"


export default function HomePage({}) {
	const { user } = useAuth();
	const { openModal } = useModal();

	return (
		<div className="space-y-6 mobile-container">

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

