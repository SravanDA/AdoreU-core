# AdoreU — Complete Master System Architecture & Engineering Deep-Dive (HLD & LLD)
**Document Version:** 2.1.0-COMPLETE-AUDIT  
**Architectural Tier:** Amazon Principal Engineer / Level 8 Complete Technical Specification  
**System Type:** AI-Native Outcome Operating System for Luxury Salons, Spas & Wellness Enterprises  
**Coverage Standard:** 100% Codebase Alignment (Every Domain, Engine, Service, Model, Event, Route, & Component)  
**Target Surface:** Multi-Tenant Web, Mobile Client Portal, & Shared Terminal OS (India / Global GST-compliant)  

---

## Executive Summary of Codebase Architecture

AdoreU is a production-grade **Modular Monolith** built on Next.js 15 (App Router), Prisma 7, PostgreSQL (Neon.tech), Upstash Redis (BullMQ), Auth.js v5, and OpenAI. It completely rejects traditional CRUD software paradigms in favor of an **Outcome-Oriented Architecture**, organizing all business logic into **15 domain modules** (`src/domains/`) and **6 platform infrastructure packages** (`src/platform/`).

```mermaid
flowchart TD
    subgraph OutcomeEngine ["ADOREU OUTCOME ENGINE"]
        OE[Core Outcome Orchestrator]
    end

    subgraph PrimaryDomains ["Core Outcome Operating Systems"]
        Sched[SCHEDULING OS<br/>Time & Availability]
        Rev[REVENUE OS<br/>Checkout & Financial Ledger]
        Guest[GUEST OS<br/>CRM & RFCL Health Scoring]
        Intel[INTELLIGENCE OS<br/>APEX Brain & Telemetry]
        Today[TODAY COCKPIT<br/>Owner Command Center]
    end

    subgraph SecondaryDomains ["Operational Support Engines"]
        Team[TEAM OS<br/>Staff & Payroll]
        Catalog[CATALOG OS<br/>Services & Packages]
        Inventory[INVENTORY OS<br/>Stock & Formulas]
        Automation[AUTOMATION ENGINE<br/>Triggers & Policy Engine]
        Comm[COMMUNICATION ENGINE<br/>Messaging & Reminders]
    end

    subgraph PlatformLayer ["PLATFORM INFRASTRUCTURE LAYER"]
        Platform[Identity • Workspace Isolation • Capability RBAC • Assets • Compliance • Semantic Search]
    end

    OutcomeEngine --> PrimaryDomains
    PrimaryDomains --> SecondaryDomains
    SecondaryDomains --> PlatformLayer
```

---

## 1. Complete System Inventory & Component Mapping

### 1.1 Summary Metrics of the Codebase
- **Total Codebase File Count**: ~350 production TypeScript / TSX source files
- **Database Schema**: 166 Prisma Models, 60 Domain Enums (`prisma/schema.prisma` — 4,570 lines)
- **Domain Modules**: 15 Modules in `src/domains/` (`scheduling`, `revenue`, `guest`, `intelligence`, `today`, `team`, `catalog`, `inventory`, `automation`, `communication`, `customers`, `integrations`, `loyalty`, `operations`, `sales`)
- **Platform Infrastructure Modules**: 6 Modules in `src/platform/` (`identity`, `workspace`, `assets`, `compliance`, `search`, `modules`)
- **Domain Event Types**: 91 Domain Events defined in `src/lib/events.ts`
- **Pricing & Tax Pipeline**: 12-Stage Pricing Calculation Engine in `src/domains/revenue/services/checkout.service.ts`
- **Intelligence Engines**: 13 Specialized Engines in `src/domains/intelligence/engines/`
- **Platform Pages & Routes**: 25 Dynamic Web Routes & App Router Templates

---

## 2. Amazon Working Backwards PR/FAQ

### 2.1 Press Release
**FOR IMMEDIATE RELEASE**  
*AdoreU Unveiled: The World's First AI-Native Outcome Operating System for High-End Salons & Spas*  

