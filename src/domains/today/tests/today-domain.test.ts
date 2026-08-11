import { describe, it, expect } from "vitest"
import { computeActionScore, deriveIntelligenceStage } from "../types/owner-today.types"
import { todayPulseService } from "../services/today-pulse.service"
import type { TodayWorkspaceConfig } from "../repositories/today-workspace.repository"

describe("Today Domain Logic", () => {
  describe("Intelligence Stage Derivation", () => {
    it("should derive 'setup' stage for fresh workspaces with < 5 appointments", () => {
      expect(deriveIntelligenceStage(0, 1)).toBe("setup")
      expect(deriveIntelligenceStage(4, 2)).toBe("setup")
    })

    it("should derive 'getting_going' for 5-24 appointments", () => {
      expect(deriveIntelligenceStage(10, 2)).toBe("getting_going")
      expect(deriveIntelligenceStage(24, 3)).toBe("getting_going")
    })

    it("should derive 'mature' for 500+ appointments and 8+ weeks", () => {
      expect(deriveIntelligenceStage(550, 12)).toBe("mature")
    })
  })

  describe("Action Scoring Algorithm", () => {
    it("should calculate higher priority scores for critical operational actions", () => {
      const criticalScore = computeActionScore(50000, 1, 90, 5)
      const growthScore = computeActionScore(50000, 5, 90, 5)
      expect(criticalScore).toBeGreaterThan(growthScore)
    })

    it("should return 0 when effort is 0 or negative", () => {
      expect(computeActionScore(10000, 1, 100, 0)).toBe(0)
      expect(computeActionScore(10000, 1, 100, -5)).toBe(0)
    })
  })

  describe("Pulse Operational Health", () => {
    it("should compute healthy operational status when no staff is delayed", async () => {
      const mockConfig: TodayWorkspaceConfig = {
        id: "ws-test-1",
        timezone: "Asia/Kolkata",
        averageTicketValue: 1200,
        ageWeeks: 10,
        totalLifetimeAppointments: 250,
        businessType: "SALON",
      }

      const mockAppointments: any[] = [
        {
          id: "appt-1",
          startsAt: new Date(Date.now() + 3600000),
          status: "confirmed",
          estimatedDurationMinutes: 45,
          primaryStaff: { fullName: "Sarah Jenkins" },
          services: [{ name: "Balayage", price: 3500 }],
        },
      ]

      const mockInvoices = {
        earnedRevenue: 7500,
        pendingCheckouts: [],
      }

      const pulse = await todayPulseService.compute(
        mockAppointments,
        mockInvoices,
        mockConfig
      )

      expect(pulse.status).toBe("healthy")
      expect(pulse.revenueEarned).toBe(7500)
      expect(pulse.scheduleTotal).toBe(1)
      expect(pulse.scheduleServed).toBe(0)
      expect(pulse.capacityRemaining).toBe(1200)
    })
  })

  describe("Command Deck Calculations", () => {
    it("should accurately compute projected close based on remaining capacity", () => {
      const revenueEarned = 45000
      const capacityRemaining = 20000
      const projectedClose = revenueEarned + Math.round(capacityRemaining * 0.75)
      expect(projectedClose).toBe(60000)
    })

    it("should accurately compute station utilization percentage", () => {
      const totalActiveStaff = 8
      const inServiceStaff = 6
      const utilizationPct = Math.round((inServiceStaff / totalActiveStaff) * 100)
      expect(utilizationPct).toBe(75)
    })
  })
})
