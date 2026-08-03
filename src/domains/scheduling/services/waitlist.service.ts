import { db } from "@/lib/db"
import { eventBus } from "@/lib/events"
import type { CreateWaitlistEntryInput, WaitlistSlotInfo } from "../types/waitlist.types"

export const waitlistService = {
  async addEntry(workspaceId: string, input: CreateWaitlistEntryInput) {
    const preferredDate = input.preferredDate ? new Date(input.preferredDate) : null
    
    const entry = await db.waitlistEntry.create({
      data: {
        workspaceId,
        customerId: input.customerId,
        serviceId: input.serviceId || null,
        staffId: input.staffId || null,
        notes: input.notes,
        preferredDate,
        preferredTime: input.preferredTime,
        status: "waiting"
      },
      include: {
        customer: true,
        service: true,
        staff: true
      }
    })

    return entry
  },

  async listActiveEntries(workspaceId: string, date?: Date) {
    // Returns all active waitlist entries, optionally filtered by a specific date
    // Note: If an entry has no preferredDate, it's considered "any day" and should be returned if a date is passed
    return db.waitlistEntry.findMany({
      where: {
        workspaceId,
        status: "waiting",
        ...(date ? {
          OR: [
            { preferredDate: null },
            { preferredDate: date }
          ]
        } : {})
      },
      include: {
        customer: true,
        service: true,
        staff: true
      },
      orderBy: { createdAt: 'asc' }
    })
  },

  async updateStatus(workspaceId: string, id: string, status: "fulfilled" | "cancelled") {
    return db.waitlistEntry.update({
      where: { id, workspaceId },
      data: { status }
    })
  },

  async findMatches(workspaceId: string, slot: WaitlistSlotInfo) {
    // Finds waitlist entries that match the cancelled slot
    const entries = await db.waitlistEntry.findMany({
      where: {
        workspaceId,
        status: "waiting",
        AND: [
          { OR: [{ preferredDate: null }, { preferredDate: slot.date }] },
          { OR: [{ staffId: null }, { staffId: slot.staffId }] },
          ...(slot.serviceId ? [{ OR: [{ serviceId: null }, { serviceId: slot.serviceId }] }] : [])
        ]
      },
      include: {
        customer: true,
        service: true,
        staff: true
      },
      orderBy: { createdAt: 'asc' }
    })

    // Further time filtering based on preferredTime could go here
    return entries
  }
}
