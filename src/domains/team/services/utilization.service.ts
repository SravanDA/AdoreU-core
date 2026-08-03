import { db } from "@/lib/db"

export class UtilizationService {
  
  static async calculateUtilization(staffId: string, startDate: Date, endDate: Date) {
    // 1. Calculate available hours (Schedule)
    const schedules = await db.staffSchedule.findMany({
      where: {
        staffId,
        date: { gte: startDate, lte: endDate }
      }
    })

    let totalAvailableMinutes = 0
    schedules.forEach(schedule => {
      // Very simplified: assuming 9 to 5 if present
      totalAvailableMinutes += 8 * 60
    })

    // 2. Calculate booked minutes (Appointments)
    const appointments = await db.appointment.findMany({
      where: {
        primaryStaffId: staffId,
        startsAt: { gte: startDate, lte: endDate },
        status: { in: ["completed", "checked_in", "confirmed"] }
      },
      include: {
        appointmentServices: {
          include: { service: true }
        }
      }
    })

    let bookedMinutes = 0
    let totalRevenue = 0

    appointments.forEach(apt => {
      apt.appointmentServices.forEach(s => {
        bookedMinutes += Number(s.service?.durationMinutes || 0)
        totalRevenue += Number(s.price || 0)
      })
    })

    // 3. Utilization %
    const utilizationRate = totalAvailableMinutes > 0 ? (bookedMinutes / totalAvailableMinutes) * 100 : 0
    
    // 4. Revenue Per Hour
    const totalHours = totalAvailableMinutes / 60
    const rph = totalHours > 0 ? totalRevenue / totalHours : 0

    // 5. Pre-book Rate
    // Count how many of these appointments led to a future booking on the same day
    let prebookedCount = 0
    for (const apt of appointments) {
      if (!apt.customerId) continue
      
      const futureApt = await db.appointment.findFirst({
        where: {
          customerId: apt.customerId,
          createdAt: {
            gte: apt.startsAt,
            // Next 24 hours
            lt: new Date(apt.startsAt.getTime() + 24 * 60 * 60 * 1000)
          },
          startsAt: {
            gt: apt.startsAt
          }
        }
      })
      if (futureApt) prebookedCount++
    }
    const prebookRate = appointments.length > 0 ? (prebookedCount / appointments.length) * 100 : 0

    // 6. Retail Attachment
    // Count invoices where staff sold a product in this period
    const retailInvoices = await db.invoiceItem.count({
      where: {
        soldByStaffId: staffId,
        itemType: "product" as any, // Cast to avoid enum import issues if it's named differently
        invoice: {
          createdAt: { gte: startDate, lte: endDate }
        }
      }
    })
    
    const retailAttachment = appointments.length > 0 ? (retailInvoices / appointments.length) * 100 : 0

    return {
      utilizationRate: Number(utilizationRate.toFixed(1)),
      rph: Number(rph.toFixed(2)),
      prebookRate: Number(prebookRate.toFixed(1)),
      retailAttachment: Number(retailAttachment.toFixed(1))
    }
  }

  static async getTeamUtilization(startDate: Date, endDate: Date) {
    const team = await db.teamMember.findMany({
      where: { status: "active" }
    })

    const results = []
    for (const member of team) {
      const stats = await this.calculateUtilization(member.id, startDate, endDate)
      results.push({
        id: member.id,
        name: member.fullName,
        ...stats
      })
    }

    return results
  }
}
