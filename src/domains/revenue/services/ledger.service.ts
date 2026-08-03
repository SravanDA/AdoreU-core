import { db } from "@/lib/db"
import { LedgerAccount } from "@prisma/client"
import { Prisma } from "@prisma/client"
import { EventTypes, publishEvent } from "@/lib/events"

export type LedgerLineInput = {
  accountId: LedgerAccount
  isDebit: boolean
  amount: number
}

export type JournalEntryInput = {
  date: Date
  description: string
  referenceId?: string
  referenceType?: string
  lines: LedgerLineInput[]
}

export const ledgerService = {
  /**
   * Posts a new Journal Entry. Enforces Double-Entry balancing (Sum of Debits == Sum of Credits).
   */
  async postJournalEntry(workspaceId: string, input: JournalEntryInput, performedBy: string, tx: any = db) {
    // 1. Validate Balance
    let totalDebits = 0
    let totalCredits = 0

    for (const line of input.lines) {
      if (line.amount <= 0) {
        throw new Error("Ledger line amounts must be strictly positive.")
      }
      if (line.isDebit) {
        totalDebits += line.amount
      } else {
        totalCredits += line.amount
      }
    }

    // Floating point math safe check (round to 2 decimals)
    if (Math.round(totalDebits * 100) !== Math.round(totalCredits * 100)) {
      throw new Error(`Journal Entry is unbalanced. Debits: ${totalDebits}, Credits: ${totalCredits}`)
    }

    // 2. Post to DB
    const entry = await tx.journalEntry.create({
      data: {
        workspaceId,
        date: input.date,
        description: input.description,
        referenceId: input.referenceId,
        referenceType: input.referenceType,
        createdBy: performedBy,
        lines: {
          create: input.lines.map((l: any) => ({
            accountId: l.accountId,
            isDebit: l.isDebit,
            amount: new Prisma.Decimal(l.amount)
          }))
        }
      },
      include: {
        lines: true
      }
    })

    // 3. Emit Domain Event
    // If inside a transaction, the event will publish immediately.
    // In a stricter system, outbox pattern should be used here.
    await publishEvent({
      type: EventTypes.FINANCIAL_LEDGER_POSTED,
      workspaceId,
      entityType: "journal_entry",
      entityId: entry.id,
      performedBy,
      payload: { 
        totalAmount: totalDebits,
        referenceId: input.referenceId 
      }
    })

    return entry
  },

  /**
   * Reverses a Journal Entry immutably.
   */
  async reverseJournalEntry(workspaceId: string, entryId: string, reason: string, performedBy: string) {
    const originalEntry = await db.journalEntry.findUnique({
      where: { id: entryId },
      include: { lines: true }
    })

    if (!originalEntry) throw new Error("Original Journal Entry not found.")
    if (originalEntry.workspaceId !== workspaceId) throw new Error("Unauthorized.")
    if (originalEntry.reversesEntryId) throw new Error("Cannot reverse a reversal entry.")

    // Check if it's already reversed
    const existingReversal = await db.journalEntry.findFirst({
      where: { reversesEntryId: entryId }
    })

    if (existingReversal) {
      throw new Error("Entry has already been reversed.")
    }

    // Create inverted lines
    const reversalLines: LedgerLineInput[] = originalEntry.lines.map(line => ({
      accountId: line.accountId,
      isDebit: !line.isDebit, // Flip Debit/Credit
      amount: Number(line.amount)
    }))

    const reversalEntry = await this.postJournalEntry(workspaceId, {
      date: new Date(),
      description: `REVERSAL of ${originalEntry.id}: ${reason}`,
      referenceId: originalEntry.referenceId || undefined,
      referenceType: originalEntry.referenceType || undefined,
      lines: reversalLines
    }, performedBy)

    // Link the reversal back to original
    await db.journalEntry.update({
      where: { id: reversalEntry.id },
      data: { reversesEntryId: originalEntry.id }
    })

    return reversalEntry
  }
}
