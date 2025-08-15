"use client";
import Listing from "@/types/data/Listing";
import React, { useState, useEffect } from "react";
import { getAllListings } from "@/lib/client/services/listing-service";

export default function SectionListings({}) {

	const [listings, setListings] = useState<Listing[]>([]);
	const [isLoadingListings, setIsLoadingListings] = useState(true);

	useEffect(() => {
		const fetchListings = async () => {
			setIsLoadingListings(true);
			try {
				const availableListings = await getAllListings(4);
				setListings(availableListings);
			} catch (error) {
				console.error('Failed to fetch listings:', error);
				setListings([]);
			} finally {
				setIsLoadingListings(false);
			}
		};

		fetchListings();
	}, []);

	const formatDate = (dateString: string) => {
		const date = new Date(dateString);
		return date.toLocaleDateString("en-US", {
			month: "short",
			day: "numeric",
			year: "numeric",
		});
	};

	return <>
		{isLoadingListings ? (
			<div className="text-center py-4">
				Loading listings...
			</div>
		) : listings.length === 0 ? (
			<div className="text-center py-4">
				No listings available
			</div>
		) : (
			<div className="grid gap-3 md:gap-4 lg:grid-cols-2">
				{listings.map((listing) => (
					<div key={listing.id} className="card hover:raised">
						<div className="flex justify-between items-start mb-2">
							<div className="flex-1">
								<div className="flex items-center gap-2 mb-1 flex-wrap">
									<h3 className="text-responsive-sm font-bold">{listing.title}</h3>
									<span
										className={`pixel-border px-2 py-1 text-responsive-xs pixel-text ${listing.type === "Grant"
											? "bg-green-soft text-white"
											: listing.type === "Hackathon"
												? "bg-pink-soft text-black"
												: listing.type === "Job"
													? "bg-navy-dark text-white"
													: listing.type === "Internship"
														? "bg-yellow-soft text-black"
														: "bg-orange text-white"}`}
									>
										{listing.type}
									</span>
								</div>
								<p className="text-responsive-xs text-gray-600 mb-2 line-clamp-2">{listing.description}</p>
								<div className="flex items-center gap-3 text-responsive-xs text-gray-500 mb-2 flex-wrap">
									<span>🏢 {listing.organization}</span>
									{listing.reward && <span>💰 {listing.reward}</span>}
									{listing.deadline && <span>📅 {formatDate(listing.deadline)}</span>}
								</div>
								<div className="flex flex-wrap gap-1">
									{listing.tags.slice(0, 3).map((tag, index) => (
										<span key={index} className="bg-gray-100 px-2 py-1 text-responsive-xs pixel-text rounded-sm">
											{tag}
										</span>
									))}
								</div>
							</div>
							{/* <a href={listing.link} target="_blank" rel="noopener noreferrer">
								<button className="bg-orange text-white text-responsive-xs px-3 py-1 ml-2">Apply</button>
							</a> */}
						</div>
					</div>
				))}
			</div>
		)}
	</>;
}
