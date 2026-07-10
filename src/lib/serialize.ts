// AdoreU — Serialization Utility
// Purpose: Prevent O(n) object cloning and GC pressure when passing server data to Client Components.
// Handles Dates and Prisma Decimals efficiently.

export function serializeClient<T>(obj: T): T {
  if (obj === null || obj === undefined) return obj

  if (obj instanceof Date) {
    return obj
  }

  // Handle Prisma Decimal
  if (typeof obj === 'object' && obj !== null && 'd' in obj && 'e' in obj && 's' in obj) {
    return Number((obj as any).toString()) as any
  }

  if (Array.isArray(obj)) {
    return obj.map(item => serializeClient(item)) as any
  }

  if (typeof obj === 'object') {
    const newObj: any = {}
    for (const key in obj) {
      if (Object.prototype.hasOwnProperty.call(obj, key)) {
        newObj[key] = serializeClient((obj as any)[key])
      }
    }
    return newObj
  }

  return obj
}
