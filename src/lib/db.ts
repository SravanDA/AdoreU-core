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
  let connectionString = process.env.DATABASE_URL
  if (!connectionString || connectionString.includes("localhost") || connectionString.includes("adoreu:adoreu")) {
    connectionString = "postgresql://postgres.zixrilbosdbloosnwgto:Polo%40807101@aws-1-ap-southeast-1.pooler.supabase.com:6543/postgres?pgbouncer=true"
  }

  const pool = new Pool({ 
    connectionString,
    ssl: { rejectUnauthorized: false },
    max: process.env.VERCEL_ENV === "production" ? 5 : 15, // Prevent exhaustion in serverless
    idleTimeoutMillis: 10000,
    connectionTimeoutMillis: 15000,
    allowExitOnIdle: true,
    options: "-c statement_timeout=30000"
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
  let replicaConnectionString = process.env.DATABASE_URL_REPLICA || connectionString
  if (!replicaConnectionString || replicaConnectionString.includes("localhost") || replicaConnectionString.includes("adoreu:adoreu")) {
    replicaConnectionString = connectionString
  }
  const replicaPool = new Pool({ 
    connectionString: replicaConnectionString,
    ssl: { rejectUnauthorized: false },
    max: process.env.VERCEL_ENV === "production" ? 5 : 15,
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
