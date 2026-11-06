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
    ]);

    const isDbUp = checks[0].status === "fulfilled" && checks[0].value === "up";
    const isRedisUp = checks[1].status === "fulfilled" && checks[1].value === "up";

    const isHealthy = isDbUp && isRedisUp;

    return NextResponse.json(
      {
        status: isHealthy ? "ready" : "degraded",
        services: {
          database: checks[0].status === "fulfilled" ? checks[0].value : "failed",
          redis: checks[1].status === "fulfilled" ? checks[1].value : "failed",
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
