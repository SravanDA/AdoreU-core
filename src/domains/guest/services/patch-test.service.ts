import { db } from "@/lib/db"
import { addMonths, isBefore, format } from "date-fns"

export interface RecordPatchTestInput {
  customerId: string
  serviceCategory?: string
  productUsed: string
  result: "negative" | "positive" | "pending"
  notes?: string
  performedBy: string
}

export interface PatchTestStatus {
  hasValidTest: boolean
  status: "valid" | "expired" | "positive_allergy" | "none"
  lastTestDate?: string
  lastProductTested?: string
  expiryDate?: string
  isAllergic: boolean
  allergyNotes?: string
  requiresNewTest: boolean
}

export const patchTestService = {
  /**
   * Retrieves the current allergy & patch-test compliance status for a guest.
   */
  async getStatus(workspaceId: string, customerId: string): Promise<PatchTestStatus> {
    const customer = await db.customer.findUnique({
      where: { id: customerId, workspaceId },
      select: { id: true, tags: true }
    })

    if (!customer) {
      return {
        hasValidTest: false,
        status: "none",
        isAllergic: false,
        requiresNewTest: true
      }
    }

    const memories = await db.relationshipMemory.findMany({
      where: { workspaceId, customerId },
      orderBy: { createdAt: "desc" }
    })

    // Check for explicit positive allergy memories or tags
    const allergyMemories = memories.filter((m: { content: string }) => 
      m.content.toLowerCase().includes("allergy") || 
      m.content.toLowerCase().includes("allergic") || 
      m.content.toLowerCase().includes("patch test: positive")
    )

    if (allergyMemories.length > 0 || (customer.tags || []).some(t => t.includes("allergy") || t.includes("patch_result:positive"))) {
      const lastNote = allergyMemories[0]?.content || "Documented chemical sensitivity"
      return {
        hasValidTest: false,
        status: "positive_allergy",
        isAllergic: true,
        allergyNotes: lastNote,
        requiresNewTest: false
      }
    }

    // Find the most recent patch test memory
    const testMemory = memories.find((m: { content: string }) => 
      m.content.toLowerCase().includes("patch test")
    )

    if (!testMemory) {
      return {
        hasValidTest: false,
        status: "none",
        isAllergic: false,
        requiresNewTest: true
      }
    }

    const testDate = new Date(testMemory.createdAt)
    const expiryDate = addMonths(testDate, 6) // Standard 6-month validity in professional salons
    const isExpired = isBefore(expiryDate, new Date())

    return {
      hasValidTest: !isExpired,
      status: isExpired ? "expired" : "valid",
      lastTestDate: testDate.toISOString(),
      lastProductTested: testMemory.content,
      expiryDate: expiryDate.toISOString(),
      isAllergic: false,
      requiresNewTest: isExpired
    }
  },

  /**
   * Records a new allergy patch-test result.
   */
  async recordTest(workspaceId: string, input: RecordPatchTestInput) {
    const testDateStr = format(new Date(), "yyyy-MM-dd")
    const resultLabel = input.result === "positive" ? "POSITIVE (Adverse Reaction)" : "NEGATIVE (Clear/Safe)"
    const content = `Patch Test: ${resultLabel} for ${input.productUsed}. Notes: ${input.notes || "None"}`

    // 1. Create a RelationshipMemory
    const memory = await db.relationshipMemory.create({
      data: {
        workspaceId,
        customerId: input.customerId,
        title: `Patch Test: ${resultLabel}`,
        category: "sensitivity",
        content,
        importance: input.result === "positive" ? "critical" : "important",
        source: "manual",
        createdBy: input.performedBy
      }
    })

    // 2. Update Customer tags for quick indexing
    const customer = await db.customer.findUnique({
      where: { id: input.customerId },
      select: { tags: true }
    })

    const filteredTags = (customer?.tags || []).filter(t => !t.startsWith("patch_"))
    const newTags = [
      ...filteredTags,
      `patch_tested:${testDateStr}`,
      `patch_result:${input.result}`
    ]

    await db.customer.update({
      where: { id: input.customerId },
      data: { tags: newTags }
    })

    return memory
  }
}
