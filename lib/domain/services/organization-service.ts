import Database from 'better-sqlite3'
import Organization from '@/types/data/Org'

export class OrganizationService {
  constructor(private db: Database.Database) {}

  async getAllOrganizations(): Promise<Organization[]> {
    const stmt = this.db.prepare(`
      SELECT 
        id, name, description, website, location, avatar, category,
        team_size as teamSize, founded, mission, tags,
        social_links as socialLinks, contact_email as contactEmail,
        is_public as isPublic, created_by as createdBy,
        total_tasks as totalTasks, completed_tasks as completedTasks,
        total_rewards_distributed as totalRewardsDistributed,
        responsive_rating, shipper_rating, trustful_rating,
        created_at as createdAt
      FROM organizations
      WHERE is_public = TRUE
      ORDER BY created_at DESC
    `)
    
    const rows = stmt.all() as any[]
    return rows.map(row => ({
      ...row,
      tags: row.tags ? JSON.parse(row.tags) : [],
      socialLinks: row.socialLinks ? JSON.parse(row.socialLinks) : {},
      isPublic: Boolean(row.isPublic),
      celoStarRankings: {
        responsive: row.responsive_rating,
        shipper: row.shipper_rating,
        trustful: row.trustful_rating
      }
    }))
  }

  async getOrganizationById(id: string): Promise<Organization | null> {
    const stmt = this.db.prepare(`
      SELECT 
        id, name, description, website, location, avatar, category,
        team_size as teamSize, founded, mission, tags,
        social_links as socialLinks, contact_email as contactEmail,
        is_public as isPublic, created_by as createdBy,
        total_tasks as totalTasks, completed_tasks as completedTasks,
        total_rewards_distributed as totalRewardsDistributed,
        responsive_rating, shipper_rating, trustful_rating,
        created_at as createdAt
      FROM organizations WHERE id = ?
    `)
    
    const row = stmt.get(id) as any
    if (!row) return null
    
    return {
      ...row,
      tags: row.tags ? JSON.parse(row.tags) : [],
      socialLinks: row.socialLinks ? JSON.parse(row.socialLinks) : {},
      isPublic: Boolean(row.isPublic),
      celoStarRankings: {
        responsive: row.responsive_rating,
        shipper: row.shipper_rating,
        trustful: row.trustful_rating
      }
    }
  }

