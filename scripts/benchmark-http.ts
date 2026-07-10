#!/usr/bin/env tsx
// AdoreU — HTTP Benchmark Script
// Hits the compiled Next.js server to measure real end-to-end navigation time
// including unstable_cache hits vs cold misses.
//
// Usage:
//   1. npm run build && npm start  (in a separate terminal)
//   2. npx tsx scripts/benchmark-http.ts

const BASE_URL = "http://localhost:8008"
const RUNS = 5

async function measure(label: string, url: string) {
  const times: number[] = []

  for (let i = 1; i <= RUNS; i++) {
    const start = performance.now()
    const res = await fetch(url, { cache: "no-store" })
    const elapsed = Math.round(performance.now() - start)
    if (!res.ok) {
      console.error(`  Run ${i}: HTTP ${res.status}`)
    } else {
      console.log(`  Run ${i}: ${elapsed}ms`)
    }
    times.push(elapsed)
    // Small pause to avoid request collapse
    await new Promise(r => setTimeout(r, 100))
  }

  const avg = Math.round(times.reduce((a, b) => a + b, 0) / times.length)
  const min = Math.round(Math.min(...times))
  const max = Math.round(Math.max(...times))
  console.log(`  ▶ ${label}: avg=${avg}ms | min=${min}ms | max=${max}ms\n`)
  return { avg, min, max }
}

async function run() {
  console.log("\n=== AdoreU HTTP Benchmark ===")
  console.log(`Target: ${BASE_URL}`)
  console.log(`Runs: ${RUNS} per route\n`)

  // Check server is up
  try {
    await fetch(`${BASE_URL}/login`)
  } catch {
    console.error("❌  Server not reachable. Run: npm run build && npm start first.")
    process.exit(1)
  }

  // Warm the cache with first cold hit
  console.log("🔥  Warming cache (first cold hit)...")
  await fetch(`${BASE_URL}/business`, { cache: "no-store" })
  console.log("   Done. Cache is now warm.\n")

  // Measure warm cache hits
  console.log("📊  /business (warm cache hits — unstable_cache should serve in <50ms):")
  const biz = await measure("/business warm", `${BASE_URL}/business`)

  console.log("📊  /today:")
  const today = await measure("/today", `${BASE_URL}/today`)

  console.log("📊  /relationships:")
  const rel = await measure("/relationships", `${BASE_URL}/relationships`)

  console.log("📊  /schedule:")
  const sched = await measure("/schedule", `${BASE_URL}/schedule`)

  console.log("=== Summary ===")
  console.log(`/business:     avg=${biz.avg}ms`)
  console.log(`/today:        avg=${today.avg}ms`)
  console.log(`/relationships: avg=${rel.avg}ms`)
  console.log(`/schedule:     avg=${sched.avg}ms`)
}

run().catch(console.error)
