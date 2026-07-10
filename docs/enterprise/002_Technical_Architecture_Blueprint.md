# Document 002 — Technical Architecture Blueprint

**Classification:** Engineering Architecture  
**Owner:** Chief Architect / Staff Engineer  
**Last Verified Against Codebase:** 2026-07-10  
**Version:** 1.0.0  

---

## Executive Summary

AdoreU is built as a **Modular Monolith with Vertical Slices** deployed on Vercel's serverless infrastructure. The architecture prioritizes:

1. **Domain cohesion** — each business domain owns its data, logic, and API surface
2. **Event-driven coordination** — domains communicate asynchronously via an outbox-backed event bus
3. **Serverless-first** — all runtimes are optimized for cold starts, connection pooling, and lambda execution models
4. **AI-ready foundation** — intelligence primitives (signals, decisions, prepared actions, embeddings) are first-class citizens in the data model

---

## 1. System Architecture Overview

```
┌──────────────────────────────────────────────────────────────────────────────────┐
│                                  Vercel Edge                                     │
│                          (Next.js 15 App Router)                                 │
│  ┌───────────────────────────────────────────────────────────────────────────┐  │
│  │                         Next.js Application                               │  │
│  │                                                                           │  │
│  │  ┌─────────────────┐  ┌──────────────────┐  ┌────────────────────────┐  │  │
│  │  │   Page Routes   │  │   Server Actions  │  │     API Routes          │  │  │
│  │  │  (RSC + Client) │  │  (Mutations)      │  │  (/api/cron, /api/...)  │  │  │
│  │  └────────┬────────┘  └────────┬──────────┘  └────────────┬───────────┘  │  │
│  │           └──────────────────┬─┘                           │             │  │
│  │                              │                             │             │  │
│  │  ┌───────────────────────────▼─────────────────────────────▼───────────┐ │  │
│  │  │                     Domain Services Layer                           │ │  │
│  │  │  ┌────────────┐  ┌──────────────┐  ┌────────────┐  ┌────────────┐  │ │  │
│  │  │  │ Scheduling │  │   Revenue    │  │   Guest    │  │Intelligence│  │ │  │
│  │  │  │   Domain   │  │   Domain     │  │   Domain   │  │   Domain   │  │ │  │
│  │  │  └──────┬─────┘  └──────┬───────┘  └──────┬─────┘  └──────┬─────┘  │ │  │
│  │  └─────────┼───────────────┼─────────────────┼───────────────┼────────┘ │  │
│  │            └───────────────┴─────────────────┴───────────────┘          │  │
│  │                                    │                                     │  │
│  │  ┌─────────────────────────────────▼──────────────────────────────────┐ │  │
│  │  │                     Platform Infrastructure                        │ │  │
│  │  │  EventBus (OutboxPattern)  │  Prisma Client  │  Logger  │  Auth    │ │  │
│  │  └─────────────────────────────────────────────────────────────────────┘ │  │
│  └───────────────────────────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────────────────────────────┘
          │                                     │
          ▼                                     ▼
┌──────────────────┐                  ┌──────────────────┐
│    PostgreSQL     │                  │   Redis (Upstash) │
│   (Neon.tech)    │                  │   BullMQ Queues   │
│   Primary DB     │                  │   Cache Layer     │
│   + Read Replica │                  └──────────────────┘
└──────────────────┘
```

---

## 2. Repository Structure

