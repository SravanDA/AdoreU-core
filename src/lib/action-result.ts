import { formatError } from "@/lib/errors"

export type ActionResult<T> =
  | { success: true; data: T }
  | { success: false; error: string }

import { serializeClient } from "@/lib/serialize"

export function ok<T>(data: T): ActionResult<T> {
  return { success: true, data: serializeClient(data) }
}

export function fail(error: unknown): ActionResult<never> {
  return { success: false, error: formatError(error).message }
}
