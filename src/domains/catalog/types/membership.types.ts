import type { EntitlementBlueprint, EntitlementBlueprintBenefit } from "@prisma/client"

export type Membership = EntitlementBlueprint & {
  benefits: EntitlementBlueprintBenefit[]
}

export interface MembershipListFilters {
  search?: string
  isActive?: boolean
  page?: number
  pageSize?: number
}

export interface MembershipListResult {
  memberships: Membership[]
  total: number
  page: number
  pageSize: number
}

export interface CreateMembershipInput {
  name: string
  description?: string
  price: number
  billingCycle: string // "monthly", "yearly"
  validityDays?: number
  assetArtworkUrl?: string
  benefits?: Array<{
    benefitType: "service_allowance" | "discount" | "wallet_credit"
    value: number
    maxUsesPerCycle?: number
    serviceId?: string
    categoryId?: string
  }>
}

export interface UpdateMembershipInput extends Partial<CreateMembershipInput> {
  isActive?: boolean
}
