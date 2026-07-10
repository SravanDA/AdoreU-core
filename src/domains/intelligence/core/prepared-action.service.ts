import { db } from "@/lib/db"

export interface ProposeActionInput {
  workspaceId: string
  actionType: string
  title: string
  description: string
  confidence: number
  reasoning: string[]
  actionPayload: Record<string, any>
  expiresAt: Date
}

export class PreparedActionService {
  // Propose an action (from AI or rules engine)
  static async propose(input: ProposeActionInput) {
    const action = await db.preparedAction.create({
      data: {
        workspaceId: input.workspaceId,
        actionType: input.actionType,
        title: input.title,
        description: input.description,
        confidence: input.confidence,
        reasoning: input.reasoning,
        actionPayload: input.actionPayload,
        expiresAt: input.expiresAt,
        status: "pending",
      }
    })

    // Create an InboxItem for the approval workflow
    await db.inboxItem.create({
      data: {
        workspaceId: input.workspaceId,
        type: "approval",
        title: `Pending Approval: ${input.title}`,
        status: "open",
        contextPayload: {
          description: input.description,
          actionId: action.id,
          actionUrl: `/business/approvals/${action.id}`
        }
      }
    })

    return action
  }
  
  // Human approves
  static async approve(actionId: string, approvedBy: string) {
    const action = await db.preparedAction.update({
      where: { id: actionId },
      data: {
        status: "approved",
        approvedBy,
      }
    })
    
    // Auto-execute if we want, or execute separately
    return this.execute(action.id)
  }
  
  // Human rejects
  static async reject(actionId: string, rejectedBy: string, reason?: string) {
    return db.preparedAction.update({
      where: { id: actionId },
      data: {
        status: "rejected",
        rejectedBy,
        rejectReason: reason,
      }
    })
  }
  
  // Human modifies then approves
  static async modify(actionId: string, modifiedPayload: any, modifiedBy: string) {
    const action = await db.preparedAction.update({
      where: { id: actionId },
      data: {
        status: "approved",
        approvedBy: modifiedBy,
        actionPayload: modifiedPayload,
      }
    })
    
    return this.execute(action.id)
  }
  
  // Execute the action (called after approval, or auto for L3)
  static async execute(actionId: string) {
    const action = await db.preparedAction.findUnique({ where: { id: actionId } })
    if (!action) throw new Error("Action not found")
      
    // Dynamically load the executor registry
    const { actionExecutors } = await import("./action-executors")
    const executor = actionExecutors[action.actionType as keyof typeof actionExecutors]
    
    if (!executor) {
      throw new Error(`No executor found for action type: ${action.actionType}`)
    }
    
    try {
      const result = await executor(action.workspaceId, action.actionPayload as Record<string, any>)
      
      const isIntent = (result as any)?.isIntent === true;
      
      return db.preparedAction.update({
        where: { id: actionId },
        data: {
          status: isIntent ? "pending_intent_confirmation" : "executed",
          executedAt: isIntent ? null : new Date(),
          executionResult: result as any,
        }
      })
    } catch (error: any) {
      return db.preparedAction.update({
        where: { id: actionId },
        data: {
          status: "failed",
          executedAt: new Date(),
          executionResult: { error: error.message },
        }
      })
    }
  }
  
  // Get pending actions for a workspace
  static async getPending(workspaceId: string) {
    return db.preparedAction.findMany({
      where: { 
        workspaceId,
        status: "pending",
        expiresAt: { gt: new Date() }
      },
      orderBy: { createdAt: "desc" }
    })
  }
}
