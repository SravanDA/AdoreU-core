# Document 003 — Domain Architecture Reference

**Classification:** Engineering Architecture  
**Owner:** Staff Engineer / Domain Leads  
**Last Verified Against Codebase:** 2026-07-10  
**Version:** 1.0.0  

---

## Overview

AdoreU is structured as a **Modular Monolith with Vertical Slices**. Each domain is a self-contained business module with its own actions, services, repositories, components, and types. Domains communicate **exclusively via events** (not direct service calls across domain boundaries).

This document provides a deep reference for every domain: its responsibilities, internal structure, key services, database ownership, event emissions, and current implementation status.

---

## Domain Boundary Map

```
┌───────────────────────────────────────────────────────────────────┐
│  scheduling     │  revenue         │  guest           │  today    │
│  ─────────────  │  ──────────────  │  ─────────────── │  ──────── │
│  Appointment    │  Checkout        │  Customer/CRM    │  Owner    │
│  Availability   │  Pricing Engine  │  Journey OS      │  Command  │
│  Calendar       │  Tax Engine      │  Consultation    │  Center   │
│  Resources      │  Billing         │  Health Scoring  │           │
│  Exceptions     │  Commission      │  Relationships   │           │
│                 │  Settlement      │  Memories        │           │
│                 │  Entitlements    │  Feedback        │           │
├───────────────────────────────────────────────────────────────────┤
│  intelligence   │  team            │  catalog         │  inventory│
│  ─────────────  │  ────────────    │  ─────────────── │  ──────── │
│  Signal Engine  │  Staff CRUD      │  Services        │  Stock    │
│  Decision Engine│  Payroll         │  Products        │  PO       │
│  Recommendations│  Commission      │  Categories      │  Audits   │
│  APEX Pipeline  │  Invitations     │  Pricing Rules   │           │
│  AI Orchestration│  Performance    │                  │           │
├───────────────────────────────────────────────────────────────────┤
│  marketing                                                        │
│  ────────────────────────────────────────────────────────────────-│
│  Audiences | Campaign Definitions | Audience Snapshots            │
└───────────────────────────────────────────────────────────────────┘
                       ↕ events via EventBus
┌───────────────────────────────────────────────────────────────────┐
│  Platform Infrastructure (src/lib/)                               │
│  db.ts | events.ts | capability.ts | auth.ts | logger.ts          │
└───────────────────────────────────────────────────────────────────┘
```

---

## Domain 01 — Scheduling

### Path
`src/domains/scheduling/`

### Responsibility
The scheduling domain owns every aspect of appointment management: booking, availability resolution, conflict detection, lifecycle transitions, exceptions, resources, and wait-listing.

### Internal Structure
```
scheduling/
├── actions/
│   ├── appointment.actions.ts      # Server actions for appointment CRUD + lifecycle
│   ├── media.actions.ts            # Appointment media (before/after photos)
│   ├── public-booking.actions.ts   # Unauthenticated booking portal
│   └── workspace.actions.ts        # Workspace calendar configuration
├── exceptions/
│   ├── actions/exception.actions.ts
│   └── services/exception-detector.service.ts
├── metrics/
│   ├── appointment.metrics.ts      # No-show rate, completion rate
│   └── capacity.metrics.ts         # Utilization calculations
├── repositories/
│   └── appointment.repository.ts   # All Prisma queries (conflicts, history, list)
├── resources/
│   ├── actions/resource.actions.ts
│   └── services/resource-analytics.service.ts
├── services/
│   ├── appointment.service.ts          # 12 lifecycle operations
│   ├── appointment-context.service.ts  # Pre-loads appointment context for UI
│   ├── appointment-state-machine.ts    # FSM for valid status transitions
│   ├── auto-rebook.service.ts          # AI-triggered rebooking
│   ├── availability.service.ts         # Staff/resource availability queries
│   ├── calendar-engine.service.ts      # Calendar grid rendering logic
│   ├── rebook-prediction.service.ts    # Predict optimal rebook timing
│   ├── scheduling-integrity.service.ts # Conflict validation
│   └── scheduling-optimizer.service.ts # Gap-fill and load balancing
├── types/
│   └── appointment.types.ts
└── validators/
    └── appointment.validators.ts
```

