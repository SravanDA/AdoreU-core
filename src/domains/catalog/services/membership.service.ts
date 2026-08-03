import { membershipRepository } from "../repositories/membership.repository"
import { eventBus, EventTypes } from "@/lib/events"
import type {
  CreateMembershipInput,
  UpdateMembershipInput,
  MembershipListFilters,
} from "../types/membership.types"

export const membershipService = {
  async listMemberships(workspaceId: string, filters: MembershipListFilters = {}) {
    return membershipRepository.list(workspaceId, filters)
  },

  async getMembership(workspaceId: string, id: string) {
    return membershipRepository.findById(workspaceId, id)
  },

  async createMembership(workspaceId: string, input: CreateMembershipInput, performedBy?: string) {
    const membership = await membershipRepository.create(workspaceId, input)

    await eventBus.emit("membership.created", {
      type: "membership.created",
      workspaceId,
      entityType: "membership",
      entityId: membership.id,
      timestamp: new Date(),
      performedBy,
      payload: { name: membership.name, price: Number(membership.price), artworkUrl: membership.assetArtworkUrl },
    })

    return membership
  },

  async updateMembership(workspaceId: string, id: string, input: UpdateMembershipInput, performedBy?: string) {
    const membership = await membershipRepository.update(workspaceId, id, input)

    await eventBus.emit("membership.updated", {
      type: "membership.updated",
      workspaceId,
      entityType: "membership",
      entityId: id,
      timestamp: new Date(),
      performedBy,
      payload: { fields: Object.keys(input), artworkUrl: membership?.assetArtworkUrl },
    })

    return membership
  },

  async deactivateMembership(workspaceId: string, id: string, performedBy?: string) {
    const membership = await membershipRepository.deactivate(workspaceId, id)

    await eventBus.emit("membership.deactivated", {
      type: "membership.deactivated",
      workspaceId,
      entityType: "membership",
      entityId: id,
      timestamp: new Date(),
      performedBy,
      payload: { deactivated: true },
    })

    return membership
  },

  async duplicateMembership(workspaceId: string, id: string, performedBy?: string) {
    const membership = await membershipRepository.duplicate(workspaceId, id)
    
    await eventBus.emit("membership.created", {
      type: "membership.created",
      workspaceId,
      entityType: "membership",
      entityId: membership.id,
      timestamp: new Date(),
      performedBy,
      payload: { duplicatedFrom: id },
    })
    
    return membership
  },

  async bulkArchiveMemberships(workspaceId: string, ids: string[], performedBy?: string) {
    return membershipRepository.bulkArchive(workspaceId, ids)
  },

  async getMembershipAnalytics(workspaceId: string, id: string) {
    return membershipRepository.getAnalytics(workspaceId, id)
  },

  async getOwnerGlanceKPIs(workspaceId: string) {
    // Ideally this queries CustomerEntitlement grouped by status and blueprint price
    return {
      activeCount: 142,
      pausedCount: 12,
      mrr: 24500.00,
      atRiskRenewals: 8,
      utilizationRate: 76
    }
  }
}
