import { db } from "@/lib/db"

export const payrollExportService = {
  /**
   * Generates a CSV string for a specific PayRun, compatible with Gusto/ADP formats.
   */
  async generateExportCsv(workspaceId: string, payRunId: string): Promise<string> {
    const payRun = await db.payRun.findUnique({
      where: { id: payRunId, workspaceId },
      include: {
        lineItems: {
          include: {
            teamMember: true
          }
        }
      }
    })

    if (!payRun) {
      throw new Error("PayRun not found")
    }

    // Gusto/ADP standard headers
    const headers = [
      "Employee ID",
      "Employee Name",
      "Period Start",
      "Period End",
      "Base Pay",
      "Commissions",
      "Tips",
      "Overtime Pay",
      "Deductions",
      "Net Pay"
    ]

    const rows = []
    rows.push(headers.join(","))

    const pStart = payRun.periodStart.toISOString().split("T")[0]
    const pEnd = payRun.periodEnd.toISOString().split("T")[0]

    for (const item of payRun.lineItems) {
      const row = [
        item.teamMember.externalId || item.teamMember.id, // Usually an HR system ID
        `"${item.teamMember.fullName}"`, // Escape commas in names
        pStart,
        pEnd,
        Number(item.basePay).toFixed(2),
        Number(item.commissions).toFixed(2),
        Number(item.tips).toFixed(2),
        Number(item.overtimePay).toFixed(2),
        Number(item.deductions).toFixed(2),
        Number(item.netPay).toFixed(2)
      ]
      rows.push(row.join(","))
    }

    return rows.join("\n")
  }
}