### Database Models Owned
| Model | Key Fields |
|---|---|
| `Appointment` | status, type, startsAt, endsAt, customerId, primaryStaffId, locationId |
| `AppointmentService` | serviceId, staffId, durationMinutes, price, sortOrder |
| `AppointmentServiceStaff` | role (primary/assistant), staffId |
| `ServiceSession` | currentState (SessionState FSM), actualStartTime, actualEndTime |
| `SessionEventLog` | previousState, newState, triggeredBy, notes |
| `SessionActor` | staffId, role, durationSpentMs, commissionSplit, tipAllocation |
| `ResourceBlock` | resourceId, startTime, endTime (prevents double-booking) |
| `WaitlistEntry` | customerId, serviceId, staffId, preferredDate, preferredTime |
| `StaffSchedule` | date, startsAt, endsAt, isOff (per-day overrides) |
| `WorkingHour` | dayOfWeek, openTime, closeTime |
| `Holiday` | date, name (closed days) |
| `BusinessHoursOverride` | date, openTime, closeTime (ad-hoc hour changes) |

### Appointment State Machine
Valid transitions enforced by `appointment-state-machine.ts`:

| From | To | Action |
|---|---|---|
| `pending_deposit` | `booked` | Deposit paid |
| `booked` | `confirmed` | Staff confirms |
| `booked` | `cancelled` | Customer or staff cancels |
| `confirmed` | `checked_in` | Guest arrives |
| `confirmed` | `cancelled` | Cancelled post-confirmation |
| `checked_in` | `in_service` | Service begins |
| `checked_in` | `no_show` | Guest does not show |
| `in_service` | `processing` | Processing phase (colour development, etc.) |
| `processing` | `finishing` | Finishing phase |
| `finishing` | `service_complete` | Service done |
| `service_complete` | `checkout_pending` | Moved to billing |
| `checkout_pending` | `checked_out` | Payment received |
| `checked_out` | `closed` | Session fully closed |

### SessionState FSM (ServiceSession — granular floor tracking)
`pending → consultation → preparation → execution → processing → finishing → completed | rework | aborted`

### Exception Detection (`exception-detector.service.ts`)
Detects in real-time:
| Exception Type | Trigger |
|---|---|
| `customer_late` | Check-in time > scheduled start + lateArrivalMinutes (from WorkspaceSettings) |
| `no_show` | Time past scheduled end with no check-in |
| `service_overtime` | Actual duration > estimated duration + threshold |
| `staff_sick` | Manual flag |
| `patch_test_failed` | Clinical escalation from consultation |
| `inventory_shortage` | Stock < required for appointment services |
| `payment_void` | Invoice voided post-payment |
| `discount_override` | Discount exceeds policy threshold |

### Events Emitted
```
appointment.booked           → when a new appointment is created
appointment.updated          → when details change
appointment.confirmed        → when confirmed by staff
appointment.checked_in       → when guest arrives (also emits customer.checked_in)
appointment.in_service       → when service starts
appointment.completed        → when service finishes
appointment.cancelled        → when cancelled (with reason)
appointment.no_show          → when marked no-show
appointment.rescheduled      → when rescheduled
appointment.time_changed     → specifically when time changes
appointment.staff_changed    → when assigned staff changes
appointment.services_changed → when the service list changes
```

### Cross-Domain Dependencies
| Direction | Dependency | Purpose |
|---|---|---|
| Reads from | `guest` domain | Customer lookup |
| Emits to | `revenue` domain | Checkout trigger after completion |
| Emits to | `intelligence` domain | Signals (no-show patterns, utilization) |
| Reads from | `team` domain | Staff availability, schedules |
| Reads from | `catalog` domain | Service definitions, duration |

---

## Domain 02 — Revenue

### Path
`src/domains/revenue/`

### Responsibility
Everything money-related: pricing calculation, invoice creation, payment recording, discount governance, entitlement management, tax computation, commission engine, settlement, refunds, and double-entry accounting.

