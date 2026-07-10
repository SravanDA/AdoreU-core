# Document 008 — Engineering Standards & Constitution

**Classification:** Engineering Culture & Standards  
**Owner:** Staff Engineer / Engineering Lead  
**Last Verified Against Codebase:** 2026-07-10  
**Version:** 1.0.0  

---

## Purpose

This document codifies the engineering standards, patterns, and architectural rules that govern all development at AdoreU. It is derived from:

1. The Engineering Constitution (`src/lib/events.ts` — inline comments)
2. Observed patterns across the entire codebase
3. Documented ADRs in the Technical Architecture Blueprint

Every engineer who touches this codebase must read and internalize this document before their first commit.

---

## Section 1: Architectural Laws (Non-Negotiable)

These are inviolable. Violations require RFC + architect sign-off before merging.

### Law 1: Events Are First-Class Citizens
> "Events are first-class citizens. Every meaningful business action emits an event."

**What this means:**
- Every create, update, or delete operation on a business entity must emit a corresponding domain event
- Events are what make cross-domain reactions possible without tight coupling
- If you're writing a service that modifies business state and not emitting an event, you must justify why

**Enforcement:** The `EventTypes` constant in `src/lib/events.ts` is the single source of truth for all event codes. New events must be added there with a Zod schema in `src/lib/events/schemas.ts`.

### Law 2: Server Actions Are the Only UI Entry Point
- React Server Components and Client Components **never** query the database directly
- All data mutations go through **Server Actions** (`src/domains/*/actions/*.actions.ts`)
- All reads go through Server Action fetchers or RSC-level service calls

**Rationale:** Centralizing entry points enables consistent auth checking, input validation, and audit logging.

### Law 3: Domain Isolation
- Services in Domain A **must not** import services from Domain B
- Cross-domain side effects must happen via **events + listeners**
- The only permitted exception: atomicity requirements (e.g., `checkout.service.ts` calls `inventoryService.recordRetailSale()` inside a transaction — documented and justified)

**Rationale:** Domain coupling creates invisible dependencies that become impossible to untangle at scale.

### Law 4: No Raw DB Access Outside Repositories
- `db.*` queries must live in `repositories/*.repository.ts` files
- Services call repositories, not `db` directly
- Actions may call `db.*` only for trivial single-field reads that are not business logic

**Rationale:** Repositories are the single layer of truth for data access patterns. This enables easy query optimization, instrumentation, and testing.

### Law 5: Financial Precision is Non-Negotiable
- All monetary fields use `Decimal` (Prisma) — never `Float` or JavaScript `number` for financial math
- All monetary math is done via `Decimal.js` or `number.toFixed(2)` at the boundary
- The pricing engine's Stage 12 (rounding) is always the last operation before returning values to the UI
- Never display raw computed floats to users — always pass through `toFixed(2)`

---

## Section 2: Code Patterns

### Pattern 1: Server Action Structure
Every server action follows this pattern:

```typescript
// src/domains/{domain}/actions/{entity}.actions.ts
"use server"

import { auth } from "@/lib/auth"
import { resolveCapability } from "@/lib/capability"
import { someService } from "../services/some.service"
import { z } from "zod"

const InputSchema = z.object({
  workspaceId: z.string(),
  // ... fields
})

export async function doSomethingAction(input: z.infer<typeof InputSchema>) {
  // 1. Auth check
  const session = await auth()
  if (!session?.user) throw new Error("Unauthorized")
  
  // 2. Input validation
  const parsed = InputSchema.parse(input)
  
  // 3. Capability check
  const { granted } = await resolveCapability(parsed.workspaceId, session.user.id, "domain.action")
  if (!granted) throw new Error("Insufficient permissions")
  
  // 4. Business logic
  const result = await someService.doSomething(parsed.workspaceId, parsed)
  
  // 5. Cache invalidation
  revalidatePath(`/...`)
  
  // 6. Return
  return { success: true, data: result }
}
```

### Pattern 2: Service Structure
Services contain all business logic. They are pure TypeScript — no framework coupling, no HTTP calls, no React imports.

