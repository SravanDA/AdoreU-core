import { eventBus, EventTypes } from "@/lib/events"
import { db } from "@/lib/db"
import { ProjectionEngineService } from "@/domains/intelligence/projections/projection-engine.service"

export function registerTeamListeners() {
  // When a new team member is created, calculate their initial performance projection
  eventBus.on(EventTypes.TEAM_MEMBER_CREATED, async (event: any) => {
    try {
      // Trigger workspace-wide staff recalculation so the new member gets a baseline projection
      await ProjectionEngineService.calculateStaffPerformances(event.workspaceId)
    } catch (err) {
      console.error("[Team Listener] Failed to init staff projection:", err)
    }
  })

  // When a team member is deactivated, notify the owner and flag any active appointments
  eventBus.on(EventTypes.TEAM_MEMBER_DEACTIVATED, async (event: any) => {
    try {
      const member = await db.teamMember.findUnique({ where: { id: event.entityId } })
      if (!member) return

      // Notify owner
      const owners = await db.teamMember.findMany({
        where: { workspaceId: event.workspaceId, roleLegacy: "owner" }
      })

      for (const owner of owners) {
        if (owner.userId) {
          await db.notification.create({
            data: {
              workspaceId: event.workspaceId,
              userId: owner.userId,
              type: "alert",
              title: "Team Member Deactivated",
              body: `${member.fullName} has been deactivated. Check for appointments that may need reassignment.`,
              actionUrl: `/settings/team`
            }
          })
        }
      }

      // Count active future appointments assigned to deactivated staff
      const futureAppts = await db.appointment.count({
        where: {
          workspaceId: event.workspaceId,
          primaryStaffId: event.entityId,
          startsAt: { gte: new Date() },
          status: { in: ["booked", "confirmed"] }
        }
      })

      if (futureAppts > 0) {
        // Create an inbox item for management to handle reassignment
        try {
          const { inboxService } = await import("@/domains/intelligence/services/inbox.service")
          await inboxService.createItem(event.workspaceId, {
            type: "action_required" as any,
            title: `Reassign ${futureAppts} appointments from ${member.fullName}`,
            contextPayload: {
              staffId: event.entityId,
              staffName: member.fullName,
              appointmentCount: futureAppts,
              reason: "Staff member deactivated"
            },
            queue: "management"
          }, "system")
        } catch {
          // inboxService may not support this type yet — notification is already sent above
        }
      }
    } catch (err) {
      console.error("[Team Listener] Failed to handle deactivation:", err)
    }
  })
}
