import { db } from '@/lib/db';
import { logger } from '@/lib/logger';

export const reminderHandlers = {
  async handleReminderFired(payload: { workspaceId: string, appointmentId: string, reminderType: string }) {
    const { workspaceId, appointmentId, reminderType } = payload;

    const appointment = await db.appointment.findUnique({
      where: { id: appointmentId },
      include: {
        customer: true,
        primaryStaff: { include: { user: true } },
      }
    });

    if (!appointment) {
      logger.info(`Reminder fired for missing appointment ${appointmentId}`);
      return;
    }

    // If cancelled or no-show or completed, do not send reminder
    if (['cancelled', 'no_show', 'completed', 'checked_out'].includes(appointment.status)) {
      logger.info(`Reminder ${reminderType} skipped for appointment ${appointmentId} (status: ${appointment.status})`);
      return;
    }

    if (!appointment.customer) return;

    // 1. Create a notification for the staff member to remind the customer
    let userId = appointment.primaryStaff?.userId;
    if (!userId) {
      // Fallback to the first owner of the workspace if staff has no linked user
      const owner = await db.teamMember.findFirst({
        where: { workspaceId, roleLegacy: 'owner', userId: { not: null } }
      });
      if (owner) userId = owner.userId;
    }

    const reminderTitle = `Send reminder to ${appointment.customer.fullName}`;
    const reminderBody = `Appointment is coming up in ${reminderType}`;
    
    // Create WhatsApp action url (if phone exists)
    let actionUrl = `/appointments/${appointmentId}`;
    if (appointment.customer.phone) {
      const msg = `Hi ${appointment.customer.fullName}, this is a friendly reminder for your appointment at ${appointment.startsAt.toLocaleTimeString()}.`;
      actionUrl = `https://wa.me/${appointment.customer.phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(msg)}`;
    }

    if (userId) {
      await db.notification.create({
        data: {
          workspaceId,
          userId,
          type: 'reminder_action',
          title: reminderTitle,
          body: reminderBody,
          actionUrl,
        }
      });
    }

    // 2. Create an InteractionLog entry indicating that a system reminder was triggered
    await db.interactionLog.create({
      data: {
        workspaceId,
        customerId: appointment.customer.id,
        type: 'system_generated',
        direction: 'outbound',
        content: `System scheduled ${reminderType} reminder to be sent.`,
        loggedBy: 'system',
      }
    });

    logger.info(`Processed ${reminderType} reminder for appointment ${appointmentId}`);
  }
};
