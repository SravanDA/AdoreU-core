// AdoreU — Serialization Utility
// Purpose: Prevent O(n) object cloning and GC pressure when passing server data to Client Components.
// Handles Dates and Prisma Decimals efficiently.

export function serializeClient<T>(obj: T, seen = new WeakSet()): T {
  if (obj === null || obj === undefined) return obj;
  if (typeof obj !== 'object') return obj;

  if (obj instanceof Date) return obj;

  // Handle Prisma Decimal instances gracefully
  if (typeof (obj as any).toNumber === 'function') {
    return (obj as any).toNumber() as any;
  }
  if (obj.constructor && obj.constructor.name === 'Decimal') {
    return Number(obj.toString()) as any;
  }

  // Prevent circular references from causing stack overflows
  if (seen.has(obj)) return undefined as any;
  seen.add(obj);

  if (Array.isArray(obj)) {
    return obj.map(item => serializeClient(item, seen)) as any;
  }

  const newObj: any = {};
  for (const key in obj) {
    newObj[key] = serializeClient((obj as any)[key], seen);
  }
  return newObj;
}
