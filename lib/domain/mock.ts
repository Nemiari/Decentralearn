import { mockUsers, mockTasks, mockListings } from '@/data/mock-data'
import { UsersDomain } from '@/lib/domain/services/user-service'
import { TaskService } from '@/lib/domain/services/task-service'
import { ListingService } from '@/lib/domain/services/listing-service'
import { db } from '@/lib/db'

export async function seedMockData() {
	await seedMockUsers()
	await seedMockTasks()
	await seedMockListings()

	console.log('Mock data seeded successfully')
}

export async function seedMockUsers() {
	const userService = new UsersDomain(db)
	for (const [address, user] of Object.entries(mockUsers)) {
		try {
			// Check if user already exists
			const existingUser = await userService.getUser(address);
			if (!existingUser) {
				await userService.createUser(user, address)
			}
		} catch (error) {
			console.error('Failed to create user:', error)
		}
	}
	console.log('Seeded users with mock data');
}

export async function seedMockTasks() {
	const taskService = new TaskService(db)
	const existingTasks = await taskService.getTasks(1000); // Get all existing tasks
	
	for (const task of mockTasks) {
		try {
			// Check if a task with the same title and creator already exists
			const isDuplicate = existingTasks.some(existing => 
				existing.title === task.title && existing.createdBy === task.createdBy
			);
			
			if (!isDuplicate) {
				await taskService.createTask(task)
			}
		} catch (error) {
			console.error('Failed to create task:', error)
		}
	}
	console.log('Seeded tasks with mock data');
}

export async function seedMockListings() {
	const listingService = new ListingService(db)
	const existingListings = await listingService.getAllListings(); // Get all existing listings
	
	for (const listing of mockListings) {
		try {
			// Check if a listing with the same title already exists
			const isDuplicate = existingListings.some((existing: any) => 
				existing.title === listing.title
			);
			
			if (!isDuplicate) {
				await listingService.createListing(listing)
			}
		} catch (error) {
			console.error('Failed to create listing:', error)
		}
	}
	console.log('Seeded listings with mock data');
}