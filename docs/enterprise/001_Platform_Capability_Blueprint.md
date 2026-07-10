# Document 001 — Platform Capability Blueprint

**Classification:** Enterprise Architecture  
**Owner:** Chief Product Officer  
**Last Verified Against Codebase:** 2026-07-10  
**Version:** 1.0.0  

---

## Executive Summary

AdoreU is an enterprise-grade, AI-native salon and wellness management platform. It is not a booking system. It is an **operating system for luxury wellness businesses** — covering the full business lifecycle from the moment a customer discovers the brand to their long-term health journey with the establishment.

The platform delivers **14 core business capabilities** organized across three strategic layers:

1. **Operational Layer** — The mechanics of running the business day-to-day  
2. **Intelligence Layer** — The AI brain that observes, learns, and recommends  
3. **Relationship Layer** — The long-term architecture for guest-for-life relationships  

---

## Capability Architecture Map

```
┌─────────────────────────────────────────────────────────────────────┐
│                         INTELLIGENCE LAYER                          │
│  [Today Dashboard]  [Owner Intelligence]  [Reports]  [Campaigns]    │
└──────────────────────────────┬──────────────────────────────────────┘
                               │ signals, decisions, recommendations
┌──────────────────────────────▼──────────────────────────────────────┐
│                        RELATIONSHIP LAYER                           │
│  [Guest CRM]  [Membership/Packages]  [Consultation]  [Journey OS]   │
└──────────────────────────────┬──────────────────────────────────────┘
                               │ events, customer data
┌──────────────────────────────▼──────────────────────────────────────┐
│                         OPERATIONAL LAYER                           │
│  [Scheduling]  [Checkout]  [Inventory]  [Team]  [Settings]          │
└─────────────────────────────────────────────────────────────────────┘
                           │ identity, RBAC
┌──────────────────────────▼──────────────────────────────────────────┐
│                       PLATFORM FOUNDATION                           │
│  [Identity & RBAC]  [Event Bus]  [Workers]  [Feature Flags]         │
└─────────────────────────────────────────────────────────────────────┘
```

---

## Capability 001 — Scheduling & Calendar

### Business Purpose
The appointment system is the revenue backbone of the platform. It manages every bookable time slot, enforces conflict detection, and drives the operational rhythm of the salon floor.

### Owner
`src/domains/scheduling/`

### Business Value
- Direct driver of all revenue events
- Real-time floor visibility for reception and management  
- Enables proactive capacity optimization by the AI layer

### Technical Implementation

| Component | File | Purpose |
|---|---|---|
| Appointment Service | `appointment.service.ts` | 12 lifecycle transitions |
| Repository | `appointment.repository.ts` | Conflict detection, DB queries |
| State Machine | `appointment-state-machine.ts` | Enforces valid state transitions |
| Availability Engine | `availability.service.ts` | Per-staff, per-resource resolution |
| Calendar Engine | `calendar-engine.service.ts` | Calendar view, drag-and-drop |
| Auto-rebook Service | `auto-rebook.service.ts` | AI-triggered rebooking |
| Exception Detector | `exception-detector.service.ts` | Detects floor exceptions in real-time |

### Appointment Status Lifecycle

```
pending_deposit ──► booked ──► confirmed ──► checked_in ──► in_service
                                                                  │
                                                          processing │ finishing
                                                                  │
                                              service_complete ◄───┘
                                                    │
                                          checkout_pending ──► checked_out ──► closed

Exceptions: cancelled | no_show (reachable from: booked, confirmed, checked_in)
```

### Appointment Types
| Type | Description |
|---|---|
| `scheduled` | Standard pre-booked appointment |
| `walk_in` | No prior booking, immediate service |
| `blocked` | Staff time blocked (not a client appointment) |
| `recovery` | Rework of a failed previous appointment |

