// AdoreU — Prisma Client Singleton (Prisma 7 with PG adapter)
// Source: Engineering Constitution — Database Constitution
// Rule: Connection pooling for serverless. Single instance.

import { PrismaClient } from "@prisma/client"
import { PrismaPg } from "@prisma/adapter-pg"

function makePrisma() {
  const adapter = new PrismaPg({
    connectionString: process.env.DATABASE_URL,
  })

  return new PrismaClient({
    adapter,
    log:
      process.env.NODE_ENV === "development"
        ? ["query", "error", "warn"]
        : ["error"],
  })
}

const globalForPrisma = globalThis as unknown as {
  prisma: ReturnType<typeof makePrisma> | undefined
}

export const db = globalForPrisma.prisma ?? makePrisma()

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db