```typescript
// src/domains/{domain}/services/{entity}.service.ts

export const someEntityService = {
  async doSomething(workspaceId: string, input: SomeInput): Promise<SomeResult> {
    // 1. Load required data via repository
    const entity = await entityRepository.findById(workspaceId, input.id)
    if (!entity) throw new Error("Entity not found")
    
    // 2. Business rule validation
    if (entity.status !== "active") throw new Error("Entity must be active")
    
    // 3. Computation
    const result = computeResult(entity, input)
    
    // 4. Persist via repository (inside transaction if needed)
    const saved = await entityRepository.save(workspaceId, result)
    
    // 5. Emit event
    await eventBus.emit(EventTypes.SOMETHING_HAPPENED, {
      type: EventTypes.SOMETHING_HAPPENED,
      workspaceId,
      entityType: "entity",
      entityId: saved.id,
      timestamp: new Date(),
      payload: { /* ... */ }
    })
    
    return saved
  }
}
```

### Pattern 3: Repository Structure
Repositories are the data access layer. They must not contain business logic.

```typescript
// src/domains/{domain}/repositories/{entity}.repository.ts

export const entityRepository = {
  async findById(workspaceId: string, id: string) {
    return db.entity.findFirst({
      where: { id, workspaceId },  // Always scope to workspaceId
    })
  },
  
  async findMany(workspaceId: string, filters: EntityFilters) {
    return db.entity.findMany({
      where: {
        workspaceId,           // Always first
        ...buildWhereClause(filters),
      },
      orderBy: { createdAt: "desc" },
    })
  },
  
  async save(workspaceId: string, data: CreateEntityInput, tx?: PrismaTransactionClient) {
    const client = tx || db
    return client.entity.create({ data: { workspaceId, ...data } })
  },
}
```

### Pattern 4: Transactional Outbox for Critical Events
Use the outbox pattern when the event **must not be lost** (financial events, entitlement issuance):

```typescript
// Inside db.$transaction:
const publishFn = await outboxService.append(tx, {
  type: EventTypes.INVOICE_CREATED,
  workspaceId,
  entityType: "invoice",
  entityId: invoice.id,
  performedBy: userId,
  payload: { invoiceNumber: invoice.invoiceNumber }
})

// After transaction commits:
await publishFn()  // Pushes to BullMQ
```

### Pattern 5: Fault-Isolated Zone Computation
The Today dashboard pattern — each section is wrapped in `try/catch` so one failing zone does not break the entire page:

```typescript
async function assembleOwnerDashboard(workspaceId: string) {
  const results = {
    pulse: null,
    mission: null,
    floor: null,
  }
  
  // Zone 1 — fault isolated
  try {
    results.pulse = await todayPulseService.compute(workspaceId)
  } catch (e) {
    logger.error("[Today] Zone 1 (pulse) failed", { error: e, workspaceId })
  }
  
  // Zone 2 — fault isolated
  try {
    results.mission = await todayMissionService.compute(...)
  } catch (e) {
    logger.error("[Today] Zone 2 (mission) failed", { error: e, workspaceId })
  }
  
  return results
}
```

Apply this pattern to any page-level data aggregator that pulls from multiple services.

---

## Section 3: TypeScript Standards

### Type Safety Rules
1. **Never use `any` in service or repository layers** — `any` is only permitted in action files as a pragmatic type escape for UI form data
2. **Use `z.infer<typeof Schema>` for form inputs** — never write manual types for form data
3. **`Decimal` from `@prisma/client/runtime`** for monetary field types in TypeScript interfaces
4. **`as never` is banned** except for Prisma enum fields where the SDK has a known type limitation

### Path Aliases (required)
| Alias | Resolves To | When To Use |
|---|---|---|
| `@/lib/*` | `src/lib/*` | Platform infrastructure |
| `@/domains/*` | `src/domains/*` | Domain services/types |
| `@/shared/*` | `src/shared/*` | Shared cross-domain services |
| `@/components/*` | `src/components/*` | Shared UI components |

**Never use relative imports across domain boundaries.**  
✅ `import { db } from "@/lib/db"`  
❌ `import { db } from "../../../../../../lib/db"`

