import { NextResponse } from "next/server"

export function requireCronAuth(request: Request): NextResponse | null {
  // Allow bypassing in development for local testing
  if (process.env.NODE_ENV === "development" && process.env.DEV_BYPASS_AUTH === "true") {
    return null // Authorized
  }

  if (!process.env.CRON_SECRET) {
    console.error("CRITICAL SECURITY ERROR: CRON_SECRET is not set in environment variables.")
    return NextResponse.json({ error: "Server misconfiguration" }, { status: 500 })
  }

  const authHeader = request.headers.get("authorization")
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  return null // Authorized
}

export function requireAdminAuth(request: Request): NextResponse | null {
  if (process.env.NODE_ENV === "development" && process.env.DEV_BYPASS_AUTH === "true") {
    return null // Authorized
  }

  if (!process.env.ADMIN_SECRET) {
    console.error("CRITICAL SECURITY ERROR: ADMIN_SECRET is not set in environment variables.")
    return NextResponse.json({ error: "Server misconfiguration" }, { status: 500 })
  }

  const authHeader = request.headers.get("authorization")
  if (authHeader !== `Bearer ${process.env.ADMIN_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  return null // Authorized
}