```
AdoreU/
├── src/
│   ├── app/                        # Next.js 15 App Router
│   │   ├── (auth)/                 # Authentication routes
│   │   ├── (platform)/             # Protected application routes
│   │   │   ├── calendar/           # Appointment calendar
│   │   │   ├── customers/          # Guest management
│   │   │   ├── today/              # Owner today dashboard
│   │   │   ├── intelligence/       # APEX intelligence dashboard
│   │   │   ├── insights/           # Reports and analytics
│   │   │   ├── operations/         # Team and operations
│   │   │   ├── sales/              # Revenue management
│   │   │   ├── settings/           # Configuration
│   │   │   └── growth/             # Campaigns and growth
│   │   ├── api/
│   │   │   ├── cron/               # Scheduled jobs (4 endpoints)
│   │   │   └── admin/simulation/   # Data seeding for testing
│   │   ├── booking/                # Public booking portal
│   │   ├── feedback/               # Post-visit feedback
│   │   ├── onboarding/             # Workspace setup flow
│   │   └── kiosk/                  # Kiosk mode page
│   │
│   ├── domains/                    # Business domain modules (vertical slices)
│   │   ├── catalog/                # Services and product catalog
│   │   ├── guest/                  # Customer, relationships, journey
│   │   ├── intelligence/           # AI brain, signals, decisions
│   │   ├── inventory/              # Stock management
│   │   ├── marketing/              # Campaigns, audiences
│   │   ├── revenue/                # Checkout, pricing, billing
│   │   ├── scheduling/             # Appointments, availability
│   │   ├── team/                   # Staff management, payroll
│   │   └── today/                  # Owner today dashboard domain
│   │
│   ├── lib/                        # Platform infrastructure
│   │   ├── db.ts                   # Prisma client singleton (read replicas)
│   │   ├── events.ts               # Event bus (EventTypes + emit/on)
│   │   ├── events/
│   │   │   ├── schemas.ts          # Zod schemas for event payloads
│   │   │   ├── outbox.service.ts   # Transactional outbox implementation
│   │   │   └── listeners/         # Domain event handlers
│   │   ├── capability.ts           # RBAC capability resolution
│   │   ├── logger.ts               # Structured logger
│   │   ├── auth.ts                 # Auth.js session management
│   │   └── utils/                  # Shared utilities
│   │
│   ├── shared/                     # Cross-domain shared services
│   └── worker.ts                   # BullMQ worker entry point
│
├── prisma/
│   └── schema.prisma               # 4,570 lines | ~166 models
│
├── docs/
│   ├── architecture/               # Merged architecture document
│   └── enterprise/                 # THIS SUITE OF DOCUMENTS
│
└── package.json
```

---

## 3. Technology Stack

### Core Runtime
| Component | Technology | Version/Config |
|---|---|---|
| Framework | Next.js | 15 (App Router) |
| Language | TypeScript | Strict mode |
| Node.js | Node.js | ≥18 |
| Deployment | Vercel | Serverless functions + Edge |

### Database Layer
| Component | Technology | Configuration |
|---|---|---|
| Primary DB | PostgreSQL | Neon.tech (serverless) |
| ORM | Prisma | v7 (with `@prisma/adapter-pg`) |
| Connection Pooling | `pg` (node-postgres) | Primary: 5 (prod), 30 (dev) |
| Read Replica | PostgreSQL | Via `@prisma/extension-read-replicas` |
| Vector DB | pgvector | 1536-dim embeddings on `RelationshipMemory` |
| Pool Config | PgBouncer | `idleTimeoutMillis: 10000`, `allowExitOnIdle: true` |

### Database Client Architecture (`src/lib/db.ts`)
The Prisma client is a singleton with multiple layers:
1. **Primary pool** — `DATABASE_URL`, max 5 connections (prod)
2. **Replica pool** — `DATABASE_URL_REPLICA`, read traffic distributed via `readReplicas` extension
3. **Query instrumentation** — All operations auto-log slow queries (>500ms) and retry transient errors (`P2024`, `P2034`, `P2028`) with exponential backoff + jitter
4. **Global singleton** — `globalForPrisma` prevents connection pool exhaustion across hot reloads

### Queue/Worker Layer
| Component | Technology | Purpose |
|---|---|---|
| Queue | BullMQ | Async job processing |
| Queue Backend | Redis (Upstash) | Job persistence |
| Worker | `src/worker.ts` | Standalone process, processes jobs |

