// Simplified services - direct database access with business logic
export { UsersDomain as UserService } from './user-service'
export { TaskService } from './task-service'
export { OrganizationService } from './organization-service'
export { ListingService as ListingService } from './listing-service'

// Database connection
export { db } from '@/lib/db'