**BENGALURU, INDIA** — Today, AdoreU released its 2.1 Complete Outcome Operating System, an event-driven platform engineered specifically for luxury salons, premium spas, and wellness chains. Designed to eliminate fragmented legacy booking applications and manual administrative overhead, AdoreU introduces a calm, intentional, and high-precision interface powered by autonomous business engines.

Unlike traditional software that functions as a passive database requiring human entry, AdoreU operates as an active operational co-pilot. Built around the concept of an **Outcome OS**, AdoreU automatically predicts schedule capacity dropoffs, monitors guest relationship churn vulnerability via RFCL scoring, calculates multi-tier Indian GST taxes and commissions in real time, and surfaces "The One Thing" that requires the salon owner's immediate attention each morning.

---

### 2.2 Deep-Dive Engineering FAQs

#### Q1: How does AdoreU prevent race conditions when two clients book the exact same professional at the same microsecond?
*Answer:* Schedule availability is validated via the `ConflictService` (`src/domains/scheduling/services/conflict.service.ts`) inside a PostgreSQL serializable transaction or `SELECT ... FOR UPDATE` row-level lock on the `TeamMember` shift and overlapping `AppointmentService` rows. If a conflict occurs, the transaction aborts and returns a structured `RESOURCE_CONFLICT` error.

#### Q2: How does the Shared Terminal PIN Gateway operate securely without logging out the primary account?
*Answer:* The platform uses a dual-layer session model (`src/lib/session.ts`). The primary HTTP cookie establishes the NextAuth JWT session. When a team member enters their 4-digit PIN on a shared terminal, `loadSession()` resolves their `staffId` and applies temporary role overrides (`staffRole`), scoped capabilities, and permission matrices via `StaffPinService` (`src/domains/team/services/staff-pin.service.ts`).

#### Q3: How does AdoreU achieve 100% multi-tenant isolation across all 166 Prisma models?
*Answer:* Every single database query passes through mandatory workspace filtering (`where: { workspaceId }`). Repositories (`*.repository.ts`) own all database access and enforce strict workspace boundary checks before returning entity data to domain services.

---

## 3. High-Level System Architecture (HLD)

### 3.1 C4 System Architecture Diagram

```mermaid
C4Context
  title System Context - AdoreU AI-Native Outcome OS

  Person(guest, "Salon Guest", "Books online, tracks memberships, receives receipts & care plans.")
  Person(receptionist, "Receptionist / Front Desk", "Executes POS checkout, manages calendar, walk-ins, & waitlists.")
  Person(professional, "Service Professional", "Views daily schedule, tracks service sessions, records treatment formulas.")
  Person(owner, "Salon Owner / Executive", "Monitors Today Cockpit, APEX intelligence, payroll, & revenue performance.")

  System(adoreu, "AdoreU System Engine", "Next.js 15 Modular Monolith & Outcome Operating System.")

  System_Ext(neon, "Neon PostgreSQL", "Transactional Master DB & Read Replicas ($replica()).")
  System_Ext(redis, "Upstash Redis & BullMQ", "Distributed Outbox Queue & Event Bus.")
  System_Ext(openai, "OpenAI API", "GPT-4o & Text Embedding 3 Small Engine.")

  Rel(guest, adoreu, "Uses client portal, self-checkout, & booking flow")
  Rel(receptionist, adoreu, "Uses POS, calendar, & guest roster")
  Rel(professional, adoreu, "Uses floor grid & treatment formulas")
  Rel(owner, adoreu, "Uses Today Cockpit & Insights")

  Rel(adoreu, neon, "Reads & writes transactional records & ledgers")
  Rel(adoreu, redis, "Publishes & consumes outbox domain events")
  Rel(adoreu, openai, "Generates relationship summaries & embeddings")
```

---

### 3.2 Infrastructure & Deployment Topology