### Database Models
| Model | Purpose |
|---|---|
| `Appointment` | Core booking record (40+ fields) |
| `AppointmentService` | Line items — multiple services per appointment |
| `AppointmentServiceStaff` | Multi-staff assignment per service |
| `ServiceSession` | Session-level state machine |
| `SessionEventLog` | Immutable state transition log |
| `SessionActor` | Staff role within session (primary/assistant) |
| `ResourceBlock` | Resource locking during session |
| `WaitlistEntry` | Waitlist with preferred time/staff |
| `StaffSchedule` | Day-by-day schedule overrides |
| `WorkingHour` | Business hours per day of week |
| `Holiday` | Closed days |
| `BusinessHoursOverride` | Ad-hoc hour changes |
| `ServiceRework` | Links original → correction appointment |

### Events Emitted
`appointment.booked` | `appointment.updated` | `appointment.confirmed` | `appointment.checked_in` | `appointment.in_service` | `appointment.completed` | `appointment.cancelled` | `appointment.no_show` | `appointment.rescheduled` | `appointment.time_changed` | `appointment.staff_changed` | `appointment.services_changed`

### Key Business Rules
1. **Conflict detection** is enforced at the repository level — two appointments for the same staff cannot overlap unless `overrideConflict: true` is explicitly passed by an authorized actor
2. **Visit creation** happens atomically with appointment completion
3. **Inventory deduction** does NOT happen at appointment completion — it happens at invoice finalization (checkout), to account for ad-hoc additions at the till
4. **Service rework** creates a formal link between the original failed appointment and the corrective one, tracking inventory waste cost

### KPIs
- Utilization rate = `bookedMinutes / totalCapacityMinutes × 100`
- No-show rate = `noShowCount / totalAppointments × 100`
- Average appointment value
- Rebooking rate (% of completed visits with a future appointment)

### Missing Functionality
- ❌ Online booking portal — `BookingClient.tsx` exists but is rudimentary
- ❌ Two-way calendar sync (Google Calendar, Outlook)
- ❌ SMS/WhatsApp appointment reminders — event types exist, no outbound delivery
- ❌ Group bookings (multiple clients in one slot)
- ❌ Recurring appointment scheduling

### Future Roadmap
- AI-driven smart scheduling (auto-suggest optimal slots for staff balance)
- Predictive no-show flagging with automated deposit enforcement
- Multi-location staff float scheduling

---

## Capability 002 — Checkout & Payments (Revenue Domain)

### Business Purpose
The checkout system is the financial fortress of AdoreU. It handles all money movements, tax calculation, discount governance, inventory deduction, commission calculation, and financial audit trail generation.

### Owner
`src/domains/revenue/`

### The 12-Stage Pricing Pipeline
`src/domains/revenue/pricing/pricing.engine.ts`

| Stage | Operation |
|---|---|
| 1 | Initialize pricing session, clear state |
| 2 | Resolve base prices and price overrides |
| 3 | Compute line totals |
| 4 | Resolve entitlements (packages, memberships) |
| 5 | Resolve automatic adjustments (promotions, campaigns) |
| 6 | Apply manual adjustments (coupons, overrides, AI) |
| 7 | Evaluate policies (max discount, role permission, margin protection) |
| 8 | Resolve adjustment stacking rules |
| 9 | Compute taxable amounts (cart-level proportional distribution) |
| 10 | Delegate to tax engine (CGST, SGST, IGST, Cess) |
| 11 | Assemble pricing result |
| 12 | Financial rounding (IEEE 754 drift correction) |

### Pricing Policy Types (13 governance rules)
`max_discount_percentage` | `max_discount_amount` | `min_selling_price` | `margin_protection` | `role_permission` | `stacking_rule` | `category_exclusion` | `product_exclusion` | `time_restriction` | `customer_limit` | `daily_budget` | `campaign_restriction` | `ai_guardrail`

### Payment Methods Supported
`cash` | `card` | `upi` | `wallet` | `bank_transfer` | `voucher` | `house_account` | `other`

### Adjustment Sources (11 types)
`manual` | `coupon` | `promotion` | `membership` | `package` | `voucher` | `wallet` | `loyalty` | `referral` | `employee` | `corporate` | `ai` | `system`

