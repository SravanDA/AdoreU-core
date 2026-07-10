import { productRepository } from "../repositories/product.repository"
import { eventBus, EventTypes } from "@/lib/events"
import type {
  CreateProductInput,
  UpdateProductInput,
  ProductListFilters,
} from "../types/product.types"

export const productService = {
  async listProducts(workspaceId: string, filters: ProductListFilters = {}) {
    return productRepository.list(workspaceId, filters)
  },

  async getProduct(workspaceId: string, id: string) {
    return productRepository.findById(workspaceId, id)
  },

  async createProduct(workspaceId: string, input: CreateProductInput, performedBy?: string) {
    const product = await productRepository.create(workspaceId, input)

    await eventBus.emit("product.created", {
      type: "product.created",
      workspaceId,
      entityType: "product",
      entityId: product.id,
      timestamp: new Date(),
      performedBy,
      payload: { name: product.name, price: Number(product.price) },
    })

    return product
  },

  async updateProduct(workspaceId: string, id: string, input: UpdateProductInput, performedBy?: string) {
    const product = await productRepository.update(workspaceId, id, input)

    await eventBus.emit("product.updated", {
      type: "product.updated",
      workspaceId,
      entityType: "product",
      entityId: id,
      timestamp: new Date(),
      performedBy,
      payload: { fields: Object.keys(input) },
    })

    return product
  },

  async deactivateProduct(workspaceId: string, id: string, performedBy?: string) {
    const product = await productRepository.deactivate(workspaceId, id)

    await eventBus.emit("product.deactivated", {
      type: "product.deactivated",
      workspaceId,
      entityType: "product",
      entityId: id,
      timestamp: new Date(),
      performedBy,
      payload: { deactivated: true },
    })

    return product
  },
  
  async deleteProduct(workspaceId: string, id: string, performedBy?: string) {
    const product = await productRepository.softDelete(workspaceId, id)

    await eventBus.emit("product.deleted", {
      type: "product.deleted",
      workspaceId,
      entityType: "product",
      entityId: id,
      timestamp: new Date(),
      performedBy,
      payload: { deleted: true },
    })

    return product
  },

  async duplicateProduct(workspaceId: string, id: string, performedBy?: string) {
    const product = await productRepository.duplicate(workspaceId, id)
    
    await eventBus.emit("product.created", {
      type: "product.created",
      workspaceId,
      entityType: "product",
      entityId: product.id,
      timestamp: new Date(),
      performedBy,
      payload: { duplicatedFrom: id },
    })
    
    return product
  },

  async bulkArchiveProducts(workspaceId: string, ids: string[], performedBy?: string) {
    return productRepository.bulkArchive(workspaceId, ids)
  },

  async bulkDeleteProducts(workspaceId: string, ids: string[], performedBy?: string) {
    return productRepository.bulkDelete(workspaceId, ids)
  },

  async getProductAnalytics(workspaceId: string, id: string) {
    return productRepository.getAnalytics(workspaceId, id)
  },
}
