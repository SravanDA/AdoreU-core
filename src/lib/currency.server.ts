import { formatCurrencyAmount } from "./currency"
import { loadSession } from "./session"

export async function formatCurrencyServer(amount: number | string | any | null | undefined) {
  try {
    const session = await loadSession()
    return formatCurrencyAmount(amount, session.workspace.currency || "INR")
  } catch (e) {
    return formatCurrencyAmount(amount, "INR")
  }
}
