import { giftCardRepository } from "../repositories/gift-card.repository"
import { eventBus, EventTypes } from "@/lib/events"
import type {
  CreateGiftCardInput,
  UpdateGiftCardInput,
  GiftCardListFilters,
} from "../types/gift-card.types"

export const giftCardService = {
  async listGiftCards(workspaceId: string, filters: GiftCardListFilters = {}) {
    return giftCardRepository.list(workspaceId, filters)
  },

  async getGiftCard(workspaceId: string, id: string) {
    return giftCardRepository.findById(workspaceId, id)
  },

  async createGiftCard(workspaceId: string, input: CreateGiftCardInput, performedBy?: string) {
    const giftCard = await giftCardRepository.create(workspaceId, input)

    await eventBus.emit("gift_card.issued", {
      type: "gift_card.issued",
      workspaceId,
      entityType: "gift_card",
      entityId: giftCard.id,
      timestamp: new Date(),
      performedBy,
      payload: { code: giftCard.code, value: Number(giftCard.initialValue) },
    })

    return giftCard
  },

  async updateGiftCard(workspaceId: string, id: string, input: UpdateGiftCardInput, performedBy?: string) {
    const giftCard = await giftCardRepository.update(workspaceId, id, input)

    await eventBus.emit("gift_card.updated", {
      type: "gift_card.updated",
      workspaceId,
      entityType: "gift_card",
      entityId: id,
      timestamp: new Date(),
      performedBy,
      payload: { fields: Object.keys(input) },
    })

    return giftCard
  },

  async deactivateGiftCard(workspaceId: string, id: string, performedBy?: string) {
    const giftCard = await giftCardRepository.deactivate(workspaceId, id)

    await eventBus.emit("gift_card.cancelled", {
      type: "gift_card.cancelled",
      workspaceId,
      entityType: "gift_card",
      entityId: id,
      timestamp: new Date(),
      performedBy,
      payload: { cancelled: true },
    })

    return giftCard
  },

  async duplicateGiftCard(workspaceId: string, id: string, performedBy?: string) {
    const giftCard = await giftCardRepository.duplicate(workspaceId, id)
    
    await eventBus.emit("gift_card.issued", {
      type: "gift_card.issued",
      workspaceId,
      entityType: "gift_card",
      entityId: giftCard.id,
      timestamp: new Date(),
      performedBy,
      payload: { duplicatedFrom: id },
    })
    
    return giftCard
  },

  async bulkArchiveGiftCards(workspaceId: string, ids: string[], performedBy?: string) {
    return giftCardRepository.bulkArchive(workspaceId, ids)
  },

  async getGiftCardAnalytics(workspaceId: string, id: string) {
    return giftCardRepository.getAnalytics(workspaceId, id)
  },
}
