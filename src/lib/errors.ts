// AdoreU — Error Handling Foundation
// Source: Engineering Constitution — API Constitution
// Rule: Business-meaningful errors. Not generic HTTP errors.

export class DomainError extends Error {
  public readonly code: string
  public readonly statusCode: number

  constructor(message: string, code: string, statusCode: number = 400) {
    super(message)
    this.name = "DomainError"
    this.code = code
    this.statusCode = statusCode
  }
}

export class NotFoundError extends DomainError {
  constructor(entity: string, id?: string) {
    super(
      id ? `${entity} with id ${id} not found` : `${entity} not found`,
      "NOT_FOUND",
      404
    )
    this.name = "NotFoundError"
  }
}

export class UnauthorizedError extends DomainError {
  constructor(message: string = "You are not authorized to perform this action") {
    super(message, "UNAUTHORIZED", 401)
    this.name = "UnauthorizedError"
  }
}

export class ForbiddenError extends DomainError {
  constructor(message: string = "You do not have permission to access this resource") {
    super(message, "FORBIDDEN", 403)
    this.name = "ForbiddenError"
  }
}

export class ConflictError extends DomainError {
  constructor(message: string) {
    super(message, "CONFLICT", 409)
    this.name = "ConflictError"
  }
}

export class ValidationError extends DomainError {
  public readonly fields: Record<string, string[]>

  constructor(message: string, fields: Record<string, string[]> = {}) {
    super(message, "VALIDATION_ERROR", 422)
    this.name = "ValidationError"
    this.fields = fields
  }
}

/**
 * Format a DomainError for UI display.
 * Returns a user-friendly message and optional field errors.
 */
export function formatError(error: unknown): {
  message: string
  fields?: Record<string, string[]>
} {
  if (error instanceof ValidationError) {
    return { message: error.message, fields: error.fields }
  }
  if (error instanceof DomainError) {
    return { message: error.message }
  }
  if (error instanceof Error) {
    if (process.env.NODE_ENV === "development") {
      return { message: error.message }
    }
    
    return { message: `An unexpected error occurred. Our team has been notified.` }
  }
  return { message: "An unexpected error occurred" }
}