### Database Models
| Model | Purpose |
|---|---|
| `Invoice` | Master billing document |
| `InvoiceItem` | Line items (service/product/package/membership) |
| `Payment` | Individual payment records |
| `PricingSession` | Active checkout context (optimistic lock v1) |
| `PricingAdjustment` | Universal adjustment entity |
| `PriceOverride` | Manual price edits on cart items |
| `PricingEvent` | Immutable event store for all pricing actions |
| `Coupon` | Redeemable codes |
| `Promotion` | Automatic promotion rules |
| `PricingPolicy` | Governance rules |
| `ApprovalRequest` | Approval workflow for policy violations |
| `TaxCategory` / `TaxRate` | GST configuration |
| `CommissionLedger` | Staff commission accounting |
| `TipAllocation` | Tip distribution per staff |
| `DailySettlement` | End-of-day reconciliation |
| `TillShift` / `CashReconciliation` | Till management |
| `JournalEntry` / `LedgerLine` | Double-entry accounting |
| `Refund` / `RefundItem` | Refund records |
| `RefundTransaction` | Actual payment reversals |
| `CreditNote` / `RefundReceipt` | Financial documents |
| `GiftVoucher` | Gift card issuance and redemption |
| `CustomerDebtLedger` | House account (credit) management |
| `Expense` | Business expense tracking |

### Ledger Account Types
`ASSET` | `LIABILITY` | `EQUITY` | `REVENUE` | `EXPENSE`

### Events Emitted
`invoice.created` | `invoice.finalized` | `invoice.locked` | `invoice.refunded` | `payment.received` | `settlement.completed` | `refund.issued` | `ledger.posted`

### Missing Functionality
- ❌ **Payment gateway integration** — Razorpay/Stripe not wired. `card` and `upi` are enum values only
- ❌ Automated daily settlement job
- ❌ Online invoice sharing / payment links
- ❌ Multi-currency invoicing per invoice

### Future Roadmap
- Razorpay integration (priority)
- POS hardware integration
- Revenue forecasting from booked appointments
- Subscription auto-billing for memberships

---

## Capability 003 — Inventory Management

### Business Purpose
Track every product in the salon — retail (sold to clients) and consumable (used during services). Prevent stockouts, trigger purchase orders, track waste.

### Owner
`src/domains/catalog/` | `src/domains/inventory/`

### Database Models
| Model | Purpose |
|---|---|
| `Product` | Product catalog |
| `ProductCategory` | Category taxonomy |
| `InventoryItem` | Current stock levels (1:1 with Product) |
| `StockMovement` | Immutable movement ledger |
| `ServiceProduct` | Bill of materials (product → service) |
| `PurchaseOrder` / `PurchaseOrderItem` | Supplier orders |
| `InventoryAudit` / `InventoryAuditItem` | Physical count audits |
| `ProductConsumption` | Consumption recorded in service execution |
| `InternalConsumption` | Raw: amountMixed / amountUsed / amountWasted |
| `TreatmentFormula` | Formula used in execution (ingredients JSON) |

### Stock Movement Types
`opening_stock` | `purchase` | `sale` | `consumption` | `adjustment` | `return` | `damage`

### Key Business Rules
1. Retail inventory deducted at **invoice finalization** (not appointment completion)
2. `InternalConsumption` captures `amountMixed`, `amountUsed`, `amountWasted` — enabling waste analysis per service session
3. PO lifecycle: `draft → ordered → partially_received → received | cancelled`

### Events Emitted
`stock.adjusted` | `stock.low_alert` | `stock.product_consumed`

### Missing Functionality
- ❌ Barcode scanning integration
- ❌ Automatic reorder triggers (event type exists, no job fires it)
- ❌ Supplier management (beyond a text name on PO)
- ❌ Product images

---

## Capability 004 — Team & Payroll

### Business Purpose
Manage the full team lifecycle — onboarding, schedules, service assignments, performance tracking, commission rules, shifts, timesheets, and payroll.

