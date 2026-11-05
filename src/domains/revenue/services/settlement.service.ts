import { formatCurrencyServer } from "@/lib/currency.server"
import { db } from "@/lib/db"
import { expenseRepository } from "../repositories/expense.repository"
import { eventBus, EventTypes } from "@/lib/events"
import { TimelineStreamService } from "@/domains/guest/timeline/services/timeline-stream.service"

export const settlementService = {
  /**
   * Generates a preview of the Daily Settlement for a given date
   */
  async previewDailySettlement(workspaceId: string, targetDate: Date) {
    const start = new Date(targetDate)
    start.setHours(0, 0, 0, 0)
    const end = new Date(targetDate)
    end.setHours(23, 59, 59, 999)

    // 1. Calculate Cash Payments Received
    const cashPayments = await db.payment.aggregate({
      where: {
        workspaceId,
        method: "cash",
        status: "completed",
        receivedAt: { gte: start, lt: end }
      },
      _sum: { amount: true }
    })
    const totalCashIn = Number(cashPayments._sum.amount || 0)

    // 2. Calculate Total Revenue (All Methods)
    const allPayments = await db.payment.aggregate({
      where: {
        workspaceId,
        status: "completed",
        receivedAt: { gte: start, lt: end }
      },
      _sum: { amount: true }
    })
    const totalRevenue = Number(allPayments._sum.amount || 0)

    // 3. Count Appointments Completed Today
    const totalAppointments = await db.appointment.count({
      where: {
        workspaceId,
        status: { in: ["service_complete", "checkout_pending", "checked_out", "closed"] },
        completedAt: { gte: start, lt: end }
      }
    })

    // 4. Calculate Opening Float & Expenses (Money taken from till)
    const allExpenses = await expenseRepository.getExpensesForDate(workspaceId, targetDate)
    const floatRecord = allExpenses.find(e => e.category === "opening_float")
    const openingFloat = Number(floatRecord?.amount || 0)
    
    const operationalExpenses = allExpenses.filter(e => e.category !== "opening_float")
    const totalExpenses = operationalExpenses.reduce((sum, e) => sum + Number(e.amount), 0)

    // 5. Calculate Expected Cash
    // Expected Cash = Opening Float + Cash Payments - Operational Expenses
    const expectedCash = openingFloat + totalCashIn - totalExpenses

    return {
      date: start,
      totalRevenue,
      totalAppointments,
      openingFloat,
      totalCashIn,
      totalExpenses,
      expectedCash,
      expenses: operationalExpenses // Detailed list for review
    }
  },

  /**
   * Closes out the day and records the DailySettlement record.
   */
  async closeOutDay(workspaceId: string, targetDate: Date, actualCash: number, note?: string, performedBy?: string) {
    const start = new Date(targetDate)
    start.setHours(0, 0, 0, 0)
    
    // Check if already closed
    const existing = await db.dailySettlement.findFirst({
      where: { workspaceId, date: start }
    })
    
    if (existing) {
      throw new Error("This date has already been settled.")
    }

    const preview = await this.previewDailySettlement(workspaceId, targetDate)
    const discrepancy = actualCash - preview.expectedCash

    const settlement = await db.dailySettlement.create({
      data: {
        workspaceId,
        date: start,
        expectedCash: preview.expectedCash,
        actualCash,
        discrepancy,
        discrepancyNote: note,
        totalRevenue: preview.totalRevenue,
        totalAppointments: preview.totalAppointments,
        status: discrepancy === 0 ? "reconciled" : "discrepancy",
        reconciledBy: performedBy,
        reconciledAt: new Date()
      }
    })

    await eventBus.emit(EventTypes.SETTLEMENT_COMPLETED, {
      type: EventTypes.SETTLEMENT_COMPLETED,
      workspaceId,
      entityType: "settlement",
      entityId: settlement.id,
      timestamp: new Date(),
      performedBy,
      payload: { date: start, expectedCash: preview.expectedCash, actualCash, discrepancy }
    })

    await TimelineStreamService.appendEvent({
      workspaceId,
      type: "business.day_closed",
      entityId: settlement.id,
      entityType: "settlement",
      severity: discrepancy === 0 ? "positive" : "warning",
      title: "Day Closed",
      description: discrepancy === 0 
        ? `Day closed perfectly with $${await formatCurrencyServer(preview.totalRevenue.toLocaleString())}.` 
        : `Day closed with a discrepancy of $${await formatCurrencyServer(discrepancy.toLocaleString())}.`,
      isRelationshipMoment: false,
    })

    return settlement
  }
}
