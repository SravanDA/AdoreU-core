"use server"

// AdoreU — Auth Actions (Server Actions)
// Source: Engineering Constitution — Server Actions orchestrate. Services decide.



import { createClient } from "@/lib/supabase/server"
import { db } from "@/lib/db"
import { redirect } from "next/navigation"
import { revalidatePath } from "next/cache"
import { redis } from "@/lib/queue/redis"
import { headers } from "next/headers"
import { setupNewWorkspace } from "./workspace-setup"

async function checkRateLimit(ip: string, action: string, limit: number, windowSecs: number) {
  const key = `ratelimit:${action}:${ip}`
  const current = await redis.incr(key)
  if (current === 1) {
    await redis.expire(key, windowSecs)
  }
  return current <= limit
}

function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 50) + "-" + Math.random().toString(36).slice(2, 6)
}

export async function signUp(formData: FormData) {
  const headersList = await headers()
  const ip = headersList.get("x-forwarded-for") || "unknown"
  const isAllowed = await checkRateLimit(ip, "signup", 5, 3600) // 5 signups per hour per IP

  if (!isAllowed) {
    return { error: "Too many attempts. Please try again later." }
  }

  const supabase = await createClient()

  const fullName = formData.get("fullName") as string
  const email = formData.get("email") as string
  const password = formData.get("password") as string
  const businessName = formData.get("businessName") as string
  const mobileNumber = formData.get("mobileNumber") as string

  if (!fullName || !email || !password || !businessName) {
    return { error: "All fields are required" }
  }

  // 0. Check if user already exists
  const existingUser = await db.user.findFirst({ 
    where: { 
      email: { equals: email, mode: 'insensitive' } 
    } 
  })
  
  if (existingUser) {
    return { error: "An account with this email already exists. Please sign in." }
  }

  // 1. Create Supabase auth user
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
      },
    },
  })

  if (authError) {
    return { error: authError.message }
  }

  if (!authData.user) {
    return { error: "Failed to create account" }
  }

  // If email confirmations are enabled in Supabase, session will be null
  if (!authData.session) {
    return { error: "Account created successfully. Please check your email to confirm your account." }
  }
  
  const authUserId = authData.user.id

  const setupResult = await setupNewWorkspace({
    authUserId,
    email,
    fullName,
    businessName,
    mobileNumber,
  })

  if (setupResult.error) {
    return { error: setupResult.error }
  }

  revalidatePath("/", "layout")
  revalidatePath("/", "layout")
  redirect("/onboarding/discovery")
}

export async function signIn(formData: FormData) {
  const email = (formData.get("email") as string)?.trim()
  const password = (formData.get("password") as string)?.trim()

  if (!email || !password) {
    return { error: "Email and password are required" }
  }

  const normalizedEmail = email.toLowerCase().trim()
  const normalizedPassword = password.trim()

  const headersList = await headers()
  const ip = headersList.get("x-forwarded-for") || "unknown"
  const isAllowed = await checkRateLimit(ip, "signin", 20, 3600) // 20 signins per hour per IP

  if (!isAllowed) {
    return { error: "Too many attempts. Please try again later." }
  }

  const supabase = await createClient()
  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error) {
    return { error: error.message }
  }

  revalidatePath("/", "layout")
  redirect("/calendar")
}

export async function signOut() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  
  redirect("/login?clear=1")
}
