import { db } from "@/lib/db"

export interface CreateExpenseInput {
  amount: number
  category: string
  description?: string
  receiptUrl?: string
  performedBy: string
}

export const expenseRepository = {
  /**
   * Fetch expenses for a specific date range
   */
  async getExpensesForDate(workspaceId: string, targetDate: Date) {
    const start = new Date(targetDate)
    start.setHours(0, 0, 0, 0)
    const end = new Date(targetDate)
    end.setHours(23, 59, 59, 999)

    return db.expense.findMany({
      where: {
        workspaceId,
        date: { gte: start, lt: end }
      },
      orderBy: { createdAt: "desc" }
    })
  },

  /**
   * Record a new petty cash expense
   */
  async recordExpense(workspaceId: string, input: CreateExpenseInput) {
    return db.expense.create({
      data: {
        workspaceId,
        amount: input.amount,
        category: input.category,
        description: input.description,
        receiptUrl: input.receiptUrl,
        performedBy: input.performedBy,
        date: new Date()
      }
    })
  },

  /**
   * Delete an expense entry (e.g. if recorded in error)
   */
  async deleteExpense(workspaceId: string, id: string) {
    return db.expense.delete({
      where: { id, workspaceId }
    })
  }
}
