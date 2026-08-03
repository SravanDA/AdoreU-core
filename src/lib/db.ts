// AdoreU — Prisma Client Singleton (Prisma 7)
// Source: Engineering Constitution — Database Constitution
// Rule: Connection pooling for serverless. Single instance.

import { PrismaClient } from "@prisma/client"
import { Pool } from "pg"
import { PrismaPg } from "@prisma/adapter-pg"
import { readReplicas } from "@prisma/extension-read-replicas"
import { logger } from "./logger"

function makePrisma() {
  // Primary connection pool
  const connectionString = process.env.DATABASE_URL
  const pool = new Pool({ 
    connectionString,
    max: process.env.VERCEL_ENV === "production" ? 5 : 30, // Prevent exhaustion in serverless, but allow enough for short concurrent bursts
    idleTimeoutMillis: 10000, // Reduced from 30s to 10s to return connections to PgBouncer faster
    connectionTimeoutMillis: 15000, // 15s to allow for cold starts
    allowExitOnIdle: true, // CRITICAL: Allows Vercel lambdas to exit without waiting for pool to drain
    options: "-c statement_timeout=30000" // 30s timeout
  })
  const adapter = new PrismaPg(pool)

  const primaryClient = new PrismaClient({
    adapter,
    log:
      process.env.NODE_ENV === "development"
        ? ["query", "error", "warn"]
        : ["error"],
  })

  // Replica connection pool
  const replicaConnectionString = process.env.DATABASE_URL_REPLICA || process.env.DATABASE_URL
  const replicaPool = new Pool({ 
    connectionString: replicaConnectionString,
    max: process.env.VERCEL_ENV === "production" ? 5 : 30,
    idleTimeoutMillis: 10000,
    connectionTimeoutMillis: 15000,
    allowExitOnIdle: true,
    options: "-c statement_timeout=30000"
  })
  const replicaAdapter = new PrismaPg(replicaPool)

  const replicaClient = new PrismaClient({
    adapter: replicaAdapter,
    log:
      process.env.NODE_ENV === "development"
        ? ["query", "error", "warn"]
        : ["error"],
  })

  // Extend primary with read replicas
  const clientWithReplicas = primaryClient.$extends(
    readReplicas({
      replicas: [replicaClient],
    })
  )

  return clientWithReplicas.$extends({
    query: {
      $allModels: {
        async $allOperations({ operation, model, args, query }) {
          const start = performance.now()
          let attempt = 0
          const maxRetries = 3

          while (attempt <= maxRetries) {
            try {
              const result = await query(args)
              const duration = performance.now() - start
              
              if (duration > 500) {
                logger.warn(`Slow query detected`, {
                  entityType: "database",
                  operation,
                  model,
                  durationMs: Math.round(duration)
                })
              }
              
              return result
            } catch (error: any) {
              // P2024: Connection timeout, P2034: Transaction failed (deadlock)
              const isTransient = error.code === 'P2024' || error.code === 'P2034' || error.code === 'P2028'
              if (isTransient && attempt < maxRetries) {
                attempt++
                // Add jitter to prevent thundering herd problem on serverless cold starts
                const baseDelay = Math.pow(2, attempt) * 100 
                const jitter = Math.random() * 200 // Up to 200ms random jitter
                const delay = baseDelay + jitter
                
                logger.warn(`Transient database error, retrying`, { attempt, error: error.code, delayMs: Math.round(delay) })
                await new Promise(resolve => setTimeout(resolve, delay))
                continue
              }
              throw error
            }
          }
        }
      }
    }
  })
}


const globalForPrisma = globalThis as unknown as {
  prisma: ReturnType<typeof makePrisma> | undefined
}

// Utilize global object to preserve the single connection pool across hot reloads
export const db = globalForPrisma.prisma ?? makePrisma()

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = db
}