### Caching
| Component | Technology | Purpose |
|---|---|---|
| In-memory | `unstable_cache` (Next.js) | Route-level ISR caching |
| Server cache | Redis (Upstash) | Shared cache for hot data |
| Profile cache | `CustomerLifecycle.profile360Cache` | DB-level computed cache |

### Authentication
| Component | Technology | Configuration |
|---|---|---|
| Auth Framework | Auth.js (NextAuth v5) | `src/lib/auth.ts` |
| Session strategy | JWT + Database sessions | |
| Providers | Email magic link | (inferred from `src/app/login/page.tsx`) |

### AI Stack
| Component | Technology | Status |
|---|---|---|
| LLM Gateway | `src/domains/intelligence/agents/llm-gateway.service.ts` | **MOCKED** — returns hardcoded string |
| Embeddings | pgvector field on `RelationshipMemory` | Schema ready, no embedding code found |
| Cost Tracking | `AICostAccountingService` | Implemented (cost + latency per feature) |
| PII Masking | `data-classification.ts` + `maskPII()` | Implemented |

### Monitoring & Observability
| Component | Technology | Status |
|---|---|---|
| Logging | `src/lib/logger.ts` (structured JSON) | ✅ Implemented |
| Slow query detection | Built into `db.ts` (>500ms threshold) | ✅ Implemented |
| Error tracking | — | ❌ No Sentry/Datadog integration |
| APM | — | ❌ Not implemented |
| Uptime monitoring | — | ❌ Not implemented |

---

## 4. Domain Architecture (Vertical Slices)

Each domain follows a consistent internal structure:

```
src/domains/{domain-name}/
├── actions/           # Server Actions (API boundary — called from UI)
├── services/          # Business logic (pure TypeScript, no framework coupling)
├── repositories/      # Database access layer (Prisma queries)
├── components/        # Domain-owned React components
├── types/             # Domain type definitions
├── metrics/           # Domain-specific metric calculations
└── engines/           # Algorithmic computation engines
```

### Domain Inventory

| Domain | Key Responsibility | Key Services |
|---|---|---|
| `scheduling` | Appointments, availability, calendar | `appointment.service.ts`, `availability.service.ts`, `calendar-engine.service.ts` |
| `revenue` | Checkout, pricing, billing, refunds | `checkout.service.ts`, `pricing.engine.ts`, `invoice.service.ts` |
| `guest` | Customers, CRM, journey, consultation | `health-scoring.service.ts`, `timeline.service.ts` |
| `intelligence` | Signals, decisions, AI recommendations | `intelligence-pipeline.service.ts`, `signal-manager.service.ts` |
| `today` | Owner today dashboard | `today-mission.service.ts`, `today-orchestrator.service.ts` |
| `team` | Staff, payroll, commission | `commission.engine.ts` |
| `catalog` | Services, product catalog | Service/product CRUD |
| `inventory` | Stock management | `inventory.service.ts` |
| `marketing` | Campaigns, audiences | `audience.service.ts` |

---

## 5. Event-Driven Architecture

### Event Bus Implementation

AdoreU uses a **Transactional Outbox Pattern** to ensure event delivery reliability.

**Flow:**
```
Service writes state change (e.g., appointment.complete)
        │
        ▼ Same database transaction
DomainEvent record written to `domain_events` table
        │
        ▼ Outbox Service (polling or trigger)
Event read from `domain_events` where status = 'pending'
        │
        ▼ Published to BullMQ Redis queue
Worker picks up job
        │
        ▼ Dispatches to registered listeners
        │
        ▼ DomainEvent.status = 'processed'
```

**Files:**
- `src/lib/events.ts` — Event bus (emit/on), EventTypes constants
- `src/lib/events/outbox.service.ts` — Transactional outbox polling/publishing
- `src/lib/events/schemas.ts` — Zod-validated payload schemas
- `src/worker.ts` — BullMQ worker, job dispatch to listeners
- `src/lib/events/listeners/` — Domain-specific handlers

