import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { formatError } from "./errors"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export type ActionResult<T> =
  | { success: true; data: T }
  | { success: false; error: string; fields?: Record<string, string[]> }

export function ok<T>(data: T): ActionResult<T> { 
  return { success: true, data } 
}

export function fail(error: unknown): ActionResult<never> {
  const f = formatError(error)
  return { success: false, error: f.message, fields: f.fields }
}
