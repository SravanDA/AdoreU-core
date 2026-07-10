/**
 * Data Classification & PII Masking Engine
 */

export const PII_FIELDS = [
  "ssn",
  "bankDetails",
  "medicalNotes",
  "formula",
  "dateOfBirth",
  "phone",
  "email",
  "salary",
  "commissionRate",
  "address"
]

export function maskPII<T extends Record<string, any>>(data: T, maskChar: string = "***"): T {
  if (!data) return data

  const masked = { ...data }

  for (const key of Object.keys(masked)) {
    if (PII_FIELDS.includes(key)) {
      if (typeof masked[key] === "string") {
        ;(masked as any)[key] = maskChar
      } else if (typeof masked[key] === "number") {
        ;(masked as any)[key] = 0
      } else if (masked[key] !== null && typeof masked[key] === "object") {
        ;(masked as any)[key] = maskPII(masked[key], maskChar)
      } else {
        ;(masked as any)[key] = undefined
      }
    } else if (masked[key] !== null && typeof masked[key] === "object") {
      // Recursively mask nested objects
      ;(masked as any)[key] = maskPII(masked[key], maskChar)
    }
  }

  return masked
}

/**
 * Validates that data belongs to the correct workspace before sending to LLM.
 */
export function validateWorkspaceIsolation(payloadWorkspaceId: string, expectedWorkspaceId: string): void {
  if (payloadWorkspaceId !== expectedWorkspaceId) {
    throw new Error(`Data isolation violation: Payload belongs to ${payloadWorkspaceId}, but expected ${expectedWorkspaceId}`)
  }
}