```mermaid
graph TB
  subgraph Client_Devices ["Client & Kiosk Layer"]
    Browser["Desktop Web Browser (RSC Client)"]
    Tablet["Shared Front-Desk Tablet (PIN Auth)"]
    Mobile["Guest Mobile Device (Client Portal)"]
  end

  subgraph Vercel_Edge ["Vercel Serverless Edge Platform"]
    Middleware["Next.js Middleware (Tenant, Session, & Route Gate)"]
    AppRouter["Next.js App Router (RSC & SSR Render Engine)"]
    ServerActions["Server Actions API Layer (Validation & Capability Check)"]
  end

  subgraph Domain_Monolith ["Modular Monolith (src/domains/*)"]
    SchedDomain["Scheduling Domain"]
    RevDomain["Revenue Domain"]
    GuestDomain["Guest CRM Domain"]
    IntelDomain["Intelligence & APEX Domain"]
    TodayDomain["Today Cockpit Domain"]
    TeamDomain["Team & Payroll Domain"]
    CatalogDomain["Catalog Domain"]
  end

  subgraph Infra_Layer ["Data & Async Infrastructure"]
    Outbox["Transactional Outbox Publisher"]
    BullMQ["BullMQ Worker (Queue Consumer)"]
    Redis["Upstash Redis Cluster"]
    DBMaster["Neon PostgreSQL (Primary Master)"]
    DBReplica["Neon PostgreSQL (Read Replica)"]
  end

  Browser --> Middleware
  Tablet --> Middleware
  Mobile --> Middleware
  Middleware --> AppRouter
  AppRouter --> ServerActions
  ServerActions --> Domain_Monolith
  Domain_Monolith --> DBMaster
  Domain_Monolith --> DBReplica
  Domain_Monolith --> Outbox
  Outbox --> Redis
  Redis --> BullMQ
  BullMQ --> Domain_Monolith
```

---

## 4. Comprehensive 15-Domain Architecture (HLD & LLD)

---

### 4.1 Domain 1: Scheduling OS (`src/domains/scheduling/`)

#### Purpose
Manages time, space, professional availability, calendar rendering, conflict matrix evaluation, waitlists, and floor session lifecycles.

#### Services Inventory (18 Services)
- `appointment.service.ts`: Core appointment lifecycle management (12 primary operations).
- `appointment-state-machine.ts`: FSM enforcing valid state transitions.
- `appointment-context.service.ts`: Context resolution for calendar slots.
- `appointment-series.service.ts`: Recurring appointment series generation.
- `availability.service.ts`: Shift and working hour availability checking.
- `auto-rebook.service.ts`: Automated rebooking triggers.
- `calendar-engine.service.ts`: Optimized calendar grid generation.
- `conflict.service.ts`: Concurrent slot and room conflict detection.
- `express-booking.service.ts`: Rapid single-click booking handler.
- `gap-analysis.service.ts`: Identifies unbooked gaps between appointments.
- `rebook-prediction.service.ts`: Machine learning prediction for guest return windows.
- `reminder.service.ts` & `reminder.handlers.ts`: Scheduled appointment reminders.
- `resource-availability.service.ts`: Room and equipment constraint locks.
- `scheduling-integrity.service.ts`: Audit verification for schedule health.
- `scheduling-optimizer.service.ts`: Slot optimization engine.
- `waitlist.service.ts` & `waitlist-matching.service.ts`: Automated waitlist matching.

#### Appointment Lifecycle State Machine Diagram
```mermaid
stateDiagram-v2
  [*] --> pending_deposit
  pending_deposit --> booked : Deposit Paid
  [*] --> booked : Direct Booked
  booked --> confirmed : Guest Confirmed
  confirmed --> checked_in : Arrived at Salon
  checked_in --> in_service : Professional Started Service
  in_service --> processing : Timed Chemical/Color Application
  processing --> finishing : Final Wash / Blowdry / Styling
  finishing --> service_complete : Treatment Finished
  service_complete --> checkout_pending : Invoice Generated
  checkout_pending --> checked_out : Payment Received
  checked_out --> closed : Daily Settlement Completed

  booked --> cancelled : Cancelled
  confirmed --> no_show : No Show
  cancelled --> [*]
  no_show --> [*]
  closed --> [*]
```

#### ServiceSession Floor State Machine Diagram
```mermaid
stateDiagram-v2
  [*] --> pending
  pending --> consultation : Greet & Analyze
  consultation --> preparation : Patch Test & Setup
  preparation --> execution : Primary Treatment
  execution --> processing : Timed Processing
  processing --> finishing : Styling & Polish
  finishing --> completed : Completed
  completed --> [*]
```

