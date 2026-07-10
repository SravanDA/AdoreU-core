# AdoreU — Architecture TL;DR
**Caveman Mode | 2026-07-10 | v1.0**

> Full doc: `docs/enterprise/AdoreU_Complete_Architecture.md` (5,665 lines). This is ~1/4 that size. Every claim traces to real code.

---

## What Is AdoreU

AI-native salon/wellness OS. Not a booking app. Full business operating system: schedule, bill, understand guests, predict churn, run intelligence, manage team/inventory. Target: luxury salons (India-first, INR/GST).

---

## Stack

| Layer | Tech |
|---|---|
| Framework | Next.js 15 (App Router, RSC + Server Actions) |
| Language | TypeScript strict |
| DB | PostgreSQL (Neon.tech) + pgvector |
| ORM | Prisma 7 + `@prisma/adapter-pg` (serverless pool) |
| Queue | BullMQ → Upstash Redis |
| Auth | Auth.js v5 (NextAuth) |
| AI | OpenAI gpt-4o / gpt-4o-mini / text-embedding-3-small |
| Deploy | Vercel (serverless) |

Read replicas: `db.$replica()` for dashboards. Main `db` for writes.

---

## Architecture Pattern

**Modular Monolith — Vertical Slices**

```
app/ (Next.js routes)
  └── (platform)/ (auth-gated)
src/domains/       ← business logic (9 domains)
src/lib/           ← platform infra (db, auth, events, capability)
src/shared/        ← shared services (ranker, action executor)
prisma/            ← schema (4,570 lines, ~166 models, ~60 enums)
```

Each domain: `actions/` → `services/` → `repositories/` → DB.
**No direct DB from components. No cross-domain service imports. Events only.**

---

## 9 Domains

### 1. `scheduling/`
Appointments, availability, conflict detection, exceptions, resources, waitlist.

Key services: `appointment.service.ts` (12 lifecycle ops), `appointment-state-machine.ts`, `availability.service.ts`, `exception-detector.service.ts`.

**Appointment FSM:** `pending_deposit → booked → confirmed → checked_in → in_service → processing → finishing → service_complete → checkout_pending → checked_out → closed`
Also: `→ cancelled`, `→ no_show`

**ServiceSession FSM (floor-level):** `pending → consultation → preparation → execution → processing → finishing → completed`

### 2. `revenue/`
Checkout, pricing, tax, commission, settlement, refunds, ledger, entitlements, gift cards.

**Pricing pipeline (12 stages):**
```
1. Load cart items
2. Apply base prices
3. Apply member discounts
4. Apply promotions
5. Apply coupons
6. Apply manual discounts
7. Apply price overrides
8. Policy governance check (13 rules)
9. Approval requests (if violated)
10. Tax calculation (GST: CGST/SGST/IGST/Cess)
11. Commission calculation
12. Rounding → final totals
```

**Checkout finalize (single transaction):**
- Invoice → `finalized`
- CommissionLedger: `draft → pending`
- Deduct retail + consumable inventory
- Issue gift cards, memberships, packages
- Emit `invoice.finalized`

### 3. `guest/`
Customer CRM, health scoring, visits, memories, interactions, feedback, journeys, consultations, networks.

**Customer health (RFCL, 0–90pts):**

| Dimension | Max | Rule |
|---|---|---|
| Recency | 35 | ≤30d=35, ≤60d=20, ≤90d=5, else=0 |
| Frequency | 20 | avg gap ≤28d=20, ≤56d=10, else=0 |
| Commitment | 15 | active entitlement = +15 |
| LTV | 20 | >₹50k=20, >₹20k=15, >₹10k=5 |

≥75 = `healthy` + VIP. <10 = `lost`.

### 4. `intelligence/`
AI brain. Signals → Context → Decisions → Recommendations → Actions → (Learning).

**APEX Pipeline (5 layers):**
```
Signals (5 generators) → Context assembly → Decision engine → Recommendation ranking → Action execution
```

**Business health (daily snapshot, 6 dims):**
Relationships, Rebooking, Team, Reputation, Revenue Quality, Operations → avg → `excellent/healthy/watch/at_risk/critical`

### 5. `today/`
Owner command center. Pre-computed zones, fault-isolated (each zone in try/catch).

**Zones:** Pulse (5 KPIs) → Mission ("The One Thing") → Floor (live status) → Moments (event stream) → Opportunities.

"The One Thing" algo: pull `CustomersAtRisk` + expiring entitlements → filter snoozed/dismissed → rank by `actionRankerService` → top result.

### 6. `team/`
Staff CRUD, invitations, schedules, commission rules, payroll runs, performance.

### 7. `catalog/`
Services, products, categories, variants, service–resource links, entitlement blueprints.

### 8. `inventory/`
Stock levels (`InventoryItem`), movement ledger (`StockMovement`, immutable), purchase orders, audits, treatment formulas.

### 9. `marketing/`
`AudienceDefinition` + `AudienceSnapshot` only. **No campaign delivery. No campaign model. Scaffold.**

