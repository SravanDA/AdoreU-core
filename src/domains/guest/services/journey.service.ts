import { db } from "@/lib/db"
import { JourneyStatus, JourneyOutcomeStatus, JourneyPriority } from "@prisma/client"
import { EventTypes, publishEvent } from "@/lib/events"

export const journeyService = {
  /**
   * Starts a new Customer Journey from a version-locked Template.
   */
  async startJourney(workspaceId: string, customerId: string, templateId: string, name: string, priority: JourneyPriority = "primary", performedBy: string) {
    const template = await db.journeyTemplate.findUnique({
      where: { id: templateId },
      include: { steps: { orderBy: { order: "asc" } } }
    })

    if (!template) throw new Error("Template not found")
    if (!template.isActive) throw new Error("Template is inactive")

    const expectedEndDate = new Date()
    expectedEndDate.setDate(expectedEndDate.getDate() + template.expectedDays)

    const journey = await db.customerJourney.create({
      data: {
        workspaceId,
        customerId,
        templateId,
        templateVersion: template.version,
        name,
        priority,
        status: JourneyStatus.active,
        startDate: new Date(),
        expectedEndDate,
        steps: {
          create: template.steps.map(step => {
            const targetDate = new Date()
            targetDate.setDate(targetDate.getDate() + step.targetDaysFromStart)
            
            return {
              order: step.order,
              name: step.name,
              isMilestone: step.isMilestone,
              targetDate,
              // We will map dependencies properly in a fully fleshed implementation, 
              // for now we copy the string which might be out of sync if template steps are deleted.
              dependsOnStepId: step.dependsOnStepId
            }
          })
        }
      }
    })

    await publishEvent({
      type: EventTypes.JOURNEY_STARTED,
      workspaceId,
      entityType: "customer_journey",
      entityId: journey.id,
      performedBy,
      payload: { templateId, name }
    })

    return journey
  },

  /**
   * Pauses an active journey (e.g., customer goes on vacation).
   */
  async pauseJourney(workspaceId: string, journeyId: string, performedBy: string) {
    const updated = await db.customerJourney.update({
      where: { id: journeyId },
      data: { status: JourneyStatus.paused }
    })

    await publishEvent({
      type: EventTypes.JOURNEY_PAUSED,
      workspaceId,
      entityType: "customer_journey",
      entityId: journeyId,
      performedBy,
      payload: {}
    })

    return updated
  },

  /**
   * Resumes a paused journey.
   */
  async resumeJourney(workspaceId: string, journeyId: string, performedBy: string) {
    const updated = await db.customerJourney.update({
      where: { id: journeyId },
      data: { status: JourneyStatus.active }
    })

    await publishEvent({
      type: EventTypes.JOURNEY_RESUMED,
      workspaceId,
      entityType: "customer_journey",
      entityId: journeyId,
      performedBy,
      payload: {}
    })

    return updated
  },

  /**
   * Marks a journey as fully completed.
   */
  async completeJourney(workspaceId: string, journeyId: string, performedBy: string) {
    const updated = await db.customerJourney.update({
      where: { id: journeyId },
      data: { 
        status: JourneyStatus.completed,
        completedAt: new Date()
      }
    })

    await publishEvent({
      type: EventTypes.JOURNEY_COMPLETED,
      workspaceId,
      entityType: "customer_journey",
      entityId: journeyId,
      performedBy,
      payload: {}
    })

    return updated
  },

  /**
   * Records the final outcome of the journey (separate from completion status).
   */
  async recordOutcome(workspaceId: string, journeyId: string, outcome: JourneyOutcomeStatus, notes: string, performedBy: string) {
    const updated = await db.customerJourney.update({
      where: { id: journeyId },
      data: {
        outcomeStatus: outcome,
        outcomeNotes: notes,
        outcomeRecordedAt: new Date()
      }
    })

    await publishEvent({
      type: "JOURNEY_OUTCOME_RECORDED",
      workspaceId,
      entityType: "customer_journey",
      entityId: journeyId,
      performedBy,
      payload: { outcome }
    })

    return updated
  }
}