---

### 4.2 Domain 2: Revenue & Financial OS (`src/domains/revenue/`)

#### Purpose
Manages transaction calculations, GST compliance, checkout finalization, payment gateway settlement, gift vouchers, and staff commission calculations.

#### Services Inventory (13 Services & Engines)
- `checkout.service.ts`: Core 12-stage pricing and checkout pipeline.
- `checkout-events.service.ts`: Events dispatched post-checkout.
- `commission.engine.ts`: Calculates tier-based staff commissions.
- `gift-card-checkout.service.ts` & `gift-card.service.ts`: Gift voucher issuance and redemptions.
- `invoice.service.ts`: Invoice generation and PDF receipts.
- `ledger.service.ts`: Immutable accounting journal entry ledger.
- `payment.service.ts`: Payment processing integration.
- `payroll-export.service.ts`: Exporting staff payroll data.
- `refund.service.ts`: Processing partial and full refunds.
- `reversal.engine.ts`: Transaction reversal logic.
- `self-checkout.service.ts`: Client portal checkout handler.
- `sequence.service.ts`: Sequential invoice number generation (`INV-YYYY-XXXX`).
- `settlement.service.ts`: End-of-day register closure and cash count settlement.

#### 12-Stage Pricing & Tax Pipeline Architecture
```mermaid
flowchart TD
  1[1. Load Cart Items & Services] --> 2[2. Apply Base Catalog Prices]
  2 --> 3[3. Apply Member Entitlement Discounts]
  3 --> 4[4. Apply Automatic Promotions]
  4 --> 5[5. Apply Coupon Adjustments]
  5 --> 6[6. Apply Manual Staff Discounts]
  6 --> 7[7. Apply Item Price Overrides]
  7 --> 8{8. Policy Governance Check}
  8 -- Policy Violated --> 9[9. Request Manager Approval Token]
  9 -- Approved --> 10[10. Tax Engine - GST Calculation]
  8 -- Compliant --> 10
  10 --> 11[11. Calculate Staff Commissions]
  11 --> 12[12. Finalize Ledger & Emit Invoice Event]
```

---

### 4.3 Domain 3: Guest Relationship OS (`src/domains/guest/`)

#### Purpose
Replaces static CRM tables with a dynamic relationship engine that manages guest profiles, RFCL health scoring, care plans, treatment memories, and journey tracking.

#### Services Inventory (14 Services)
- `customer.service.ts`: Primary guest CRUD operations.
- `health-scoring.service.ts` & `health.service.ts`: 90-point RFCL health calculation.
- `journey.service.ts`, `journey-health.service.ts`, & `journey-contracts.ts`: Guest journey mapping.
- `care-plan.service.ts`: Custom post-treatment care plans.
- `client-portal.service.ts`: Guest self-service portal backend.
- `guest-context.service.ts`: Aggregates guest notes, formulas, and history.
- `intelligence.service.ts`: Guest-level predictive analytics.
- `memory.service.ts`: Treatment memories and preferences.
- `rebooking.service.ts`: Rebooking prompt generation.
- `timeline.service.ts`: Chronological interaction feed.
- `workspace-aggregator.service.ts`: Multi-location guest profile synthesis.

#### RFCL Health Scoring Matrix Diagram

$$\text{HealthScore} = \text{Recency (35)} + \text{Frequency (20)} + \text{Commitment (15)} + \text{LTV (20)}$$

```mermaid
graph LR
  subgraph RFCL_Dimensions ["RFCL 90-Point Health Engine"]
    R["Recency (Max 35pt)<br/>≤30d: 35 | ≤60d: 20 | ≤90d: 5"]
    F["Frequency (Max 20pt)<br/>Gap ≤28d: 20 | ≤56d: 10"]
    C["Commitment (Max 15pt)<br/>Active Membership/Package: +15"]
    L["LTV (Max 20pt)<br/>>₹50k: 20 | >₹20k: 15 | >₹10k: 5"]
  end

  RFCL_Dimensions --> Calculate{Sum Score}
  Calculate -->|≥75 Points| Healthy["HEALTHY / VIP"]
  Calculate -->|30 - 74 Points| Watch["WATCH / AT RISK"]
  Calculate -->|<10 Points| Lost["LOST / CHURNED"]
```