### Internal Structure
```
revenue/
├── actions/
│   ├── checkout.actions.ts
│   ├── commission.actions.ts
│   ├── discount.actions.ts
│   ├── entitlement.actions.ts
│   ├── gift-voucher.actions.ts
│   ├── insights.actions.ts
│   ├── ledger.actions.ts
│   ├── refund.actions.ts
│   ├── reports.actions.ts
│   ├── sales-list.actions.ts
│   ├── settlement.actions.ts
│   └── tax.actions.ts
├── entitlements/
│   ├── actions/entitlement.actions.ts
│   └── services/entitlement.service.ts
├── metrics/
│   └── revenue.metrics.ts
├── pricing/
│   ├── adjustment.engine.ts    # Stacking resolution
│   ├── approval.engine.ts      # Approval request generation
│   ├── policy.engine.ts        # 13 governance rules
│   ├── pricing.engine.ts       # 12-stage pipeline orchestrator
│   ├── tax-config.service.ts   # Tax category lookup
│   ├── tax.engine.ts           # GST calculation (CGST/SGST/IGST/Cess)
│   └── types.ts                # PricingSessionContext type
├── repositories/
│   ├── checkout.repository.ts
│   └── expense.repository.ts
├── services/
│   ├── checkout.service.ts          # Orchestrates invoice lifecycle
│   ├── checkout-events.service.ts   # Post-checkout event handling
│   ├── commission.engine.ts         # Commission calculation + posting
│   ├── gift-card-checkout.service.ts
│   ├── invoice.service.ts           # Invoice CRUD
│   ├── ledger.service.ts            # Double-entry accounting
│   ├── payment.service.ts           # Payment recording
│   ├── refund.service.ts            # Refund issuance
│   ├── reversal.engine.ts           # Reversal/correction entries
│   └── settlement.service.ts        # Daily till reconciliation
└── tests/
    └── financial-kernel.test.ts     # Unit tests for the pricing engine
```

### Database Models Owned
| Model | Purpose |
|---|---|
| `Invoice` | Master billing document |
| `InvoiceItem` | Line items (service/product/package/membership/gift_card/other) |
| `Payment` | Individual payment transactions |
| `PricingSession` | Active checkout context with optimistic lock |
| `PricingAdjustment` | Universal adjustment (discount/redemption/benefit/reward/comp/surcharge) |
| `PriceOverride` | Manual price override per cart item |
| `PricingEvent` | Immutable event store for all pricing actions |
| `PricingPolicy` | 13 governance policy types |
| `ApprovalRequest` | Policy violation approval workflows |
| `Coupon` | Redeemable coupon codes with conditions |
| `Promotion` | Automatic/conditional/time-based promotions |
| `TaxCategory` / `TaxRate` | GST configuration |
| `CommissionLedger` | Staff commission accounting entries |
| `TipAllocation` | Tip distribution per staff per invoice |
| `DailySettlement` | Daily cash reconciliation |
| `TillShift` | Till open/close management |
| `CashReconciliation` | Cash count entries per shift |
| `JournalEntry` / `LedgerLine` | Double-entry accounting |
| `Refund` / `RefundItem` | Refund records |
| `RefundTransaction` | Actual payment reversal |
| `CreditNote` | Credit note document |
| `RefundReceipt` | Refund receipt document |
| `GiftVoucher` | Gift card lifecycle |
| `CustomerDebtLedger` | House account balance ledger |
| `Expense` | Business operating expenses |

### Checkout Finalization Sequence
`checkout.service.finalizeInvoice()` executes atomically in a single transaction:

```
1. Update Invoice.status = 'finalized'
2. Update CommissionLedger: draft → pending (for all staff)
3. For each product item: inventoryService.recordRetailSale()
4. For each service item: inventoryService.consumeForInvoice()
5. For each gift_card item: giftCardCheckoutService.issueGiftCard()
6. For each membership/package item: entitlementService.issueEntitlement()
7. [Post-transaction] Emit EventTypes.INVOICE_FINALIZED
```