### Naming Conventions
| Entity | Convention | Example |
|---|---|---|
| Services | `camelCase` object, `.service.ts` suffix | `appointmentService` |
| Repositories | `camelCase` object, `.repository.ts` suffix | `appointmentRepository` |
| Actions | `camelCase` function, `Action` suffix | `bookAppointmentAction` |
| Engines | `camelCase` object, `.engine.ts` suffix | `pricingEngine` |
| Types/Interfaces | `PascalCase` | `AppointmentInput` |
| Enums | `SCREAMING_SNAKE_CASE` for values | `EventTypes.APPOINTMENT_BOOKED` |
| Database models | `PascalCase` (Prisma convention) | `Appointment`, `InvoiceItem` |
| DB fields | `camelCase` (Prisma convention) | `workspaceId`, `startsAt` |

---

## Section 4: Database Standards

### Mandatory Fields on Every Model
Every Prisma model must have:
```prisma
workspaceId String  // Tenant isolation
createdAt   DateTime @default(now())  // Audit timestamp
updatedAt   DateTime @updatedAt      // If the model is mutable
```

### Mandatory Indexes on Every Model
```prisma
@@index([workspaceId])                         // Primary tenant index
@@index([workspaceId, createdAt])              // Time-series queries
@@index([workspaceId, status])                 // Status filter (if model has status)
@@unique([workspaceId, <natural_business_key>]) // Uniqueness per tenant
```

### Query Rules
1. **Always include `workspaceId` in WHERE clauses** — never query across all workspaces
2. **Use `$replica()` for read operations** — `db.$replica().model.findMany()` for dashboard/list queries
3. **Use transactions for multi-step writes** — never issue multiple sequential writes that must be atomic
4. **Set `maxWait` and `timeout`** on all transactions:
   ```typescript
   await db.$transaction(async (tx) => { ... }, {
     maxWait: 10000,
     timeout: 20000,
   })
   ```
5. **No raw SQL except in migrations** — use Prisma's query builder; raw SQL creates untestable, unmaintainable code

### Migration Standards
- Never rename a column — add a new column, migrate data, remove old column
- Never change a column type directly — use a copy-and-transform approach
- All migrations must be reviewed by the Staff Engineer before deployment
- Production migrations must be run with `PRISMA_MIGRATION_ENGINE_PROTOCOL=graphql` for Neon.tech compatibility

---

## Section 5: Event Standards

### Every Event Must Have
1. A constant in `EventTypes` in `src/lib/events.ts`
2. A Zod schema in `src/lib/events/schemas.ts`
3. A comment explaining what triggers the event
4. At least one registered listener (or a documented TODO with a ticket number)

### Event Payload Rules
1. **Include only IDs in the payload** — never include full entity data. Listeners fetch fresh data from DB.
2. **Exception:** Include a minimal summary for audit/display purposes (e.g., `invoiceNumber`, `totalAmount`)
3. **Never include PII** in event payloads that are stored in the queue (Redis)

### Event Naming Convention
`{domain}.{past_tense_verb}` — e.g.:
- ✅ `appointment.completed`
- ✅ `invoice.finalized`
- ✅ `customer.health_changed`
- ❌ `appointment.complete`
- ❌ `completeAppointment`

---

## Section 6: Security Standards

### Authentication & Authorization Checklist
Every server action must:
- [ ] Call `auth()` to get the session
- [ ] Throw `"Unauthorized"` if no session
- [ ] Call `resolveCapability(workspaceId, userId, capabilityCode)` for sensitive operations
- [ ] Throw `"Insufficient permissions"` if `!granted`
- [ ] **Never trust client-side data for workspaceId** — always derive from session or validate

### Capability Code Conventions
`{domain}.{entity}.{action}` — e.g.:
- `checkout.discount.apply`
- `appointment.no_show.mark`
- `team.commission.view`
- `settings.policy.edit`

### PIN Security
- Never return `pinHash` to the client
- Never compare PINs in plain text — always use `bcrypt.compare()`
- Enforce lockout before comparison (check `pinLockedUntil` first)
- Rate-limit PIN attempts via the database lock — not in-memory

