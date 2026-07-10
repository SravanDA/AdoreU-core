import type { Product as PrismaProduct, ProductCategory } from "@prisma/client"

export type ProductWithCategory = PrismaProduct & {
  category: ProductCategory | null
}

export interface ProductListFilters {
  search?: string
  categoryId?: string
  isActive?: boolean
  page?: number
  pageSize?: number
}

export interface ProductListResult {
  products: ProductWithCategory[]
  total: number
  page: number
  pageSize: number
}

export interface CreateProductInput {
  name: string
  description?: string
  price: number
  costPrice?: number
  sku?: string
  barcode?: string
  categoryId?: string
  brand?: string
  isTaxable: boolean
  taxRateId?: string
  supplier?: string
  trackInventory: boolean
  commissionEnabled: boolean
  isActive: boolean
}

export interface UpdateProductInput extends Partial<CreateProductInput> {}
