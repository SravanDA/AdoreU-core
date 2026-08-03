// AdoreU — Edge Middleware
// Enforces route-level protection before any React component renders

import { NextResponse, type NextRequest } from "next/server"
import { updateSession } from "@/lib/supabase/middleware"
import { apiLimiter, authLimiter } from "./lib/rate-limit"

export async function proxy(request: NextRequest) {
  let response: NextResponse;

  // 1. Check DEV_BYPASS_AUTH for local development mock sessions
  if (process.env.DEV_BYPASS_AUTH === "true") {
    const hasMockSession = request.cookies.has("adoreu_mock_auth_id")
    const isAuthRoute = request.nextUrl.pathname.startsWith("/login") || request.nextUrl.pathname.startsWith("/signup")
    const isPublicRoute = request.nextUrl.pathname.startsWith("/kiosk") || request.nextUrl.pathname.startsWith("/feedback") || request.nextUrl.pathname.startsWith("/booking") || request.nextUrl.pathname.startsWith("/onboarding") || request.nextUrl.pathname.startsWith("/checkin")

    if (request.nextUrl.searchParams.get("clear") === "1") {
      const url = request.nextUrl.clone()
      url.pathname = "/login"
      url.searchParams.delete("clear")
      response = NextResponse.redirect(url)
      response.cookies.delete("adoreu_mock_auth_id")
    } else if (!hasMockSession && !isAuthRoute && !isPublicRoute) {
      response = NextResponse.redirect(new URL("/login", request.url))
    } else if (hasMockSession && isAuthRoute) {
      if (["/", "/login", "/kiosk"].includes(request.nextUrl.pathname)) {
        response = NextResponse.redirect(new URL("/calendar", request.url))
      } else {
        response = NextResponse.next()
      }
    } else {
      response = NextResponse.next()
    }
  } else {
    // 2. Validate Supabase Session
    const { supabaseResponse, user } = await updateSession(request)
    response = supabaseResponse

    const isAuthRoute = request.nextUrl.pathname.startsWith("/login") || request.nextUrl.pathname.startsWith("/signup")
    const isPublicRoute = request.nextUrl.pathname.startsWith("/kiosk") || request.nextUrl.pathname.startsWith("/feedback") || request.nextUrl.pathname.startsWith("/booking") || request.nextUrl.pathname.startsWith("/onboarding") || request.nextUrl.pathname.startsWith("/checkin")

    if (request.nextUrl.searchParams.get("clear") === "1") {
      const url = request.nextUrl.clone()
      url.pathname = "/login"
      url.searchParams.delete("clear")
      response = NextResponse.redirect(url)
      
      const allCookies = request.cookies.getAll()
      allCookies.forEach(cookie => {
        if (cookie.name.includes('sb-') || cookie.name.includes('supabase') || cookie.name === 'adoreu_mock_auth_id') {
          response.cookies.delete(cookie.name)
        }
      })
    } else if (!user && !isAuthRoute && !isPublicRoute) {
      // Unauthenticated user trying to access a protected route
      if (!request.nextUrl.pathname.startsWith("/_next") && !request.nextUrl.pathname.startsWith("/api") && !request.nextUrl.pathname.includes(".")) {
        response = NextResponse.redirect(new URL("/login?clear=1", request.url))
      }
    } else if (user && isAuthRoute) {
      // Authenticated user trying to access login/signup
      response = NextResponse.redirect(new URL("/calendar", request.url))
    }
  }

  // 3. Rate Limiting and Security Headers
  const correlationId = request.headers.get("x-correlation-id") || crypto.randomUUID();
  response.headers.set("x-correlation-id", correlationId);

  const ip = (request as any).ip || request.headers.get("x-forwarded-for") || "127.0.0.1";
  const path = request.nextUrl.pathname;
  
  let rateLimitResult;
  if (path.startsWith("/login") || path.startsWith("/signup") || path.startsWith("/api/auth")) {
    rateLimitResult = await authLimiter.limit(ip);
  } else if (path.startsWith("/api/")) {
    rateLimitResult = await apiLimiter.limit(ip);
  }

  if (rateLimitResult && !rateLimitResult.success) {
    return new NextResponse("Too Many Requests", {
      status: 429,
      headers: {
        "Retry-After": rateLimitResult.reset.toString(),
        "x-correlation-id": correlationId,
      },
    });
  }

  // Set Security Headers (CSP, Nonce)
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const isDev = process.env.NODE_ENV !== "production";
  const cspHeader = `
    default-src 'self';
    script-src 'self' 'nonce-${nonce}' 'strict-dynamic' ${isDev ? "'unsafe-eval'" : ""};
    style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
    font-src 'self' https://fonts.gstatic.com;
    img-src 'self' data: blob: https://images.unsplash.com https://*.supabase.co https://heroui-assets.nyc3.cdn.digitaloceanspaces.com;
    connect-src 'self' https://*.supabase.co wss://*.supabase.co;
    frame-ancestors 'none';
  `.replace(/\s{2,}/g, " ").trim();

  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("X-XSS-Protection", "1; mode=block");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  response.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=(self), payment=(self)");
  response.headers.set("Content-Security-Policy", cspHeader);
  response.headers.set("x-nonce", nonce);

  return response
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
