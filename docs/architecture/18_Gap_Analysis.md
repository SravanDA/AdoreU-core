# AdoreU Technical Architecture: Gap Analysis

This document identifies architectural and procedural gaps in the current AdoreU implementation.

## 1. API Documentation
- **Gap**: Because the system relies heavily on Next.js Server Actions rather than standard REST or GraphQL endpoints, there is no OpenAPI/Swagger documentation.
- **Impact**: If AdoreU decides to build a native iOS/Android application or expose a public API for third-party integrations, the entire Server Action layer will need to be wrapped or duplicated into standard REST/GraphQL endpoints.

## 2. Testing Infrastructure
- **Current State**: `vitest` and `@playwright/test` are configured.
- **Gap**: Given the massive complexity of the `intelligence` domain and `scheduling` constraints, property-based testing and extensive integration tests are required. It is unclear if coverage is enforced via CI/CD.

## 3. Observability & Tracing
- **Gap**: There are no prominent APM (Application Performance Monitoring) agents like Datadog, Sentry, or New Relic explicitly configured in the core dependencies (though Vercel provides some basic metrics).
- **Impact**: Without distributed tracing, debugging issues where an event fired in `checkout` fails to update a projection in `intelligence` will be nearly impossible in production.

## 4. Database Migrations
- **Gap**: Prisma handles migrations, but for a multi-tenant system serving thousands of salons, zero-downtime migrations (using views and expand/contract patterns) require strict developer guidelines that are currently undocumented.
