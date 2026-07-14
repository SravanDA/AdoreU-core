# AdoreU Production Infrastructure

This document outlines the production readiness mechanisms implemented in the AdoreU platform.

## 1. Environment Variables & Validation
- **Zod Schema:** All environment variables are validated at build and runtime via `src/env.ts` using `@t3-oss/env-nextjs`.
- **Fail Fast:** If any required environment variable (e.g., `DATABASE_URL`, `AUTH_SECRET`) is missing or malformed, the application will refuse to start, preventing obscure runtime crashes.

## 2. Edge Middleware & Security Headers
- **Middleware (`src/middleware.ts`):** All incoming requests pass through Edge middleware.
- **Strict Security Headers:** We enforce strict CSP (Content Security Policy), HSTS, `X-Frame-Options` (DENY), and `nosniff`.
- **Dynamic CSP Nonce:** A cryptographically secure nonce is generated on every request and injected into the CSP and Next.js server components to prevent XSS.
- **Correlation IDs:** An `x-correlation-id` is generated for every request and passed down to server components and logs to ensure end-to-end trace observability.

## 3. Resilience & Rate Limiting
- **Global Rate Limiter:** Backed by Upstash Redis and executed at the Edge (`src/lib/rate-limit.ts`).
  - *Auth Endpoints:* Extremely strict limit (5 requests / min) to prevent credential stuffing.
  - *Public APIs:* Standard limits (100 requests / 10s).
  - *AI Routes:* Cost-control limits (20 requests / min / user) to prevent OpenAI billing abuse.

## 4. Observability & Auditing
- **Structured JSON Logging:** `src/lib/logger.ts` formats all output as JSON, suitable for DataDog, CloudWatch, or Vercel logs.
- **Audit Logging:** Critical business actions (Payments, Role updates, Memberships) must use `AuditService.log()` (`src/lib/audit.ts`). These logs are injected with an `audit: true` tag for easy SIEM ingestion and compliance reporting.
- **Health Probes:** 
  - `/api/live`: Instant 200 OK for uptime monitors.
  - `/api/health`: Validates Database and Redis reachability.
  - `/api/ready`: Deep system check including graceful degradation state evaluation for AI modules.

## 5. Feature Flags
- **Redis-Backed Flags:** `src/lib/flags.ts` handles typed feature flags (`isFeatureEnabled()`).
- **Memory Cache:** Flags are cached in memory for 60 seconds on the server to prevent thousands of Redis round-trips during high-traffic SSR renders.

## 6. Continuous Integration (CI)
- **GitHub Actions:** `.github/workflows/ci.yml` enforces standards on all PRs to `main`.
- **Pipeline Stages:**
  1. `npm run lint` (ESLint)
  2. `npx tsc --noEmit` (Strict Type Checking)
  3. `npx prisma validate` (Database Schema validation)
  4. `vitest run` (Unit tests)
  5. `next build` (Production compilation)
  6. `playwright test src/e2e/smoke.spec.ts` (E2E Smoke Verification)

> **Note:** Do not bypass CI checks unless it is a Sev-1 incident requiring an immediate hotfix.
