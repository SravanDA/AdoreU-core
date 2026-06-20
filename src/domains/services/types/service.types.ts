// AdoreU — Service Domain Types
import type {
  Service,
  ServiceCategory,
  StaffService,
} from "@prisma/client"

export type { Service, ServiceCategory, StaffService }

// Prisma doesn't have ServiceStatus enum — we track via isActive + deletedAt
export type ServiceWithCategory = Service & {
  category: ServiceCategory | null
}

export type ServiceWithStaff = Service & {
  category: ServiceCategory | null
  staffServices: (StaffService & { staff: { id: string; fullName: string; avatarUrl: string | null } })[]
}

export interface ServiceListFilters {
  search?: string
  categoryId?: string
  isActive?: boolean
  page?: number
  pageSize?: number
}

export interface ServiceListResult {
  services: ServiceWithCategory[]
  total: number
  page: number
  pageSize: number
}

export interface CreateServiceInput {
  name: string
  description?: string
  durationMinutes: number
  price: number
  priceType?: "fixed" | "starting_from" | "variable"
  categoryId?: string
  sortOrder?: number
}

export interface UpdateServiceInput {
  name?: string
  description?: string | null
  durationMinutes?: number
  price?: number
  priceType?: "fixed" | "starting_from" | "variable"
  categoryId?: string | null
  isActive?: boolean
  sortOrder?: number
}

export interface CreateCategoryInput {
  name: string
  sortOrder?: number
}

export interface AssignStaffInput {
  staffId: string
  durationOverride?: number
  priceOverride?: number
}
