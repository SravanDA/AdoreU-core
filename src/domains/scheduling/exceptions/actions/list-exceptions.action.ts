"use server"

import { ActionResult, ok, fail } from "@/lib/action-result"
import { loadSession } from "@/lib/session"
import { db } from "@/lib/db"
import { ExceptionDetectorService } from "../services/exception-detector.service"

export async function listActiveExceptionsAction() {
  try {
    const session = await loadSession()
    
    // Scan for new exceptions before listing
    await ExceptionDetectorService.scanForExceptions(session.workspace.id)

    const exceptions = await db.activeException.findMany({
      where: {
        workspaceId: session.workspace.id,
        status: { in: ["raised", "assigned", "simulating", "pending_approval", "mitigated"] }
      },
      orderBy: [
        { priorityScore: "desc" },
        { createdAt: "desc" }
      ]
    })
    return ok(exceptions)
  } catch (error: any) {
    return fail(error)
  }
}