---

### 4.4 Domain 4: Intelligence & APEX Brain (`src/domains/intelligence/`)

#### Purpose
Functioning as the AI co-pilot, the Intelligence domain contains 13 specialized engines that evaluate telemetry signals, rank leverage opportunities, and execute actions via the Trust Ladder.

#### Intelligence Engines Inventory (13 Engines & Services)
- `owner-intelligence.service.ts`: Primary APEX orchestrator (31KB engine).
- `ai.service.ts`: OpenAI GPT-4o integration for guest summaries & embeddings.
- `business-coach.service.ts`: Provides daily executive advice.
- `capacity-intelligence.service.ts`: Analyzes floor utilization.
- `demand-engine.service.ts`: Projects upcoming appointment demand.
- `experiment-engine.service.ts`: Runs A/B pricing & campaign experiments.
- `growth-engine.service.ts`: Identifies revenue expansion opportunities.
- `guest-return-evaluator.service.ts`: Evaluates guest retention likelihood.
- `operational-excellence.service.ts`: Audits floor efficiency.
- `retention-intelligence.service.ts`: Churn risk detection engine.
- `revenue-intelligence.service.ts`: Revenue pace and margin analysis.
- `risk-engine.service.ts`: Financial and operational risk detection.
- `signal-engine.service.ts`: Aggregates signals across all domain engines.

#### APEX 5-Layer Pipeline Diagram
```mermaid
flowchart LR
  subgraph L1 ["1. Signals"]
    CapacitySignal
    RevenueSignal
    RetentionSignal
    InventorySignal
    StaffSignal
  end

  subgraph L2 ["2. Context"]
    AssembleContext[Business Context & Telemetry]
  end

  subgraph L3 ["3. Decision"]
    EvaluateRules{Evaluate 20 Decision Rules}
  end

  subgraph L4 ["4. Ranking"]
    LeverageScore["LeverageScore = (Impact x Confidence) / Effort"]
  end

  subgraph L5 ["5. Trust Ladder"]
    Level0[Inform]
    Level1[Recommend]
    Level2[Prepare]
    Level3[Auto-Execute]
  end

  L1 --> AssembleContext
  AssembleContext --> EvaluateRules
  EvaluateRules --> LeverageScore
  LeverageScore --> L5
```

---

### 4.5 Domain 5: Today Command Center (`src/domains/today/`)

#### Purpose
Drives the main cockpit interface for salon owners, utilizing 5 isolated zones to guarantee resilience against subsystem failures.

#### Services Inventory (6 Services)
- `today-orchestrator.service.ts`: Coordinates zone data assembly.
- `today-floor.service.ts`: Renders live appointment floor grid.
- `today-mission.service.ts`: Calculates "The One Thing" priority algorithm.
- `today-moments.service.ts`: Feeds real-time event stream.
- `today-pulse.service.ts`: Calculates 5 core revenue & capacity KPIs.
- `today-whisper.service.ts`: Generates context-aware micro-insights.

#### Fault Isolation Zone Diagram
```mermaid
graph TD
  Shell[Owner Today Shell] --> Z1[Zone 1: Pulse KPIs]
  Shell --> Z2[Zone 2: Mission 'The One Thing']
  Shell --> Z3[Zone 3: Live Floor Grid]
  Shell --> Z4[Zone 4: Event Moments]
  Shell --> Z5[Zone 5: Opportunities]

  subgraph Isolation ["Try/Catch Isolation Architecture"]
    Z1 -.->|Fails| Fallback1[Render KPI Skeleton]
    Z2 -.->|Fails| Fallback2[Render Secondary Mission]
    Z3 -.->|Fails| Fallback3[Render Cached Grid]
  end
```

---

### 4.6 Remaining Domain Inventory Summary

#### Domain 6: Team & Performance (`src/domains/team/`)
- Services: `team.service.ts`, `invitation.service.ts`, `provider-context.service.ts`, `staff-intelligence.service.ts`, `staff-pin.service.ts`, `utilization.service.ts`.
- Functions: Staff onboardings, PIN authentications, utilization metrics, timesheet tracking, and payroll calculations.