### Events Emitted
```
invoice.created              → invoice draft created
invoice.finalized            → checkout complete
invoice.locked               → invoice locked (no further changes)
invoice.unlocked             → invoice unlocked for correction
invoice.refunded             → refund issued
payment.received             → payment recorded
settlement.completed         → daily settlement done
refund.issued                → refund processed
ledger.posted                → journal entry created
membership.purchased         → membership blueprint purchased
membership.benefit_applied   → membership benefit used
package.purchased            → package blueprint purchased
package.redeemed             → package session redeemed
```

### Commission Engine Logic (`commission.engine.ts`)
1. For each invoice item, look up active `StaffCommissionRule` for the assigned staff
2. Calculate commission: `amount × rate` (percentage) or flat `rate` (fixed)
3. Create `CommissionLedger` entry with `status: 'draft'`
4. On invoice finalization: batch update to `status: 'pending'`
5. On PayRun processing: batch update to `status: 'paid'`

---

## Domain 03 — Guest

### Path
`src/domains/guest/`

### Responsibility
Everything about the guest relationship: customer profiles, visit history, health scoring, lifecycle management, consultation OS, journey OS, memories, interactions, feedback, networks, and guest context.

### Internal Structure
```
guest/
├── components/
│   ├── consultation/      # Consultation UI components
│   └── journey/           # Journey UI components
├── repositories/
│   └── customer.repository.ts
├── services/
│   ├── health-scoring.service.ts         # Customer health score (RFCL model)
│   ├── timeline.service.ts               # Unified timeline of all customer events
│   └── workspace-aggregator.service.ts   # Multi-customer workspace stats
├── timeline/
│   ├── services/
│   │   ├── timeline-projection.service.ts
│   │   └── timeline-stream.service.ts
│   └── types.ts
├── types/
│   ├── customer.types.ts
│   └── guest-context.types.ts
└── validators/
    └── customer.validators.ts
```

### Database Models Owned
| Model | Purpose |
|---|---|
| `Customer` | Master record (50+ fields including AI-native fields) |
| `RelationshipMemory` | Preference/notes with optional 1536-dim embedding |
| `InteractionLog` | All communications (call/message/whatsapp/email/note/intent) |
| `Feedback` | Post-visit ratings (1-5) + sentiment + comment |
| `CustomerLifecycle` | 7-dimensional health scoring per customer |
| `CustomerSignal` | Risk/opportunity signals per customer |
| `CustomerNetwork` | Social/household group definitions |
| `CustomerNetworkMember` | Customer membership in a network |
| `NetworkLTVProjection` | Direct + referral network lifetime value |
| `GuestContext` | Luxury hospitality preferences (beverage, music, accessibility, lifestyle) |
| `Visit` | Completed visit records (linked to appointments + invoices) |
| `CustomerDebtLedger` | Outstanding balance / house account |

### Health Scoring Algorithm (RFCL Model)
`health-scoring.service.evaluateCustomer()`:

| Component | Max Score | Criteria |
|---|---|---|
| Recency (R) | 35 pts | ≤30 days = 35, ≤60 = 20, ≤90 = 5, >90 = 0 |
| Frequency (F) | 20 pts | Avg gap ≤28 days = 20, ≤56 = 10, >56 = 0 |
| Commitment (C) | 15 pts | Has active entitlement = +15 |
| LTV (L) | 20 pts | >₹50k = 20, >₹20k = 15, >₹10k = 5, else = 0 |
| **Total** | **90 pts** | |

| Score | Health Status | VIP Auto-Assigned |
|---|---|---|
| ≥75 | `healthy` | ✅ Yes |
| ≥50 | `healthy` | ❌ |
| ≥25 | `active` | ❌ |
| ≥10 | `at_risk` | ❌ |
| <10 | `lost` | ❌ |

VIP override: `manual_vip` (always VIP) / `manual_revoked` (never VIP despite score)

