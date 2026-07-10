import { z } from "zod"
import { EventSchemaMap } from "./schemas"

export type EventPayloadMap = {
  [K in keyof typeof EventSchemaMap]: z.infer<typeof EventSchemaMap[K]>
}

export type ValidatedEventPayload<T extends string> = T extends keyof EventPayloadMap 
  ? EventPayloadMap[T] 
  : Record<string, unknown>
