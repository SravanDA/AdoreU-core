// AdoreU — Appointment Repository
// Rule: All mutations are workspace-isolated. Status transitions are explicit.

import { db } from "@/lib/db"
import { NotFoundError } from "@/lib/errors"
import { schedulingIntegrityService } from "../services/scheduling-integrity.service"
import type {
  BookAppointmentInput,
  AppointmentListFilters,
  AppointmentServiceItem,
} from "../types/appointment.types"

// ─── Helpers ─────────────────────────────────────────────────

const appointmentDetailInclude = {
  customer: { select: { id: true, fullName: true, phone: true, isVip: true, relationshipHealth: true } },
  primaryStaff: { select: { id: true, fullName: true, avatarUrl: true } },
  appointmentServices: {
    include: {
      service: { select: { id: true, name: true } },
      staff: { 
        select: { 
          id: true,
          staffId: true,
          staff: { select: { id: true, fullName: true } }
        }
      },
    },
    orderBy: { sortOrder: "asc" as const },
  },
  resource: { select: { id: true, name: true } },
}

export const appointmentRepository = {
  // ─── List / Calendar ──────────────────────────────────────

  async list(workspaceId: string, filters: AppointmentListFilters = {}) {
    const { date, from, to, customerId, staffId, status, page = 1, pageSize = 50 } = filters

    // If a specific date is given, fetch that full day
    let dateRange: { gte?: Date; lt?: Date } = {}
    if (date) {
      const start = new Date(date)
      start.setHours(0, 0, 0, 0)
      const end = new Date(date)
      end.setHours(23, 59, 59, 999)
      dateRange = { gte: start, lt: end }
    } else if (from || to) {
      dateRange = { gte: from, lt: to }
    }

    const where = {
      workspaceId,
      deletedAt: null,
      ...(Object.keys(dateRange).length > 0 && { startsAt: dateRange }),
      ...(customerId && { customerId }),
      ...(staffId && { primaryStaffId: staffId }),
      ...(status && { status: status as never }),
    }

    return db.appointment.findMany({
      where,
      include: appointmentDetailInclude,
      orderBy: { startsAt: "asc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    })
  },

  async findById(workspaceId: string, id: string) {
    const appt = await db.appointment.findFirst({
      where: { id, workspaceId, deletedAt: null },
      include: appointmentDetailInclude,
    })
    if (!appt) throw new NotFoundError("Appointment", id)
    return appt
  },

  // ─── Book ─────────────────────────────────────────────────

  async book(workspaceId: string, input: BookAppointmentInput, createdBy: string, overrideConflict: boolean = false) {
    // Resolve service durations + prices from DB if not overridden
    const serviceIds = input.services.map((s) => s.serviceId)
    const services = await db.service.findMany({ where: { id: { in: serviceIds }, workspaceId } })

    const staffServices = await db.staffService.findMany({
      where: {
        workspaceId,
        staffId: { in: input.services.map((s) => s.staffId) },
        serviceId: { in: serviceIds },
      },
    })

    const resolvedServices = (input.services || []).map((item, idx) => {
      const serviceDef = services.find((s) => s.id === item.serviceId)
      const staffOverride = staffServices.find(
        (ss) => ss.serviceId === item.serviceId && ss.staffId === item.staffId
      )
      return {
        serviceId: item.serviceId,
        staffId: item.staffId,
        durationMinutes: item.durationMinutes ?? staffOverride?.durationOverride ?? serviceDef?.durationMinutes ?? 60,
        price: item.price ?? (staffOverride?.priceOverride ? Number(staffOverride.priceOverride) : Number(serviceDef?.price ?? 0)),
        sortOrder: idx,
      }
    })

    const totalDuration = input.type === "blocked" 
      ? (input.durationMinutes ?? 60) 
      : resolvedServices.reduce((sum, s) => sum + s.durationMinutes, 0)
      
    const endsAt = new Date(input.startsAt.getTime() + totalDuration * 60 * 1000)

    const isBlocked = input.type === "blocked"

    if (!overrideConflict) {
      const validation = await schedulingIntegrityService.validateChanges({
        workspaceId,
        startsAt: input.startsAt,
        endsAt,
        primaryStaffId: input.primaryStaffId,
        services: resolvedServices,
      })
      if (!validation.valid) {
        throw new Error(`Conflict detected: ${validation.conflicts[0].message}`)
      }
    }

    let requiresDeposit = false;
    let totalDepositRequired = 0;

    if (!isBlocked) {
      services.forEach(s => {
        if (s.depositRequired) {
          requiresDeposit = true;
          if (s.depositAmount) {
            totalDepositRequired += Number(s.depositAmount);
          }
        }
      });
    }

    const initialStatus = isBlocked ? "booked" : (requiresDeposit ? "pending_deposit" : "booked");

    return db.appointment.create({
      data: {
        workspaceId,
        customerId: input.customerId ?? null,
        primaryStaffId: input.primaryStaffId,
        resourceId: input.resourceId ?? null,
        status: initialStatus as never,
        startsAt: input.startsAt,
        endsAt,
        estimatedDurationMinutes: totalDuration,
        type: (input.type ?? "scheduled") as never,
        notes: input.notes ?? null,
        createdBy,
        ...(isBlocked ? {} : {
          appointmentServices: {
            create: resolvedServices.map((s) => ({
              workspaceId,
              serviceId: s.serviceId,
              durationMinutes: s.durationMinutes,
              price: s.price,
              sortOrder: s.sortOrder,
              staff: {
                create: {
                  staffId: s.staffId
                }
              }
            })),
          },
        }),
      },
      include: appointmentDetailInclude,
    })
  },

  // ─── Status Transitions ───────────────────────────────────

  async payDeposit(workspaceId: string, id: string, amount: number, paymentId: string) {
    const appt = await this.findById(workspaceId, id)
    if (appt.status !== "pending_deposit") {
      throw new Error("Appointment is not pending a deposit.")
    }
    return db.appointment.update({
      where: { id },
      data: {
        status: "booked" as never,
        depositPaid: amount,
        depositPaymentId: paymentId
      }
    })
  },

  async confirm(workspaceId: string, id: string) {
    const appt = await this.findById(workspaceId, id)
    if (appt.status === "pending_deposit") {
      throw new Error("Cannot confirm appointment until deposit is paid.")
    }
    return db.appointment.update({ where: { id }, data: { status: "confirmed" as never } })
  },

  async updateAppointment(workspaceId: string, id: string, data: { startsAt?: Date, endsAt?: Date, estimatedDurationMinutes?: number, primaryStaffId?: string, notes?: string }, overrideConflict: boolean = false) {
    const appt = await this.findById(workspaceId, id)
    
    if (!overrideConflict) {
      const newStartsAt = data.startsAt ?? appt.startsAt
      const newDuration = data.estimatedDurationMinutes ?? appt.estimatedDurationMinutes
      const newEndsAt = data.endsAt ?? new Date(newStartsAt.getTime() + newDuration * 60 * 1000)
      
      const validation = await schedulingIntegrityService.validateChanges({
        workspaceId,
        startsAt: newStartsAt,
        endsAt: newEndsAt,
        primaryStaffId: data.primaryStaffId ?? appt.primaryStaffId ?? undefined,
        services: appt.appointmentServices.map((as: any) => ({
          serviceId: as.serviceId,
          staffId: as.staff.length > 0 ? as.staff[0].staffId : (data.primaryStaffId ?? appt.primaryStaffId)
        })),
        excludeAppointmentId: id
      })
      
      if (!validation.valid) {
        throw new Error(`Conflict detected: ${validation.conflicts[0].message}`)
      }
    }

    return db.appointment.update({
      where: { id },
      data,
      include: appointmentDetailInclude
    })
  },

  async updateAppointmentServices(workspaceId: string, id: string, services: Array<{ serviceId: string, durationMinutes: number, price: unknown, staffId: string, sortOrder: number }>, overrideConflict: boolean = false) {
    const appt = await this.findById(workspaceId, id)
    
    if (!overrideConflict) {
      const newDuration = services.reduce((acc, s) => acc + s.durationMinutes, 0)
      const newEndsAt = new Date(appt.startsAt.getTime() + newDuration * 60 * 1000)
      
      const validation = await schedulingIntegrityService.validateChanges({
        workspaceId,
        startsAt: appt.startsAt,
        endsAt: newEndsAt,
        primaryStaffId: appt.primaryStaffId ?? undefined,
        services: services,
        excludeAppointmentId: id
      })
      
      if (!validation.valid) {
        throw new Error(`Conflict detected: ${validation.conflicts[0].message}`)
      }
    }

    // Simplest approach: delete existing and recreate
    await db.appointmentService.deleteMany({ where: { appointmentId: id } })
    
    // Create new
    await db.appointment.update({
      where: { id },
      data: {
        appointmentServices: {
          create: services.map(s => ({
            workspace: { connect: { id: workspaceId } },
            service: { connect: { id: s.serviceId } },
            durationMinutes: s.durationMinutes,
            price: Number(s.price),
            sortOrder: s.sortOrder,
            staff: {
              create: {
                staff: { connect: { id: s.staffId } }
              }
            }
          }))
        }
      }
    })

    // Return updated appointment
    return this.findById(workspaceId, id)
  },

  async checkIn(workspaceId: string, id: string) {
    await this.findById(workspaceId, id)
    return db.appointment.update({
      where: { id },
      data: { status: "checked_in" as never, checkedInAt: new Date() },
    })
  },

  async startService(workspaceId: string, id: string) {
    await this.findById(workspaceId, id)
    return db.appointment.update({
      where: { id },
      data: { status: "in_service" as never, serviceStartedAt: new Date() },
    })
  },

  async complete(workspaceId: string, id: string): Promise<{ appointment: unknown; visit: unknown }> {
    await this.findById(workspaceId, id)
    const now = new Date()
    const today = new Date(now)
    today.setHours(0, 0, 0, 0)

    // Get appointment services for totals
    const apptServices = await db.appointmentService.findMany({ where: { appointmentId: id } })
    const totalAmount = apptServices.reduce((sum, s) => sum + Number(s.price), 0)

    const apptData = await db.appointment.findUnique({ where: { id } })
    
    let visit = null;

    if (apptData?.customerId) {
      // Complete appointment + create Visit in a transaction
      const [appointment, newVisit] = await db.$transaction([
        db.appointment.update({
          where: { id },
          data: { status: "completed" as never, completedAt: now },
        }),
        db.visit.create({
          data: {
            workspaceId,
            customerId: apptData.customerId,
            totalAmount,
            serviceCount: apptServices.length,
            visitDate: today,
          },
        }),
      ])
      visit = newVisit

      // Link visit to appointment
      await db.appointment.update({ where: { id }, data: { visitId: visit.id } })
      return { appointment, visit }
    } else {
      const appointment = await db.appointment.update({
        where: { id },
        data: { status: "completed" as never, completedAt: now },
      })
      return { appointment, visit }
    }
  },

  async cancel(workspaceId: string, id: string, reason?: string, cancelledBy?: string) {
    await this.findById(workspaceId, id)
    return db.appointment.update({
      where: { id },
      data: {
        status: "cancelled" as never,
        cancellationReason: reason ?? null,
        cancelledAt: new Date(),
        cancelledBy: cancelledBy ?? null,
      },
    })
  },

  async markNoShow(workspaceId: string, id: string) {
    await this.findById(workspaceId, id)
    return db.appointment.update({ where: { id }, data: { status: "no_show" as never } })
  },

  async reschedule(workspaceId: string, id: string, startsAt: Date, primaryStaffId?: string) {
    const appt = await this.findById(workspaceId, id)
    const durationMs = appt.estimatedDurationMinutes * 60 * 1000
    const endsAt = new Date(startsAt.getTime() + durationMs)
    
    // Conflict Prevention
    const staffIdsToCheck = new Set<string>()
    const targetStaffId = primaryStaffId || appt.primaryStaffId
    if (targetStaffId) staffIdsToCheck.add(targetStaffId)
    
    appt.appointmentServices.forEach((as: any) => {
      as.staff.forEach((s: any) => staffIdsToCheck.add(s.staffId))
    })

    const orConditions: any[] = [];
    if (staffIdsToCheck.size > 0) {
      orConditions.push({ primaryStaffId: { in: Array.from(staffIdsToCheck) } });
      orConditions.push({ appointmentServices: { some: { staff: { some: { staffId: { in: Array.from(staffIdsToCheck) } } } } } });
    }
    if (appt.resourceId) {
      orConditions.push({ resourceId: appt.resourceId });
    }
    if (appt.customerId) {
      orConditions.push({ customerId: appt.customerId });
    }

    if (orConditions.length > 0) {
      const conflicts = await db.appointment.findMany({
        where: {
          workspaceId,
          id: { not: id }, // Exclude self
          deletedAt: null,
          status: { in: ["booked", "confirmed", "checked_in", "in_service"] },
          startsAt: { lt: endsAt },
          endsAt: { gt: startsAt },
          OR: orConditions
        }
      })

      if (conflicts.length > 0) {
        const hasResourceConflict = appt.resourceId && conflicts.some((c: any) => c.resourceId === appt.resourceId);
        const hasCustomerConflict = appt.customerId && conflicts.some((c: any) => c.customerId === appt.customerId);
        if (hasCustomerConflict) {
          throw new Error(`Conflict detected: Customer is already booked during this time period.`)
        } else if (hasResourceConflict) {
          throw new Error(`Conflict detected: Resource is already booked during this time period.`)
        } else {
          throw new Error(`Conflict detected: Staff member is already booked during this time period.`)
        }
      }
    }

    if (primaryStaffId && primaryStaffId !== appt.primaryStaffId && appt.type !== "blocked") {
      const serviceIds = appt.appointmentServices.map((as: any) => as.serviceId)
      if (serviceIds.length > 0) {
        const staffServices = await db.staffService.findMany({
          where: { staffId: primaryStaffId, serviceId: { in: serviceIds } }
        })
        const staffServiceIds = new Set(staffServices.map(ss => ss.serviceId))
        
        const incapableServices = appt.appointmentServices.filter((as: any) => !staffServiceIds.has(as.serviceId))
        
        if (incapableServices.length > 0) {
          throw new Error(`Conflict detected: Staff member is not capable of performing all required services.`)
        }
      }
    }

    return db.appointment.update({
      where: { id },
      data: {
        startsAt,
        endsAt,
        status: "booked" as never,
        ...(primaryStaffId && { primaryStaffId }),
      },
    })
  },
}