### Events Emitted
```
customer.created
customer.updated
customer.health_changed         → (previousHealth, newHealth, score)
customer.vip_status_changed     → (previousVip, newVip, reason)
customer.checked_in             → cross-emitted from scheduling
visit.created                   → on appointment completion
feedback.received
feedback.submitted
memory.created
journey.started / paused / resumed / completed
```

---

## Domain 04 — Intelligence

### Path
`src/domains/intelligence/`

### Responsibility
The AI brain of AdoreU. Responsible for observing business signals, generating decisions, ranking and narrating recommendations, managing prepared actions, tracking AI costs, and coordinating the LLM layer.

### Internal Structure
```
intelligence/
├── actions/
│   ├── apex.actions.ts           # APEX pipeline trigger
│   ├── business.actions.ts       # Business goals and decisions
│   ├── dashboard.actions.ts      # Intelligence dashboard data
│   ├── decision.actions.ts       # Decision management
│   └── inbox.actions.ts          # Business inbox management
├── agents/
│   ├── ai-context.engine.ts      # Assembles context for LLM calls
│   ├── concierge.service.ts      # AI concierge interface
│   ├── cost-accounting.service.ts # Per-feature AI cost tracking
│   ├── llm-gateway.service.ts    # Central LLM call interface (MOCKED)
│   └── nl-command.service.ts     # Natural language command parsing
├── core/
│   ├── action-budget.service.ts          # Daily AI action budget enforcement
│   ├── action-executors/                 # 7 action executor implementations
│   ├── approval-queue.service.ts         # Human approval management
│   ├── capability.registry.ts            # AI capability registry
│   ├── change-tracking.service.ts        # Business state change tracking
│   ├── decision-engine.service.ts        # Rule-based decision generation
│   ├── decision-tracker.service.ts       # Decision lifecycle tracking
│   ├── intelligence-evaluation.service.ts
│   ├── intelligence-events.service.ts
│   ├── intelligence-pipeline.service.ts  # APEX 5-layer pipeline
│   ├── outcome-evaluator.service.ts      # AI decision outcome tracking
│   ├── prepared-action.service.ts        # Prepared action CRUD
│   ├── recommendation.engine.ts          # Narration + ranking
│   ├── revenue-recovery.service.ts       # Recovery opportunity engine
│   ├── signal-generators/               # 5 domain signal generators
│   ├── signal-manager.service.ts         # Signal lifecycle management
│   └── trust.service.ts                 # Automation policy trust management
├── engines/
│   ├── action-engine.service.ts
│   ├── ai.service.ts                    # OpenAI GPT-4o integration
│   ├── audience.service.ts
│   ├── capacity-intelligence.service.ts
│   ├── demand-engine.service.ts
│   ├── growth-engine.service.ts
│   ├── guest-return-evaluator.service.ts
│   ├── intelligence.service.ts
│   ├── multi-location.service.ts
│   ├── operational-excellence.service.ts
│   ├── retention-intelligence.service.ts
│   ├── revenue-intelligence.service.ts
│   ├── risk-engine.service.ts
│   ├── service-intelligence.service.ts
│   └── signal-engine.service.ts
├── forecasting/
│   ├── demand-forecasting.service.ts
│   ├── forecast.service.ts
│   ├── opportunity.service.ts
│   └── risk.service.ts
├── projections/
│   ├── projection-engine.service.ts
│   └── projection.registry.ts
├── repositories/
│   └── intelligence.repository.ts
├── scoring/
│   ├── business-context.service.ts   # Assembles business snapshot
│   └── business-health.service.ts    # 6-dimensional health scoring
├── services/
│   ├── action-engine.service.ts
│   ├── inbox.service.ts
│   ├── intelligence-events.service.ts
│   ├── intelligence.service.ts
│   └── owner-intelligence.service.ts  # Owner dashboard data aggregator
├── types/
│   ├── action-engine.types.ts
│   ├── business.types.ts
│   ├── intelligence.types.ts
│   ├── manager-intelligence.types.ts
│   ├── owner-intelligence.types.ts
│   └── pipeline.types.ts
└── workflows/
    ├── CommunicationPreviewService.ts
    ├── RecoveryAlgorithmService.ts
    ├── RecoveryScoringService.ts
    └── recovery-engine.service.ts
```