### Complete Event Type Catalogue

| Domain | Event Type | Trigger |
|---|---|---|
| Scheduling | `appointment.booked` | New appointment created |
| Scheduling | `appointment.updated` | Appointment details changed |
| Scheduling | `appointment.confirmed` | Confirmed by staff or deposit paid |
| Scheduling | `appointment.checked_in` | Guest arrived |
| Scheduling | `appointment.in_service` | Service started |
| Scheduling | `appointment.completed` | Service completed |
| Scheduling | `appointment.cancelled` | Appointment cancelled |
| Scheduling | `appointment.no_show` | No-show marked |
| Scheduling | `appointment.rescheduled` | Time or date changed |
| Scheduling | `appointment.time_changed` | Specifically the time changed |
| Scheduling | `appointment.staff_changed` | Assigned staff changed |
| Scheduling | `appointment.services_changed` | Services on appointment changed |
| Scheduling | `customer.checked_in` | Guest arrival (cross-domain) |
| Revenue | `invoice.created` | Invoice draft created |
| Revenue | `invoice.finalized` | Checkout completed |
| Revenue | `invoice.locked` | Invoice locked (no further changes) |
| Revenue | `invoice.refunded` | Full or partial refund |
| Revenue | `payment.received` | Payment recorded |
| Revenue | `settlement.completed` | Daily settlement processed |
| Revenue | `ledger.posted` | Journal entry created |
| Revenue | `refund.issued` | Refund processed |
| Guest | `visit.created` | Visit record created post-appointment |
| Guest | `customer.created` | New customer profile created |
| Guest | `customer.updated` | Customer profile updated |
| Guest | `feedback.submitted` | Post-visit feedback received |
| Inventory | `stock.adjusted` | Stock level changed |
| Inventory | `stock.low_alert` | Stock below reorder point |
| Inventory | `stock.product_consumed` | Product used in service |

### Event Listener Registry

| Listener File | Listens To | Action |
|---|---|---|
| `ai.listeners.ts` | `appointment.completed` | Generates AI relationship summary + next best action per customer |
| `health.listeners.ts` | `invoice.finalized` | Updates customer health score and LTV |
| `signal.listeners.ts` | Multiple | Generates/clears business signals |
| `outreach.listeners.ts` | Multiple | Triggers outreach recommendations |

---

## 6. Request Lifecycle

### Server Action (Mutation) Flow

```
Client Component
    │ calls server action (e.g., bookAppointmentAction)
    ▼
Server Action (src/domains/scheduling/actions/appointment.actions.ts)
    │
    ├─► Auth check (session + capability resolution)
    │
    ├─► Input validation (Zod schema)
    │
    ├─► Service call (appointment.service.ts)
    │       │
    │       ├─► Repository (appointment.repository.ts → Prisma → PostgreSQL)
    │       │
    │       └─► EventBus.emit(EventTypes.APPOINTMENT_BOOKED, payload)
    │               │
    │               └─► Outbox: DomainEvent inserted in same transaction
    │
    └─► Return result to client (revalidatePath + return data)

Background (async):
Outbox Service → BullMQ → Worker → ai.listeners.ts / health.listeners.ts → DB updates
```

### Data Fetch (RSC) Flow

```
Next.js Page Component (Server Component)
    │
    ├─► Read session (auth.ts → getServerSession)
    │
    ├─► Resolve capability (capability.ts)
    │
    ├─► Call domain service / repository
    │       │
    │       └─► db.$replica().model.findMany(...) [read replica routed automatically]
    │
    └─► Pass data to Client Components via props (no serialization overhead)
```

---

## 7. Database Architecture

### Connection Configuration

