# Document 006 — Dependency Graph & External Integrations

**Classification:** Engineering Reference  
**Owner:** Staff Engineer  
**Last Verified Against Codebase:** 2026-07-10  
**Version:** 1.0.0  

---

## Overview

This document catalogs every external dependency, library, and service integration in the AdoreU platform — including what is connected, what is referenced-but-not-connected, and what is planned.

---

## Section 1: npm Package Dependency Graph

### Core Framework Dependencies

| Package | Version | Purpose | Criticality |
|---|---|---|---|
| `next` | 15.x | Application framework (App Router) | Critical |
| `react` | 19.x | UI rendering | Critical |
| `react-dom` | 19.x | DOM rendering | Critical |
| `typescript` | 5.x | Type system | Critical |

### Database & ORM

| Package | Version | Purpose | Notes |
|---|---|---|---|
| `@prisma/client` | 7.x | Database ORM client | Critical |
| `prisma` | 7.x | Prisma CLI + migration runner | Critical (dev) |
| `@prisma/adapter-pg` | 7.x | Serverless PostgreSQL adapter | Critical |
| `@prisma/extension-read-replicas` | — | Read replica routing | Critical |
| `pg` | 8.x | node-postgres driver | Critical |

### Authentication

| Package | Version | Purpose | Notes |
|---|---|---|---|
| `next-auth` | 5.x (Auth.js) | Authentication framework | Critical |
| `bcryptjs` | 2.x | PIN hashing | Critical |

### Queue & Workers

| Package | Version | Purpose | Notes |
|---|---|---|---|
| `bullmq` | 5.x | Background job queue (BullMQ v3+) | Critical |
| `ioredis` | 5.x | Redis client for BullMQ | Critical |

### AI & Machine Learning

| Package | Version | Purpose | Status |
|---|---|---|---|
| `openai` | 4.x | OpenAI SDK (GPT-4o, embeddings) | ⚠️ Connected only when `OPENAI_API_KEY` set |

### Data Validation

| Package | Version | Purpose |
|---|---|---|
| `zod` | 3.x | Runtime schema validation (events, forms, API) |

### Date/Time

| Package | Version | Purpose |
|---|---|---|
| `date-fns` | 3.x | Date arithmetic (appointment times, age, duration) |
| `date-fns-tz` | 3.x | Timezone-aware formatting for multi-location support |

### UI & Components

| Package | Version | Purpose |
|---|---|---|
| `@radix-ui/*` | — | Accessible headless UI primitives (dialog, dropdown, tooltip, etc.) |
| `lucide-react` | — | Icon library |
| `framer-motion` | — | Animation library |
| `class-variance-authority` | — | CSS class composition |
| `clsx` | — | Conditional className utility |
| `tailwind-merge` | — | Tailwind class conflict resolution |
| `tailwindcss` | 4.x | Utility CSS framework |

### Charts & Visualization

| Package | Version | Purpose |
|---|---|---|
| `recharts` | 2.x | Charts for intelligence dashboard |

### Forms

| Package | Version | Purpose |
|---|---|---|
| `react-hook-form` | 7.x | Form state management |
| `@hookform/resolvers` | — | Zod resolver for react-hook-form |

### HTTP & Communication

| Package | Version | Purpose | Status |
|---|---|---|---|
| `axios` | 1.x | HTTP client | ✅ Used |
| (WhatsApp API) | — | WhatsApp messaging | ❌ Not integrated |
| (SendGrid/Nodemailer) | — | Email delivery | ❌ Not found |

---

## Section 2: External Services

### Connected Services (Active)

#### 1. Neon.tech — PostgreSQL (Primary + Replica)
| Attribute | Value |
|---|---|
| Service | Neon.tech serverless PostgreSQL |
| Config var | `DATABASE_URL` (primary), `DATABASE_URL_REPLICA` (replica) |
| Pool | 5 connections max (prod), 30 (dev) |
| Features used | pgvector extension (for RelationshipMemory embeddings) |
| Status | ✅ **CONNECTED — CRITICAL PATH** |

#### 2. Upstash Redis — BullMQ Backend
| Attribute | Value |
|---|---|
| Service | Upstash serverless Redis |
| Config var | `REDIS_URL` |
| Features used | BullMQ job queue for event processing |
| Status | ✅ **CONNECTED — CRITICAL PATH** |

#### 3. Vercel — Deployment Platform
| Attribute | Value |
|---|---|
| Service | Vercel serverless functions |
| Config var | `VERCEL_ENV` |
| Features used | Next.js App Router, serverless functions |
| Cron support | Available but no `vercel.json` cron config found |
| Status | ✅ **CONNECTED — CRITICAL PATH** |

#### 4. OpenAI — AI Features
| Attribute | Value |
|---|---|
| Service | OpenAI API |
| Config var | `OPENAI_API_KEY` |
| Models used | `gpt-4o` (relationship summaries), `gpt-4o-mini` (next actions), `text-embedding-3-small` (embeddings) |
| PII handling | ⚠️ Customer name + interaction content sent without masking (in `ai.service.ts`) |
| Cost tracking | ✅ `AICostLog` model tracks per-feature costs |
| Status | ⚠️ **CONDITIONALLY CONNECTED** — falls back to mock when `OPENAI_API_KEY` unset |

