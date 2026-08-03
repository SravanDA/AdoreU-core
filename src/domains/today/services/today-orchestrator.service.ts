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
import { todayWhisperService } from "./today-whisper.service"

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
    const safeQuery = async <T>(promise: Promise<T>, fallback: T): Promise<T> => {
      try { return await promise } catch (e) { return fallback }
    }

    const appointments = await safeQuery(getSharedAppointments(workspaceId, config.timezone, branchId), [])
    const invoices = await safeQuery(getSharedInvoices(workspaceId, config.timezone), { earnedRevenue: 0, pendingCheckouts: [] })
    const lastWeek = await safeQuery(todayInvoiceRepository.getLastWeekSummary(workspaceId, config.timezone), { revenue: 0, appointments: 0 })

    return todayPulseService.compute(appointments, invoices, config, lastWeek)
  },

  // ... getMission remains unchanged ...
  async getMission(workspaceId: string, userId: string, userName: string, branchId?: string) {
    const config = await getConfig(workspaceId)
    const safeQuery = async <T>(promise: Promise<T>, fallback: T): Promise<T> => {
      try { return await promise } catch (e) { return fallback }
    }

    // Load sequentially to prevent DB connection pool deadlock
    const appointments = await safeQuery(getSharedAppointments(workspaceId, config.timezone, branchId), [])
    const invoices = await safeQuery(getSharedInvoices(workspaceId, config.timezone), { earnedRevenue: 0, pendingCheckouts: [] })
    const trends = await safeQuery(todayInvoiceRepository.getMissionTrends(workspaceId, config.timezone), { topServices: [], topTeam: [] })
    const atRisk = await safeQuery(getCustomersAtRisk(workspaceId), [])
    const expiring = await safeQuery(getExpiringEntitlements(workspaceId), [])
    const snoozed = await safeQuery(getSnoozedIds(workspaceId, userId), [])
    const dismissed = await safeQuery(getDismissedIds(workspaceId, userId), [])

    return todayMissionService.compute(
      userName, 
      appointments, 
      config,
      snoozed,
      dismissed,
      atRisk,
      expiring,
      invoices.pendingCheckouts,
      trends
    )
  },

  async getMoments(workspaceId: string, branchId?: string) {
    const config = await getConfig(workspaceId)
    let appointments: any[] = []
    try {
      appointments = await getSharedAppointments(workspaceId, config.timezone, branchId)
    } catch (e) {
      console.error("Failed to load appointments for moments", e)
    }
    return todayMomentsService.compute(appointments, config.timezone)
  },

  async getFloor(workspaceId: string, branchId?: string) {
    const config = await getConfig(workspaceId)
    const safeQuery = async <T>(promise: Promise<T>, fallback: T): Promise<T> => {
      try { return await promise } catch (e) { return fallback }
    }

    const appointments = await safeQuery(getSharedAppointments(workspaceId, config.timezone, branchId), [])
    const staffAvailability = await safeQuery(getStaffAvailability(workspaceId), [])

    return todayFloorService.compute(appointments, staffAvailability, config.timezone)
  },

  async getWhispers(workspaceId: string): Promise<string[]> {
    return todayWhisperService.getWhispers(workspaceId)
  },

  async getClientStats(workspaceId: string) {
    return todayCustomerRepository.getClientStats(workspaceId)
  },

  async getEngagementHeatmap(workspaceId: string, branchId?: string) {
    const config = await getConfig(workspaceId)
    return todayAppointmentRepository.getEngagementHeatmap(workspaceId, config.timezone)
  }
}