---

## Event System

**Outbox pattern:** business write + `outboxService.append(tx, event)` → commit → `publish()` → BullMQ → Redis → Worker → handlers → `DomainEvent.status = 'processed'`.

Two paths:
- **Simple:** `eventBus.emit()` directly to queue (acceptable to lose on crash)
- **Outbox:** inside Prisma transaction (guaranteed — financial events)

**91 event types total.** Key families:

| Family | Count | Examples |
|---|---|---|
| Appointment | 12 | booked, completed, no_show, rescheduled |
| Revenue | 9 | invoice.finalized, payment.received, refund.issued |
| Customer | 8 | health_changed, vip_status_changed, checked_in |
| Team | 10 | invited, role_changed, deactivated |
| Membership/Package | 9 | purchased, redeemed, expired, exhausted |
| Auth/Security | 4 | pin_setup, lockout_triggered, session_revoked |
| **Defined but NO handler** | **43** | P0/P1/P2 — see gap section |

Active handlers (3 only):
- `appointment.completed` → OpenAI generates relationship summary + next action
- `invoice.finalized` → recalculate customer health + LTV
- `customer.health_changed` → create customer signal

---

## Intelligence Detail

### Signal Generators (5)
Each detects conditions and writes `Signal` records:

| Generator | Key Signals |
|---|---|
| Capacity | LOW_UTILIZATION_TODAY (<70%), CRITICALLY_LOW (<40%), HIGH_UTILIZATION (>95%) |
| Revenue | REVENUE_BEHIND_PACE (<70% daily pace), REVENUE_CRITICALLY_BEHIND (<40%), VIP_OVERDUE, HIGH_DISCOUNT_RATE |
| Retention | VIP_OVERDUE (critical), HIGH_CHURN_RISK (>10% at-risk), REBOOKING_RATE_LOW (<40%), NO_SHOW_PATTERN |
| Inventory | LOW_STOCK_WARNING, OUT_OF_STOCK_WARNING, PRODUCT_WASTE_HIGH |
| Staff | UTILIZATION_IMBALANCE, CERTIFICATION_EXPIRING, PERFORMANCE_ANOMALY |

### Decision Rules (3 of ~20 implemented)

| Rule | Triggers When | Action Intent |
|---|---|---|
| RECOVERY_SAME_DAY | LOW_UTIL + REVENUE_BEHIND + hour<15 | LaunchFlashCampaign (15% discount) |
| VIP_OUTREACH | VIP_OVERDUE | SendConciergeMessage to overdue VIPs |
| INVENTORY_EMERGENCY | OUT_OF_STOCK_WARNING | CreatePurchaseOrder |

**LeverageScore** = `(impact × confidence × goalAlignment) / effort`

### Automation Trust Ladder

| Level | Name | Behavior |
|---|---|---|
| 0 | Inform | Show in feed only |
| 1 | Recommend | Show card, no pre-fill |
| 2 | Prepare (default) | Pre-fill form + Execute button |
| 3 | Auto-execute | Runs if confidence ≥ threshold |
| 4 | Escalate | → manager inbox |

### AI Service (Real OpenAI)

| Function | Model | Output | Stored In |
|---|---|---|---|
| `generateRelationshipSummary()` | gpt-4o | 3-sentence summary | `Customer.aiRelationshipSummary` |
| `generateNextBestAction()` | gpt-4o-mini | 1 action (<20 words) | `Customer.aiNextBestAction` |
| `generateEmbedding()` | text-embedding-3-small | 1536-dim vector | `RelationshipMemory.embedding` |

⚠️ Only runs when `OPENAI_API_KEY` set. Sends customer name + interactions without PII masking. `llm-gateway.service.ts` is fully mocked.

---

## Database (Key Numbers)

- **~166 models**, **~60 enums**, **4,570-line schema**
- All money: `Decimal` (never `Float`)
- Every model: `workspaceId`, `@@index([workspaceId])`
- Tenant isolation enforced at every query

**Core models by domain:**

| Domain | Key Models |
|---|---|
| scheduling | Appointment, AppointmentService, ServiceSession, WaitlistEntry, StaffSchedule |
| revenue | Invoice, InvoiceItem, Payment, PricingSession, PricingAdjustment, PricingPolicy, CommissionLedger, JournalEntry, DailySettlement, Refund, GiftVoucher |
| guest | Customer, RelationshipMemory, InteractionLog, Feedback, CustomerLifecycle, Visit, CustomerJourney |
| intelligence | Signal, Opportunity, PreparedAction, AutomationPolicy, AIDecisionLog, HealthSnapshot, BusinessGoal |
| today | CustomersAtRisk, SnoozedAction, DismissedAction, TodayEvent |
| team | TeamMember, StaffCommissionRule, PayRun, StaffCertification |
| catalog | Service, Product, EntitlementBlueprint, EntitlementBlueprintBenefit |
| inventory | InventoryItem, StockMovement, PurchaseOrder, TreatmentFormula |

---

## Security / RBAC