  async createOrganization(orgData: Omit<Organization, 'id' | 'createdAt' | 'createdBy'>, createdBy: string): Promise<Organization> {
    // Business logic validation
    if (!orgData.name || !orgData.description) {
      throw new Error('Organization name and description are required')
    }

    if (orgData.contactEmail && !this.isValidEmail(orgData.contactEmail)) {
      throw new Error('Invalid email format')
    }

    const stmt = this.db.prepare(`
      INSERT INTO organizations (
        name, description, website, location, avatar, category,
        team_size, founded, mission, tags, social_links, contact_email,
        is_public, created_by, total_tasks, completed_tasks,
        total_rewards_distributed, responsive_rating, shipper_rating, trustful_rating
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    
    const result = stmt.run(
      orgData.name,
      orgData.description,
      orgData.website || null,
      orgData.location || null,
      orgData.avatar || null,
      orgData.category || null,
      orgData.teamSize || null,
      orgData.founded || null,
      orgData.mission || null,
      orgData.tags ? JSON.stringify(orgData.tags) : null,
      orgData.socialLinks ? JSON.stringify(orgData.socialLinks) : null,
      orgData.contactEmail || null,
      orgData.isPublic ? 1 : 0,
      createdBy,
      orgData.totalTasks || 0,
      orgData.completedTasks || 0,
      orgData.totalRewardsDistributed || 0,
      orgData.celoStarRankings?.responsive || 0,
      orgData.celoStarRankings?.shipper || 0,
      orgData.celoStarRankings?.trustful || 0
    )
    
    return await this.getOrganizationById(result.lastInsertRowid.toString()) as Organization
  }

  async updateOrganization(id: string, updates: Partial<Organization>, updaterAddress: string): Promise<Organization> {
    const existingOrg = await this.getOrganizationById(id)
    if (!existingOrg) {
      throw new Error('Organization not found')
    }

    // Check if user has permission to update
    if (existingOrg.createdBy !== updaterAddress) {
      throw new Error('Only the organization creator can update it')
    }

    // Validate email if provided
    if (updates.contactEmail && !this.isValidEmail(updates.contactEmail)) {
      throw new Error('Invalid email format')
    }

    const updateFields: string[] = []
    const values: any[] = []

    if (updates.name !== undefined) {
      updateFields.push('name = ?')
      values.push(updates.name)
    }
    if (updates.description !== undefined) {
      updateFields.push('description = ?')
      values.push(updates.description)
    }
    if (updates.website !== undefined) {
      updateFields.push('website = ?')
      values.push(updates.website)
    }
    if (updates.location !== undefined) {
      updateFields.push('location = ?')
      values.push(updates.location)
    }
    if (updates.avatar !== undefined) {
      updateFields.push('avatar = ?')
      values.push(updates.avatar)
    }
    if (updates.category !== undefined) {
      updateFields.push('category = ?')
      values.push(updates.category)
    }
    if (updates.teamSize !== undefined) {
      updateFields.push('team_size = ?')
      values.push(updates.teamSize)
    }
    if (updates.mission !== undefined) {
      updateFields.push('mission = ?')
      values.push(updates.mission)
    }
    if (updates.tags !== undefined) {
      updateFields.push('tags = ?')
      values.push(JSON.stringify(updates.tags))
    }
    if (updates.socialLinks !== undefined) {
      updateFields.push('social_links = ?')
      values.push(JSON.stringify(updates.socialLinks))
    }
    if (updates.contactEmail !== undefined) {
      updateFields.push('contact_email = ?')
      values.push(updates.contactEmail)
    }
    if (updates.isPublic !== undefined) {
      updateFields.push('is_public = ?')
      values.push(updates.isPublic ? 1 : 0)
    }
    if (updates.celoStarRankings) {
      if (updates.celoStarRankings.responsive !== undefined) {
        updateFields.push('responsive_rating = ?')
        values.push(updates.celoStarRankings.responsive)
      }
      if (updates.celoStarRankings.shipper !== undefined) {
        updateFields.push('shipper_rating = ?')
        values.push(updates.celoStarRankings.shipper)
      }
      if (updates.celoStarRankings.trustful !== undefined) {
        updateFields.push('trustful_rating = ?')
        values.push(updates.celoStarRankings.trustful)
      }
    }

    if (updateFields.length === 0) {
      return existingOrg
    }

    updateFields.push('updated_at = CURRENT_TIMESTAMP')
    values.push(id)

    const stmt = this.db.prepare(`
      UPDATE organizations SET ${updateFields.join(', ')} WHERE id = ?
    `)
    
    stmt.run(...values)
    
    return await this.getOrganizationById(id) as Organization
  }

  async getOrganizationsByCreator(creatorAddress: string): Promise<Organization[]> {
    const stmt = this.db.prepare(`
      SELECT 
        id, name, description, website, location, avatar, category,
        team_size as teamSize, founded, mission, tags,
        social_links as socialLinks, contact_email as contactEmail,
        is_public as isPublic, created_by as createdBy,
        total_tasks as totalTasks, completed_tasks as completedTasks,
        total_rewards_distributed as totalRewardsDistributed,
        responsive_rating, shipper_rating, trustful_rating,
        created_at as createdAt
      FROM organizations
      WHERE created_by = ?
      ORDER BY created_at DESC
    `)
    
    const rows = stmt.all(creatorAddress) as any[]
    return rows.map(row => ({
      ...row,
      tags: row.tags ? JSON.parse(row.tags) : [],
      socialLinks: row.socialLinks ? JSON.parse(row.socialLinks) : {},
      isPublic: Boolean(row.isPublic),
      celoStarRankings: {
        responsive: row.responsive_rating,
        shipper: row.shipper_rating,
        trustful: row.trustful_rating
      }
    }))
  }

  async deleteOrganization(id: string, deleterAddress: string): Promise<void> {
    const existingOrg = await this.getOrganizationById(id)
    if (!existingOrg) {
      throw new Error('Organization not found')
    }

    // Check if user has permission to delete
    if (existingOrg.createdBy !== deleterAddress) {
      throw new Error('Only the organization creator can delete it')
    }

    const stmt = this.db.prepare('DELETE FROM organizations WHERE id = ?')
    stmt.run(id)
  }

  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
  }

  // Legacy methods for backward compatibility
  async getOrganization(id: string): Promise<Organization | null> {
    return this.getOrganizationById(id)
  }

  async createSimpleOrganization(name: string, description: string, createdBy: string): Promise<Organization> {
    return this.createOrganization({
      name,
      description,
      location: '',
      avatar: '',
      category: 'Other',
      teamSize: 1,
      founded: new Date().getFullYear().toString(),
      mission: '',
      tags: [],
      socialLinks: {},
      contactEmail: '',
      isPublic: true,
      totalTasks: 0,
      completedTasks: 0,
      totalRewardsDistributed: 0,
      celoStarRankings: { responsive: 0, shipper: 0, trustful: 0 }
    }, createdBy)
  }
}
