import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { apiLimiter, authLimiter } from "./lib/rate-limit";

export async function middleware(request: NextRequest) {
  // 1. Generate Correlation ID for tracing
  const correlationId = request.headers.get("x-correlation-id") || crypto.randomUUID();
  
  // Clone the request headers so we can pass them to the server components
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-correlation-id", correlationId);

  // 2. Setup the response with the new headers
  const response = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });

  // 3. Security Headers & CSP with Nonce
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  
  // CSP allows inline scripts only if they match the nonce
  const cspHeader = `
    default-src 'self';
    script-src 'self' 'nonce-${nonce}' 'strict-dynamic';
    style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
    font-src 'self' https://fonts.gstatic.com;
    img-src 'self' data: blob: https://images.unsplash.com https://*.supabase.co;
    connect-src 'self' https://*.supabase.co wss://*.supabase.co;
    frame-ancestors 'none';
  `.replace(/\s{2,}/g, " ").trim();

  const securityHeaders = {
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "X-XSS-Protection": "1; mode=block",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=(self), payment=(self)",
    "Content-Security-Policy": cspHeader,
  };

  Object.entries(securityHeaders).forEach(([key, value]) => {
    response.headers.set(key, value);
    requestHeaders.set(key, value); // Pass headers to downstream as well
  });
  
  // Pass nonce to Server Components
  requestHeaders.set("x-nonce", nonce);
  
  // 4. Rate Limiting
  const ip = request.ip || request.headers.get("x-forwarded-for") || "127.0.0.1";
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

  // 5. Return correlation ID to client as well for debugging
  response.headers.set("x-correlation-id", correlationId);

  // Note: Workspace Resolution and Feature Flags
  // will be implemented here in subsequent PR phases.

  return response;
}

export const config = {
  // Matcher for paths to apply middleware to. 
  // Exclude static files, Next.js internals, and images.
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
