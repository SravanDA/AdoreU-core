// AdoreU — Appointment Service
// Every status transition emits an event.
// On completion: Visit created + customer stats updated.

import { appointmentRepository } from "../repositories/appointment.repository"
import { customerRepository } from "@/domains/guest/repositories/customer.repository"
import { inventoryService } from "@/domains/catalog/inventory/services/inventory.service"
import { healthScoringService } from "@/domains/guest/services/health-scoring.service"
import { eventBus, EventTypes } from "@/lib/events"
import type {
  BookAppointmentInput,
  AppointmentListFilters,
  CancelInput,
  RescheduleInput,
  BookGroupAppointmentInput,
} from "../types/appointment.types"
import { db } from "@/lib/db"

export const appointmentService = {
  // ─── Queries ──────────────────────────────────────────────

  async listAppointments(workspaceId: string, filters: AppointmentListFilters = {}) {
    return appointmentRepository.list(workspaceId, filters)
  },

  async listAppointmentsLite(workspaceId: string, filters: AppointmentListFilters = {}) {
    return appointmentRepository.listLite(workspaceId, filters)
  },

  async getAppointment(workspaceId: string, id: string) {
    return appointmentRepository.findById(workspaceId, id)
  },

  // ─── Booking ──────────────────────────────────────────────

  async book(workspaceId: string, input: BookAppointmentInput, performedBy: string, overrideConflict: boolean = false) {
    const appointment = await appointmentRepository.book(workspaceId, input, performedBy, overrideConflict)

    // Fire-and-forget: automation confirmation, intelligence, and audit listeners
    // don't need to block the booking response. They still run and enqueue to Redis.
    eventBus.emit(EventTypes.APPOINTMENT_BOOKED, {
      type: EventTypes.APPOINTMENT_BOOKED,
      workspaceId,
      entityType: "appointment",
      entityId: appointment.id,
      timestamp: new Date(),
      performedBy,
      payload: {
        customerId: appointment.customerId,
        startsAt: appointment.startsAt,
        type: appointment.type,
      },
    }).catch(err => console.error("[EventBus] Fire-and-forget error for APPOINTMENT_BOOKED:", err))

    return appointment
  },

  async bookGroup(workspaceId: string, input: BookGroupAppointmentInput, performedBy: string, overrideConflict: boolean = false) {
    const group = await appointmentRepository.bookGroup(workspaceId, input, performedBy, overrideConflict)

    for (const apt of group.appointments) {
      await eventBus.emit(EventTypes.APPOINTMENT_BOOKED, {
        type: EventTypes.APPOINTMENT_BOOKED,
        workspaceId,
        entityType: "appointment",
        entityId: apt.id,
        timestamp: new Date(),
        performedBy,
        payload: {
          customerId: apt.customerId,
          startsAt: apt.startsAt,
          type: apt.type,
          groupId: group.id,
        },
      })
    }

    return group
  },

  // ─── Lifecycle Transitions ────────────────────────────────

  async payDeposit(workspaceId: string, id: string, amount: number, paymentId: string, performedBy?: string) {
    const appointment = await appointmentRepository.payDeposit(workspaceId, id, amount, paymentId)

    // Optional: emit an event for deposit paid
    await eventBus.emit(EventTypes.APPOINTMENT_CONFIRMED, {
      type: EventTypes.APPOINTMENT_CONFIRMED,
      workspaceId,
      entityType: "appointment",
      entityId: id,
      timestamp: new Date(),
      performedBy,
      payload: { depositPaid: amount, paymentId },
    })

    return appointment
  },

  async confirm(workspaceId: string, id: string, performedBy?: string) {
    const appointment = await appointmentRepository.confirm(workspaceId, id)

    await eventBus.emit(EventTypes.APPOINTMENT_CONFIRMED, {
      type: EventTypes.APPOINTMENT_CONFIRMED,
      workspaceId,
      entityType: "appointment",
      entityId: id,
      timestamp: new Date(),
      performedBy,
      payload: {},
    })

    return appointment
  },

  async checkIn(workspaceId: string, id: string, performedBy?: string) {
    const appointment = await appointmentRepository.checkIn(workspaceId, id)

    await eventBus.emit(EventTypes.APPOINTMENT_CHECKED_IN, {
      type: EventTypes.APPOINTMENT_CHECKED_IN,
      workspaceId,
      entityType: "appointment",
      entityId: id,
      timestamp: new Date(),
      performedBy,
      payload: {},
    })

    if (appointment.customerId) {
      await eventBus.emit(EventTypes.CUSTOMER_CHECKED_IN, {
        type: EventTypes.CUSTOMER_CHECKED_IN,
        workspaceId,
        entityType: "customer",
        entityId: appointment.customerId,
        timestamp: new Date(),
        performedBy,
        payload: { appointmentId: id },
      })
    }

    return appointment
  },

  async updateStatus(workspaceId: string, id: string, status: any, performedBy?: string) {
    const appointment = await appointmentRepository.updateStatus(workspaceId, id, status)
    
    // We could emit a generic status change event here if needed
    
    return appointment
  },

  async startService(workspaceId: string, id: string, performedBy?: string) {
    const appointment = await appointmentRepository.startService(workspaceId, id)

    await eventBus.emit(EventTypes.APPOINTMENT_IN_SERVICE, {
      type: EventTypes.APPOINTMENT_IN_SERVICE,
      workspaceId,
      entityType: "appointment",
      entityId: id,
      timestamp: new Date(),
      performedBy,
      payload: {},
    })

    return appointment
  },

  async completeService(workspaceId: string, id: string, performedBy?: string) {
    // Transitions to service_complete (service done, payment pending)
    const { appointment, visit } = await appointmentRepository.complete(workspaceId, id)

    // Emit service completed (not fully paid yet)
    await eventBus.emit(EventTypes.APPOINTMENT_COMPLETED, {
      type: EventTypes.APPOINTMENT_COMPLETED,
      workspaceId,
      entityType: "appointment",
      entityId: id,
      timestamp: new Date(),
      performedBy,
      payload: { customerId: (appointment as { customerId?: string }).customerId },
    })

    // Emit visit created
    if (visit) {
      const visitData = visit as { id: string; customerId: string; totalAmount: unknown; visitDate: Date }
      await eventBus.emit(EventTypes.VISIT_CREATED, {
        type: EventTypes.VISIT_CREATED,
        workspaceId,
        entityType: "visit",
        entityId: visitData.id,
        timestamp: new Date(),
        performedBy,
        payload: { customerId: visitData.customerId, totalAmount: visitData.totalAmount },
      })
    }

    return { appointment, visit }
  },

  // Mark appointment as fully paid — service_complete → completed
  async markPaid(workspaceId: string, id: string, performedBy?: string) {
    return appointmentRepository.markPaid(workspaceId, id)
  },

  async cancel(workspaceId: string, id: string, input: CancelInput = {}, performedBy?: string) {
    const appointment = await appointmentRepository.cancel(
      workspaceId,
      id,
      input.reason,
      performedBy
    )

    await eventBus.emit(EventTypes.APPOINTMENT_CANCELLED, {
      type: EventTypes.APPOINTMENT_CANCELLED,
      workspaceId,
      entityType: "appointment",
      entityId: id,
      timestamp: new Date(),
      performedBy,
      payload: { reason: input.reason },
    })

    return appointment
  },

  async markNoShow(workspaceId: string, id: string, performedBy?: string) {
    const appointment = await appointmentRepository.markNoShow(workspaceId, id)

    await eventBus.emit(EventTypes.APPOINTMENT_NO_SHOW, {
      type: EventTypes.APPOINTMENT_NO_SHOW,
      workspaceId,
      entityType: "appointment",
      entityId: id,
      timestamp: new Date(),
      performedBy,
      payload: {},
    })

    return appointment
  },

  async reschedule(workspaceId: string, id: string, input: RescheduleInput, performedBy?: string) {
    const appointment = await appointmentRepository.reschedule(
      workspaceId,
      id,
      input.startsAt,
      input.primaryStaffId
    )

    await eventBus.emit(EventTypes.APPOINTMENT_RESCHEDULED, {
      type: EventTypes.APPOINTMENT_RESCHEDULED,
      workspaceId,
      entityType: "appointment",
      entityId: id,
      timestamp: new Date(),
      performedBy,
      payload: { newStartsAt: input.startsAt },
    })
    return appointment
  },

  async updateAppointment(workspaceId: string, id: string, data: { startsAt?: Date, endsAt?: Date, estimatedDurationMinutes?: number, primaryStaffId?: string, notes?: string }, performedBy: string, overrideConflict: boolean = false) {
    const oldState = await appointmentRepository.findById(workspaceId, id)
    const appointment = await appointmentRepository.updateAppointment(workspaceId, id, data, overrideConflict)
    
    await eventBus.emit(EventTypes.APPOINTMENT_UPDATED, {
      type: EventTypes.APPOINTMENT_UPDATED,
      workspaceId,
      entityType: "appointment",
      entityId: id,
      timestamp: new Date(),
      performedBy,
      payload: {
        customerId: appointment.customerId,
      },
    })

    if (data.startsAt && oldState.startsAt?.getTime() !== data.startsAt.getTime()) {
      await eventBus.emit(EventTypes.APPOINTMENT_TIME_CHANGED, {
        type: EventTypes.APPOINTMENT_TIME_CHANGED,
        workspaceId,
        entityType: "appointment",
        entityId: id,
        timestamp: new Date(),
        performedBy,
        payload: { oldStartsAt: oldState.startsAt, newStartsAt: data.startsAt },
      })
    }

    if (data.primaryStaffId && oldState.primaryStaffId !== data.primaryStaffId) {
      await eventBus.emit(EventTypes.APPOINTMENT_STAFF_CHANGED, {
        type: EventTypes.APPOINTMENT_STAFF_CHANGED,
        workspaceId,
        entityType: "appointment",
        entityId: id,
        timestamp: new Date(),
        performedBy,
        payload: { oldStaffId: oldState.primaryStaffId, newStaffId: data.primaryStaffId },
      })
    }
    
    return appointment
  },

  async updateAppointmentServices(workspaceId: string, id: string, services: Array<{ serviceId: string, durationMinutes: number, price: unknown, staffId: string, sortOrder: number }>, overrideConflict: boolean = false, performedBy: string) {
    const appointment = await appointmentRepository.updateAppointmentServices(workspaceId, id, services, overrideConflict)
    
    await eventBus.emit(EventTypes.APPOINTMENT_UPDATED, {
      type: EventTypes.APPOINTMENT_UPDATED,
      workspaceId,
      entityType: "appointment",
      entityId: id,
      timestamp: new Date(),
      performedBy,
      payload: {
        customerId: appointment.customerId,
      },
    })

    await eventBus.emit(EventTypes.APPOINTMENT_SERVICES_CHANGED, {
      type: EventTypes.APPOINTMENT_SERVICES_CHANGED,
      workspaceId,
      entityType: "appointment",
      entityId: id,
      timestamp: new Date(),
      performedBy,
      payload: { customerId: appointment.customerId, servicesCount: services.length },
    })

    return appointment
  },

  // ─── Private: Customer Stats Update ───────────────────────

  async addServiceNote(
    workspaceId: string,
    appointmentId: string,
    content: string,
    performedBy: string
  ) {
    const note = await db.serviceNote.create({
      data: {
        workspaceId,
        appointmentId,
        content,
        createdBy: performedBy,
      },
    })
    
    // Note: We're not emitting an event right now, but could if needed.
    return note
  },

}