### Owner
`src/domains/team/`

### Database Models
| Model | Purpose |
|---|---|
| `TeamMember` | Core staff record (40+ fields) |
| `StaffService` | Staff ↔ Service assignments with skill level |
| `StaffCommissionRule` | Time-bound commission rates |
| `CommissionLedger` | Posted commission entries |
| `StaffCertification` | Licenses and credentials with expiry |
| `StaffMemory` | AI preference notes |
| `StaffPerformanceProjection` | AI-computed performance KPIs |
| `StaffSchedule` | Day-by-day overrides |
| `Shift` | Recurring shift definitions |
| `Timesheet` | Clock-in/clock-out records |
| `PayRun` / `PayRunLineItem` | Payroll batches |
| `WorkspaceInvitation` | Staff invite system with token and expiry |

### AI Fields on TeamMember
| Field | Purpose |
|---|---|
| `aiCoachingInsights` | Personalized coaching suggestions |
| `aiStrengths` | Identified strength areas |
| `aiGrowthOpportunities` | Growth focus areas |
| `revenueGenerated` | Rolling revenue contribution |
| `retentionRate` | Client retention percentage |
| `guestSatisfaction` | Aggregate satisfaction score |
| `rebookingRate` | Rebooking rate percentage |

### Payroll Flow
```
Shifts (planned) ──► Timesheets (actual) ──► PayRun (batch approval)
                                                    │
                                           PayRunLineItem per staff
                                          basePay + overtimePay
                                        + commissions + tips
                                        - deductions
                                        = netPay
```

### Missing Functionality
- ❌ Payroll accounting integration
- ❌ Leave/PTO tracking
- ❌ Digital employment contracts
- ❌ Auto pay run scheduling

---

## Capability 005 — Guest Profile & CRM

### Business Purpose
A 360-degree view of every guest — visit history, preferences, health scores, lifecycle state, AI insights, and relationship memories.

### Owner
`src/domains/guest/`

### Database Models
| Model | Purpose |
|---|---|
| `Customer` | Master guest record (50+ fields) |
| `RelationshipMemory` | AI-enhanced preference notes (vector-indexed) |
| `InteractionLog` | All communications history |
| `Feedback` | Post-visit ratings and sentiment |
| `CustomerLifecycle` | 7-dimensional health scoring |
| `CustomerSignal` | Risk/opportunity signals |
| `CustomerNetwork` | Household/family/group relationships |
| `NetworkLTVProjection` | Direct + referral network LTV |
| `GuestContext` | Luxury hospitality preferences |
| `Visit` | Completed visit records |
| `CustomerDebtLedger` | Outstanding balance |

### Customer Lifecycle States
```
prospect → lead → consultation_scheduled → consultation_completed
→ first_visit_booked → active → regular → vip
→ at_risk → lost → recovered
→ blocked | do_not_book
```

### 7-Dimensional Health Scoring (CustomerLifecycle)
| Dimension | Measures |
|---|---|
| `overallHealthScore` | Composite 0-100 |
| `relationshipHealth` | Interaction quality |
| `trustHealth` | Service consistency |
| `engagementHealth` | Visit frequency and recency |
| `revenueHealth` | Spend patterns |
| `visitHealth` | Visit rhythm adherence |
| `journeyHealth` | Journey plan adherence |

### AI Fields on Customer
| Field | Purpose |
|---|---|
| `aiRelationshipSummary` | LLM narrative of the relationship |
| `aiNextBestAction` | Recommended next interaction |
| `aiRecoveryOpportunities` | Structured recovery plan |
| `profile360Cache` | Cached 360-degree profile (JSON) |

### Missing Functionality
- ❌ Vector search not active (field in schema, no semantic query code)
- ❌ Customer self-service portal
- ❌ Automated re-engagement on lifecycle transitions
- ❌ WhatsApp/SMS delivery integration

---

## Capability 006 — Membership & Packages (Entitlement System)

