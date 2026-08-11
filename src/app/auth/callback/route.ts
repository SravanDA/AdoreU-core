// AdoreU — Auth Callback Handler
// Handles the OAuth redirect from Supabase

import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

import { db } from "@/lib/db"
import { setupNewWorkspace } from "@/platform/workspace/actions/workspace-setup"

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get("code")
  let next = searchParams.get("next") ?? "/calendar"

  if (code) {
    const supabase = await createClient()
    const { data: { session }, error } = await supabase.auth.exchangeCodeForSession(code)
    
    if (!error && session) {
      // Check if user exists in Prisma DB
      const user = await db.user.findUnique({
        where: { authId: session.user.id }
      })

      // If user does not exist, they signed up via Google. Scaffold workspace.
      if (!user) {
        const email = session.user.email || ""
        const fullName = session.user.user_metadata?.full_name || session.user.user_metadata?.name || "New User"
        const firstName = fullName.split(' ')[0]
        const businessName = `${firstName}'s Salon`
        
        await setupNewWorkspace({
          authUserId: session.user.id,
          email,
          fullName,
          businessName,
          mobileNumber: "0000000000" // Default placeholder
        })
        
        next = "/onboarding/discovery"
      }

      return NextResponse.redirect(`${origin}${next}`)
    }
  }

  // Return to login on error
  return NextResponse.redirect(`${origin}/login`)
}