---

### Referenced-but-Not-Connected Services

#### 5. Razorpay — Payment Gateway
| Attribute | Evidence | Status |
|---|---|---|
| Service | Razorpay / equivalent payment gateway | ❌ Not integrated |
| Evidence | `Payment.method` enum has `card`, `upi` — no Razorpay SDK in package.json |
| Impact | Card/UPI payments cannot be processed; all payments are manually recorded |
| Priority | **Critical** for production readiness |

#### 6. WhatsApp Business API
| Attribute | Evidence | Status |
|---|---|---|
| Service | WhatsApp Business API (Twilio/WATI/360Dialog) | ❌ Not integrated |
| Evidence | `WhatsAppTemplate` model exists; `InteractionLog.channel = 'whatsapp'`; template fields throughout Today domain |
| Impact | Recovery messages, reminders, renewals cannot be sent automatically |
| Priority | **High** — core to outreach workflows |

#### 7. Email Delivery (SMTP / SendGrid)
| Attribute | Evidence | Status |
|---|---|---|
| Service | SendGrid / AWS SES / Nodemailer | ❌ Not integrated |
| Evidence | `InteractionLog.channel = 'email'`; campaign delivery implied |
| Impact | Email marketing and transactional emails not deliverable |
| Priority | **Medium** |

#### 8. SMS / OTP
| Attribute | Evidence | Status |
|---|---|---|
| Service | Twilio SMS / MSG91 | ❌ Not integrated |
| Evidence | `Customer.phone` field; appointment reminder events defined |
| Priority | **Medium** |

---

### Schema-Only Services (Models Exist, No Implementation)

#### 9. SAML/OIDC SSO
| Attribute | Evidence |
|---|---|
| Evidence | `Organization.ssoEnabled: Boolean`, `Organization.ssoProvider: String`, `Organization.ssoConfig: Json` |
| Status | ❌ Schema only — no SSO provider integration |
| Priority | Enterprise tier feature |

#### 10. External API (REST API for Partners)
| Attribute | Evidence |
|---|---|
| Evidence | `ApiKey` model with `prefix`, `hashedKey`, `scopes: Json`, `lastUsedAt` |
| Evidence | `OAuthGrant` model with `clientId`, `scopes`, `accessToken`, `refreshToken` |
| Status | ❌ Schema only — no API routes for external consumption |
| Priority | Partner/integration tier feature |

#### 11. Multi-Organization / Franchise
| Attribute | Evidence |
|---|---|
| Evidence | `Organization` model with `name`, `type`, `billingPlan`, `ssoEnabled` |
| Evidence | `Workspace.organizationId` (nullable FK) |
| Status | ❌ Schema only — no organization management UI or logic |
| Priority | Enterprise tier feature |

---

## Section 3: Internal Service Dependency Map

### Service Call Graph

```
app/(platform)/today/page.tsx
    └── owner-today.actions.ts
            └── today-orchestrator.service.ts
                    ├── today-appointment.repository.ts → db.appointment
                    ├── today-customer.repository.ts → db.customersAtRisk
                    ├── today-workspace.repository.ts → db.workspace
                    ├── today-mission.service.ts
                    │       └── actionRankerService (shared)
                    ├── today-floor.service.ts
                    ├── today-pulse.service.ts
                    └── today-moments.service.ts

app/(platform)/intelligence/page.tsx
    └── intelligence.actions.ts
            └── intelligence.service.ts
                    ├── intelligence-pipeline.service.ts
                    │       ├── signal-manager.service.ts
                    │       │       ├── capacity-signal.service.ts → db
                    │       │       ├── revenue-signal.service.ts → db
                    │       │       ├── retention-signal.service.ts → db
                    │       │       ├── inventory-signal.service.ts → db
                    │       │       └── staff-signal.service.ts → db
                    │       ├── business-context.service.ts → db (revenue, ops, team)
                    │       ├── decision-engine.service.ts (pure function)
                    │       └── recommendation.engine.ts (pure function)
                    └── owner-intelligence.service.ts
                            ├── revenue-intelligence.service.ts → db
                            ├── retention-intelligence.service.ts → db
                            ├── capacity-intelligence.service.ts → db
                            ├── growth-engine.service.ts → db
                            └── business-health.service.ts (pure function)

Checkout Flow:
checkout.actions.ts
    └── checkout.service.ts
            ├── pricing.engine.ts
            │       ├── adjustment.engine.ts
            │       ├── tax.engine.ts
            │       ├── policy.engine.ts
            │       └── approval.engine.ts
            ├── checkout.repository.ts → db.invoice
            ├── commission.engine.ts → db.commissionLedger
            ├── inventoryService.recordRetailSale() → cross-domain call
            └── entitlementService.issueEntitlement() → cross-domain call (dynamic import)
```

