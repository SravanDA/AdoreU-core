// AdoreU — Sequence Generation Service
// Handles atomic sequence generation for invoices, credit notes, etc.

import { getTenantDb } from "@/lib/tenant-db"
import { Prisma } from "@prisma/client"

export const sequenceService = {
  /**
   * Generates the next sequential number for a given entity type and prefix.
   * Uses INSERT ... ON CONFLICT ... UPDATE RETURNING for true atomicity.
   *
   * @param workspaceId The workspace ID
   * @param entityType The type of entity (e.g., "INVOICE")
   * @param prefix The prefix (e.g., "INV-2026-")
   * @param padding The number of digits (default: 5)
   * @param tx Optional Prisma transaction client
   */
  async getNextSequence(
    workspaceId: string,
    entityType: string,
    prefix: string,
    padding: number = 5,
    tx?: Prisma.TransactionClient
  ): Promise<string> {
    // @ts-ignore: Excessive stack depth for transaction client comparison
    const tenantDb = tx ?? getTenantDb(workspaceId)

    // ponytail: atomic via INSERT ON CONFLICT — no read-then-write race
    const rows: any[] = await tenantDb.$queryRawUnsafe(
      `INSERT INTO "document_sequences" ("id", "workspace_id", "entity_type", "prefix", "current_number", "padding", "updated_at")
       VALUES (gen_random_uuid(), $1, $2, $3, 1, $4, now())
       ON CONFLICT ("workspace_id", "entity_type", "prefix")
       DO UPDATE SET "current_number" = "document_sequences"."current_number" + 1, "updated_at" = now()
       RETURNING "current_number", "padding"`,
      workspaceId,
      entityType,
      prefix,
      padding
    )

    const seq = rows[0]
    const sequenceNumberStr = String(seq.current_number).padStart(seq.padding, "0")
    return `${prefix}${sequenceNumberStr}`
  }
}