### Business Purpose
Sell and manage recurring memberships and prepaid service packages using a unified Blueprint/Instance/Ledger model.

### Owner
`src/domains/revenue/entitlements/`

### Architecture Pattern
```
EntitlementBlueprint (product definition)
    └── EntitlementBlueprintBenefit (service allowances, discounts, wallet credits)
         └── CustomerEntitlement (customer's active instance)
              ├── EntitlementBeneficiary (shared with family members)
              ├── EntitlementEvent (lifecycle events)
              └── EntitlementLedgerEntry (usage tracking, immutable)
```

### Benefit Types
| Type | Description |
|---|---|
| `service_allowance` | N sessions of a specific service per cycle |
| `discount` | % or fixed off specified services |
| `wallet_credit` | Monthly wallet top-up |

### Entitlement Event Types
`issued` | `renewed` | `frozen` | `unfrozen` | `transferred` | `upgraded` | `downgraded` | `cancelled`

### Missing Functionality
- ❌ Auto-renewal billing (schema has `autoRenew: Boolean`, no billing cron)
- ❌ Proration for mid-cycle plan changes
- ❌ Family plan pooling (schema allows via `EntitlementBeneficiary`, UI not confirmed)

---

## Capability 007 — Consultation OS

### Business Purpose
A clinical-grade consultation framework that documents guest's current reality, establishes outcome agreements, manages risk, and creates the legal foundation for service delivery.

### Owner
`src/domains/guest/components/consultation/`

### Database Models
| Model | Purpose |
|---|---|
| `Consultation` | Master consultation record |
| `ConsultationTemplate` | Reusable form templates |
| `ConsultationAsset` | Photos (before/inspiration/during/after) |
| `ConsultationServicePath` | Recommended/blocked service paths |
| `AssessmentTemplate` | Dynamic field-based forms |
| `AssessmentResponse` | Completed assessment data |

### Reality Assessment Fields
| Field | Captures |
|---|---|
| `realityIntegrityScore` | Overall condition score |
| `realityDensity` | Hair/skin density |
| `realityPorosity` | Hair porosity |
| `realityElasticity` | Hair elasticity |
| `riskLevelDetected` | `low/moderate/high/extreme/negligible` |
| `riskCategories` | chemical/medical/expectation/timeline/financial/operational |
| `confidenceScore` | Practitioner's delivery confidence (0-100) |

### Consultation Outcomes
`approved_plan` | `alternative_plan` | `multi_session_plan` | `patch_test_required` | `specialist_required` | `deferred` | `not_suitable` | `external_referral`

### Missing Functionality
- ❌ E-signature for liability waivers
- ❌ Digital consent form delivery to customer's device
- ❌ Integration with dermatological databases

---

## Capability 008 — Journey OS

### Business Purpose
Track a guest's multi-session transformation arc from consultation to outcome. Makes the salon think in journeys, not isolated appointments.

### Owner
`src/domains/guest/` (Journey sub-domain)

### Database Models
| Model | Purpose |
|---|---|
| `CustomerJourney` | Active journey with health tracking |
| `CustomerJourneyStep` | Individual sessions in the journey |
| `JourneyTemplate` | Reusable journey blueprints |
| `JourneyTemplateStep` | Steps within a template |
| `JourneyPlan` | Detailed execution plan |
| `JourneySession` | Session-level plan details |
| `Outcome` | Desired transformation outcome |
| `OutcomeMeasurement` | Quantitative progress measurements |
| `CarePlan` | Treatment plan |
| `CarePlanItem` | Individual treatment steps |

### Journey Revenue Tracking
| Field | Measures |
|---|---|
| `realizedRevenue` | Money already collected in this journey |
| `remainingRevenueOpportunity` | Expected future revenue |
| `forecastRevenue` | AI-projected total journey value |

### Journey Health States
`healthy` | `watch` | `at_risk` | `critical`

### Missing Functionality
- ❌ Client-facing journey progress portal
- ❌ Automated milestone celebration messages
- ❌ Journey recovery AI prompts (signals exist, actions not wired)

