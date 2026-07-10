export interface ProjectionDefinition {
  id: string
  ownerModuleId: string
  description: string
  
  // What events trigger a rebuild/refresh of this projection
  consumedEvents: string[]
  
  // How often it should be rebuilt if not purely event-driven
  refreshStrategy: "realtime_sync" | "async_event_driven" | "cron_scheduled"
  
  // The actual function that rebuilds or updates the projection
  // In a real system, this might take an event payload
  rebuildStrategy: (event?: any) => Promise<void>
}

export class ProjectionRegistry {
  private static instance: ProjectionRegistry
  private projections: Map<string, ProjectionDefinition> = new Map()
  
  // Maps event names to the projections that need to be updated when the event occurs
  private eventSubscriptions: Map<string, string[]> = new Map()

  private constructor() {}

  public static getInstance(): ProjectionRegistry {
    if (!ProjectionRegistry.instance) {
      ProjectionRegistry.instance = new ProjectionRegistry()
    }
    return ProjectionRegistry.instance
  }

  public register(def: ProjectionDefinition) {
    if (this.projections.has(def.id)) {
      throw new Error(`Projection ${def.id} is already registered.`)
    }
    
    this.projections.set(def.id, def)

    // Map events to this projection
    for (const event of def.consumedEvents) {
      const subs = this.eventSubscriptions.get(event) || []
      subs.push(def.id)
      this.eventSubscriptions.set(event, subs)
    }
  }

  public getProjection(id: string): ProjectionDefinition | undefined {
    return this.projections.get(id)
  }

  public getProjectionsForEvent(eventName: string): ProjectionDefinition[] {
    const ids = this.eventSubscriptions.get(eventName) || []
    return ids.map(id => this.projections.get(id)!).filter(Boolean)
  }
}

export const projectionRegistry = ProjectionRegistry.getInstance()

export const projectionRunner = {
  /**
   * Called by the Domain Event bus whenever a new event is published.
   * Finds all projections that care about this event and rebuilds them.
   */
  async processEvent(eventName: string, payload: any) {
    const projections = projectionRegistry.getProjectionsForEvent(eventName)
    
    // In a highly scaled system, this would drop jobs onto an SQS/RabbitMQ queue.
    // For this pilot architecture, we process them asynchronously but in-memory.
    const promises = projections.map(proj => {
      if (proj.refreshStrategy === "async_event_driven" || proj.refreshStrategy === "realtime_sync") {
        return proj.rebuildStrategy(payload)
      }
      return Promise.resolve()
    })

    await Promise.allSettled(promises)
  }
}