### Business Health Score (6 Dimensions, from `business-health.service.ts`)
Computed on the nightly snapshot (`/api/cron/health`):

| Dimension | Max | Calculation |
|---|---|---|
| Relationships | 100 | Retention rate normalized (30-70% range → 0-100) |
| Rebooking | 100 | % of visits with next appointment booked |
| Team | 100 | Staff utilization percentage |
| Reputation | 100 | Avg feedback rating / 5.0 × 100 |
| Revenue Quality | 100 | Revenue stream diversity (4 streams) + collection rate |
| Operations | 100 | Appointment completion rate |
| **Overall** | **100** | Arithmetic mean of 6 dimensions |

| Score | Status |
|---|---|
| ≥85 | `excellent` |
| ≥70 | `healthy` |
| ≥55 | `watch` |
| ≥40 | `at_risk` |
| <40 | `critical` |

### AI Service — Real LLM Integration (`ai.service.ts`)
Contrary to the `llm-gateway.service.ts` mock, `ai.service.ts` has **real OpenAI integration**:

| Function | Model | Purpose |
|---|---|---|
| `generateRelationshipSummary()` | `gpt-4o` | 3-sentence relationship narrative |
| `generateNextBestAction()` | `gpt-4o-mini` | 1 specific next interaction recommendation |
| `generateEmbedding()` | `text-embedding-3-small` | 1536-dim vector for memory semantic search |

**Trigger:** Called by `ai.listeners.ts` on `appointment.completed` event.  
**Condition:** Only runs when `OPENAI_API_KEY` is set. Falls back to mock when unset.

### Database Models Owned
| Model | Purpose |
|---|---|
| `Signal` | Business signals (severity: info/warning/critical) |
| `Opportunity` | Revenue/growth opportunities with potential value |
| `BusinessMemory` | Pattern recognition entries (confidence-scored) |
| `BusinessGoal` | Revenue/retention targets (time-horizon + priority) |
| `BusinessDecisionRecord` | Human-reviewed AI decisions |
| `PreparedAction` | Pre-approved actions with expiry |
| `AutomationPolicy` | Per-action trust level (0-4 ladder) |
| `ActionOutcome` | Expected vs actual impact for learning |
| `AIDecisionLog` | Immutable audit trail of all AI decisions |
| `HealthSnapshot` | Point-in-time business health snapshot |
| `DailyBrief` | AI-generated daily briefing per role |
| `TodayPriority` | Role-specific AI-determined daily priorities |
| `InboxItem` | Business operational inbox (approval/exception/recovery/signal) |

---

## Domain 05 — Today

### Path
`src/domains/today/`

### Responsibility
The owner's real-time command center. Provides a focused, AI-curated view of the most important actions, live floor status, and daily business snapshot. This domain **owns its own database models** and does not share them with other domains.

### Internal Structure
```
today/
├── actions/
│   ├── owner-today.actions.ts   # Main page data loader
│   └── today.actions.ts         # Micro-action server actions
├── repositories/
│   ├── dismissed-action.repository.ts
│   ├── snoozed-action.repository.ts
│   ├── today-appointment.repository.ts
│   ├── today-customer.repository.ts
│   ├── today-event.repository.ts
│   ├── today-invoice.repository.ts
│   ├── today-team.repository.ts
│   └── today-workspace.repository.ts
└── services/
    ├── today-floor.service.ts        # Live floor status
    ├── today-mission.service.ts      # "The One Thing" algorithm
    ├── today-moments.service.ts      # Real-time event stream
    ├── today-orchestrator.service.ts # Coordinates all zones
    └── today-pulse.service.ts        # 5 pulse metrics
```

### Today Domain Database Models (exclusively owned)
| Model | Purpose |
|---|---|
| `SnoozedAction` | Server-side snooze (unique per actionId+userId, max 2/day) |
| `DismissedAction` | Dismissal with reason (auto-clears at workspace midnight) |
| `TodayEvent` | Analytics event log (IDs only, no PII) |
| `CustomersAtRisk` | Pre-computed churn candidates (refreshed every 2h) |
| `AppointmentNote` | Preparation notes, birthday notes, welcome messages |