| Parameter | Production | Development | Rationale |
|---|---|---|---|
| `max` connections | 5 | 30 | Serverless lambda: 5 prevents exhaustion |
| `idleTimeoutMillis` | 10,000ms | 10,000ms | Fast return to PgBouncer |
| `connectionTimeoutMillis` | 15,000ms | 15,000ms | Accounts for cold starts |
| `allowExitOnIdle` | true | true | Allows Vercel lambda to exit cleanly |
| `statement_timeout` | 30,000ms | 30,000ms | Kills runaway queries |

### Retry Strategy
The `db.ts` client implements exponential backoff with jitter:
- `P2024` (connection timeout), `P2034` (deadlock), `P2028` (transaction conflict)
- Base delay: `2^attempt × 100ms` + up to `200ms` random jitter
- Max 3 retries

### Schema Scale
| Metric | Value |
|---|---|
| Total models | ~166 |
| Total enums | ~60 |
| Schema file size | 4,570 lines / 169 KB |
| Total indexed columns | ~200+ |

### Key Indexing Patterns
Every model follows these patterns:
1. `@@index([workspaceId])` — mandatory tenant isolation index
2. `@@index([workspaceId, createdAt])` — time-series queries
3. `@@index([workspaceId, status])` — status filter queries
4. `@@unique([workspaceId, <natural key>])` — business uniqueness constraints

---

## 8. Security Architecture

### Authentication Flow
```
User visits protected route
    │
    ▼
Next.js Middleware → checks Auth.js session
    │
    ├─► No session: redirect to /login
    │
    └─► Session valid: resolve workspace membership
            │
            ▼
        WorkspaceMembership.role → RoleCapability entries
            │
            ▼
        resolveCapability(workspaceId, userId, capabilityCode)
            │
            ├─► isPrimaryOwner → granted: true (all capabilities)
            ├─► role.capabilities → check capability code
            └─► CapabilityDelegation → check active delegation
```

### PIN-Based Floor Security
- Staff use a 4-digit PIN instead of a password on the shared floor device
- PINs are bcrypt-hashed in `UserWorkspaceMembership.pinHash`
- 3 failed attempts → `lockedUntil` timestamp set (lockout enforced at service level)
- PINs are separate from account passwords

### Approval Token System
When a staff member needs to exceed their permissions (e.g., apply a large discount):
1. Staff member requests approval
2. System creates an `ApprovalToken` (single-use, time-limited)
3. Manager scans/enters token to grant temporary authorization
4. Token is consumed atomically — cannot be reused

### Data Classification
`src/lib/utils/data-classification.ts` provides `maskPII()` which strips sensitive fields from any context object before it is passed to LLM calls. This is a security boundary around the AI layer.

---

## 9. Performance Architecture

### Caching Strategy

| Layer | Technology | Data Cached | TTL |
|---|---|---|---|
| Route-level | Next.js `unstable_cache` | Page data, list queries | Per-request or ISR |
| DB-level | `CustomerLifecycle.profile360Cache` | 360 customer profile | Until `cacheUpdatedAt` expires |
| Pre-computation | `CustomersAtRisk` table | Churn risk calculations | 2-hour refresh |
| Intelligence context | `BusinessContextService` | Business snapshot | 5 minutes (300,000ms) |

### Slow Query Detection
All Prisma queries log a warning at >500ms via the query instrumentation layer in `db.ts`.

### Pre-computed Tables
Rather than real-time computation for expensive queries, AdoreU pre-computes:

| Table | Refreshed By | Contents |
|---|---|---|
| `today_customers_at_risk` | Background job + appointment completion | Churn risk candidates |
| `health_snapshots` | `/api/cron/health` endpoint | Business health scores |
| `staff_performance_projections` | `/api/cron/projections` | Staff KPI projections |
| `customer_lifecycles` | Event listeners | 7-dimensional health scores |

---

## 10. Deployment Architecture

### Deployment Targets
| Component | Platform | Type |
|---|---|---|
| Next.js Application | Vercel | Serverless functions |
| Background Worker | Process | `node src/worker.ts` (separate process) |
| Database | Neon.tech | Serverless PostgreSQL |
| Redis / Queue | Upstash | Serverless Redis |