### Data Classification
Before sending ANY data to an external service (LLM, analytics, etc.):
1. Import `maskPII` from `src/lib/utils/data-classification.ts`
2. Call `maskPII(context)` to strip all PII fields
3. Log a warning if a new field is added that might contain PII

---

## Section 7: Error Handling Standards

### Service Layer
```typescript
// ✅ Throw descriptive errors with context
throw new Error(`Appointment ${id} cannot be cancelled: status is '${appointment.status}'`)

// ❌ Generic errors
throw new Error("Cannot cancel")
```

### Action Layer
```typescript
// ✅ Return structured error objects for UI
try {
  const result = await someService.doSomething(input)
  return { success: true, data: result }
} catch (e: any) {
  logger.error("[action] doSomething failed", { error: e, input })
  return { success: false, error: e.message }
}

// ❌ Allow unhandled exceptions to propagate to the UI
```

### Prisma Error Handling
Handle these specific Prisma error codes:
- `P2002` — Unique constraint violation → idempotency check
- `P2025` — Record not found → return null, not throw
- `P2024` — Connection timeout → retry (handled by `db.ts`)
- `P2034` — Transaction deadlock → retry (handled by `db.ts`)

---

## Section 8: Logging Standards

Use the structured logger (`src/lib/logger.ts`) — never `console.log` in production code.

```typescript
import { logger } from "@/lib/logger"

// ✅ Structured logging with context
logger.info("[CheckoutService] Invoice finalized", { 
  workspaceId, 
  invoiceId: invoice.id, 
  totalAmount: invoice.totalAmount 
})

logger.error("[AIService] Failed to generate summary", { 
  error: e, 
  customerId 
})

// ❌ Plain console
console.log("Invoice finalized:", invoice)
```

### Log Level Guide
| Level | When to Use |
|---|---|
| `info` | Business events (invoice finalized, appointment booked) |
| `warn` | Non-fatal issues (missing config, fallback triggered) |
| `error` | Exceptions that affect business operations |
| `debug` | Development only — must not appear in production logs |

---

## Section 9: Performance Standards

### Query Performance Rules
1. **Page data must load in < 500ms** — profile with Prisma's `beforeQuery` instrumentation (built into `db.ts`)
2. **Never SELECT * on large tables** — always specify `select: {}` with only needed fields
3. **Never N+1 queries** — use `include: {}` or batch queries
4. **Use `$replica()`** for all read operations on dashboard/report pages
5. **Pre-compute expensive aggregates** — don't compute `CustomersAtRisk` or health scores per request

### Caching Rules
1. Use `unstable_cache` in Next.js for page-level data that doesn't change per-request
2. Set `cache: "no-store"` for real-time data (floor status, live invoice)
3. Use `revalidatePath()` after every mutation — never leave stale server cache

### Worker/Background Job Rules
1. Long-running AI operations must go through BullMQ — never block a request handler for >3 seconds
2. Set `timeout` on all BullMQ jobs: `{ timeout: 30000 }` for AI operations
3. Implement retry with exponential backoff for transient failures
4. Always log the job start and completion with `workspaceId` context

---

## Section 10: Testing Standards

### Unit Tests (Vitest)
Located in: `src/domains/revenue/tests/financial-kernel.test.ts` (reference implementation)

Rules:
1. Every pricing engine operation must have a unit test
2. Every state machine transition must be tested
3. Pure computation functions (no DB, no network) must achieve >80% coverage
4. Use `vi.mock("@/lib/db")` to mock Prisma in service tests

### Integration Tests (Playwright)
- Test the complete checkout flow (end-to-end)
- Test appointment booking + conflict detection
- Test RBAC (capability checks)

### Manual Test Checklist Before Merge
- [ ] Today dashboard loads without errors
- [ ] Appointment booking detects conflicts
- [ ] Checkout pricing engine produces correct totals (including tax)
- [ ] Commission is calculated correctly on finalization
- [ ] Auth: receptionist cannot access owner-only pages

---

## Section 11: Git & Review Standards

### Branch Naming
`{type}/{ticket}-{description}` — e.g.:
- `feat/ADO-123-payment-gateway`
- `fix/ADO-456-commission-calculation`
- `refactor/ADO-789-domain-isolation`
- `docs/ADO-012-schema-reference`