### Today Orchestrator Flow (`today-orchestrator.service.ts`)
```
request(workspaceId, userId)
    │
    ├── [parallel]
    │   ├── today-appointment.repository → today's appointments
    │   ├── today-customer.repository → customers at risk + expiring entitlements
    │   ├── today-invoice.repository → pending checkouts
    │   ├── today-team.repository → team on duty
    │   └── today-workspace.repository → workspace config (timezone, avgTicket)
    │
    ├── snoozed-action.repository → snoozed action IDs for this user
    ├── dismissed-action.repository → dismissed action IDs for this user
    │
    ├── [zone computation — fault-isolated via try/catch]
    │   ├── Zone 1: today-pulse.service.compute()
    │   ├── Zone 2: today-mission.service.compute()
    │   ├── Zone 3: today-floor.service.compute()
    │   ├── Zone 4: today-moments.service.compute()
    │   └── Zone 5+6: (opportunities + business snapshot from intelligence domain)
    │
    └── return assembled OwnerTodayData
```

**Key design principle:** Each zone is fault-isolated with `try/catch`. If one zone fails, the others still load. The page never white-screens due to a signal computation error.

---

## Domain 06 — Team

### Path
`src/domains/team/`

### Responsibility
Staff management: CRUD, invitations, schedules, service assignments, commission rules, payroll runs, and AI-driven performance projections.

### Internal Structure
```
team/
├── actions/
│   ├── invitation.actions.ts
│   ├── payroll.actions.ts
│   └── team.actions.ts
├── metrics/
│   └── staff.metrics.ts
├── repositories/
│   └── team.repository.ts
├── services/
│   ├── invitation.service.ts        # Invite + onboarding flow
│   ├── provider-context.service.ts  # Staff's own daily context
│   ├── staff-intelligence.service.ts # AI-driven staff analytics
│   └── team.service.ts              # Core CRUD + schedule management
├── types/
│   └── team.types.ts
└── validators/
    └── team.validators.ts
```

### Database Models Owned
| Model | Purpose |
|---|---|
| `TeamMember` | Core staff record |
| `StaffService` | Staff ↔ Service assignments with skill level |
| `StaffCommissionRule` | Time-bound commission rates |
| `CommissionLedger` | Commission accounting (shared with revenue) |
| `StaffCertification` | Credentials with expiry |
| `StaffMemory` | AI preference notes |
| `StaffPerformanceProjection` | AI-computed performance KPIs |
| `StaffSchedule` | Day-by-day overrides |
| `Shift` | Recurring shift definitions |
| `Timesheet` | Clock-in/clock-out |
| `PayRun` / `PayRunLineItem` | Payroll batches |
| `WorkspaceInvitation` | Staff invite tokens with expiry |

---

## Domain 07 — Catalog

### Path
`src/domains/catalog/`

### Responsibility
The service and product catalog: defining what can be booked, sold, and consumed. Also owns inventory service linkages.

### Database Models Owned
| Model | Purpose |
|---|---|
| `Service` | Bookable service definition |
| `ServiceCategory` | Service taxonomy |
| `ServiceVariant` | Size/gender/type variants of a service |
| `ServiceRework` | Links original → correction appointment |
| `Product` | Product (retail + consumable) |
| `ProductCategory` | Product taxonomy |
| `ServiceProduct` | Bill of materials (product → service) |
| `ServiceResource` | Resource requirements per service |
| `EntitlementBlueprint` | Membership/package product definition |
| `EntitlementBlueprintBenefit` | Benefits within a blueprint |

### Key Service Fields
| Field | Purpose |
|---|---|
| `luxuryTier` | `essential/premium/bespoke` — tier classification |
| `marginStatus` | `loss_leader/standard/cash_cow/trap` |
| `onlineBookingEnabled` | Available in booking portal |
| `liabilityWaiverRequired` | Requires consultation before booking |
| `taxCategoryId` | GST category assignment |
| `consultationRequirement` | `none/recommended/required` |

