import { db } from "@/lib/db"
import { NotFoundError } from "@/lib/errors"

export interface CreateWaitlistEntryInput {
  customerId: string
  serviceId?: string
  staffId?: string
  preferredDate?: Date
  preferredTime?: string
  notes?: string
}

export const waitlistRepository = {
  async list(workspaceId: string, filters?: { status?: string }) {
    return db.waitlistEntry.findMany({
      where: {
        workspaceId,
        ...(filters?.status && { status: filters.status })
      },
      include: {
        customer: { select: { id: true, fullName: true, phone: true } },
        service: { select: { id: true, name: true } },
        staff: { select: { id: true, fullName: true } }
      },
      orderBy: { createdAt: "asc" }
    })
  },

  async add(workspaceId: string, input: CreateWaitlistEntryInput) {
    return db.waitlistEntry.create({
      data: {
        workspaceId,
        customerId: input.customerId,
        serviceId: input.serviceId,
        staffId: input.staffId,
        preferredDate: input.preferredDate,
        preferredTime: input.preferredTime,
        notes: input.notes,
        status: "waiting"
      },
      include: {
        customer: true,
        service: true,
        staff: true
      }
    })
  },

  async fulfill(workspaceId: string, id: string) {
    return db.waitlistEntry.update({
      where: { id, workspaceId },
      data: { status: "fulfilled" }
    })
  },

  async cancel(workspaceId: string, id: string) {
    return db.waitlistEntry.update({
      where: { id, workspaceId },
      data: { status: "cancelled" }
    })
  }
}
