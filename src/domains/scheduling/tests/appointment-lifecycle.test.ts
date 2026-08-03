import { describe, it, expect } from "vitest"
import { appointmentStateMachine, getValidTransitions, collapseToState } from "../services/appointment-state-machine"

describe("Appointment Lifecycle & State Machine", () => {
  describe("State Transitions", () => {
    it("should allow valid transition from booked to confirmed, checked_in, in_service, service_complete, cancelled, no_show", () => {
      const valid = getValidTransitions("booked")
      expect(valid).toContain("confirmed")
      expect(valid).toContain("checked_in")
      expect(valid).toContain("in_service")
      expect(valid).toContain("service_complete")
      expect(valid).toContain("cancelled")
      expect(valid).toContain("no_show")
    })

    it("should validate deposit guard on pending_deposit", () => {
      const stateMachine = appointmentStateMachine
      
      // Without deposit paid
      const res1 = stateMachine.validate("pending_deposit", "booked", {
        appointmentId: "app-1",
        depositRequired: true,
        depositPaid: false
      })
      expect(res1.valid).toBe(false)
      expect(res1.reason).toBe("Deposit must be paid to book")

      // With deposit paid
      const res2 = stateMachine.validate("pending_deposit", "booked", {
        appointmentId: "app-1",
        depositRequired: true,
        depositPaid: true
      })
      expect(res2.valid).toBe(true)
    })

    it("should prevent marking no_show before appointment start time", () => {
      const futureDate = new Date(Date.now() + 3600 * 1000) // 1 hour in future
      const stateMachine = appointmentStateMachine

      const res = stateMachine.validate("booked", "no_show", {
        appointmentId: "app-2",
        startsAt: futureDate
      })
      expect(res.valid).toBe(false)
      expect(res.reason).toBe("Cannot mark no-show before appointment starts")
    })

    it("should allow marking no_show after appointment start time", () => {
      const pastDate = new Date(Date.now() - 3600 * 1000) // 1 hour in past
      const stateMachine = appointmentStateMachine

      const res = stateMachine.validate("booked", "no_show", {
        appointmentId: "app-2",
        startsAt: pastDate
      })
      expect(res.valid).toBe(true)
    })

    it("should allow transition from service_complete to completed (mark paid)", () => {
      const stateMachine = appointmentStateMachine
      const res = stateMachine.validate("service_complete", "completed")
      expect(res.valid).toBe(true)
    })

    it("should not allow transitions from terminal states completed, cancelled, no_show", () => {
      expect(getValidTransitions("completed")).toEqual([])
      expect(getValidTransitions("cancelled")).toEqual([])
      expect(getValidTransitions("no_show")).toEqual([])
    })
  })

  describe("collapseToState (Synthesized Timestamps)", () => {
    it("should synthesize checkedInAt and serviceStartedAt when jumping directly from booked to completed", () => {
      const startsAt = new Date("2026-08-01T10:00:00Z")
      const result = collapseToState("booked", "completed", { startsAt })

      expect(result.lifecycleSource).toBe("auto_collapsed")
      expect(result.synthesized.checkedInAt).toEqual(startsAt)
      expect(result.synthesized.serviceStartedAt).toEqual(new Date("2026-08-01T10:05:00Z"))
    })

    it("should synthesize only serviceStartedAt when jumping from checked_in to completed", () => {
      const startsAt = new Date("2026-08-01T10:00:00Z")
      const result = collapseToState("checked_in", "completed", { startsAt })

      expect(result.lifecycleSource).toBe("auto_collapsed")
      expect(result.synthesized.checkedInAt).toBeUndefined()
      expect(result.synthesized.serviceStartedAt).toEqual(new Date("2026-08-01T10:05:00Z"))
    })

    it("should return lifecycleSource staff and empty synthesized timestamps for step-by-step transition", () => {
      const startsAt = new Date("2026-08-01T10:00:00Z")
      const result = collapseToState("in_service", "service_complete", { startsAt })

      expect(result.lifecycleSource).toBe("staff")
      expect(result.synthesized.checkedInAt).toBeUndefined()
      expect(result.synthesized.serviceStartedAt).toBeUndefined()
    })
  })
})
