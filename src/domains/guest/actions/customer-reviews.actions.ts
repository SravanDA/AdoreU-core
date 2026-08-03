"use server"

import { loadSession } from "@/lib/session"
import { ok, fail } from "@/lib/action-result"
import { serializeClient } from "@/lib/serialize"
import { db } from "@/lib/db"
import { requireCapability } from "@/lib/capability"

export async function listCustomerReviewsAction() {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "guest:feedback.view" })
    
    // Quick Prisma fetch for feedbacks (reviews)
    const feedbacks = await db.feedback.findMany({
      where: { workspaceId: session.workspace.id },
      include: {
        customer: { select: { id: true, fullName: true, email: true, phone: true } },
        appointment: {
          select: {
            id: true,
            startsAt: true,
            appointmentServices: {
              include: { service: { select: { name: true } } }
            }
          }
        }
      },
      orderBy: { createdAt: "desc" } 
    })
    
    return ok(serializeClient(feedbacks))
  } catch (e) {
    return fail(e)
  }
}
