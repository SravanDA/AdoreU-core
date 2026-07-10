import { checkCapability } from "./capability"

/**
 * Field Classification Registry
 * Defines fields that require specific elevated capabilities to view.
 */
export const FIELD_CAPABILITY_REQUIREMENTS: Record<string, Record<string, string>> = {
  team_member: {
    salary: "team:financial.view",
    commissionRate: "team:financial.view",
    ssn: "team:pii.view",
    dateOfBirth: "team:pii.view",
    bankDetails: "team:financial.view",
  },
  customer: {
    ssn: "customer:pii.view",
    dateOfBirth: "customer:pii.view",
    medicalNotes: "customer:medical.view",
    formula: "customer:medical.view",
  },
  business: {
    totalRevenue: "reports:revenue.view",
    payrollCost: "reports:revenue.view",
    profitMargin: "reports:revenue.view",
  }
}

/**
 * Filters sensitive fields out of an entity based on the user's capabilities.
 * If the user lacks the required capability for a field, it is set to undefined or a masked value.
 */
export async function filterEntityFields<T extends Record<string, any>>(
  workspaceId: string,
  userId: string,
  entityType: keyof typeof FIELD_CAPABILITY_REQUIREMENTS,
  entity: T,
  maskingChar: string = "***"
): Promise<T> {
  if (!entity) return entity

  const requirements = FIELD_CAPABILITY_REQUIREMENTS[entityType]
  if (!requirements) return entity // No restrictions for this entity type

  // We batch capability checks to avoid N+1 queries if possible, but for simplicity we'll check them individually and cache in-memory for this run.
  const capabilityCache = new Map<string, boolean>()
  
  const hasCap = async (capCode: string) => {
    if (capabilityCache.has(capCode)) return capabilityCache.get(capCode)!
    const result = await checkCapability({ workspaceId, userId, capabilityCode: capCode })
    capabilityCache.set(capCode, result)
    return result
  }

  // Create a shallow copy to mutate
  const filteredEntity = { ...entity }

  for (const [field, requiredCap] of Object.entries(requirements)) {
    if (field in filteredEntity && filteredEntity[field] !== undefined && filteredEntity[field] !== null) {
      const allowed = await hasCap(requiredCap)
      if (!allowed) {
        // Depending on type, we mask or delete
        if (typeof filteredEntity[field] === "string") {
          ;(filteredEntity as any)[field] = maskingChar
        } else if (typeof filteredEntity[field] === "number") {
          ;(filteredEntity as any)[field] = 0 // Or null, but keeping type safe
        } else {
          ;(filteredEntity as any)[field] = undefined
        }
      }
    }
  }

  return filteredEntity
}

/**
 * Filters an array of entities.
 */
export async function filterListFields<T extends Record<string, any>>(
  workspaceId: string,
  userId: string,
  entityType: keyof typeof FIELD_CAPABILITY_REQUIREMENTS,
  entities: T[],
  maskingChar: string = "***"
): Promise<T[]> {
  if (!entities || !entities.length) return entities

  const requirements = FIELD_CAPABILITY_REQUIREMENTS[entityType]
  if (!requirements) return entities

  // Pre-fetch all required capabilities for this entity type to make it O(1) across the whole list
  const requiredCaps = Array.from(new Set(Object.values(requirements)))
  const capabilityMap = new Map<string, boolean>()
  
  for (const cap of requiredCaps) {
    capabilityMap.set(cap, await checkCapability({ workspaceId, userId, capabilityCode: cap }))
  }

  return entities.map(entity => {
    const filtered = { ...entity }
    for (const [field, requiredCap] of Object.entries(requirements)) {
      if (field in filtered && filtered[field] !== undefined && filtered[field] !== null) {
        if (!capabilityMap.get(requiredCap)) {
          if (typeof filtered[field] === "string") {
            ;(filtered as any)[field] = maskingChar
          } else if (typeof filtered[field] === "number") {
            ;(filtered as any)[field] = 0
          } else {
            ;(filtered as any)[field] = undefined
          }
        }
      }
    }
    return filtered
  })
}