- **Capability-based RBAC** (not role-based). `resolveCapability(workspaceId, userId, "domain.action")` called on every sensitive action.
- Capability codes: `{domain}.{entity}.{action}` e.g. `checkout.discount.apply`
- **PIN auth** for staff: 4-digit, bcrypt-hashed, lockout after 3 fails (`pinLockedUntil`)
- **Approval tokens**: single-use, short-lived, grants one capability
- **Capability delegation**: owner can delegate specific capabilities to staff with expiry

---

## External Services

| Service | Status | Notes |
|---|---|---|
| Neon.tech PostgreSQL | ✅ Connected | Primary + replica |
| Upstash Redis / BullMQ | ✅ Connected | Event queue |
| Vercel | ✅ Connected | Deployment |
| OpenAI | ⚠️ Conditional | Falls back to mock without key |
| Razorpay / Payment GW | ❌ Missing | Card/UPI unprocessable |
| WhatsApp Business API | ❌ Missing | No outreach capability |
| Email (SendGrid etc.) | ❌ Missing | No transactional emails |
| SMS / OTP | ❌ Missing | |
| SSO (SAML/OIDC) | ❌ Schema only | `Organization.ssoEnabled` exists |
| External REST API | ❌ Schema only | `ApiKey` + `OAuthGrant` models exist |

---

## Critical Gaps (Priority Order)

| # | Gap | Impact |
|---|---|---|
| 1 | No payment gateway | Card/UPI payments impossible |
| 2 | Vercel cron not configured | Health snapshots, risk refresh never run |
| 3 | LLM gateway mocked | Intelligence narration never generated |
| 4 | WhatsApp not connected | Recovery/reminder workflows broken |
| 5 | 43 event types with no handlers | Most intelligence reactions silent |
| 6 | Intelligence context hardcoded | APEX pipeline uses wrong business profile |
| 7 | Goals always empty in APEX | Decision ranking has no goal alignment |
| 8 | No Dead Letter Queue | Failed events lost silently |
| 9 | PII sent to OpenAI unmasked | Data compliance risk |
| 10 | Learning loop not wired | Trust ladder never self-improves |
| 11 | Vector search not implemented | Memory embeddings stored, never queried |
| 12 | `BusinessMemory` never written to | Pattern recognition layer empty |

---

## Engineering Laws (Short Version)

1. **Events are first-class.** Every mutation emits an event. No exceptions.
2. **Server Actions are the only UI entry point.** No direct DB from components.
3. **Domain isolation.** Domain A never imports Domain B's services. Events only.
4. **Repositories own all DB queries.** Services call repositories, not `db.*`.
5. **`Decimal` for all money.** Never `Float`. Never `number` for financial math.
6. **`workspaceId` in every query.** Always scope to tenant first.
7. **`$replica()` for reads.** Main `db` for writes only.

### Code Flow (Every Feature)
```
UI Component
  → Server Action (auth + capability check + input validation)
    → Service (business logic)
      → Repository (Prisma query)
        → DB write
        → emit event
          → BullMQ → Worker → Listener → side effects
```

### Naming

| Thing | Convention |
|---|---|
| Services | `camelCase`, `.service.ts` |
| Repos | `camelCase`, `.repository.ts` |
| Actions | `camelCaseAction`, `.actions.ts` |
| Engines | `camelCase`, `.engine.ts` |
| Events | `domain.past_tense_verb` (e.g. `invoice.finalized`) |
| DB models | `PascalCase` |
| DB fields | `camelCase` |

---

## 14 Platform Capabilities (Quick List)

| # | Capability | Status |
|---|---|---|
| 1 | Scheduling OS | ✅ Complete |
| 2 | Checkout & Payments | ⚠️ No gateway |
| 3 | Guest CRM | ✅ Complete |
| 4 | Membership & Packages | ✅ Complete |
| 5 | Team Management | ✅ Complete |
| 6 | Service Catalog | ✅ Complete |
| 7 | Inventory Management | ✅ Complete |
| 8 | Today Dashboard | ✅ Complete |
| 9 | Owner Intelligence (APEX) | ⚠️ Partial (3/20 rules) |
| 10 | Reports & Insights | ⚠️ Engines built, UI partial |
| 11 | Consultation OS | ✅ Schema + service |
| 12 | Journey OS | ✅ Schema + service |
| 13 | Identity & RBAC | ✅ Complete |
| 14 | Campaigns & Growth | ❌ Scaffold only |

---

## Architecture Evolution Roadmap

**Now (Hardening):** Payment gateway → Cron setup → DLQ → OpenAI key → PII masking

**Next (Intelligence Activation):** LLM gateway live → 20 decision rules → learning loop → 43 event handlers → read context from DB (not hardcoded)

**Later (Communication):** WhatsApp → Email → Campaign execution → Vector search

**Enterprise:** Multi-org → SSO → External API → Multi-location scheduling

---

*Full detail: `docs/enterprise/AdoreU_Complete_Architecture.md` — 5,665 lines, 217KB.*
