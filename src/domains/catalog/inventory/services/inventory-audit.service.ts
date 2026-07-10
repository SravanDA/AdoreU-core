// AdoreU — Inventory Audit Service

import { db } from "@/lib/db"
import { StartInventoryAuditInput, SubmitAuditCountsInput } from "../validators/inventory.validators"

export const inventoryAuditService = {
  async getAudit(workspaceId: string, id: string) {
    return db.inventoryAudit.findFirst({
      where: { id, workspaceId },
      include: {
        items: {
          include: {
            product: true
          }
        }
      }
    })
  },

  async listAudits(workspaceId: string) {
    return db.inventoryAudit.findMany({
      where: { workspaceId },
      orderBy: { startedAt: "desc" },
      include: {
        items: true
      }
    })
  },

  async startAudit(workspaceId: string, input: StartInventoryAuditInput) {
    return db.$transaction(async (tx) => {
      // 1. Check if there is already an in-progress audit
      const existingInProgress = await tx.inventoryAudit.findFirst({
        where: { workspaceId, status: "in_progress" }
      })

      if (existingInProgress) {
        throw new Error("There is already an inventory audit in progress. Complete or cancel it before starting a new one.")
      }

      // 2. Fetch all active products in workspace with their inventory levels
      const products = await tx.product.findMany({
        where: {
          workspaceId,
          deletedAt: null,
          isActive: true
        },
        include: {
          inventoryItem: true
        }
      })

      // 3. Create the audit record
      const audit = await tx.inventoryAudit.create({
        data: {
          workspaceId,
          status: "in_progress",
          notes: input.notes,
          performedBy: input.performedBy,
        }
      })

      // 4. Create audit items snapshotting current expected stock
      const auditItemsData = products.map(product => {
        const expectedStock = product.inventoryItem ? Number(product.inventoryItem.currentStock) : 0
        return {
          auditId: audit.id,
          productId: product.id,
          expectedStock,
          actualStock: null,
          discrepancy: null
        }
      })

      if (auditItemsData.length > 0) {
        await tx.inventoryAuditItem.createMany({
          data: auditItemsData
        })
      }

      return tx.inventoryAudit.findUnique({
        where: { id: audit.id },
        include: { items: true }
      })
    })
  },

  async submitCounts(workspaceId: string, auditId: string, input: SubmitAuditCountsInput) {
    return db.$transaction(async (tx) => {
      const audit = await tx.inventoryAudit.findFirst({
        where: { id: auditId, workspaceId }
      })

      if (!audit) {
        throw new Error("Inventory audit not found")
      }

      if (audit.status !== "in_progress") {
        throw new Error(`Cannot submit counts for an audit in ${audit.status} status`)
      }

      for (const itemCount of input.items) {
        const auditItem = await tx.inventoryAuditItem.findFirst({
          where: {
            auditId,
            productId: itemCount.productId
          }
        })

        if (!auditItem) {
          throw new Error(`Product ${itemCount.productId} is not part of this inventory audit`)
        }

        const expectedStock = Number(auditItem.expectedStock)
        const actualStock = itemCount.actualStock
        const discrepancy = actualStock - expectedStock

        await tx.inventoryAuditItem.update({
          where: { id: auditItem.id },
          data: {
            actualStock,
            discrepancy
          }
        })
      }

      return tx.inventoryAudit.findUnique({
        where: { id: auditId },
        include: {
          items: {
            include: {
              product: true
            }
          }
        }
      })
    })
  },

  async completeAudit(workspaceId: string, auditId: string) {
    return db.$transaction(async (tx) => {
      const audit = await tx.inventoryAudit.findFirst({
        where: { id: auditId, workspaceId },
        include: {
          items: true
        }
      })

      if (!audit) {
        throw new Error("Inventory audit not found")
      }

      if (audit.status !== "in_progress") {
        throw new Error(`Cannot complete an audit in ${audit.status} status`)
      }

      const completedAt = new Date()

      for (const item of audit.items) {
        const actualStock = item.actualStock !== null ? Number(item.actualStock) : Number(item.expectedStock)
        const discrepancy = item.discrepancy !== null ? Number(item.discrepancy) : 0

        // If actual stock was never submitted/counted, assume expected stock matches actual
        if (item.actualStock === null) {
          await tx.inventoryAuditItem.update({
            where: { id: item.id },
            data: {
              actualStock,
              discrepancy
            }
          })
        }

        // Reconcile and adjust stock if there is a discrepancy
        if (discrepancy !== 0) {
          // 1. Record adjustment StockMovement
          await tx.stockMovement.create({
            data: {
              workspaceId,
              productId: item.productId,
              type: "adjustment",
              quantity: discrepancy,
              sourceType: "InventoryAudit",
              sourceId: auditId,
              note: `Adjustment discrepancy from Audit completed on ${completedAt.toISOString()}`,
              performedBy: audit.performedBy,
            }
          })

          // 2. Update actual currentStock in InventoryItem
          const inventoryItem = await tx.inventoryItem.findUnique({
            where: { productId: item.productId }
          })

          if (inventoryItem) {
            await tx.inventoryItem.update({
              where: { id: inventoryItem.id },
              data: {
                currentStock: actualStock
              }
            })
          } else {
            await tx.inventoryItem.create({
              data: {
                workspaceId,
                productId: item.productId,
                currentStock: actualStock,
                minStock: 0,
              }
            })
          }
        }
      }

      // Update Audit status to completed
      const finalAudit = await tx.inventoryAudit.update({
        where: { id: auditId },
        data: {
          status: "completed",
          completedAt
        },
        include: {
          items: true
        }
      })

      return finalAudit
    })
  },

  async cancelAudit(workspaceId: string, auditId: string) {
    return db.$transaction(async (tx) => {
      const audit = await tx.inventoryAudit.findFirst({
        where: { id: auditId, workspaceId }
      })

      if (!audit) {
        throw new Error("Inventory audit not found")
      }

      if (audit.status !== "in_progress") {
        throw new Error(`Cannot cancel an audit in ${audit.status} status`)
      }

      const finalAudit = await tx.inventoryAudit.update({
        where: { id: auditId },
        data: {
          status: "cancelled",
          completedAt: new Date()
        },
        include: {
          items: true
        }
      })

      return finalAudit
    })
  }
}