### Commit Message Format
```
{type}({scope}): {description}

{body — optional}

{footer — ticket reference}
```

Types: `feat` | `fix` | `refactor` | `docs` | `test` | `chore`

### PR Review Checklist
- [ ] No `any` types in service/repository layers
- [ ] All monetary fields use `Decimal`
- [ ] Every mutation emits an event
- [ ] `workspaceId` in every DB query
- [ ] Auth + capability check in every server action
- [ ] No direct domain-to-domain service imports (unless in transaction with justification)
- [ ] Logger used (not `console.log`)
- [ ] `revalidatePath()` called after mutations

---

## Section 12: Known Technical Debt Register

As of 2026-07-10, the following technical debt is formally acknowledged:

| ID | Debt | Severity | Location |
|---|---|---|---|
| TD-001 | LLM Gateway is mocked — returns hardcoded string | Critical | `llm-gateway.service.ts:26` |
| TD-002 | Intelligence context profile is hardcoded | High | `intelligence-pipeline.service.ts:57-62` |
| TD-003 | Goals layer always empty in APEX pipeline | High | `intelligence-pipeline.service.ts:76` |
| TD-004 | Learning loop not wired (ActionOutcome → AutomationPolicy) | High | `trust.service.ts` |
| TD-005 | Only 3 of ~20 decision rules implemented | High | `decision-engine.service.ts` |
| TD-006 | 43 event types defined but not handled | High | `src/lib/events.ts:194-238` |
| TD-007 | No Dead Letter Queue for failed events | High | Worker config |
| TD-008 | Vercel cron not configured | High | Missing `vercel.json` cron section |
| TD-009 | PII sent to OpenAI without masking in `ai.service.ts` | High | `ai.service.ts:31-34` |
| TD-010 | Vector search not implemented despite embedding field | Medium | `RelationshipMemory.embedding` |
| TD-011 | Direct service calls across domain boundaries | Medium | `checkout.service.ts:287,295,318` |
| TD-012 | `any` types in action files | Medium | Multiple `*.actions.ts` |
| TD-013 | No Sentry/Datadog error tracking | Medium | Global |
| TD-014 | Cron endpoints not scheduled | High | `/api/cron/*` |
| TD-015 | No payment gateway integration | Critical | `Payment.method` |
| TD-016 | No WhatsApp Business API integration | High | Multiple outreach workflows |
| TD-017 | `BusinessMemory` patterns never written | Medium | `intelligence-pipeline.service.ts` |
| TD-018 | `assistantStaffIds` is a `String[]` without FK | Medium | `AppointmentService.assistantStaffIds` |

---

## Section 13: Architecture Evolution Path

### Phase 1: Foundation Hardening (Now)
1. Connect payment gateway (Razorpay)
2. Configure Vercel cron schedules
3. Implement Dead Letter Queue
4. Wire `OPENAI_API_KEY` in production
5. Move PII masking into `ai.service.ts`

### Phase 2: Intelligence Activation (Next)
1. Connect LLM gateway to OpenAI
2. Complete decision rule catalogue (20 rules)
3. Wire learning loop (`ActionOutcome` → `AutomationPolicy`)
4. Implement remaining P0 event handlers (43 unhandled)
5. Remove hardcoded context profile — read from `WorkspaceSetupProfile`

### Phase 3: Communication & Growth
1. WhatsApp Business API integration
2. Email delivery (SendGrid)
3. Campaign execution engine
4. Vector search on `RelationshipMemory`

### Phase 4: Enterprise Scale
1. Multi-organization management UI
2. SSO (SAML/OIDC) implementation
3. External REST API (ApiKey + OAuth)
4. Multi-location cross-scheduling

---

## Version History

| Version | Date | Author | Changes |
|---|---|---|---|
| 1.0.0 | 2026-07-10 | Architecture Audit | Initial creation from full codebase traversal |

---

*This document should be reviewed and updated every quarter, or when a major architectural decision is made. All engineers are expected to propose amendments via PR — the Engineering Constitution is a living document.*
