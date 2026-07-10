import { cache } from "react"
import { todayAppointmentRepository } from "../repositories/today-appointment.repository"
import { todayInvoiceRepository } from "../repositories/today-invoice.repository"
import { todayWorkspaceRepository } from "../repositories/today-workspace.repository"
import { todayTeamRepository } from "../repositories/today-team.repository"
import { todayCustomerRepository } from "../repositories/today-customer.repository"
import { snoozedActionRepository } from "../repositories/snoozed-action.repository"
import { dismissedActionRepository } from "../repositories/dismissed-action.repository"

import { todayPulseService } from "./today-pulse.service"
import { todayMissionService } from "./today-mission.service"
import { todayMomentsService } from "./today-moments.service"
import { todayFloorService } from "./today-floor.service"

import type { OwnerTodayData, TodayMeta } from "../types/owner-today.types"

// Feature Flags are currently managed by a simple map per workspace.
const getFeatureFlags = cache(async (workspaceId: string) => ({
  today_widget_pulse: true,
  today_widget_mission: true,
  today_widget_moments: true,
  today_widget_floor: true,
}))

// ─── Deduplicated Data Loaders ───────────────────────────────────────────────

const getConfig = cache(async (workspaceId: string) => 
  todayWorkspaceRepository.getConfig(workspaceId)
)

const getSharedAppointments = cache(async (workspaceId: string, timezone: string, branchId?: string) => 
  todayAppointmentRepository.getTodayWithCustomers(workspaceId, timezone, branchId)
)

const getSharedInvoices = cache(async (workspaceId: string, timezone: string) => 
  todayInvoiceRepository.getTodaySummary(workspaceId, timezone)
)

const getStaffAvailability = cache(async (workspaceId: string) => 
  todayTeamRepository.getTodayStaffAvailability(workspaceId, new Date().getDay())
)

const getCustomersAtRisk = cache(async (workspaceId: string) => 
  todayCustomerRepository.getTopOverdueCustomers(workspaceId, 20)
)

const getExpiringEntitlements = cache(async (workspaceId: string) => 
  todayCustomerRepository.getExpiringEntitlements(workspaceId)
)

const getSnoozedIds = cache(async (workspaceId: string, userId: string) => 
  snoozedActionRepository.getActiveIds(workspaceId, userId)
)

const getDismissedIds = cache(async (workspaceId: string, userId: string) => 
  dismissedActionRepository.getTodayIds(workspaceId, userId)
)

export const todayOrchestratorService = {
  
  async getMeta(workspaceId: string, branchId?: string): Promise<TodayMeta> {
    const config = await getConfig(workspaceId)
    const featureFlags = await getFeatureFlags(workspaceId)
    // To accurately compute phase, we need appointments, but we don't want to block meta rendering on it.
    // For now, we return active. The widget renderer will pass actual phase.
    return {
      workspaceId,
      branchId,
      computedAt: new Date().toISOString(),
      schemaVersion: "v4.0",
      totalLifetimeAppointments: config.totalLifetimeAppointments,
      workspaceAgeWeeks: config.ageWeeks,
      dayPhase: "active",
      businessType: config.businessType,
      featureFlags,
    }
  },

  async getPulse(workspaceId: string, branchId?: string) {
    const config = await getConfig(workspaceId)
    const results = await Promise.allSettled([
      getSharedAppointments(workspaceId, config.timezone, branchId),
      getSharedInvoices(workspaceId, config.timezone)
    ])
    
    if (results[0].status === 'rejected') throw results[0].reason
    const appointments = results[0].value
    
    if (results[1].status === 'rejected') throw results[1].reason
    const invoices = results[1].value

    return todayPulseService.compute(appointments, invoices, config)
  },

  // ... getMission remains unchanged ...
  async getMission(workspaceId: string, userId: string, userName: string, branchId?: string) {
    const config = await getConfig(workspaceId)
    const results = await Promise.allSettled([
      getSharedAppointments(workspaceId, config.timezone, branchId),
      getSharedInvoices(workspaceId, config.timezone),
      getCustomersAtRisk(workspaceId),
      getExpiringEntitlements(workspaceId),
      getSnoozedIds(workspaceId, userId),
      getDismissedIds(workspaceId, userId)
    ])
    
    // Core dependencies (must succeed)
    if (results[0].status === 'rejected') throw results[0].reason
    const appointments = results[0].value
    
    if (results[1].status === 'rejected') throw results[1].reason
    const invoices = results[1].value

    // Optional dependencies (graceful fallback on connection miss)
    const customersAtRisk = results[2].status === 'fulfilled' ? results[2].value : []
    const expiringEntitlements = results[3].status === 'fulfilled' ? results[3].value : []
    const snoozedIds = results[4].status === 'fulfilled' ? results[4].value : []
    const dismissedIds = results[5].status === 'fulfilled' ? results[5].value : []
    
    return todayMissionService.compute(
      userName,
      appointments,
      config,
      snoozedIds,
      dismissedIds,
      customersAtRisk,
      expiringEntitlements,
      invoices.pendingCheckouts
    )
  },

  async getMoments(workspaceId: string, branchId?: string) {
    const config = await getConfig(workspaceId)
    const appointments = await getSharedAppointments(workspaceId, config.timezone, branchId)
    return todayMomentsService.compute(appointments, config.timezone)
  },

  async getFloor(workspaceId: string, branchId?: string) {
    const config = await getConfig(workspaceId)
    const results = await Promise.allSettled([
      getSharedAppointments(workspaceId, config.timezone, branchId),
      getStaffAvailability(workspaceId)
    ])
    
    if (results[0].status === 'rejected') throw results[0].reason
    const appointments = results[0].value
    
    const staffAvailability = results[1].status === 'fulfilled' ? results[1].value : []

    return todayFloorService.compute(appointments, staffAvailability, config.timezone)
  }
}
