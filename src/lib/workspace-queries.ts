// AdoreU — Workspace Isolation Utilities
// Source: Engineering Constitution — Every query MUST be scoped to a workspace.
// Rule: No data leaks between workspaces. Ever.

import { db } from "@/lib/db"

/**
 * Wraps a Prisma query callback with workspace isolation.
 * Ensures the workspaceId is always injected into every query.
 *
 * Usage:
 *   const services = await withWorkspace(workspaceId, (wsId) =>
 *     db.service.findMany({ where: { workspaceId: wsId } })
 *   )
 */
export async function withWorkspace<T>(
  workspaceId: string,
  queryFn: (workspaceId: string) => Promise<T>
): Promise<T> {
  if (!workspaceId) {
    throw new Error(
      "[withWorkspace] workspaceId is required. This is a security boundary."
    )
  }
  return queryFn(workspaceId)
}

/**
 * Common workspace-scoped query helpers.
 * These enforce workspace boundaries at the query level.
 */
export const workspaceQueries = {
  /** Find a single record by ID within a workspace */
  async findUnique<T>(
    workspaceId: string,
    model: {
      findFirst: (args: {
        where: { id: string; workspaceId: string }
      }) => Promise<T | null>
    },
    id: string
  ): Promise<T | null> {
    return model.findFirst({
      where: { id, workspaceId },
    })
  },

  /** Count records within a workspace */
  async count(
    workspaceId: string,
    model: {
      count: (args: { where: { workspaceId: string } }) => Promise<number>
    }
  ): Promise<number> {
    return model.count({
      where: { workspaceId },
    })
  },
}
