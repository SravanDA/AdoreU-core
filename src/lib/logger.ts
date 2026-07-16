// AdoreU — Structured Logger
// Purpose: JSON structured logging for Datadog / CloudWatch / stdout

type LogLevel = "debug" | "info" | "warn" | "error" | "fatal"

export interface LogContext {
  workspaceId?: string
  userId?: string
  entityType?: string
  entityId?: string
  [key: string]: unknown
}

import { getLoggerContext } from "./logger-context"
import { headers } from "next/headers"

class Logger {
  private log(level: LogLevel, message: string, context?: LogContext, error?: unknown) {
    const traceContext = getLoggerContext()
    
    // Fallback to Next.js headers if AsyncLocalStorage context isn't set (e.g. in Server Components)
    let correlationId = traceContext?.requestId;
    if (!correlationId) {
      try {
        const headersList = headers() as any;
        correlationId = headersList.get("x-correlation-id") || undefined;
      } catch (e) {
        // `headers()` throws if called outside of a request context (e.g. in background jobs)
      }
    }

    const entry = {
      timestamp: new Date().toISOString(),
      level,
      message,
      requestId: correlationId,
      ...(traceContext ? { userId: traceContext.userId, workspaceId: traceContext.workspaceId } : {}),
      ...context,
      ...(error instanceof Error ? { error: { message: error.message, stack: error.stack } } : error ? { error } : {}),
    }

    // Always output JSON structured logs
    const logStr = JSON.stringify(entry)
    
    switch (level) {
      case "error":
      case "fatal":
        console.error(logStr)
        break
      case "warn":
        console.warn(logStr)
        break
      case "debug":
        if (process.env.NODE_ENV !== "production") console.debug(logStr)
        break
      default:
        console.info(logStr)
    }
  }

  debug(message: string, context?: LogContext) { this.log("debug", message, context) }
  info(message: string, context?: LogContext) { this.log("info", message, context) }
  warn(message: string, context?: LogContext) { this.log("warn", message, context) }
  error(message: string, error?: unknown, context?: LogContext) { this.log("error", message, context, error) }
  fatal(message: string, error?: unknown, context?: LogContext) { this.log("fatal", message, context, error) }
}

export const logger = new Logger()