---

## Capability 009 — Today Dashboard (Owner Command Center)

### Business Purpose
The owner's real-time command center — business health, floor status, the "One Thing" priority action, and live business signals.

### Owner
`src/domains/today/`

### Zone Architecture
| Zone | Component | Purpose |
|---|---|---|
| Zone 1 | `pulse-strip.tsx` | 5 live metric cards with 7-day sparklines |
| Zone 2 | `mission-zone.tsx` | The One Thing — highest-priority ranked action |
| Zone 3 | `floor-status.tsx` | Live appointment floor grid |
| Zone 4 | `moments-stream.tsx` | Real-time business event stream |
| Zone 5 | `opportunity-list.tsx` | AI-generated opportunities |
| Zone 6 | `business-snapshot.tsx` | Business health score and signals |

### The One Thing Algorithm
1. Read `CustomersAtRisk` pre-computed table (refreshed every 2 hours + on appointment completion)
2. Read expiring entitlements
3. Generate ranked action candidates (priority, confidence, effort, annual revenue)
4. Filter: exclude `SnoozedAction` IDs and `DismissedAction` IDs
5. Rank via `ActionRankerService` (multi-factor weighted scoring)
6. Surface #1 action as "The One Thing"
7. Allow: snooze (max 2 per day, auto-dismiss on 3rd), dismiss with reason

### Business Health Score (5 × 20 pts = 100)
| Dimension | Calculation |
|---|---|
| Revenue (20 pts) | Today revenue vs 30-day average |
| Utilization (20 pts) | Booked minutes / capacity minutes |
| Reviews (20 pts) | Avg rating / 5.0 |
| Retention (20 pts) | Active membership count (proxy) |
| Rebooking (20 pts) | % of last-week visits with future appointment |

### Today-Domain-Owned Models
| Model | Purpose |
|---|---|
| `SnoozedAction` | Server-side snooze state (max 2 per action per day) |
| `DismissedAction` | Permanent dismissal with reason (clears at midnight) |
| `TodayEvent` | Analytics event log (IDs only, no PII) |
| `CustomersAtRisk` | Pre-computed churn candidates |
| `AppointmentNote` | Birthday notes, welcome messages, preparation confirmations |

### Today Event Types
`TODAY_LOADED` | `MISSION_ACTION_VIEWED` | `ACTION_INTENT_RECORDED` | `ACTION_COMPLETED` | `ACTION_FAILED` | `ACTION_SNOOZED` | `ACTION_DISMISSED` | `ACTION_UNDONE` | `ACTION_EXPIRED` | `CUSTOMER_CONTACTED` | `BOOKING_NAVIGATED_FROM_TODAY` | `MOMENT_PREPARED` | `DAY_CLOSED`

---

## Capability 010 — Owner Intelligence (APEX Pipeline)

### Business Purpose
A five-layer intelligence pipeline that continuously observes business signals and generates structured, confidence-scored, business-impact-ranked decisions.

### Owner
`src/domains/intelligence/`

### Pipeline Flow
```
DB Operational Data
        │
        ▼
Signal Generators (5 domain engines)
 ├── capacity-signal.service.ts
 ├── revenue-signal.service.ts
 ├── retention-signal.service.ts
 ├── inventory-signal.service.ts
 └── staff-signal.service.ts
        │
        ▼
Intelligence Context Assembly
 └── BusinessContextService.assemble() — revenue, operations, team snapshot
        │
        ▼
Decision Engine
 └── decisionEngineService.generateDecisions()
     Rule catalogue: trigger patterns → evaluate → urgency + impact + confidence
        │
        ▼
Recommendation Engine
 └── recommendationEngine.rankAndNarrate()
     Leverage Score = impact × confidence × goal_alignment / effort
        │
        ▼
Prepared Actions (PreparedAction model)
 ├── pending → human approval → executed
 └── AutomationPolicy: Level 0→4 trust ladder
```

