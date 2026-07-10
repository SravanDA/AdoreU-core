import { AsyncLocalStorage } from "async_hooks"

export interface LoggerContextData {
  requestId: string
  userId?: string
  workspaceId?: string
}

export const loggerContext = new AsyncLocalStorage<LoggerContextData>()

export function getLoggerContext(): LoggerContextData | undefined {
  return loggerContext.getStore()
}

export function runWithLoggerContext<T>(context: LoggerContextData, fn: () => Promise<T> | T): Promise<T> | T {
  return loggerContext.run(context, fn)
}
