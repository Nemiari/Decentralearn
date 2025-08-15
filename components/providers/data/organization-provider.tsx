"use client"
import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import Organization from "@/types/data/Org"
import { OrgClientService } from "@/lib/client/services"
import { useAuth } from "./auth-provider"

interface OrganizationContextType {
  organizations: Organization[]
  isLoading: boolean
  createOrganization: (
    org: Omit<
      Organization,
      "id" | "createdBy" | "createdAt" | "totalTasks" | "completedTasks" | "totalRewardsDistributed"
    >
  ) => Promise<void>
  refreshOrganizations: () => Promise<void>
}

const OrganizationContext = createContext<OrganizationContextType | undefined>(undefined)

export function OrganizationProvider({ children }: { children: ReactNode }) {
  const [organizations, setOrganizations] = useState<Organization[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const { user } = useAuth()
  const organizationService = new OrgClientService()

  const refreshOrganizations = async () => {
    setIsLoading(true)
    try {
      const allOrganizations = await organizationService.getAllOrganizations()
      setOrganizations(allOrganizations)
    } catch (error) {
      console.error('Failed to fetch organizations:', error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    refreshOrganizations()
  }, [])

  const createOrganization = async (
    orgData: Omit<
      Organization,
      "id" | "createdBy" | "createdAt" | "totalTasks" | "completedTasks" | "totalRewardsDistributed"
    >
  ) => {
    if (!user) throw new Error('User must be logged in to create organizations')
    
    try {
      // Add the createdBy field back before sending to the service
      const orgDataWithCreatedBy = {
        ...orgData,
        createdBy: user.address,
        totalTasks: 0,
        completedTasks: 0,
        totalRewardsDistributed: 0
      }
      const newOrganization = await organizationService.createOrganization(orgDataWithCreatedBy, user.address)
      setOrganizations(prev => [newOrganization, ...prev])
      
      // TODO: Update user role to partner - this should be handled in auth provider
      // For now, just log it
      console.log('User should become partner of organization:', orgData.name)
    } catch (error) {
      console.error('Failed to create organization:', error)
      throw error
    }
  }

  return (
    <OrganizationContext.Provider
      value={{
        organizations,
        isLoading,
        createOrganization,
        refreshOrganizations,
      }}
    >
      {children}
    </OrganizationContext.Provider>
  )
}

export const useOrganizations = () => {
  const context = useContext(OrganizationContext)
  if (context === undefined) {
    throw new Error("useOrganizations must be used within an OrganizationProvider")
  }
  return context
}
