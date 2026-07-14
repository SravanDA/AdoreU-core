import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { redis } from "@/lib/queue/redis";

export async function GET() {
  try {
    const checks = await Promise.allSettled([
      // 1. Database check
      db.$queryRaw`SELECT 1`.then(() => "up").catch((e) => `down: ${e.message}`),
      
      // 2. Redis check
      redis.ping().then(() => "up").catch((e) => `down: ${e.message}`),

      // 3. AI check (lightweight config check, no API call to save costs)
      process.env.OPENAI_API_KEY ? Promise.resolve("up") : Promise.reject(new Error("Missing API Key"))
    ]);

    const isDbUp = checks[0].status === "fulfilled" && checks[0].value === "up";
    const isRedisUp = checks[1].status === "fulfilled" && checks[1].value === "up";
    const isAiUp = checks[2].status === "fulfilled" && checks[2].value === "up";

    // AI missing doesn't break core readiness, but should be reported
    const isHealthy = isDbUp && isRedisUp;

    return NextResponse.json(
      {
        status: isHealthy ? "ready" : "degraded",
        services: {
          database: checks[0].status === "fulfilled" ? checks[0].value : "failed",
          redis: checks[1].status === "fulfilled" ? checks[1].value : "failed",
          ai: checks[2].status === "fulfilled" ? checks[2].value : "degraded (fallback mode)",
        },
        timestamp: new Date().toISOString(),
      },
      { status: isHealthy ? 200 : 503 }
    );
  } catch (error) {
    return NextResponse.json(
      { status: "down", error: "Internal check failure" },
      { status: 500 }
    );
  }
}
