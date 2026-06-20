// AdoreU — Core Library Tests
// Tests for workspace isolation, error hierarchy, and event bus

import { describe, it, expect, vi } from "vitest"
import { withWorkspace } from "@/lib/workspace-queries"
import { DomainError, NotFoundError, ValidationError, UnauthorizedError } from "@/lib/errors"
import { eventBus } from "@/lib/events"

// ============================================================
// Workspace Isolation
// ============================================================

describe("withWorkspace", () => {
  it("passes workspaceId to the query function", async () => {
    const mockQuery = vi.fn().mockResolvedValue([{ id: "1" }])
    const result = await withWorkspace("ws-123", mockQuery)

    expect(mockQuery).toHaveBeenCalledWith("ws-123")
    expect(result).toEqual([{ id: "1" }])
  })

  it("throws when workspaceId is empty", async () => {
    await expect(
      withWorkspace("", vi.fn())
    ).rejects.toThrow("workspaceId is required")
  })
})

// ============================================================
// Error Hierarchy
// ============================================================

describe("DomainError hierarchy", () => {
  it("creates a NotFoundError with entity and id", () => {
    const err = new NotFoundError("Customer", "cust-123")
    expect(err).toBeInstanceOf(DomainError)
    expect(err.message).toContain("Customer")
    expect(err.message).toContain("cust-123")
    expect(err.code).toBe("NOT_FOUND")
    expect(err.statusCode).toBe(404)
  })

  it("creates a ValidationError with fields", () => {
    const err = new ValidationError("Invalid input", { email: ["required"] })
    expect(err).toBeInstanceOf(DomainError)
    expect(err.code).toBe("VALIDATION_ERROR")
    expect(err.statusCode).toBe(422)
    expect(err.fields).toEqual({ email: ["required"] })
  })

  it("creates an UnauthorizedError", () => {
    const err = new UnauthorizedError()
    expect(err).toBeInstanceOf(DomainError)
    expect(err.code).toBe("UNAUTHORIZED")
    expect(err.statusCode).toBe(401)
  })
})

// ============================================================
// Event Bus
// ============================================================

describe("eventBus", () => {
  it("emits and receives events", async () => {
    const handler = vi.fn()

    eventBus.on("test.created", handler)
    await eventBus.emit("test.created", { id: "1" })

    expect(handler).toHaveBeenCalledWith({ id: "1" })

    // Cleanup
    eventBus.off("test.created", handler)
  })

  it("unsubscribes correctly via off()", async () => {
    const handler = vi.fn()

    eventBus.on("test.unsub", handler)
    eventBus.off("test.unsub", handler)
    await eventBus.emit("test.unsub", {})

    expect(handler).not.toHaveBeenCalled()
  })

  it("does not cross-fire between event types", async () => {
    const handler = vi.fn()

    eventBus.on("type.a", handler)
    await eventBus.emit("type.b", {})

    expect(handler).not.toHaveBeenCalled()

    // Cleanup
    eventBus.off("type.a", handler)
  })
})
