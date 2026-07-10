export const PII_FIELDS = ['email', 'phone', 'ssn', 'creditCard', 'password', 'dob', 'address']

/**
 * Masks sensitive PII fields in a payload object before logging or transmitting to external non-secure systems.
 */
export function maskPII(payload: any): any {
  if (!payload) return payload
  
  if (Array.isArray(payload)) {
    return payload.map(item => maskPII(item))
  }

  if (typeof payload === 'object') {
    const masked: any = {}
    for (const [key, value] of Object.entries(payload)) {
      if (PII_FIELDS.includes(key.toLowerCase()) || PII_FIELDS.some(field => key.toLowerCase().includes(field))) {
        masked[key] = "***MASKED***"
      } else if (typeof value === 'object') {
        masked[key] = maskPII(value)
      } else {
        masked[key] = value
      }
    }
    return masked
  }

  return payload
}
