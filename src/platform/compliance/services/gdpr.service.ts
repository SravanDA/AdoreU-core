import { db } from "@/lib/db"
import { PII_FIELDS } from "@/lib/utils/data-classification"

export class GDPRService {
  /**
   * Generates a data export for a specific customer as required by GDPR Right of Access.
   */
  static async exportCustomerData(customerId: string) {
    const customer = await db.customer.findUnique({
      where: { id: customerId },
      include: {
        appointments: true,
        journeys: true,
        memories: true,
        interactions: true
      }
    })

    if (!customer) throw new Error("Customer not found")

    // In a real system, we'd also fetch interaction logs, emails, etc.
    return {
      exportDate: new Date(),
      customer,
      piiFieldsIdentified: PII_FIELDS,
      systemData: {
        totalAppointments: (customer as any).appointments?.length || 0,
        totalMemberships: 0 // Mocking memberships length since it was removed
      }
    }
  }

  /**
   * Processes a Right to Erasure request.
   * Anonymizes customer data while retaining anonymous transaction history for accounting.
   */
  static async eraseCustomer(customerId: string) {
    // 1. First, anonymize the main customer record
    await db.customer.update({
      where: { id: customerId },
      data: {
        fullName: "Anonymized User",
        email: `deleted_${customerId}@anonymized.local`,
        phone: "0000000000",
        notes: "Data erased pursuant to GDPR request."
      }
    })

    // 2. Delete relationship logs as they might contain PII in text
    await db.relationshipMemory.deleteMany({
      where: { customerId }
    })

    // 3. Delete AI decision logs involving this user
    await db.aIDecisionLog.deleteMany({
      where: { entityId: customerId, entityType: 'customer' }
    })

    return { success: true, erasedAt: new Date() }
  }
}
