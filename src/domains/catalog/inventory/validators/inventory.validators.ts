import { z } from "zod"

export const adjustStockSchema = z.object({
  productId: z.string().cuid(),
  quantity: z.number(), // can be positive or negative
  type: z.enum(["purchase", "sale", "consumption", "adjustment", "return", "damage", "opening_stock"]),
  sourceType: z.string().optional(),
  sourceId: z.string().optional(),
  note: z.string().max(250).optional(),
})

export type AdjustStockInput = z.infer<typeof adjustStockSchema>

export const createProductSchema = z.object({
  name: z.string().min(1).max(100),
  brand: z.string().max(100).optional(),
  description: z.string().max(500).optional(),
  type: z.enum(["retail", "consumable"]),
  price: z.number().min(0),
  specialPrice: z.number().min(0).optional(),
  costPrice: z.number().min(0).optional(),
  categoryId: z.string().cuid().optional(),
  sku: z.string().optional(),
  barcode: z.string().optional(),
  supplier: z.string().optional(),
  trackInventory: z.boolean().default(true),
  commissionEnabled: z.boolean().default(true),
  initialStock: z.number().min(0).optional(),
})

export type CreateProductInput = z.infer<typeof createProductSchema>

export const updateProductSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  brand: z.string().max(100).optional().nullable(),
  description: z.string().max(500).optional().nullable(),
  type: z.enum(["retail", "consumable"]).optional(),
  price: z.number().min(0).optional(),
  specialPrice: z.number().min(0).optional().nullable(),
  costPrice: z.number().min(0).optional().nullable(),
  categoryId: z.string().cuid().optional().nullable(),
  sku: z.string().optional().nullable(),
  barcode: z.string().optional().nullable(),
  supplier: z.string().optional().nullable(),
  trackInventory: z.boolean().optional(),
  commissionEnabled: z.boolean().optional(),
  isActive: z.boolean().optional(),
})

export type UpdateProductInput = z.infer<typeof updateProductSchema>

export const purchaseOrderItemSchema = z.object({
  productId: z.string().cuid(),
  quantityOrdered: z.number().int().positive(),
  unitCost: z.number().min(0),
})

export const createPurchaseOrderSchema = z.object({
  supplierName: z.string().min(1).max(100),
  orderNumber: z.string().min(1).max(50),
  expectedDate: z.coerce.date().optional().nullable(),
  notes: z.string().max(1000).optional().nullable(),
  createdBy: z.string(),
  items: z.array(purchaseOrderItemSchema).min(1),
})

export type CreatePurchaseOrderInput = z.infer<typeof createPurchaseOrderSchema>

export const updatePurchaseOrderSchema = z.object({
  supplierName: z.string().min(1).max(100).optional(),
  orderNumber: z.string().min(1).max(50).optional(),
  expectedDate: z.coerce.date().optional().nullable(),
  notes: z.string().max(1000).optional().nullable(),
  items: z.array(purchaseOrderItemSchema).optional(),
})

export type UpdatePurchaseOrderInput = z.infer<typeof updatePurchaseOrderSchema>

export const receivePurchaseOrderItemsSchema = z.object({
  items: z.array(z.object({
    productId: z.string().cuid(),
    quantityReceived: z.number().int().positive(),
  })).min(1),
})

export type ReceivePurchaseOrderItemsInput = z.infer<typeof receivePurchaseOrderItemsSchema>

export const startInventoryAuditSchema = z.object({
  notes: z.string().max(1000).optional().nullable(),
  performedBy: z.string(),
})

export type StartInventoryAuditInput = z.infer<typeof startInventoryAuditSchema>

export const submitAuditCountsSchema = z.object({
  items: z.array(z.object({
    productId: z.string().cuid(),
    actualStock: z.number().min(0),
  })).min(1),
})

export type SubmitAuditCountsInput = z.infer<typeof submitAuditCountsSchema>