### Cross-Domain Direct Service Calls (Policy Violations)
These are direct service calls that cross domain boundaries — violating the event-driven separation principle. They exist as pragmatic solutions but should eventually be refactored to event-driven patterns:

| Caller | Callee | Call Site |
|---|---|---|
| `revenue/checkout.service.ts` | `catalog/inventory.service.ts` | `finalizeInvoice()` — deducts inventory |
| `revenue/checkout.service.ts` | `revenue/entitlements/entitlement.service.ts` | `finalizeInvoice()` — issues entitlements |
| `revenue/checkout.service.ts` | `revenue/gift-card-checkout.service.ts` | `finalizeInvoice()` — issues gift cards |

These calls happen inside a shared database transaction — so they are justified (atomicity requirement), but they create coupling.

---

## Section 4: Database Dependency Chain

```
Workspace (root entity)
    │
    ├── Customer → RelationshipMemory, InteractionLog, Feedback
    │              CustomerLifecycle, CustomerSignal, Visit
    │              CustomerJourney → CustomerJourneyStep
    │              GuestContext, CustomerNetwork
    │
    ├── TeamMember → StaffService, StaffCommissionRule
    │                StaffCertification, StaffSchedule
    │                Shift, Timesheet, PayRun → PayRunLineItem
    │
    ├── Service → ServiceCategory, ServiceVariant
    │             ServiceResource, ServiceProduct
    │
    ├── Product → ProductCategory, InventoryItem → StockMovement
    │
    ├── EntitlementBlueprint → EntitlementBlueprintBenefit
    │                          CustomerEntitlement → EntitlementLedgerEntry
    │
    ├── Appointment → AppointmentService → AppointmentServiceStaff
    │                 ServiceSession → SessionEventLog, SessionActor
    │                 ResourceBlock
    │                 (→ Invoice via appointmentId FK)
    │
    ├── Invoice → InvoiceItem → Payment, CommissionLedger
    │             PricingSession → PricingAdjustment
    │             Refund → RefundItem → RefundTransaction
    │             GiftVoucher
    │
    ├── Signal, Opportunity, BusinessGoal, BusinessDecisionRecord
    │   PreparedAction, AutomationPolicy, ActionOutcome
    │   AIDecisionLog, AICostLog
    │   HealthSnapshot, DailyBrief, TodayPriority
    │
    ├── TaxCategory → TaxRate
    ├── PricingPolicy
    ├── Coupon, Promotion
    ├── AudienceDefinition → AudienceSnapshot
    ├── Role → RoleCapability → Capability
    │          CapabilityDelegation
    ├── ApprovalToken
    ├── AuditLog
    ├── FeatureFlag
    └── WorkspaceSettings, WorkspaceSetupProfile
```

---

## Section 5: Build & Tooling Dependencies

| Tool | Purpose |
|---|---|
| `eslint` | Linting |
| `prettier` | Code formatting |
| `vitest` | Unit testing (`financial-kernel.test.ts` found) |
| `@playwright/test` | E2E testing (inferred from structure) |
| `postcss` | CSS processing |
| `autoprefixer` | CSS vendor prefixing |

---

## Section 6: Circular Dependency Management

Several circular dependency risks exist. The codebase uses **dynamic imports** to break them:

| Location | Dynamic Import Used For |
|---|---|
| `checkout.service.ts:318` | `import("@/domains/revenue/entitlements/services/entitlement.service")` |
| `checkout.service.ts:22-23` | `import("../pricing/pricing.engine")`, `import("../pricing/tax-config.service")` |
| `business-health.service.ts:65-67` | `import("../engines/revenue-intelligence.service")`, etc. |

This is an acceptable pattern but indicates that the module boundaries are not cleanly separated. Refactoring to dependency injection or a service registry pattern would eliminate this.

---

## Section 7: Missing Infrastructure Gaps

### Critical Path Missing
| Missing | Impact | Priority |
|---|---|---|
| Payment gateway (Razorpay) | Cannot process card/UPI payments | P0 |
| WhatsApp Business API | Cannot send recovery/reminder messages | P0 |
| Vercel cron configuration | Cron routes exist but never scheduled | P0 |

### Important Missing
| Missing | Impact | Priority |
|---|---|---|
| Email delivery | No transactional or marketing emails | P1 |
| Error tracking (Sentry/Datadog) | No production error visibility | P1 |
| LLM provider for gateway | Intelligence narration not generated | P1 |
| Dead Letter Queue | Failed events silently lost | P1 |

### Nice-to-Have Missing
| Missing | Impact | Priority |
|---|---|---|
| SMS/OTP delivery | No phone verification | P2 |
| SSO (SAML/OIDC) | Enterprise customers cannot use SSO | P2 |
| External REST API | No partner/integration API | P2 |
| CDN for images | Product images + consultation photos | P2 |

---

## Version History

| Version | Date | Changes |
|---|---|---|
| 1.0.0 | 2026-07-10 | Initial creation from full codebase traversal |
