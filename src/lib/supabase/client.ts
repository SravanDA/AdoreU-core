// AdoreU — Supabase Browser Client
// Used in Client Components

import { createBrowserClient } from "@supabase/ssr"

export function createClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder.supabase.co"
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || "placeholder-anon-key"

  return createBrowserClient(
    supabaseUrl,
    supabaseKey
  )
}