### Decision Rules (Currently Implemented)
| Rule | Category | Triggers | Intent |
|---|---|---|---|
| `RECOVERY_SAME_DAY_AVAILABILITY` | recovery | LOW_UTILIZATION + REVENUE_BEHIND_PACE | LaunchFlashCampaign |
| `RETENTION_VIP_OUTREACH` | retention | VIP_OVERDUE | SendConciergeMessage |
| `INVENTORY_EMERGENCY_ORDER` | operations | OUT_OF_STOCK_WARNING | CreatePurchaseOrder |

### Action Executors (Implemented)
`rebook.executor.ts` | `recovery-message.executor.ts` | `birthday-celebration.executor.ts` | `membership-renewal.executor.ts` | `retail-recommendation.executor.ts` | `calendar-conflict-resolver.executor.ts` | `resource-reassign.executor.ts`

### Critical Deficiencies
- ❌ **LLM is mocked** — `llm-gateway.service.ts` returns `"This is a mocked LLM response."` — NOT connected to OpenAI or any LLM provider
- ❌ **Goals layer is empty** — `goals: []` hardcoded in pipeline
- ❌ **Context profile hardcoded** — businessType = `"salon"`, maturityStage = `"growing"`
- ❌ **Learning loop not closed** — `ActionOutcome` and `AIDecisionLog` records exist but no feedback loop to `AutomationPolicy`

---

## Capability 011 — Reports & Insights

### Business Purpose
Data-driven business intelligence across revenue, staff, guests, inventory, and operations.

### Owner
`src/domains/revenue/` + `src/domains/intelligence/`

### Available Cron Jobs
| Route | Schedule | Purpose |
|---|---|---|
| `/api/cron/health` | — | Business health snapshot |
| `/api/cron/billing` | — | Billing/settlement jobs |
| `/api/cron/projections` | — | Staff performance projections |
| `/api/cron/outreach-triggers` | — | Campaign trigger evaluation |

> **Note:** Cron routes exist but no cron schedule configuration (Vercel cron, etc.) was found in the codebase. They appear to be callable endpoints, not scheduled jobs.

### Missing Functionality
- ❌ Vercel cron configuration (`vercel.json` cron schedules)
- ❌ Scheduled report delivery (email/WhatsApp)
- ❌ Data export (CSV/Excel)
- ❌ BI tool integration

---

## Capability 012 — Campaigns & Growth

### Business Purpose
Design, target, and deliver marketing campaigns to specific audience segments.

### Owner
`src/domains/marketing/`

### Database Models
| Model | Purpose |
|---|---|
| `AudienceDefinition` | Rule-based, dynamic, AI, or snapshot audiences |
| `AudienceSnapshot` | Point-in-time audience capture with customer ID arrays |

### Audience Types
`rule_based` | `dynamic` | `ai_generated` | `snapshot`

### Missing Functionality
- ❌ WhatsApp/SMS delivery engine not connected
- ❌ Email delivery (no SMTP/SendGrid integration)
- ❌ Campaign analytics
- ❌ A/B testing

---

## Capability 013 — Identity & Access Control

### Business Purpose
RBAC with capability granularity, PIN-based floor security, shared device mode, manager approval workflows, and capability delegation.

### Owner
`src/platform/identity/`

### RBAC Architecture
```
User
 └── UserWorkspaceMembership (role per workspace)
       └── Role
             └── RoleCapability (fine-grained capability codes)
                   └── Capability (code, domain, requiresApproval, scopeOptions)

      CapabilityDelegation (temporary delegation between users with expiry)
```

### Capability Resolution (src/lib/capability.ts)
1. Check `DEV_BYPASS_AUTH` environment variable
2. Check `isPrimaryOwner` → implicit all-capabilities
3. Check role's `RoleCapability` entries
4. Check active `CapabilityDelegation` records
5. Return `{ granted, scope, requiresApproval, reason }`

