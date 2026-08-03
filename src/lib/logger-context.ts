export interface LoggerContextData {
  requestId: string
  userId?: string
  workspaceId?: string
}

class MockAsyncLocalStorage<T> {
  getStore() { return undefined; }
  run(store: T, callback: () => any) { return callback(); }
}

let LocalStorageClass: any = MockAsyncLocalStorage;
if (typeof window === "undefined") {
  try {
    // Use module.require to avoid Next.js static analysis replacing it with undefined on client
    const req = typeof module !== 'undefined' && module.require ? module.require : require;
    LocalStorageClass = req("async_hooks").AsyncLocalStorage;
  } catch (e) {}
}

export const loggerContext = new LocalStorageClass();

export function getLoggerContext(): LoggerContextData | undefined {
  return loggerContext.getStore()
}

export function runWithLoggerContext<T>(context: LoggerContextData, fn: () => Promise<T> | T): Promise<T> | T {
  return loggerContext.run(context, fn)
}
