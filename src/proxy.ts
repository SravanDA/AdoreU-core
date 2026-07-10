// AdoreU — Edge Middleware
// Enforces route-level protection before any React component renders

import { NextResponse, type NextRequest } from "next/server"
import { updateSession } from "@/lib/supabase/middleware"

export async function proxy(request: NextRequest) {
  // 1. Check DEV_BYPASS_AUTH for local development mock sessions
  if (process.env.DEV_BYPASS_AUTH === "true") {
    const hasMockSession = request.cookies.has("adoreu_mock_auth_id")
    const isAuthRoute = request.nextUrl.pathname.startsWith("/login") || request.nextUrl.pathname.startsWith("/signup")
    const isPublicRoute = request.nextUrl.pathname.startsWith("/kiosk") || request.nextUrl.pathname.startsWith("/feedback") || request.nextUrl.pathname.startsWith("/booking") || request.nextUrl.pathname.startsWith("/onboarding")

    // Handle explicit session clear to break redirect loops
    if (request.nextUrl.searchParams.get("clear") === "1") {
      const url = request.nextUrl.clone()
      url.pathname = "/login"
      url.searchParams.delete("clear")
      const finalResponse = NextResponse.redirect(url)
      finalResponse.cookies.delete("adoreu_mock_auth_id")
      return finalResponse
    }

    if (!hasMockSession && !isAuthRoute && !isPublicRoute) {
      return NextResponse.redirect(new URL("/login", request.url))
    }
    if (hasMockSession && isAuthRoute) {
      return NextResponse.redirect(new URL("/today", request.url))
    }

    return NextResponse.next()
  }

  // 2. Validate Supabase Session
  const { supabaseResponse, user } = await updateSession(request)

  const isAuthRoute = request.nextUrl.pathname.startsWith("/login") || request.nextUrl.pathname.startsWith("/signup")
  const isPublicRoute = request.nextUrl.pathname.startsWith("/kiosk") || request.nextUrl.pathname.startsWith("/feedback") || request.nextUrl.pathname.startsWith("/booking") || request.nextUrl.pathname.startsWith("/onboarding")

  // Handle explicit session clear to break redirect loops
  if (request.nextUrl.searchParams.get("clear") === "1") {
    const url = request.nextUrl.clone()
    url.pathname = "/login"
    url.searchParams.delete("clear")
    const finalResponse = NextResponse.redirect(url)
    
    // Attempt to delete supabase auth cookies
    const allCookies = request.cookies.getAll()
    allCookies.forEach(cookie => {
      if (cookie.name.includes('sb-') || cookie.name.includes('supabase') || cookie.name === 'adoreu_mock_auth_id') {
        finalResponse.cookies.delete(cookie.name)
      }
    })
    
    return finalResponse
  }

  // Allow static assets, images, and API routes to pass through (API routes have their own auth)
  if (
    request.nextUrl.pathname.startsWith("/_next") ||
    request.nextUrl.pathname.startsWith("/api") ||
    request.nextUrl.pathname.includes(".")
  ) {
    return supabaseResponse
  }

  // 3. Authorization Logic
  if (!user && !isAuthRoute && !isPublicRoute) {
    // Unauthenticated user trying to access a protected route
    return NextResponse.redirect(new URL("/login?clear=1", request.url))
  }

  if (user && isAuthRoute) {
    // Authenticated user trying to access login/signup
    return NextResponse.redirect(new URL("/today", request.url))
  }

  return supabaseResponse
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * Feel free to modify this pattern to include more paths.
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
