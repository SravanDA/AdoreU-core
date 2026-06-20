// AdoreU — Appointment Service
// Every status transition emits an event.
// On completion: Visit created + customer stats updated.

import { appointmentRepository } from "../repositories/appointment.repository"
import { customerRepository } from "@/domains/customers/repositories/customer.repository"
import { inventoryService } from "@/domains/inventory/services/inventory.service"
import { healthScoringService } from "@/domains/customers/services/health-scoring.service"
import { eventBus, EventTypes } from "@/lib/events"
import type {
  BookAppointmentInput,
  AppointmentListFilters,
  CancelInput,
  RescheduleInput,
} from "../types/appointment.types"
import { db } from "@/lib/db"

export const appointmentService = {
  // ─── Queries ──────────────────────────────────────────────

  async listAppointments(workspaceId: string, filters: AppointmentListFilters = {}) {
    return appointmentRepository.list(workspaceId, filters)
  },

  async getAppointment(workspaceId: string, id: string) {
    return appointmentRepository.findById(workspaceId, id)
  },

  // ─── Booking ──────────────────────────────────────────────

  async book(workspaceId: string, input: BookAppointmentInput, performedBy: string, overrideConflict: boolean = false) {
    const appointment = await appointmentRepository.book(workspaceId, input, performedBy, overrideConflict)

    await eventBus.emit(EventTypes.APPOINTMENT_BOOKED, {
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
    })

    return appointment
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

  async complete(workspaceId: string, id: string, performedBy?: string) {
    const { appointment, visit } = await appointmentRepository.complete(workspaceId, id)

    // Emit appointment completed
    await eventBus.emit(EventTypes.APPOINTMENT_COMPLETED, {
      type: EventTypes.APPOINTMENT_COMPLETED,
      workspaceId,
      entityType: "appointment",
      entityId: id,
      timestamp: new Date(),
      performedBy,
      payload: {},
    })

    // Emit visit created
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

    // Note: Inventory consumption has been moved to Invoice Finalization (Checkout) 
    // to ensure ad-hoc services added to the cart also consume inventory.

    // Update customer lifetime stats
    const apptData = appointment as { customerId: string }
    await this._updateCustomerStats(workspaceId, apptData.customerId, visitData.totalAmount as number)

    return { appointment, visit }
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

  async _updateCustomerStats(workspaceId: string, customerId: string, visitAmount: number) {
    try {
      // Get current customer
      const customer = await customerRepository.findById(workspaceId, customerId)
      const newTotal = customer.totalVisits + 1
      const newLtv = Number(customer.lifetimeValue) + visitAmount

      // Determine relationship health from frequency
      await customerRepository.updateStats(workspaceId, customerId, {
        lastVisitDate: new Date(),
        totalVisits: newTotal,
        lifetimeValue: newLtv,
      })

      // Run Health Scoring Engine v1
      await healthScoringService.evaluateCustomer(workspaceId, customerId)
    } catch (error) {
      // Non-blocking: stats update failure should not break the checkout flow
      console.error("[AppointmentService] Failed to update customer stats:", error)
    }
  },
}
