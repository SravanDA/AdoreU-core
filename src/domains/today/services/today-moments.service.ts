// AdoreU — Today Domain: Moments Service
// Owner: today domain
// Rule: Surfaces people who need special attention today. Never computes action scores (Mission handles that).

import type { TodayAppointmentRow } from "../repositories/today-appointment.repository"
import type { MomentsData, MomentPerson, MomentPersonType } from "../types/owner-today.types"
import { formatInTimeZone } from "date-fns-tz"

export const todayMomentsService = {
  /**
   * Computes the Moments stream (Zone 3).
   * Identifies VIPs, birthdays, anniversaries, and first-timers for today.
   */
  async compute(
    appointments: TodayAppointmentRow[],
    timezone: string,
    completedMicroActionIds: string[] = [] // In real app, fetched from AppointmentNote repo
  ): Promise<MomentsData> {
    const people: MomentPerson[] = []

    for (const appt of appointments) {
      if (!appt.customer) continue
      
      const timeStr = formatInTimeZone(appt.startsAt, timezone, "h:mm a")
      const { customer } = appt

      // 1. VIPs
      if (customer.isVip) {
        people.push({
          id: `vip-${appt.id}`,
          type: "vip",
          personName: `${customer.fullName} (VIP)`,
          time: timeStr,
          detail: customer.beveragePreference ? `Prefers: ${customer.beveragePreference}` : undefined,
          microAction: { label: "Ready ✓", serverActionType: "confirm_prep" },
          isConfirmed: completedMicroActionIds.includes(`vip-${appt.id}`),
        })
      }

      // 2. Birthdays
      if (customer.dateOfBirth && isBirthdayToday(customer.dateOfBirth, timezone)) {
        people.push({
          id: `bday-${appt.id}`,
          type: "birthday",
          personName: `${customer.fullName}'s birthday`,
          time: timeStr,
          microAction: { label: "Add note", serverActionType: "add_birthday_note" },
          isConfirmed: completedMicroActionIds.includes(`bday-${appt.id}`),
        })
      }

      // 3. First Timers
      if (customer.totalVisits === 0) {
        people.push({
          id: `new-${appt.id}`,
          type: "first_timer",
          personName: `First visit: ${customer.fullName}`,
          time: timeStr,
          microAction: { label: "Send welcome", serverActionType: "send_welcome" },
          isConfirmed: completedMicroActionIds.includes(`new-${appt.id}`),
        })
      }
    }

    return {
      people,
      actions: [], // V1: actions array populated if Mission rejects high-score items
    }
  }
}

function isBirthdayToday(dob: Date, timezone: string): boolean {
  const todayStr = formatInTimeZone(new Date(), timezone, "MM-dd")
  const dobStr = formatInTimeZone(dob, timezone, "MM-dd")
  return todayStr === dobStr
}