#### Domain 7: Service & Product Catalog (`src/domains/catalog/`)
- Services: `service.service.ts`, `product.service.ts`, `membership.service.ts`, `package.service.ts`, `gift-card.service.ts`, `membership-renewal.service.ts`, `gift-card-purchase.service.ts`.
- Functions: Catalog item definitions, pricing tiers, package bundling, and recurring membership rules.

#### Domain 8: Automation Engine (`src/domains/automation/`)
- Services: `automation-orchestrator.service.ts`, `flow-engine.service.ts`.
- Functions: Trigger-action automation execution, policy checks, and scheduled workflows.

#### Domain 9: Inventory OS (`src/domains/inventory/`)
- Services: Stock level management, purchase orders (`PurchaseOrder`), treatment formulas (`TreatmentFormula`), and immutable movement ledgers (`StockMovement`).

#### Domains 10–15: Integrations, Loyalty, Operations, Sales, Customers, Communication
- Functions: Third-party webhooks, loyalty point balances, operations management, sales feeds, and outbound SMS/WhatsApp notification dispatchers.

---

## 5. Transactional Event Outbox Architecture

### 5.1 Outbox Execution Sequence Diagram

```mermaid
sequenceDiagram
  autonumber
  actor Staff as Salon Staff / Client
  participant Action as Server Action
  participant Service as Domain Service
  participant DB as Neon PostgreSQL (Master)
  participant Worker as BullMQ / Redis Worker
  participant Handler as Domain Event Listener

  Staff->>Action: Submit Checkout / Booking
  Action->>Service: Execute Business Operation
  Service->>DB: Begin Atomic Transaction (tx)
  Service->>DB: Write Business Records (Invoice, Payment, Visit)
  Service->>DB: Write DomainEvent Record (Status = 'pending')
  DB-->>Service: Commit Transaction Success
  Service-->>Action: Return Operation Result
  Action-->>Staff: Render UI Feedback

  par Asynchronous Outbox Dispatch
    DB->>Worker: Poll Pending Outbox Events
    Worker->>Handler: Invoke Domain Listener
    Handler->>DB: Execute Side Effect (Recalculate RFCL / Projections)
    Handler->>DB: Update DomainEvent Status = 'processed'
  end
```

---

### 5.2 Key Domain Event Taxonomy Table (Selection of 91 Events)

| Event Name | Domain | Trigger Condition | Downstream Event Handler |
|---|---|---|---|
| `appointment.booked` | `scheduling` | New appointment created | Reserves professional time & sends confirmation |
| `appointment.checked_in` | `scheduling` | Guest arrives at salon | Updates floor grid & alerts professional |
| `appointment.completed` | `scheduling` | Service session finishes | Triggers OpenAI guest summary generation |
| `invoice.finalized` | `revenue` | Checkout payment completed | Recalculates guest RFCL health score & LTV |
| `customer.health_changed` | `guest` | Guest RFCL score updates | Evaluates churn risk in APEX intelligence |
| `inventory.low_stock` | `inventory` | Stock dips below threshold | Generates purchase order recommendation |
| `staff.lockout_triggered` | `identity` | 3 failed PIN attempts | Notifies salon manager & logs security audit |

---

## 6. Security, Tenant Isolation & Capability RBAC Engine

### 6.1 Capability-Based Authorization Flow

Capabilities follow the strict format `{domain}.{entity}.{action}` (e.g., `revenue.discount.apply_custom`).

```mermaid
graph LR
  UserRequest[User Operation] --> AuthCheck{Session Authenticated?}
  AuthCheck -- No --> Reject401[401 Unauthorized]
  AuthCheck -- Yes --> Membership[UserWorkspaceMembership]
  Membership --> Role[Assigned Role]
  Role --> CapMatrix[RoleCapability Matrix]
  CapMatrix --> HasCapability{Capability Granted?}
  HasCapability -- Yes --> ExecuteAction[Execute Server Action]
  HasCapability -- No --> ManagerApproval{Valid Approval Token Present?}
  ManagerApproval -- Yes --> ExecuteAction
  ManagerApproval -- No --> OpenApprovalModal[Prompt Manager PIN Approval Modal]
```