### Security Features
| Feature | Implementation |
|---|---|
| PIN-based auth | bcrypt hash in `UserWorkspaceMembership.pinHash` |
| PIN lockout | 3 failures → `lockedUntil` timestamp |
| Manager approval tokens | `ApprovalToken` model — single-use, time-limited |
| Capability delegation | `CapabilityDelegation` with expiry + `revokedAt` |
| Shared device mode | `DeviceSession` model, `SharedDeviceGateway` component |
| Audit trail | `AuditLog` on all critical actions |

### Experience Templates (UI Mode per Role)
`owner_experience` | `manager_experience` | `reception_experience` | `professional_experience`

---

## Capability 014 — Settings & Configuration

### Business Purpose
Configure every aspect of the workspace — business profile, tax settings, discount governance, AI behavior, extensions, and feature flags.

### Database Models
| Model | Purpose |
|---|---|
| `WorkspaceSettings` | AI, churn threshold, deposit requirements |
| `WorkspaceSetupProfile` | Onboarding profile |
| `FeatureFlag` | Per-workspace feature toggles |
| `AutomationPolicy` | Per-action-type automation trust level (0-4) |
| `WorkspaceAvailabilityRule` | Booking availability governance |
| `TaxCategory` / `TaxRate` | Tax configuration |
| `Location` | Multi-location management |

### AI Configuration Fields (WorkspaceSettings)
| Field | Default | Purpose |
|---|---|---|
| `aiEnabled` | `true` | Enable/disable AI features |
| `aiAutoActionEnabled` | `false` | Allow AI to auto-execute |
| `aiConfidenceThreshold` | `80` | Min confidence for auto-execution |
| `aiDailyActionLimit` | `50` | Max AI-initiated actions per day |

---

## Enterprise Readiness Assessment

| Dimension | Status | Evidence |
|---|---|---|
| Multi-tenancy | ✅ Complete | All data scoped to `workspaceId` with `@@index` |
| Multi-location | ⚠️ Partial | `Location` model exists, cross-location scheduling not built |
| Multi-organization | ⚠️ Schema Only | `Organization` model exists, `organizationId` on Workspace |
| SSO | ⚠️ Schema Only | `ssoEnabled` on Organization, no SAML/OIDC implementation |
| Public API | ⚠️ Schema Only | `ApiKey` and `OAuthGrant` models exist, no API server routes |
| Audit Trail | ✅ Complete | `AuditLog` on all critical operations |
| Data Classification | ✅ Implemented | `data-classification.ts` with PII masking |
| GDPR | ⚠️ Partial | `gdpr.service.ts` exists |
| Feature Flags | ✅ Complete | Per-workspace, DB-backed, lazy-created |
| Rate Limiting | ✅ Implemented | `rate-limit.ts` |
| Observability | ⚠️ Partial | `logger.ts` exists, no Datadog/Sentry integration confirmed |

---

## Glossary

| Term | Definition |
|---|---|
| Workspace | A single salon/spa/clinic instance |
| Organization | A group of workspaces (enterprise) |
| Entitlement | A membership or package owned by a customer |
| Blueprint | The product definition for a membership or package |
| Journey | A multi-session transformation arc |
| Outcome | A defined desired result of a journey |
| Signal | An AI-detected business condition |
| Decision | A structured AI recommendation with scores |
| Prepared Action | Pre-approved AI action awaiting execution |
| Experience Template | UI complexity mode per staff role |
| Capability | A granular permission code |
| Leverage Score | `impact × confidence × goal_alignment / effort` |

---

## Version History

| Version | Date | Author | Changes |
|---|---|---|---|
| 1.0.0 | 2026-07-10 | Architecture Audit | Initial creation from full codebase traversal |

---

## Open Questions

1. What is the target date for Razorpay payment gateway integration?
2. Is online booking a consumer-facing product or only a business tool?
3. Is the `Organization` model intended for SaaS enterprise offering?
4. When will LLM calls be connected to OpenAI (currently returning hardcoded mock)?
5. What communication channels will be integrated (WhatsApp Business API, SendGrid)?
6. Are cron jobs intended to be Vercel scheduled functions or external triggers?