### Environment Variables Required
| Variable | Purpose |
|---|---|
| `DATABASE_URL` | Primary PostgreSQL connection string |
| `DATABASE_URL_REPLICA` | Read replica (falls back to DATABASE_URL) |
| `REDIS_URL` | Upstash Redis for BullMQ |
| `NEXTAUTH_SECRET` | Auth.js session signing |
| `NEXTAUTH_URL` | Auth.js base URL |
| `DEV_BYPASS_AUTH` | Development-only auth bypass |
| `VERCEL_ENV` | `production` | `preview` | `development` |

### Cron Endpoints
| Route | Intended Purpose |
|---|---|
| `/api/cron/health` | Update business health snapshots |
| `/api/cron/billing` | Process billing/settlement |
| `/api/cron/projections` | Recalculate staff performance projections |
| `/api/cron/outreach-triggers` | Evaluate and trigger outreach campaigns |

> **Critical Gap:** No Vercel cron schedule found in `vercel.json`. These are callable endpoints but not scheduled.

---

## 11. AI Architecture

### AI Component Map

```
┌─────────────────────────────────────────────────────────────┐
│                     Intelligence Domain                      │
│                                                             │
│  Signal Layer      Decision Layer     Action Layer          │
│  ┌─────────────┐  ┌──────────────┐  ┌────────────────────┐ │
│  │ 5 Signal    │  │ Decision     │  │ Action Executors   │ │
│  │ Generators  │─►│ Engine       │─►│ (7 implemented)    │ │
│  │             │  │ (Rule Cats)  │  │                    │ │
│  └─────────────┘  └──────┬───────┘  └────────────────────┘ │
│                           │                                  │
│  Context Layer            │          Trust Layer             │
│  ┌─────────────┐          │         ┌────────────────────┐  │
│  │ Business    │──────────┘         │ AutomationPolicy   │  │
│  │ Context     │                    │ Level 0-4 ladder   │  │
│  │ Service     │                    └────────────────────┘  │
│  └─────────────┘                                            │
│                                                             │
│  LLM Layer (MOCKED — NOT CONNECTED)                         │
│  ┌───────────────────────────────────────────────────────┐  │
│  │ LLMGatewayService.generateCompletion()                │  │
│  │ → maskPII() → [MOCKED] → AICostAccountingService      │  │
│  └───────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

### AI Models & Persistence
| Model | Purpose |
|---|---|
| `Signal` | Business signals (capacity, revenue, retention, inventory, staff) |
| `Opportunity` | AI-identified growth/revenue opportunities |
| `BusinessMemory` | Pattern recognition across the business |
| `BusinessGoal` | Revenue/retention targets |
| `BusinessDecisionRecord` | Accepted/dismissed AI decisions |
| `PreparedAction` | Pre-approved actions with confidence, expiry, approval trail |
| `AutomationPolicy` | Per-action trust level with success/failure tracking |
| `ActionOutcome` | Expected vs actual outcome for learning loop |
| `AIDecisionLog` | Immutable decision audit trail |
| `AICostLog` | Cost tracking per LLM call (feature + compute + API cost) |
| `HealthSnapshot` | Point-in-time business health snapshot |
| `DailyBrief` | AI-generated daily briefing per role |
| `TodayPriority` | Role-specific AI-determined daily priorities |

---

## 12. Code Quality Standards

### TypeScript Configuration
- Strict mode enforced
- Consistent path aliases (`@/lib/`, `@/domains/`, `@/shared/`)
- No `any` in service/repository layers (present in some action files — technical debt)

### Architecture Patterns Enforced
1. **Services never import repositories from other domains** — only via published service interfaces
2. **Actions are the only entry point from UI** — no direct DB access from React components
3. **Events for cross-domain side effects** — domains do not call each other's services directly
4. **Types are co-located with their domain** — no shared global types file (except `@/shared/`)

### Technical Debt Identified
| Issue | Location | Severity |
|---|---|---|
| LLM is mocked | `llm-gateway.service.ts` | Critical |
| `any` types in actions | Multiple `*.actions.ts` files | Medium |
| Goals layer empty | `intelligence-pipeline.service.ts` | High |
| No Vercel cron config | `vercel.json` missing | High |
| No error tracking integration | Global | Medium |
| Vector search not queried | Customer search code | Medium |
| Online booking incomplete | `BookingClient.tsx` | High |

---

## 13. Infrastructure Dependencies

```
┌─────────────────────────────────────────────────────────────┐
│                   External Services                         │
│                                                             │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────┐  │
│  │  Neon.tech   │  │   Upstash    │  │     Vercel       │  │
│  │  PostgreSQL  │  │   Redis      │  │  (Serverless)    │  │
│  │  + Replica   │  │   + BullMQ   │  │                  │  │
│  └──────────────┘  └──────────────┘  └──────────────────┘  │
│                                                             │
│  NOT YET INTEGRATED:                                        │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────┐  │
│  │   Razorpay   │  │   OpenAI /   │  │  WhatsApp Biz    │  │
│  │  (payment)   │  │  Anthropic   │  │  API / SendGrid  │  │
│  └──────────────┘  └──────────────┘  └──────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

