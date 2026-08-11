// AdoreU — Appointment Repository
// Rule: All mutations are workspace-isolated. Status transitions are explicit.

import { cache } from "react"
import { db } from "@/lib/db"
import { Prisma } from "@prisma/client"
import { NotFoundError } from "@/lib/errors"
import { logger } from "@/lib/logger"
import { appointmentStateMachine, AppointmentStatus, collapseToState } from "../services/appointment-state-machine"
import {
  BookAppointmentInput,
  AppointmentListFilters,
  CancelInput,
  RescheduleInput,
  BookGroupAppointmentInput,
  AppointmentServiceItem,
} from "../types/appointment.types"
import { schedulingIntegrityService } from "../services/scheduling-integrity.service"
import { getYieldPricing } from "@/domains/intelligence/services/yield-engine.service"

// ─── Helpers ─────────────────────────────────────────────────

const appointmentDetailInclude = {
  customer: { select: { id: true, fullName: true, phone: true, isVip: true, relationshipHealth: true, avatarUrl: true, totalVisits: true } },
  primaryStaff: { select: { id: true, fullName: true, avatarUrl: true } },
  appointmentServices: {
    include: {
      service: { select: { id: true, name: true, price: true } },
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

const appointmentLiteInclude = {
  customer: { select: { id: true, fullName: true, phone: true, isVip: true, avatarUrl: true } },
  primaryStaff: { select: { id: true, fullName: true, avatarUrl: true } },
  appointmentServices: {
    include: {
      service: { select: { id: true, name: true, price: true } },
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

  list: cache(async (workspaceId: string, filters: AppointmentListFilters = {}) => {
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
  }),

  listLite: cache(async (workspaceId: string, filters: AppointmentListFilters = {}) => {
    const { date, from, to, customerId, staffId, status, page = 1, pageSize = 50 } = filters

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
      include: appointmentLiteInclude,
      orderBy: { startsAt: "asc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    })
  }),

  findById: cache(async (workspaceId: string, id: string) => {
    // Read from primary to avoid replication lag on immediate post-write reads
    const appt = await db.$primary().appointment.findFirst({
      where: { id, workspaceId, deletedAt: null },
      include: appointmentDetailInclude,
    })
    if (!appt) throw new NotFoundError("Appointment", id)
    return appt
  }),

  // ─── Book ─────────────────────────────────────────────────

  async book(workspaceId: string, input: BookAppointmentInput, createdBy: string, overrideConflict: boolean = false) {
    return db.$transaction(async (tx) => {
      // 1. Resolve service durations + prices from DB if not overridden
      const serviceIds = input.services.map((s) => s.serviceId)
      const services = await tx.service.findMany({ where: { id: { in: serviceIds }, workspaceId } })

      const staffServices = await tx.staffService.findMany({
        where: {
          workspaceId,
          staffId: { in: input.services.map((s) => s.staffId) },
          serviceId: { in: serviceIds },
        },
      })

      const resolvedServices = await Promise.all((input.services || []).map(async (item, idx) => {
        const serviceDef = services.find((s) => s.id === item.serviceId)
        const staffOverride = staffServices.find(
          (ss) => ss.serviceId === item.serviceId && ss.staffId === item.staffId
        )
        const basePrice = staffOverride?.priceOverride ? Number(staffOverride.priceOverride) : Number(serviceDef?.price ?? 0);
        let finalPrice = item.price;
        if (finalPrice === undefined || finalPrice === null) {
          const yieldResult = await getYieldPricing(workspaceId, basePrice, input.startsAt);
          finalPrice = yieldResult.finalPrice;
        }
        return {
          serviceId: item.serviceId,
          staffId: item.staffId,
          durationMinutes: item.durationMinutes ?? staffOverride?.durationOverride ?? serviceDef?.durationMinutes ?? 60,
          price: finalPrice,
          sortOrder: idx,
        }
      }))

      const totalDuration = input.type === "blocked" 
        ? (input.durationMinutes ?? 60) 
        : resolvedServices.reduce((sum, s) => sum + s.durationMinutes, 0)
        
      const endsAt = new Date(input.startsAt.getTime() + totalDuration * 60 * 1000)

      const isBlocked = input.type === "blocked"

      if (!overrideConflict) {
        // Concurrency Control: Lock the staff rows for the duration of this transaction
        // This ensures two simultaneous booking requests for the same staff will execute sequentially.
        const staffIdsToLock = new Set<string>()
        if (input.primaryStaffId) staffIdsToLock.add(input.primaryStaffId)
        resolvedServices.forEach(s => {
          if (s.staffId) staffIdsToLock.add(s.staffId)
        })
        const uniqueStaffIds = Array.from(staffIdsToLock)

        if (uniqueStaffIds.length > 0) {
          // Requires Postgres. `FOR UPDATE` serializes the transaction if another transaction holds the lock.
          await tx.$queryRawUnsafe(`SELECT id FROM "team_members" WHERE id IN (${uniqueStaffIds.map(id => `'${id}'`).join(',')}) AND "workspace_id" = '${workspaceId}' FOR UPDATE`)
        }

        const validation = await schedulingIntegrityService.validateChanges({
          workspaceId,
          startsAt: input.startsAt,
          endsAt,
          primaryStaffId: input.primaryStaffId,
          services: resolvedServices,
        }, tx)
        
        if (!validation.valid) {
          throw new Error(`Conflict detected: ${validation.conflicts[0].message}`)
        }
      }

      let requiresDeposit = false;
      let totalDepositRequired = 0;

      if (!isBlocked && input.type !== "walk_in") {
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

      return tx.appointment.create({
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
          source: input.source ?? "in_person",
          seriesId: input.seriesId ?? null,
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
    }, { maxWait: 5000, timeout: 15000 })
  },

  async bookGroup(workspaceId: string, input: BookGroupAppointmentInput, createdBy: string, overrideConflict: boolean = false) {
    return db.$transaction(async (tx) => {
      const group = await tx.appointmentGroup.create({
        data: {
          workspaceId,
          name: input.name,
          primaryCustomerId: input.primaryCustomerId,
          checkoutType: input.checkoutType,
        }
      })

      const createdAppointments = []

      for (const aptInput of input.appointments) {
        // Reuse logic from book() but within this tx
        // For simplicity and avoiding duplication, I will implement a private function or inline it.
        // Wait, since we are inside a transaction, calling `this.book` might not work because `this.book` starts its own transaction and uses db.$transaction, which doesn't nest well or share the current tx.
        // I will extract the core booking logic to a helper, or just inline the simplified version if possible.
        // Actually, Prisma supports nested creates, but Appointment has complex validation.
        
        // Inline logic:
        const isBlocked = aptInput.type === "blocked"
        const serviceIds = aptInput.services.map((s) => s.serviceId)
        const services = await tx.service.findMany({ where: { id: { in: serviceIds }, workspaceId } })
        
        const staffServices = await tx.staffService.findMany({
          where: {
            workspaceId,
            staffId: { in: aptInput.services.map((s) => s.staffId) },
            serviceId: { in: serviceIds },
          },
        })

        const resolvedServices = await Promise.all((aptInput.services || []).map(async (item, idx) => {
          const serviceDef = services.find((s) => s.id === item.serviceId)
          const staffOverride = staffServices.find(
            (ss) => ss.serviceId === item.serviceId && ss.staffId === item.staffId
          )
          const basePrice = staffOverride?.priceOverride ? Number(staffOverride.priceOverride) : Number(serviceDef?.price ?? 0);
          let finalPrice = item.price;
          if (finalPrice === undefined || finalPrice === null) {
            const yieldResult = await getYieldPricing(workspaceId, basePrice, aptInput.startsAt);
            finalPrice = yieldResult.finalPrice;
          }
          return {
            serviceId: item.serviceId,
            staffId: item.staffId,
            durationMinutes: item.durationMinutes ?? (staffOverride?.durationOverride ? Number(staffOverride.durationOverride) : Number(serviceDef?.durationMinutes ?? 0)),
            price: finalPrice,
            sortOrder: idx,
          }
        }))

        const totalDuration = isBlocked 
          ? (aptInput.durationMinutes ?? 0) 
          : resolvedServices.reduce((sum, s) => sum + s.durationMinutes, 0)

        const endsAt = new Date(aptInput.startsAt.getTime() + totalDuration * 60000)

        const validation = await schedulingIntegrityService.validateChanges({
          workspaceId,
          startsAt: aptInput.startsAt,
          endsAt,
          primaryStaffId: aptInput.primaryStaffId,
          services: resolvedServices,
        }, tx)

        if (!validation.valid && !overrideConflict) {
          throw new Error(`Integrity Violation: ${validation.conflicts.map(c => c.message).join(", ")}`)
        }

        const initialStatus = isBlocked ? "booked" : "booked";

        const apt = await tx.appointment.create({
          data: {
            workspaceId,
            customerId: aptInput.customerId ?? null,
            primaryStaffId: aptInput.primaryStaffId,
            resourceId: aptInput.resourceId ?? null,
            status: initialStatus as never,
            startsAt: aptInput.startsAt,
            endsAt,
            estimatedDurationMinutes: totalDuration,
            type: (aptInput.type ?? "scheduled") as never,
            notes: aptInput.notes ?? null,
            source: aptInput.source ?? "in_person",
            seriesId: aptInput.seriesId ?? null,
            groupId: group.id,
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
                    create: { staffId: s.staffId }
                  }
                })),
              },
            }),
          },
          include: appointmentDetailInclude,
        })

        createdAppointments.push(apt)
      }

      return {
        ...group,
        appointments: createdAppointments
      }
    }, { maxWait: 5000, timeout: 20000 })
  },

  // ─── Status Transitions ───────────────────────────────────

  async payDeposit(workspaceId: string, id: string, amount: number, paymentId: string) {
    const appt = await this.findById(workspaceId, id)
    const validation = appointmentStateMachine.validate(appt.status as AppointmentStatus, "booked")
    if (!validation.valid) {
      throw new Error(`State Machine Error: ${validation.reason}`)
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
    const validation = appointmentStateMachine.validate(appt.status as AppointmentStatus, "confirmed")
    if (!validation.valid) {
      throw new Error(`State Machine Error: ${validation.reason}`)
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
        services: appt.appointmentServices.map((as: any) => {
          const isPrimaryChanged = data.primaryStaffId && data.primaryStaffId !== appt.primaryStaffId;
          const oldStaffId = as.staff.length > 0 ? as.staff[0].staffId : undefined;
          return {
            serviceId: as.serviceId,
            staffId: isPrimaryChanged ? data.primaryStaffId : (oldStaffId || data.primaryStaffId || appt.primaryStaffId)
          }
        }),
        excludeAppointmentId: id
      })
      
      if (!validation.valid) {
        throw new Error(`Conflict detected: ${validation.conflicts[0].message}`)
      }
    }

    // If primaryStaffId changed, we should also reassign the services' staff
    const isPrimaryChanged = data.primaryStaffId && data.primaryStaffId !== appt.primaryStaffId;
    
    if (isPrimaryChanged) {
      // We must run in transaction to update appointment and its services
      return db.$transaction(async (tx) => {
        const updatedAppt = await tx.appointment.update({
          where: { id },
          data,
          include: appointmentDetailInclude
        });
        
        for (const as of appt.appointmentServices) {
          if (as.staff.length > 0) {
            await tx.appointmentServiceStaff.updateMany({
              where: { appointmentServiceId: as.id, staffId: as.staff[0].staffId },
              data: { staffId: data.primaryStaffId }
            });
          } else {
            await tx.appointmentServiceStaff.create({
              data: {
                appointmentServiceId: as.id,
                staffId: data.primaryStaffId as string
              }
            });
          }
        }
        
        return tx.appointment.findUniqueOrThrow({
          where: { id },
          include: appointmentDetailInclude
        });
      });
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

    // Simplest approach: delete existing and recreate inside a transaction
    return db.$transaction(async (tx) => {
      await tx.appointmentService.deleteMany({ where: { appointmentId: id } })
      
      // Create new
      await tx.appointment.update({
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
      const updated = await tx.appointment.findFirst({
        where: { id, workspaceId, deletedAt: null },
        include: appointmentDetailInclude,
      })
      if (!updated) throw new NotFoundError("Appointment", id)
      return updated
    })
  },

  async updateStatus(workspaceId: string, id: string, targetStatus: AppointmentStatus | string) {
    let newStatus: AppointmentStatus = targetStatus as AppointmentStatus
    const normalizedStatus = (targetStatus as string).toLowerCase().trim()
    if (normalizedStatus === "started") newStatus = "in_service"
    if (normalizedStatus === "arrived") newStatus = "checked_in"

    const appt = await this.findById(workspaceId, id)
    
    const validation = appointmentStateMachine.validate(appt.status as AppointmentStatus, newStatus, {
      appointmentId: id,
      startsAt: appt.startsAt
    })
    
    if (!validation.valid) {
      throw new Error(`State Machine Error: Cannot transition from ${appt.status} to ${newStatus}. ${validation.reason || ''}`)
    }
    
    const { synthesized, lifecycleSource } = collapseToState(appt.status as AppointmentStatus, newStatus, appt)
    
    const updateData: any = { 
      status: newStatus as never,
      lifecycleSource,
      ...(synthesized.checkedInAt && { checkedInAt: synthesized.checkedInAt }),
      ...(synthesized.serviceStartedAt && { serviceStartedAt: synthesized.serviceStartedAt })
    }

    if (newStatus === "checked_in" && !updateData.checkedInAt) updateData.checkedInAt = new Date()
    if (newStatus === "in_service" && !updateData.serviceStartedAt) updateData.serviceStartedAt = new Date()
    if (newStatus === "service_complete") updateData.completedAt = new Date() // ponytail: reusing completedAt for service finish time

    logger.info("Appointment status updated", {
      entityType: "appointment",
      entityId: id,
      workspaceId,
      previousState: appt.status,
      newState: newStatus,
      lifecycleSource,
      synthesizedFields: Object.keys(synthesized)
    })

    return db.appointment.update({
      where: { id },
      data: updateData,
    })
  },

  async checkIn(workspaceId: string, id: string) {
    const appt = await this.findById(workspaceId, id)
    const { synthesized, lifecycleSource } = collapseToState(appt.status as AppointmentStatus, "checked_in", appt)
    
    logger.info("Appointment checked in", {
      entityType: "appointment",
      entityId: id,
      workspaceId,
      previousState: appt.status,
      newState: "checked_in",
      lifecycleSource,
      synthesizedFields: Object.keys(synthesized)
    })

    return db.appointment.update({
      where: { id },
      data: { 
        status: "checked_in" as never, 
        checkedInAt: new Date(),
        lifecycleSource
      },
    })
  },

  async startService(workspaceId: string, id: string) {
    const appt = await this.findById(workspaceId, id)
    const { synthesized, lifecycleSource } = collapseToState(appt.status as AppointmentStatus, "in_service", appt)
    
    logger.info("Appointment service started", {
      entityType: "appointment",
      entityId: id,
      workspaceId,
      previousState: appt.status,
      newState: "in_service",
      lifecycleSource,
      synthesizedFields: Object.keys(synthesized)
    })

    return db.appointment.update({
      where: { id },
      data: { 
        status: "in_service" as never, 
        serviceStartedAt: new Date(),
        ...(synthesized.checkedInAt && { checkedInAt: synthesized.checkedInAt }),
        lifecycleSource
      },
    })
  },

  async complete(workspaceId: string, id: string): Promise<{ appointment: unknown; visit: unknown }> {
    const appt = await this.findById(workspaceId, id)
    const { synthesized, lifecycleSource } = collapseToState(appt.status as AppointmentStatus, "service_complete", appt)
    
    const now = new Date()
    const today = new Date(now)
    today.setHours(0, 0, 0, 0)

    // Get appointment services for totals
    const apptServices = await db.appointmentService.findMany({ where: { appointmentId: id } })
    const totalAmount = apptServices.reduce((sum, s) => sum + Number(s.price), 0)

    const apptData = await db.appointment.findUnique({ where: { id } })
    
    let visit = null;
    
    const baseData = { 
      status: "service_complete" as never,
      completedAt: new Date(),
      ...(synthesized.checkedInAt && { checkedInAt: synthesized.checkedInAt }),
      ...(synthesized.serviceStartedAt && { serviceStartedAt: synthesized.serviceStartedAt }),
      lifecycleSource
    }

    logger.info("Appointment service completed", {
      entityType: "appointment",
      entityId: id,
      workspaceId,
      previousState: appt.status,
      newState: "service_complete",
      lifecycleSource,
      synthesizedFields: Object.keys(synthesized)
    })

    if (apptData?.customerId) {
      // Set service_complete + create Visit in a single transaction
      const result = await db.$transaction(async (tx) => {
        const newVisit = await tx.visit.create({
          data: {
            workspaceId,
            customerId: apptData.customerId!,
            totalAmount,
            serviceCount: apptServices.length,
            visitDate: today,
          },
        })

        const appointment = await tx.appointment.update({
          where: { id },
          data: {
            ...baseData,
            visitId: newVisit.id
          },
        })

        return { appointment, visit: newVisit }
      })
      
      return result
    } else {
      const appointment = await db.appointment.update({
        where: { id },
        data: baseData,
      })
      return { appointment, visit }
    }
  },

  // Mark as fully paid — transitions service_complete → completed
  async markPaid(workspaceId: string, id: string): Promise<unknown> {
    const appt = await this.findById(workspaceId, id)
    return db.appointment.update({
      where: { id },
      data: { status: "completed" as never, completedAt: new Date() },
    })
  },

  async cancel(workspaceId: string, id: string, reason?: string, cancelledBy?: string) {
    const appt = await this.findById(workspaceId, id)
    const validation = appointmentStateMachine.validate(appt.status as AppointmentStatus, "cancelled")
    if (!validation.valid) {
      throw new Error(`State Machine Error: ${validation.reason || "Cannot cancel an appointment that is already in service or completed."}`)
    }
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
    const appt = await this.findById(workspaceId, id)
    const validation = appointmentStateMachine.validate(appt.status as AppointmentStatus, "no_show", {
      appointmentId: id,
      startsAt: appt.startsAt
    })
    if (!validation.valid) {
      throw new Error(`State Machine Error: ${validation.reason || "Cannot mark no-show."}`)
    }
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
    
    // Only check old staff if we aren't reassigning
    if (!primaryStaffId || primaryStaffId === appt.primaryStaffId) {
      appt.appointmentServices.forEach((as: any) => {
        as.staff.forEach((s: any) => staffIdsToCheck.add(s.staffId))
      })
    }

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

    const isPrimaryChanged = primaryStaffId && primaryStaffId !== appt.primaryStaffId;

    if (isPrimaryChanged) {
      return db.$transaction(async (tx) => {
        const updatedAppt = await tx.appointment.update({
          where: { id },
          data: {
            startsAt,
            endsAt,
            status: "booked" as never,
            primaryStaffId,
          },
          include: appointmentDetailInclude
        });

        for (const as of appt.appointmentServices) {
          if (as.staff.length > 0) {
            await tx.appointmentServiceStaff.updateMany({
              where: { appointmentServiceId: as.id, staffId: as.staff[0].staffId },
              data: { staffId: primaryStaffId }
            });
          } else {
            await tx.appointmentServiceStaff.create({
              data: {
                appointmentServiceId: as.id,
                staffId: primaryStaffId as string
              }
            });
          }
        }

        return tx.appointment.findUniqueOrThrow({
          where: { id },
          include: appointmentDetailInclude
        });
      });
    }

    return db.appointment.update({
      where: { id },
      data: {
        startsAt,
        endsAt,
        status: "booked" as never,
        ...(primaryStaffId && { primaryStaffId }),
      },
      include: appointmentDetailInclude
    })
  },
}
