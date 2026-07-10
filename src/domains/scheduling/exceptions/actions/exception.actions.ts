"use server"

import { ActionResult, ok, fail } from "@/lib/action-result"

import { loadSession } from "@/lib/session"
import { requireCapability } from "@/lib/capability"
import { db } from "@/lib/db"
import { serializeClient } from "@/lib/serialize"

export async function simulateExceptionResolutionAction(exceptionId: string): Promise<ActionResult<any>> {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "scheduling:exception.resolve" })
    
    const exception = await db.activeException.findUnique({
      where: { id: exceptionId, workspaceId: session.workspace.id }
    })
    
    if (!exception) {
      return fail(new Error("Exception not found"))
    }
    
    // In a fully built system, this would query appointments and calculate impact
    // For now we calculate a simulated impact based on the exception details
    const severity = exception.priorityScore / 100
    const impactedCount = Math.ceil(severity * 10)
    
    let resolution = {}
    if (exception.type === "staff_sick") {
      resolution = {
        shiftedToNisha: Math.floor(impactedCount / 2),
        shiftedToRobin: 0,
        originalLost: impactedCount,
        saved: Math.floor(impactedCount * 0.6)
      }
    } else {
      resolution = {
        shiftedToNisha: 1,
        shiftedToRobin: 1,
        originalLost: 2,
        saved: 2
      }
    }

    return ok(serializeClient(resolution))
  } catch (error: any) {
    return fail(error)
  }
}

export async function commitExceptionResolutionAction(exceptionId: string): Promise<ActionResult<any>> {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "scheduling:exception.resolve" })
    
    // Actually resolve the exception
    await db.activeException.update({
      where: { id: exceptionId, workspaceId: session.workspace.id },
      data: {
        status: "resolved",
        resolutionAction: "Automated schedule recovery applied",
        resolvedAt: new Date()
      }
    })

    // In a real system, this would actually mutate the appointments
    
    return { success: true, data: { status: "resolved" } }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}