---

## 7. Master UI Route & Server Action Execution Matrix

| Web Route | Render Component | Primary UI Actions / Buttons | Server Action / Engine Invoked | Primary Business Outcome |
|---|---|---|---|---|
| `/today` | `OwnerTodayShell` | "The One Thing" Action CTA | `executePreparedAction()` | Resolves top daily business vulnerability |
| `/today` | `PulseZone` | Period Selector (Today/Week/Month) | `getPulseMetricsAction()` | Computes real-time revenue & capacity KPIs |
| `/calendar` | `CalendarView` | "+ New Appointment" | `createAppointmentAction()` | Validates conflict matrix & reserves time slot |
| `/calendar` | `QuickWalkInSheet` | "Confirm Walk-In" | `createWalkInAppointmentAction()` | Instantly assigns available team member & service |
| `/calendar` | `AddToWaitlistSheet` | "Add to Waitlist" | `addToWaitlistAction()` | Records waitlist entry for automated matching |
| `/customers` | `CustomerProfileView` | "Create Guest" Modal | `createCustomerAction()` | Creates guest profile & initializes RFCL health score |
| `/customers` | `CustomerAssetsView` | "Issue Membership" | `purchaseEntitlementAction()` | Grants recurring entitlement ledger balance |
| `/sales` | `SalesListView` | "New Sale / Checkout" | `calculateCheckoutIntelligenceAction()` | Initiates 12-stage pricing & tax calculation |
| `/sales` | `PosPaymentPanel` | "Pay & Finalize Invoice" | `finalizeInvoiceAction()` | Commits financial ledger & decrements stock |
| `/catalog` | `ServiceCatalogView` | "Add Service" Form | `createServiceAction()` | Configures pricing, duration & resource links |
| `/operations` | `TeamManagementView` | "Add Professional" | `createTeamMemberAction()` | Onboards team member & maps role capabilities |
| `/operations` | `InventoryView` | "Log Stock Movement" | `createStockMovementAction()` | Writes immutable inventory audit ledger |
| `/insights` | `InsightsView` | "Export Report" | `generateReportAction()` | Queries read replica `db.$replica()` for analytics |
| `/settings` | `RoleEditor` | "Save Capabilities" | `updateRoleAction()` | Updates role-capability matrix mappings |

---

## 8. Complete Database Schema Entity Relationship Model

```mermaid
erDiagram
  Workspace ||--o{ UserWorkspaceMembership : owns
  Workspace ||--o{ TeamMember : employs
  Workspace ||--o{ Customer : serves
  Workspace ||--o{ Service : offers
  Workspace ||--o{ Appointment : schedules
  Workspace ||--o{ Invoice : bills

  UserWorkspaceMembership ||--|| Role : assigns
  Role ||--o{ RoleCapability : grants
  RoleCapability ||--|| Capability : references

  Customer ||--o{ CustomerEntitlement : holds
  Customer ||--o{ RelationshipMemory : remembers
  Appointment ||--o{ Invoice : generates
  Invoice ||--o{ Payment : settles
  Invoice ||--o{ CommissionLedger : credits
  Service ||--o{ AppointmentService : renders
```

---

## 9. Operational Runbooks & SLA SLA Guarantees

### 9.1 System SLAs
- **POS Checkout Latency**: $< 350\text{ ms}$ (p99)
- **Calendar Conflict Validation**: $< 50\text{ ms}$ (p99)
- **Today Cockpit Render Time**: $< 200\text{ ms}$ (p95)

### 9.2 Financial Ledger Recovery Runbook
If an invoice write succeeds but a network interruption prevents the event outbox worker from updating downstream customer health scores, the system automatically recovers via `scheduling-integrity.service.ts`:
1. The cron job runs every hour to query `DomainEvent` records where `status = 'pending'` and `createdAt < NOW() - 15 minutes`.
2. The worker re-enqueues the event payload into BullMQ with an idempotency key to prevent double-counting.

---
*End of Master Architecture Specification — AdoreU Platform v2.1.0 Complete Audit*