---

## 14. Architecture Decision Records (ADRs)

### ADR-001: Modular Monolith over Microservices
**Decision:** Single Next.js application with vertical domain slices  
**Rationale:** Faster development, simpler deployment, shared Prisma types, acceptable for current scale  
**Trade-offs:** Cannot independently scale/deploy domains; eventual microservice extraction path needed as scale grows

### ADR-002: Transactional Outbox Pattern for Events
**Decision:** Events written to `DomainEvent` table in same DB transaction, then published to BullMQ  
**Rationale:** Guarantees event delivery even if Redis is temporarily unavailable. Events are never lost.  
**Trade-offs:** Polling overhead, eventual consistency (not real-time)

### ADR-003: Prisma 7 with PgBouncer Adapter
**Decision:** `@prisma/adapter-pg` with `pg` pool instead of Prisma's built-in connection management  
**Rationale:** Vercel serverless lambdas open many connections; PgBouncer pooling prevents DB exhaustion  
**Trade-offs:** More complex setup; must ensure `allowExitOnIdle: true`

### ADR-004: Pre-computed Tables for Intelligence Data
**Decision:** `CustomersAtRisk`, `HealthSnapshot`, `StaffPerformanceProjection` tables are pre-computed  
**Rationale:** Owner dashboard must load in <500ms. Real-time computation of 3,000 customer health scores is not feasible per request.  
**Trade-offs:** Eventual consistency (2-hour lag for churn data)

### ADR-005: Capability-Based RBAC over Simple Role Checks
**Decision:** Fine-grained capability codes (`checkout.discount.apply`) instead of role guards  
**Rationale:** Business needs (e.g., "receptionist can apply loyalty discounts but not manual discounts") cannot be expressed with 4 roles alone  
**Trade-offs:** More complex permission management; capability registry required

---

## Version History

| Version | Date | Author | Changes |
|---|---|---|---|
| 1.0.0 | 2026-07-10 | Architecture Audit | Initial creation from full codebase traversal |

---

## Open Questions

1. What is the planned LLM provider — OpenAI GPT-4o, Anthropic Claude, or Gemini?
2. Is the worker process deployed separately or co-located with the Next.js app?
3. What is the Vercel cron configuration strategy (Vercel Cron vs. external cron service)?
4. Is there a plan to extract the Intelligence domain into a separate service?
5. What is the pgvector embedding model for `RelationshipMemory.embedding`?
6. Is there a disaster recovery plan for the PostgreSQL database (Neon.tech backup strategy)?
