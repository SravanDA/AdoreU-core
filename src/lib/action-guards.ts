// AdoreU — Server Action Security Wrappers
// GAP-001 + GAP-002: Mandatory auth enforcement and input validation
// Every server action must use these wrappers. Auth is enforced by construction.

import { loadSession } from "@/lib/session"
import { ActionResult, ok, fail } from "@/lib/action-result"
import { requireCapability } from "@/lib/capability"
import type { WorkspaceContextValue } from "@/lib/workspace-context"
import { z } from "zod"
import { logger } from "@/lib/logger"
import { runWithLoggerContext, type LoggerContextData } from "@/lib/logger-context"
import { randomUUID } from "crypto"

// ─────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────

export type AuthenticatedSession = WorkspaceContextValue

// ─────────────────────────────────────────────
// withAuth — Enforces authentication on every call
// Usage: export const myAction = withAuth(async (session) => { ... })
// ─────────────────────────────────────────────

export function withAuth<TArgs extends unknown[], TResult>(
  fn: (session: AuthenticatedSession, ...args: TArgs) => Promise<TResult>
) {
  return async (...args: TArgs): Promise<ActionResult<TResult>> => {
    const ctx: LoggerContextData = { requestId: randomUUID() }
    return runWithLoggerContext(ctx, async () => {
      try {
        const session = await loadSession()
        ctx.userId = session.user.id
        ctx.workspaceId = session.workspace.id
        const result = await fn(session, ...args)
        return ok(result)
      } catch (error) {
        logger.error("Server action failed", error, {
          entityType: "server-action",
        })
        const result = fail(error)
        if (!result.success && result.error.includes("An unexpected error occurred")) {
          result.error = `${result.error} (Trace: ${ctx.requestId})`
        }
        return result
      }
    })
  }
}

// ─────────────────────────────────────────────
// withAuthAndValidation — Auth + Zod input validation
// Usage: export const myAction = withAuthAndValidation(mySchema, async (session, validated) => { ... })
// ─────────────────────────────────────────────

export function withAuthAndValidation<TSchema extends z.ZodTypeAny, TResult>(
  schema: TSchema,
  fn: (session: AuthenticatedSession, input: z.infer<TSchema>) => Promise<TResult>
) {
  return async (rawInput: unknown): Promise<ActionResult<TResult>> => {
    const ctx: LoggerContextData = { requestId: randomUUID() }
    return runWithLoggerContext(ctx, async () => {
      try {
        const session = await loadSession()
        ctx.userId = session.user.id
        ctx.workspaceId = session.workspace.id
        const parsed = schema.parse(rawInput)
        const result = await fn(session, parsed)
        return ok(result)
      } catch (error) {
        if (error instanceof z.ZodError) {
          const message = (error as z.ZodError<any>).issues.map(e => `${e.path.join(".")}: ${e.message}`).join(", ")
          logger.warn("Validation failed in server action", {
            entityType: "validation",
            entityId: message,
          })
          return fail(new Error(`Validation failed: ${message}`))
        }
        logger.error("Server action failed", error, {
          entityType: "server-action",
        })
        const result = fail(error)
        if (!result.success && result.error.includes("An unexpected error occurred")) {
          result.error = `${result.error} (Trace: ${ctx.requestId})`
        }
        return result
      }
    })
  }
}

// ─────────────────────────────────────────────
// withCapability — Auth + capability enforcement
// Usage: export const myAction = withCapability("checkout:invoice.create", async (session) => { ... })
// ─────────────────────────────────────────────

export function withCapability<TArgs extends unknown[], TResult>(
  capabilityCode: string,
  fn: (session: AuthenticatedSession, ...args: TArgs) => Promise<TResult>
) {
  return async (...args: TArgs): Promise<ActionResult<TResult>> => {
    const ctx: LoggerContextData = { requestId: randomUUID() }
    return runWithLoggerContext(ctx, async () => {
      try {
        const session = await loadSession()
        ctx.userId = session.user.id
        ctx.workspaceId = session.workspace.id
        await requireCapability({
          workspaceId: session.workspace.id,
          userId: session.user.id,
          capabilityCode,
        })
        const result = await fn(session, ...args)
        return ok(result)
      } catch (error) {
        logger.error("Capability-gated action failed", error, {
          entityType: "server-action",
          entityId: capabilityCode,
        })
        const result = fail(error)
        if (!result.success && result.error.includes("An unexpected error occurred")) {
          result.error = `${result.error} (Trace: ${ctx.requestId})`
        }
        return result
      }
    })
  }
}

// ─────────────────────────────────────────────
// withCapabilityAndValidation — Auth + capability + Zod validation
// Usage: export const myAction = withCapabilityAndValidation("code", schema, async (session, input) => { ... })
// ─────────────────────────────────────────────

export function withCapabilityAndValidation<TSchema extends z.ZodTypeAny, TResult>(
  capabilityCode: string,
  schema: TSchema,
  fn: (session: AuthenticatedSession, input: z.infer<TSchema>) => Promise<TResult>
) {
  return async (rawInput: unknown): Promise<ActionResult<TResult>> => {
    const ctx: LoggerContextData = { requestId: randomUUID() }
    return runWithLoggerContext(ctx, async () => {
      try {
        const session = await loadSession()
        ctx.userId = session.user.id
        ctx.workspaceId = session.workspace.id
        await requireCapability({
          workspaceId: session.workspace.id,
          userId: session.user.id,
          capabilityCode,
        })
        const parsed = schema.parse(rawInput)
        const result = await fn(session, parsed)
        return ok(result)
      } catch (error) {
        if (error instanceof z.ZodError) {
          const message = (error as z.ZodError<any>).issues.map(e => `${e.path.join(".")}: ${e.message}`).join(", ")
          return fail(new Error(`Validation failed: ${message}`))
        }
        logger.error("Capability-gated action failed", error, {
          entityType: "server-action",
          entityId: capabilityCode,
        })
        const result = fail(error)
        if (!result.success && result.error.includes("An unexpected error occurred")) {
          result.error = `${result.error} (Trace: ${ctx.requestId})`
        }
        return result
      }
    })
  }
}
