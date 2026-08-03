import type { EntitlementBlueprint, EntitlementBlueprintBenefit } from "@prisma/client"

export type Package = EntitlementBlueprint & {
  benefits: EntitlementBlueprintBenefit[]
}

export interface PackageListFilters {
  search?: string
  isActive?: boolean
  page?: number
  pageSize?: number
}

export interface PackageListResult {
  packages: Package[]
  total: number
  page: number
  pageSize: number
}

export interface CreatePackageInput {
  name: string
  description?: string
  price: number
  validityDays?: number
  benefits?: Array<{
    benefitType: "service_allowance"
    value: number // Number of sessions
    serviceId?: string
    categoryId?: string
  }>
  assetArtworkUrl?: string
}

export interface UpdatePackageInput extends Partial<CreatePackageInput> {
  isActive?: boolean
}