---

## Domain 08 — Inventory

### Path
`src/domains/inventory/`

### Responsibility
Stock levels, movements, purchase orders, and physical audits for both retail and consumable products.

### Database Models Owned
| Model | Purpose |
|---|---|
| `InventoryItem` | Current stock per product (currentStock, reorderPoint, unit) |
| `StockMovement` | Immutable movement ledger |
| `PurchaseOrder` / `PurchaseOrderItem` | Supplier orders |
| `InventoryAudit` / `InventoryAuditItem` | Physical count audits |
| `ProductConsumption` | Per-execution consumption record |
| `InternalConsumption` | Raw material tracking (mixed/used/wasted) |
| `TreatmentFormula` | Formula ingredients JSON per service execution |

---

## Domain 09 — Marketing

### Path
`src/domains/marketing/`

### Responsibility
Audience definition and campaign management (largely scaffold, not fully built).

### Database Models Owned
| Model | Purpose |
|---|---|
| `AudienceDefinition` | Rule-based, dynamic, AI, or snapshot audience |
| `AudienceSnapshot` | Point-in-time audience capture (array of customer IDs) |

### Status
- ❌ No campaign delivery implementation
- ❌ No campaign model (only `AudienceDefinition` exists)
- ✅ Audience engine implemented in `intelligence/engines/audience.service.ts`

---

## Cross-Domain Event Flow

```
APPOINTMENT COMPLETED
        │
        ├── visit.created ──────────────────────► [revenue] updates customer LTV
        │
        ├── appointment.completed ──────────────► [intelligence/ai.listeners.ts]
        │                                          generates AI relationship summary
        │                                          + next best action via OpenAI
        │
        └── appointment.completed ──────────────► [guest/health.listeners.ts]
                                                   recalculates customer health score

INVOICE FINALIZED (checkout complete)
        │
        ├── invoice.finalized ──────────────────► [guest] updates customer lifetime stats
        │
        ├── invoice.finalized ──────────────────► [intelligence] signals updated
        │                                          (revenue pace, VIP status checks)
        │
        └── (within transaction) ───────────────► CommissionLedger draft→pending
                                                   Inventory deducted (retail + consumable)
                                                   Entitlements issued (membership/package)
                                                   Gift cards issued

CUSTOMER HEALTH CHANGED
        │
        └── customer.health_changed ────────────► [intelligence] updates CustomerLifecycle
                                                   may trigger CustomerSignal creation
```

---

## Domain Ownership Matrix

| Database Model | Owning Domain | Shared With |
|---|---|---|
| `Appointment` | scheduling | revenue (checkout), intelligence (signals) |
| `Invoice` | revenue | intelligence (revenue signals) |
| `Customer` | guest | scheduling (customer lookup), revenue (LTV) |
| `TeamMember` | team | scheduling (availability), revenue (commission) |
| `Service` | catalog | scheduling (booking), revenue (pricing) |
| `Signal` | intelligence | today (opportunities) |
| `CustomerLifecycle` | guest/intelligence | today (churn risk) |
| `CustomersAtRisk` | today | nobody (isolation principle) |
| `SnoozedAction` | today | nobody (isolation principle) |
| `PreparedAction` | intelligence | nobody |
| `AutomationPolicy` | intelligence | nobody |

---

## Engineering Rules Per Domain

1. **Actions** are the only entry point from the UI — no direct DB access from React components
2. **Services** contain all business logic — no Prisma imports in actions beyond minimal read operations
3. **Repositories** contain all Prisma queries — services call repositories, not `db.*` directly
4. **Cross-domain reads** happen via published service interfaces or pre-computed fields
5. **Cross-domain writes** happen via event listeners only — no direct calls across domain boundaries
6. **All mutations** emit an event (the Engineering Constitution rule: "Events are first-class citizens")

---

## Version History

| Version | Date | Changes |
|---|---|---|
| 1.0.0 | 2026-07-10 | Initial creation from full codebase traversal |
