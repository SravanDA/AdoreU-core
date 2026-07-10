import { getTenantDb } from "@/lib/tenant-db"

export interface CreateTaxCategoryInput {
  name: string
  description?: string
  isDefault?: boolean
  isTaxInclusive?: boolean
  rates: {
    name: string
    percentage: number
  }[]
}

export const taxConfigService = {
  async createTaxCategory(workspaceId: string, input: CreateTaxCategoryInput) {
    const tenantDb = getTenantDb(workspaceId)
    
    // If setting as default, unset others
    if (input.isDefault) {
      await tenantDb.taxCategory.updateMany({
        where: { workspaceId, isDefault: true },
        data: { isDefault: false }
      })
    }

    return tenantDb.taxCategory.create({
      data: {
        workspaceId,
        name: input.name,
        description: input.description,
        isDefault: input.isDefault ?? false,
        isTaxInclusive: input.isTaxInclusive ?? true,
        rates: {
          create: input.rates.map(r => ({
            name: r.name,
            percentage: r.percentage
          }))
        }
      },
      include: { rates: true }
    })
  },

  async getDefaultTaxCategory(workspaceId: string) {
    const tenantDb = getTenantDb(workspaceId)
    
    return tenantDb.taxCategory.findFirst({
      where: { workspaceId, isDefault: true },
      include: { rates: true }
    })
  },

  async getTaxCategories(workspaceId: string) {
    const tenantDb = getTenantDb(workspaceId)
    return tenantDb.taxCategory.findMany({
      where: { workspaceId },
      include: { rates: true },
      orderBy: { createdAt: 'desc' }
    })
  },
  
  async getTaxCategoryById(workspaceId: string, id: string) {
    const tenantDb = getTenantDb(workspaceId)
    return tenantDb.taxCategory.findUnique({
      where: { id, workspaceId },
      include: { rates: true }
    })
  }
}
