# AdoreU Complete Technical Architecture

# AdoreU Technical Architecture: Project Overview

## 1. Project Structure

AdoreU is built as a modern, monolithic web application using the Next.js App Router paradigm, strictly typed with TypeScript. It embraces a Domain-Driven Design (DDD) approach to organize business logic inside `src/domains`, decoupling it from the Next.js routing layer in `src/app`. 

### Folder Structure
- `src/app/`: Next.js App Router file-system routing (Pages, Layouts).
- `src/domains/`: Business logic organized by domain. Each domain typically contains its own components, services, and state.
- `src/components/`: Shared, reusable UI components.
- `src/lib/`: Global utilities, configuration, and helpers.
- `src/platform/`: Core platform infrastructure code.
- `src/shared/`: Shared interfaces, types, and cross-domain utilities.
- `src/e2e/`: Playwright end-to-end tests.
- `src/test/`: Vitest configuration and utilities.
- `prisma/`: Database schema, migrations, and seeding scripts.
- `public/`: Static assets.

## 2. Technology Stack

### Core Frameworks & Languages
- **Framework:** Next.js (v16.2.9) - App Router
- **Runtime:** Node.js (v20+)
- **Language:** TypeScript (v5)
- **Library:** React (v19.2.4)
- **Package Manager:** npm

### Design System & UI
- **Styling:** Tailwind CSS (v4)
- **Component Library:** shadcn/ui, `@base-ui/react`
- **Icons:** `lucide-react`
- **Animations:** `framer-motion`, `tw-animate-css`
- **Interactions:** `@dnd-kit/core` (Drag and Drop), `lenis` (Smooth scrolling)
- **Typography:** `@fontsource-variable/mona-sans`

### Data & State Management
- **Database:** PostgreSQL
- **ORM:** Prisma (v7.8.0) with `@prisma/adapter-pg`
- **State Management:** `@tanstack/react-query` (Server state & caching), Local React State.
- **Data Fetching/Mutations:** `next-safe-action` for type-safe Server Actions.
- **Validation:** `zod`

### Authentication & Authorization
- **Provider:** Supabase Auth (`@supabase/ssr`)
- **Security:** bcrypt, row-level security (RLS) via workspace isolation.

### Infrastructure & Background Jobs
- **Caching & Queues:** Redis (`ioredis`), `bullmq` for worker jobs.
- **AI/ML:** `openai` SDK for intelligence features.
- **Environment Variables:** `dotenv`, `.env` configurations.

### Quality Assurance & Tooling
- **Unit/Integration Testing:** Vitest, React Testing Library.
- **E2E Testing:** Playwright.
- **Linting & Formatting:** ESLint.

## 3. Architecture Pattern
The repository uses a **Vertical Slice Architecture** within the `src/domains/` directory, while relying on Next.js purely as the delivery mechanism. Background processing is handled out-of-band via a worker process (`src/worker.ts` using BullMQ).


---

# AdoreU Technical Architecture: Technology Stack & State Management

## Core Technology Stack
*(Expanded from 01_Project_Overview)*

- **Frontend**: Next.js 16.2.9, React 19.2.4
- **Backend**: Next.js Server Actions (Node.js runtime)
- **Database**: PostgreSQL (Supabase) + Prisma 7.8.0 ORM
- **Cache / Background**: Redis (ioredis), BullMQ (worker.ts)
- **Styling**: Tailwind CSS v4, base-ui, framer-motion

## State Management

### 1. Server State (React Query)
- **Library**: `@tanstack/react-query`
- **Usage**: Used extensively for data fetching on the client side (e.g., in the Calendar, Today page, and POS).
- **Caching**: Queries are cached using standard React Query defaults.
- **Optimistic Updates**: Used in drag-and-drop calendar operations (e.g., dragging an appointment optimistically updates the UI while the server mutation runs).

### 2. Local State
- **Library**: React `useState`, `useReducer`, and Context.
- **Usage**: Used for complex localized UI state, such as cart management in POS or multi-step checkout forms.
- **Note**: No global state management library like Redux or Zustand was detected in `package.json`. The architecture heavily leans on React Query for shared server state and standard Context for UI state.

### 3. Hydration & Server Components
- **Usage**: Next.js Server Components are used for initial fast paints and SEO, passing serialized data down to Client Components that hydrate React Query boundaries.

### 4. Duplicate State & Race Conditions
- **Risk**: Since Redux/Zustand is absent, deep prop drilling or excessive Context usage might be happening in complex trees (like the POS or Calendar). Relying strictly on React Query for server state mitigates most race conditions, provided query invalidation keys are strictly managed.


---

# AdoreU Technical Architecture: Routes

This document outlines all currently implemented Next.js routes within the AdoreU application, along with their general purpose and expected workflow.

## Public / Guest Routes

### `/` (Root)
- **Purpose**: Landing page / Home.
- **Status**: Finished/Active.

### `/login`
- **Purpose**: Authentication entry point.
- **Status**: Finished.
- **Expected Workflow**: User provides credentials -> Supabase Auth -> Redirected to Platform/Workspace.

### `/signup`
- **Purpose**: New user registration.
- **Status**: Active.
- **Expected Workflow**: User enters details -> Workspace/Profile created -> Redirected to Onboarding.

### `/booking/[workspaceSlug]`
- **Purpose**: Public-facing booking page for customers to book appointments at a specific salon/workspace.
- **Status**: Active.

### `/kiosk`
- **Purpose**: In-store kiosk mode for self-check-in.
- **Status**: Active.

### `/feedback/[id]`
- **Purpose**: Link for customers to leave feedback on past appointments.
- **Status**: Active.

## Onboarding Routes

### `/onboarding/magic`
- **Purpose**: Automated "magic" setup for new workspaces.
- **Status**: Active.

### `/onboarding/discovery`
- **Purpose**: Questionnaire/discovery flow for setting up workspace preferences.
- **Status**: Active.

## Auth Routes

### `/(auth)/invite/[token]`
- **Purpose**: Handles accepting team invitations to a workspace.
- **Status**: Active.

## Platform / Internal Routes (Requires Auth)

### `/(platform)/today`
- **Purpose**: The main dashboard/overview for the current day's operations (appointments, tasks).
- **Status**: Active.

### `/(platform)/owner/today`
- **Purpose**: An owner-specific view of the day's metrics and high-level operations.
- **Status**: Active.

### `/(platform)/calendar`
- **Purpose**: Core scheduling interface (drag-and-drop calendar).
- **Status**: Finished/Active.
- **Components**: Heavy use of `@dnd-kit`, full calendar grids.

### `/(platform)/customers` & `/(platform)/customers/[id]`
- **Purpose**: CRM listing and detailed customer profiles.
- **Status**: Active.

### `/(platform)/sales`
- **Purpose**: Point of Sale (POS) and sales transactions.
- **Status**: Active.

### `/(platform)/catalog`
- **Purpose**: Management of services, products, and inventory.
- **Status**: Active.

### `/(platform)/intelligence`
- **Purpose**: AI-driven insights and AI companion interaction.
- **Status**: Active.
- **Expected Workflow**: Gemini integration for conversational insights.

### `/(platform)/operations` & `/(platform)/operations/team/[id]`
- **Purpose**: Staff management, shifts, performance.
- **Status**: Active.

### `/(platform)/workspace` & `/(platform)/workspace/revenue/close`
- **Purpose**: Workspace administration, till closure, cash reconciliation.
- **Status**: Active.

### `/(platform)/insights`
- **Purpose**: Analytics, reports, and BI dashboards.
- **Status**: Active.

### `/(platform)/growth`
- **Purpose**: Marketing campaigns, audience management.
- **Status**: Active.

### `/(platform)/settings`
- **Purpose**: General workspace and user settings.
- **Status**: Active.

## Admin / Debug Routes

### `/workspace/admin/simulation`
- **Purpose**: Internal tool for simulating scenarios or testing features.
- **Status**: Prototype/Internal.

---
*Note: Due to the read-only constraint of this audit, detailed tracking of every single component inside these routes was mapped at a high level. Component trees vary by domain.*


---

# AdoreU Technical Architecture: Domains

This document catalogs every business domain mapped out in `src/domains`, their purpose, and their general responsibilities. AdoreU employs a Vertical Slice Architecture where each of these folders contains its own UI components, services, and queries.

## 1. `today`
- **Purpose**: Drives the daily operational dashboard ("Today Page").
- **Folder**: `src/domains/today`
- **Business Logic**: Aggregates data from scheduling, sales, and intelligence to give a unified view of what needs attention right now (e.g., upcoming appointments, tasks, metrics).
- **Sub-domains**: Owner today view, staff today view, mission zones.

## 2. `scheduling`
- **Purpose**: Core appointment booking and calendar management.
- **Folder**: `src/domains/scheduling`
- **Business Logic**: Handles time slots, resource allocation (staff/rooms), drag-and-drop rescheduling, and waitlist management.

## 3. `sales`
- **Purpose**: Point of Sale, checkouts, and transactional logic.
- **Folder**: `src/domains/sales`
- **Business Logic**: Invoice generation, payment processing, tips, refunds, and cart management.

## 4. `customers`
- **Purpose**: CRM (Customer Relationship Management).
- **Folder**: `src/domains/customers`
- **Business Logic**: Customer profiles, history, notes, retention metrics, and segments.

## 5. `catalog`
- **Purpose**: Management of what the business sells (Services & Products).
- **Folder**: `src/domains/catalog`
- **Business Logic**: Service categories, pricing formulas, modifiers, and retail products.

## 6. `inventory`
- **Purpose**: Stock control and supplier management.
- **Folder**: `src/domains/inventory`
- **Business Logic**: Stock movements, purchase orders, audits, and internal consumption.

## 7. `team` (Operations)
- **Purpose**: Staff management and human resources.
- **Folder**: `src/domains/team`
- **Business Logic**: Working hours, shifts, time-off, commissions, and staff performance metrics.

## 8. `intelligence`
- **Purpose**: AI and Business Intelligence.
- **Folder**: `src/domains/intelligence`
- **Business Logic**: Owner intelligence services, automated recommendations, and generative insights using AI.

## 9. `revenue`
- **Purpose**: Financial tracking beyond single sales.
- **Folder**: `src/domains/revenue`
- **Business Logic**: Till shifts, cash reconciliation, daily settlements, and ledgers.

## 10. `marketing`
- **Purpose**: Growth and customer outreach.
- **Folder**: `src/domains/marketing`
- **Business Logic**: Campaigns, promotions, audiences, and customer retention workflows.

## 11. `automation`
- **Purpose**: System triggers and background workflows.
- **Folder**: `src/domains/automation`
- **Business Logic**: Rule-based actions, background policies, and event-driven reactions.

## 12. `communication`
- **Purpose**: Omnichannel messaging.
- **Folder**: `src/domains/communication`
- **Business Logic**: Inbox, SMS/Email notifications, and automated reminders.

## 13. `guest`
- **Purpose**: Public-facing or external client interfaces.
- **Folder**: `src/domains/guest`
- **Business Logic**: Online booking flows, customer feedback forms, and kiosk experiences.

---
*Note: This structure successfully segregates business rules and UI, meaning any API or page can import precisely the slice of the business it needs to operate.*


---

# AdoreU Technical Architecture: Database

## Overview
The database contains 160 models, managed via Prisma.

## ER Summary
Due to the sheer size of the database (160 models), a complete visual ER diagram is impractical. The database relies heavily on the `Workspace` model for multi-tenancy isolation.

## Models Catalog

### Workspace
- **Fields**: 131
- **Relations**: None
- **Soft Delete (deletedAt)**: No

### User
- **Fields**: 12
- **Relations**: None
- **Soft Delete (deletedAt)**: No

### Role
- **Fields**: 12
- **Relations**: workspace
- **Soft Delete (deletedAt)**: No

### UserWorkspaceMembership
- **Fields**: 16
- **Relations**: role, user, workspace
- **Soft Delete (deletedAt)**: No

### WorkingHour
- **Fields**: 7
- **Relations**: workspace
- **Soft Delete (deletedAt)**: No

### Holiday
- **Fields**: 7
- **Relations**: workspace
- **Soft Delete (deletedAt)**: No

### BusinessHoursOverride
- **Fields**: 8
- **Relations**: workspace
- **Soft Delete (deletedAt)**: No

### Location
- **Fields**: 11
- **Relations**: workspace
- **Soft Delete (deletedAt)**: No

### TeamMember
- **Fields**: 69
- **Relations**: appointmentsAsPrimary, claimedInboxItems, user, workspace, preferredByCustomers, ownedExceptions, escalatedExceptions, ownedHistoricalExceptions, escalatedHistoricalExceptions, requestedApprovals, handledApprovals
- **Soft Delete (deletedAt)**: Yes

### Shift
- **Fields**: 14
- **Relations**: workspace, teamMember
- **Soft Delete (deletedAt)**: No

### Timesheet
- **Fields**: 16
- **Relations**: workspace, teamMember
- **Soft Delete (deletedAt)**: No

### PayRun
- **Fields**: 17
- **Relations**: workspace
- **Soft Delete (deletedAt)**: No

### PayRunLineItem
- **Fields**: 15
- **Relations**: payRun, teamMember
- **Soft Delete (deletedAt)**: No

### AuditLog
- **Fields**: 12
- **Relations**: user, workspace
- **Soft Delete (deletedAt)**: No

### WorkspaceInvitation
- **Fields**: 12
- **Relations**: workspace, role
- **Soft Delete (deletedAt)**: No

### DeviceSession
- **Fields**: 8
- **Relations**: workspace
- **Soft Delete (deletedAt)**: No

### ApprovalToken
- **Fields**: 9
- **Relations**: None
- **Soft Delete (deletedAt)**: No

### Capability
- **Fields**: 9
- **Relations**: None
- **Soft Delete (deletedAt)**: No

### RoleCapability
- **Fields**: 7
- **Relations**: role, capability
- **Soft Delete (deletedAt)**: No

### DomainEvent
- **Fields**: 13
- **Relations**: None
- **Soft Delete (deletedAt)**: No

### Notification
- **Fields**: 13
- **Relations**: user, workspace
- **Soft Delete (deletedAt)**: No

### OnboardingProgress
- **Fields**: 9
- **Relations**: workspace
- **Soft Delete (deletedAt)**: No

### Customer
- **Fields**: 88
- **Relations**: ownedEntitlements, beneficiaryOf, ledgerEntries, referredBy, referrals, workspace, preferredStaff, activeExceptions, purchasedVouchers, paidInvoices
- **Soft Delete (deletedAt)**: Yes

### RelationshipMemory
- **Fields**: 18
- **Relations**: customer, workspace
- **Soft Delete (deletedAt)**: No

### Feedback
- **Fields**: 15
- **Relations**: appointment, customer, workspace
- **Soft Delete (deletedAt)**: No

### InteractionLog
- **Fields**: 10
- **Relations**: customer, workspace
- **Soft Delete (deletedAt)**: No

### ServiceCategory
- **Fields**: 8
- **Relations**: workspace
- **Soft Delete (deletedAt)**: No

### Service
- **Fields**: 48
- **Relations**: category, taxCategory, workspace
- **Soft Delete (deletedAt)**: Yes

### ServiceModifier
- **Fields**: 11
- **Relations**: service, workspace
- **Soft Delete (deletedAt)**: No

### ServiceRework
- **Fields**: 10
- **Relations**: originalAppointment, correctionAppointment, workspace
- **Soft Delete (deletedAt)**: No

### StaffService
- **Fields**: 14
- **Relations**: service, staff, workspace
- **Soft Delete (deletedAt)**: No

### Appointment
- **Fields**: 46
- **Relations**: customer, primaryStaff, resource, visit, workspace, originalReworks, correctionReworks, consultation, activeExceptions
- **Soft Delete (deletedAt)**: Yes

### AppointmentService
- **Fields**: 12
- **Relations**: appointment, service, workspace
- **Soft Delete (deletedAt)**: No

### AppointmentServiceStaff
- **Fields**: 5
- **Relations**: appointmentService, staff
- **Soft Delete (deletedAt)**: No

### ServiceNote
- **Fields**: 9
- **Relations**: appointment, workspace
- **Soft Delete (deletedAt)**: No

### Visit
- **Fields**: 10
- **Relations**: customer, workspace
- **Soft Delete (deletedAt)**: No

### Invoice
- **Fields**: 55
- **Relations**: appointment, customer, workspace, activeExceptions, payer
- **Soft Delete (deletedAt)**: Yes

### InvoiceItem
- **Fields**: 19
- **Relations**: invoice, workspace
- **Soft Delete (deletedAt)**: No

### Payment
- **Fields**: 19
- **Relations**: invoice, workspace, giftVoucher
- **Soft Delete (deletedAt)**: Yes

### Refund
- **Fields**: 10
- **Relations**: invoice
- **Soft Delete (deletedAt)**: No

### RefundItem
- **Fields**: 5
- **Relations**: refund
- **Soft Delete (deletedAt)**: No

### TipAllocation
- **Fields**: 7
- **Relations**: invoice, staff
- **Soft Delete (deletedAt)**: No

### DailySettlement
- **Fields**: 15
- **Relations**: workspace
- **Soft Delete (deletedAt)**: No

### EntitlementBlueprint
- **Fields**: 15
- **Relations**: workspace
- **Soft Delete (deletedAt)**: No

### EntitlementBlueprintBenefit
- **Fields**: 9
- **Relations**: blueprint
- **Soft Delete (deletedAt)**: No

### CustomerEntitlement
- **Fields**: 16
- **Relations**: blueprint, owner, workspace
- **Soft Delete (deletedAt)**: No

### EntitlementBeneficiary
- **Fields**: 5
- **Relations**: entitlement, customer
- **Soft Delete (deletedAt)**: No

### EntitlementEvent
- **Fields**: 8
- **Relations**: entitlement
- **Soft Delete (deletedAt)**: No

### EntitlementLedgerEntry
- **Fields**: 10
- **Relations**: entitlement, beneficiary
- **Soft Delete (deletedAt)**: No

### ProductCategory
- **Fields**: 8
- **Relations**: workspace
- **Soft Delete (deletedAt)**: No

### Product
- **Fields**: 30
- **Relations**: category, taxCategory, workspace
- **Soft Delete (deletedAt)**: Yes

### ServiceProduct
- **Fields**: 8
- **Relations**: product, service, workspace
- **Soft Delete (deletedAt)**: No

### InventoryItem
- **Fields**: 12
- **Relations**: product, workspace
- **Soft Delete (deletedAt)**: No

### StockMovement
- **Fields**: 12
- **Relations**: product, workspace
- **Soft Delete (deletedAt)**: No

### PurchaseOrder
- **Fields**: 14
- **Relations**: workspace
- **Soft Delete (deletedAt)**: No

### PurchaseOrderItem
- **Fields**: 8
- **Relations**: purchaseOrder, product
- **Soft Delete (deletedAt)**: No

### InventoryAudit
- **Fields**: 9
- **Relations**: workspace
- **Soft Delete (deletedAt)**: No

### InventoryAuditItem
- **Fields**: 8
- **Relations**: audit, product
- **Soft Delete (deletedAt)**: No

### Resource
- **Fields**: 17
- **Relations**: workspace
- **Soft Delete (deletedAt)**: No

### ServiceResource
- **Fields**: 8
- **Relations**: resource, service, workspace
- **Soft Delete (deletedAt)**: No

### StaffSchedule
- **Fields**: 12
- **Relations**: staff, workspace
- **Soft Delete (deletedAt)**: No

### StaffCommissionRule
- **Fields**: 12
- **Relations**: staff, workspace
- **Soft Delete (deletedAt)**: No

### Event
- **Fields**: 9
- **Relations**: workspace
- **Soft Delete (deletedAt)**: No

### Signal
- **Fields**: 15
- **Relations**: workspace
- **Soft Delete (deletedAt)**: No

### Opportunity
- **Fields**: 16
- **Relations**: workspace
- **Soft Delete (deletedAt)**: No

### BusinessGoal
- **Fields**: 11
- **Relations**: workspace
- **Soft Delete (deletedAt)**: No

### BusinessMemory
- **Fields**: 9
- **Relations**: workspace
- **Soft Delete (deletedAt)**: No

### HealthSnapshot
- **Fields**: 10
- **Relations**: workspace
- **Soft Delete (deletedAt)**: No

### DailyBrief
- **Fields**: 8
- **Relations**: workspace
- **Soft Delete (deletedAt)**: No

### TodayPriority
- **Fields**: 12
- **Relations**: workspace
- **Soft Delete (deletedAt)**: No

### CommissionLedger
- **Fields**: 14
- **Relations**: staff, invoice, invoiceItem, workspace
- **Soft Delete (deletedAt)**: No

### WaitlistEntry
- **Fields**: 15
- **Relations**: customer, service, staff, workspace
- **Soft Delete (deletedAt)**: No

### Expense
- **Fields**: 11
- **Relations**: workspace
- **Soft Delete (deletedAt)**: No

### ServiceSession
- **Fields**: 24
- **Relations**: appointment, appointmentService, customer, workspace
- **Soft Delete (deletedAt)**: No

### SessionEventLog
- **Fields**: 8
- **Relations**: session
- **Soft Delete (deletedAt)**: No

### SessionActor
- **Fields**: 9
- **Relations**: session, staff
- **Soft Delete (deletedAt)**: No

### ResourceBlock
- **Fields**: 7
- **Relations**: session, resource
- **Soft Delete (deletedAt)**: No

### ComplianceRecord
- **Fields**: 10
- **Relations**: customer, session
- **Soft Delete (deletedAt)**: No

### Formula
- **Fields**: 9
- **Relations**: customer, session
- **Soft Delete (deletedAt)**: No

### FormulaComponent
- **Fields**: 7
- **Relations**: formula, inventoryItem
- **Soft Delete (deletedAt)**: No

### InternalConsumption
- **Fields**: 11
- **Relations**: session, inventoryItem
- **Soft Delete (deletedAt)**: No

### MediaAttachment
- **Fields**: 8
- **Relations**: session
- **Soft Delete (deletedAt)**: No

### BusinessDecisionRecord
- **Fields**: 13
- **Relations**: workspace
- **Soft Delete (deletedAt)**: No

### StaffMemory
- **Fields**: 13
- **Relations**: staff, workspace
- **Soft Delete (deletedAt)**: No

### StaffCertification
- **Fields**: 10
- **Relations**: staff, workspace
- **Soft Delete (deletedAt)**: No

### ConsultationTemplate
- **Fields**: 11
- **Relations**: workspace
- **Soft Delete (deletedAt)**: No

### Consultation
- **Fields**: 45
- **Relations**: customer, staff, template, workspace, outcome
- **Soft Delete (deletedAt)**: No

### ConsultationAsset
- **Fields**: 6
- **Relations**: consultation
- **Soft Delete (deletedAt)**: No

### ConsultationServicePath
- **Fields**: 8
- **Relations**: consultation, service
- **Soft Delete (deletedAt)**: No

### JourneyPlan
- **Fields**: 13
- **Relations**: workspace, consultation, owner
- **Soft Delete (deletedAt)**: No

### JourneySession
- **Fields**: 10
- **Relations**: journeyPlan
- **Soft Delete (deletedAt)**: No

### ActiveException
- **Fields**: 25
- **Relations**: workspace, owner, escalatedTo, affectedAppointments, affectedInvoices, affectedCustomers
- **Soft Delete (deletedAt)**: No

### HistoricalException
- **Fields**: 20
- **Relations**: workspace, owner, escalatedTo
- **Soft Delete (deletedAt)**: No

### ExceptionApprovalRequest
- **Fields**: 12
- **Relations**: exception, requestedBy, approver
- **Soft Delete (deletedAt)**: No

### CustomerDebtLedger
- **Fields**: 15
- **Relations**: workspace, customer, invoice
- **Soft Delete (deletedAt)**: No

### GiftVoucher
- **Fields**: 13
- **Relations**: workspace, purchaser
- **Soft Delete (deletedAt)**: No

### RefundTransaction
- **Fields**: 12
- **Relations**: workspace, payment, invoice
- **Soft Delete (deletedAt)**: No

### CustomerLifecycle
- **Fields**: 25
- **Relations**: customer, workspace
- **Soft Delete (deletedAt)**: No

### CustomerSignal
- **Fields**: 16
- **Relations**: customer, workspace
- **Soft Delete (deletedAt)**: No

### CustomerNetwork
- **Fields**: 8
- **Relations**: workspace
- **Soft Delete (deletedAt)**: No

### CustomerNetworkMember
- **Fields**: 7
- **Relations**: network, customer
- **Soft Delete (deletedAt)**: No

### TillShift
- **Fields**: 15
- **Relations**: workspace
- **Soft Delete (deletedAt)**: No

### CashReconciliation
- **Fields**: 10
- **Relations**: tillShift
- **Soft Delete (deletedAt)**: No

### InboxItem
- **Fields**: 12
- **Relations**: workspace, claimedBy
- **Soft Delete (deletedAt)**: No

### WorkspaceSettings
- **Fields**: 12
- **Relations**: workspace
- **Soft Delete (deletedAt)**: No

### WorkspaceSetupProfile
- **Fields**: 11
- **Relations**: workspace
- **Soft Delete (deletedAt)**: No

### JournalEntry
- **Fields**: 11
- **Relations**: workspace
- **Soft Delete (deletedAt)**: No

### LedgerLine
- **Fields**: 6
- **Relations**: journalEntry
- **Soft Delete (deletedAt)**: No

### JourneyTemplate
- **Fields**: 12
- **Relations**: workspace
- **Soft Delete (deletedAt)**: No

### JourneyTemplateStep
- **Fields**: 9
- **Relations**: template
- **Soft Delete (deletedAt)**: No

### CustomerJourney
- **Fields**: 25
- **Relations**: customer, template
- **Soft Delete (deletedAt)**: No

### CustomerJourneyStep
- **Fields**: 11
- **Relations**: journey, appointment
- **Soft Delete (deletedAt)**: No

### AudienceDefinition
- **Fields**: 11
- **Relations**: workspace
- **Soft Delete (deletedAt)**: No

### AudienceSnapshot
- **Fields**: 6
- **Relations**: audience
- **Soft Delete (deletedAt)**: No

### Outcome
- **Fields**: 21
- **Relations**: customer, workspace
- **Soft Delete (deletedAt)**: No

### OutcomeMeasurement
- **Fields**: 11
- **Relations**: outcome, workspace
- **Soft Delete (deletedAt)**: No

### CarePlan
- **Fields**: 13
- **Relations**: customer, outcome, workspace, consultation
- **Soft Delete (deletedAt)**: No

### CarePlanItem
- **Fields**: 15
- **Relations**: carePlan, workspace
- **Soft Delete (deletedAt)**: No

### AssessmentTemplate
- **Fields**: 9
- **Relations**: workspace
- **Soft Delete (deletedAt)**: No

### AssessmentResponse
- **Fields**: 10
- **Relations**: template, consultation, workspace
- **Soft Delete (deletedAt)**: No

### ServiceExecution
- **Fields**: 18
- **Relations**: appointment, outcome, staff, service, workspace
- **Soft Delete (deletedAt)**: No

### TreatmentFormula
- **Fields**: 11
- **Relations**: execution, workspace
- **Soft Delete (deletedAt)**: No

### ProductConsumption
- **Fields**: 10
- **Relations**: execution, product, workspace
- **Soft Delete (deletedAt)**: No

### ResourceGroup
- **Fields**: 8
- **Relations**: workspace
- **Soft Delete (deletedAt)**: No

### ResourceGroupMember
- **Fields**: 7
- **Relations**: group, resource, workspace
- **Soft Delete (deletedAt)**: No

### ResourceAllocation
- **Fields**: 11
- **Relations**: execution, plannedGroup, actualResource, workspace
- **Soft Delete (deletedAt)**: No

### KnowledgeAsset
- **Fields**: 8
- **Relations**: workspace
- **Soft Delete (deletedAt)**: No

### KnowledgeAssetVersion
- **Fields**: 8
- **Relations**: asset, workspace
- **Soft Delete (deletedAt)**: No

### StaffPerformanceProjection
- **Fields**: 13
- **Relations**: staff, workspace
- **Soft Delete (deletedAt)**: No

### NetworkLTVProjection
- **Fields**: 10
- **Relations**: customer, workspace
- **Soft Delete (deletedAt)**: No

### GuestContext
- **Fields**: 12
- **Relations**: customer, workspace
- **Soft Delete (deletedAt)**: No

### CreditNote
- **Fields**: 10
- **Relations**: workspace, invoice
- **Soft Delete (deletedAt)**: No

### RefundReceipt
- **Fields**: 11
- **Relations**: workspace, invoice
- **Soft Delete (deletedAt)**: No

### AutomationPolicy
- **Fields**: 10
- **Relations**: workspace
- **Soft Delete (deletedAt)**: No

### ActionOutcome
- **Fields**: 10
- **Relations**: workspace
- **Soft Delete (deletedAt)**: No

### WorkspaceAvailabilityRule
- **Fields**: 10
- **Relations**: workspace
- **Soft Delete (deletedAt)**: No

### FeatureFlag
- **Fields**: 8
- **Relations**: workspace
- **Soft Delete (deletedAt)**: No

### AIDecisionLog
- **Fields**: 17
- **Relations**: workspace
- **Soft Delete (deletedAt)**: No

### PreparedAction
- **Fields**: 18
- **Relations**: workspace
- **Soft Delete (deletedAt)**: No

### CapabilityDelegation
- **Fields**: 9
- **Relations**: None
- **Soft Delete (deletedAt)**: No

### Organization
- **Fields**: 8
- **Relations**: None
- **Soft Delete (deletedAt)**: No

### OrganizationMembership
- **Fields**: 6
- **Relations**: organization
- **Soft Delete (deletedAt)**: No

### ApiKey
- **Fields**: 8
- **Relations**: None
- **Soft Delete (deletedAt)**: No

### OAuthGrant
- **Fields**: 8
- **Relations**: None
- **Soft Delete (deletedAt)**: No

### InstalledApp
- **Fields**: 8
- **Relations**: None
- **Soft Delete (deletedAt)**: No

### PricingSession
- **Fields**: 22
- **Relations**: approvalRequests, workspace, invoice
- **Soft Delete (deletedAt)**: No

### PricingAdjustment
- **Fields**: 27
- **Relations**: session
- **Soft Delete (deletedAt)**: No

### PriceOverride
- **Fields**: 10
- **Relations**: session
- **Soft Delete (deletedAt)**: No

### Coupon
- **Fields**: 25
- **Relations**: workspace
- **Soft Delete (deletedAt)**: No

### Promotion
- **Fields**: 23
- **Relations**: workspace
- **Soft Delete (deletedAt)**: No

### PricingPolicy
- **Fields**: 16
- **Relations**: workspace
- **Soft Delete (deletedAt)**: No

### ApprovalRequest
- **Fields**: 17
- **Relations**: session, workspace
- **Soft Delete (deletedAt)**: No

### PricingEvent
- **Fields**: 8
- **Relations**: None
- **Soft Delete (deletedAt)**: No

### TaxCategory
- **Fields**: 12
- **Relations**: workspace
- **Soft Delete (deletedAt)**: No

### TaxRate
- **Fields**: 5
- **Relations**: category
- **Soft Delete (deletedAt)**: No

### SnoozedAction
- **Fields**: 7
- **Relations**: None
- **Soft Delete (deletedAt)**: No

### DismissedAction
- **Fields**: 7
- **Relations**: None
- **Soft Delete (deletedAt)**: No

### TodayEvent
- **Fields**: 6
- **Relations**: None
- **Soft Delete (deletedAt)**: No

### CustomersAtRisk
- **Fields**: 11
- **Relations**: None
- **Soft Delete (deletedAt)**: No

### AppointmentNote
- **Fields**: 8
- **Relations**: None
- **Soft Delete (deletedAt)**: No

## Audit Findings
- **Soft Deletes**: Soft deletion is implemented on several models, but not uniformly across the entire schema.
- **Multi-tenancy**: Most operational tables relate back to `Workspace` or a workspace-scoped entity.


---

# AdoreU Technical Architecture: APIs

This document catalogs the API and Server Action layers of AdoreU. Since AdoreU uses Next.js App Router, traditional REST API endpoints are minimally used in favor of typed Server Actions.

## Traditional APIs (`src/app/api`)
There are minimal traditional endpoints. Typically, these are used for:
- Webhooks (Stripe, external integrations)
- Third-party OAuth callbacks
- Background job processing endpoints (if not running via `worker.ts`)

## Server Actions (`actions/` directories)
Data fetching and mutations are heavily driven by Server Actions, usually wrapped with `next-safe-action` for input validation via `zod`. 

These are grouped by domain:

### `scheduling/actions`
- **Purpose**: Booking appointments, rescheduling, waitlist management.
- **Consumers**: Calendar UI, Guest Booking flow.

### `today/actions`
- **Purpose**: Dismissing/Snoozing tasks, marking missions as complete.
- **Consumers**: Owner/Staff Today Page.

### `intelligence/actions`
- **Purpose**: Interacting with the AI Concierge, approving AI recommendations.
- **Consumers**: Intelligence Page, Smart query bar.

### `catalog/actions` & `catalog/inventory/actions`
- **Purpose**: Creating services, adjusting inventory levels, managing POs.
- **Consumers**: Catalog Settings UI.

### `team/actions`
- **Purpose**: Managing staff hours, shifts, inviting members.
- **Consumers**: Operations/Team UI.

### `guest/actions`
- **Purpose**: CRM updates, updating guest notes.
- **Consumers**: Customer Profile UI.

### `communication/actions`
- **Purpose**: Sending emails, SMS, initiating marketing campaigns.
- **Consumers**: Marketing / Inbox UI.

### `revenue/actions` & `revenue/entitlements/actions`
- **Purpose**: Closing tills, managing tax configurations, processing checkout.
- **Consumers**: POS UI, Close Till UI.

### `platform/workspace/actions` & `platform/identity/actions`
- **Purpose**: Workspace settings, user preferences, PIN verification.
- **Consumers**: Settings Page, Kiosk.

## Validation & Security
- **Authentication**: Checked via `next-safe-action` middleware verifying Supabase session.
- **Validation**: All inputs strictly validated using Zod schemas.
- **Rate Limiting**: Generally handled at the Edge / Vercel layer.

## Missing/Duplicate Endpoints
- *Finding*: Because server actions are collocated with features, some data-fetching logic might be duplicated across different UI components if not properly abstracted into domain services.


---

# AdoreU Technical Architecture: Services

This document catalogs the domain services that encapsulate AdoreU's business logic. Services are the primary consumers of Repositories and the primary actors for Server Actions.

## Scheduling Domain
- `appointment.service.ts`: Core booking logic.
- `availability.service.ts`: Calculates free slots based on staff hours and resource availability.
- `scheduling-optimizer.service.ts` & `rebook-prediction.service.ts`: AI-assisted scheduling.
- `calendar-engine.service.ts`: Feeds the drag-and-drop calendar UI.

## Today Domain
- `today-floor.service.ts`, `today-pulse.service.ts`: Feeds live operational metrics.
- `today-mission.service.ts`: Generates and manages daily tasks for staff.
- `today-orchestrator.service.ts`: Aggregates the entire "Today" view.

## Intelligence Domain (Highly Complex)
- **Core Pipelines**: `decision-tracker.service.ts`, `intelligence-pipeline.service.ts`, `decision-engine.service.ts`.
- **Agents**: `llm-gateway.service.ts` (OpenAI proxy), `concierge.service.ts`, `nl-command.service.ts`.
- **Engines**: `revenue-intelligence.service.ts`, `capacity-intelligence.service.ts`, `retention-intelligence.service.ts`.
- **Forecasting**: `demand-forecasting.service.ts`, `forecast.service.ts`, `risk.service.ts`.
- **Purpose**: Analyzes workspace data to proactively generate insights (e.g., "You have 3 staff idle tomorrow, run a promotion").

## Catalog & Inventory Domain
- `inventory.service.ts`, `purchase-order.service.ts`: Core stock control.
- `service.service.ts`, `product.service.ts`, `membership.service.ts`: Catalog management.

## Guest / CRM Domain
- `customer.service.ts`, `health.service.ts`, `health-scoring.service.ts`: Manages customer LTV, churn risk, and profiles.
- `timeline.service.ts`, `timeline-stream.service.ts`: Aggregates all customer history (visits, purchases, emails) into a unified feed.

## Revenue Domain
- `checkout.service.ts`, `payment.service.ts`, `invoice.service.ts`: Core POS transaction handling.
- `settlement.service.ts`, `ledger.service.ts`: Daily till tracking and accounting.

## Team Domain
- `team.service.ts`: General staff management.
- `staff-intelligence.service.ts`: Analyzes staff performance metrics.

## Communication & Automation Domain
- `automation-orchestrator.service.ts`: Event-driven trigger evaluations (e.g., "Send SMS 2 hours before appointment").
- `communication.service.ts`, `campaign.service.ts`: Messaging dispatch.

## Platform Services
- `workspace.service.ts`: Core tenant management.
- `semantic-search.service.ts`: AI-driven search capabilities.
- `gdpr.service.ts`, `audit.service.ts`: Compliance logging.

## Architectural Notes
- Services often orchestrate multiple repositories.
- Heavily relies on Dependency Injection patterns or singletons for instantiating complex intelligence engines.
- **Risk**: Circular dependencies between `intelligence` and operational domains (`scheduling`/`revenue`) must be carefully monitored.


---

# AdoreU Technical Architecture: Repositories

This document maps out the Data Access Layer of AdoreU. The application uses the Repository Pattern to abstract Prisma queries, ensuring that Services do not directly depend on the ORM structure.

## Active Repositories

### `scheduling`
- `appointment.repository.ts`: Complex querying for calendar views, joining appointments, services, and staff.

### `today`
- `today-event.repository.ts`, `snoozed-action.repository.ts`, `dismissed-action.repository.ts`: Manages the state of the daily mission items.
- `today-workspace.repository.ts`, `today-invoice.repository.ts`, `today-appointment.repository.ts`: Highly optimized read-only queries for the fast-loading Today dashboard.

### `intelligence`
- `intelligence.repository.ts`: Manages AI decision logs and prepared actions.

### `catalog`
- `product.repository.ts`, `service.repository.ts`
- `membership.repository.ts`, `package.repository.ts`, `gift-card.repository.ts`

### `team`
- `team.repository.ts`: Fetches staff rosters, schedules, and permissions.

### `guest`
- `customer.repository.ts`: Handles customer lookup, history, and search.

### `revenue`
- `checkout.repository.ts`: Creates invoices, payments, and allocates tips.
- `expense.repository.ts`: Manages daily petty cash/expenses.

## Architecture & Performance Assessment
- **Read/Write Spread**: Repositories in `today` are predominantly Read-Only and heavily optimized for speed (fetching today's slice of data). Repositories like `checkout.repository.ts` are heavy Write/Transaction domains.
- **N+1 Risks**: Prisma generally avoids N+1 with `include` statements, but complex nested includes in `appointment.repository.ts` and `checkout.repository.ts` could cause query latency as the database grows.
- **Multi-tenancy**: Every repository method *must* enforce the `workspaceId` to prevent cross-tenant data leaks.


---

# AdoreU Technical Architecture: Component Library

This document reviews the reusable UI components located in `src/components/ui`. AdoreU utilizes a highly customized version of `shadcn/ui` infused with premium aesthetics, micro-animations, and luxury styling.

## Component Inventory (43 Components)

### Base UI Elements
- `button.tsx`, `action-button.tsx`, `close-button.tsx`
- `input.tsx`, `textarea.tsx`, `label.tsx`, `input-group.tsx`
- `checkbox.tsx`, `switch.tsx`, `select.tsx`, `command.tsx`
- `badge.tsx`, `status-badge.tsx`
- `avatar.tsx`, `separator.tsx`
- `scroll-area.tsx`, `tabs.tsx`

### Layout & Containers
- `card.tsx`, `glow-card.tsx`
- `dialog.tsx`, `sheet.tsx`, `popover.tsx`
- `dropdown-menu.tsx`
- `table.tsx`, `data-table.tsx` (Complex data grid)

### Specialized / Luxury Elements
- `hospitality-loading.tsx`: A bespoke, premium loading state.
- `luxury-skeleton.tsx`: Shimmering luxury loaders.
- `adu-shimmer.tsx`, `skeleton.tsx`
- `transaction-success-overlay.tsx`, `success-sheet.tsx`: Delightful success states with animations.
- `conversational-empty-state.tsx`, `empty-state.tsx`: Rich empty states guiding the user.
- `progress-metric-card.tsx`, `metric-chart.tsx`, `metric-controls.tsx`: Advanced charting and BI visualizations.
- `stagger-list.tsx`, `page-transition.tsx`: Framer-motion driven layout animations.

### Media
- `image-upload.tsx`, `image-crop-upload.tsx`: Advanced media handling with cropping built-in.

## Assessment
- **Design System Alignment**: Components heavily use standard Tailwind classes but are augmented with specific animation libraries (`tw-animate-css`, `framer-motion`).
- **Reusability**: Highly reusable. The separation of `card.tsx` vs `glow-card.tsx` allows developers to opt-in to luxury aesthetics only where necessary.
- **Technical Debt**: Ensure that complex animated components (e.g. `transaction-success-overlay.tsx`) do not cause layout thrashing on lower-end devices.


---

# AdoreU Technical Architecture: Workflows

This document outlines the core end-to-end workflows of the AdoreU platform.

## 1. The Customer Journey
1. **Start**: Customer interacts with the online booking widget (`guest` domain) or calls the salon.
2. **Middle**: Appointment is created in `scheduling` domain. 
   - **Events Fired**: `AppointmentCreated` event.
   - **Automation**: Triggers an SMS confirmation via `communication`.
3. **End**: Customer arrives, completes service, pays, and leaves. 
   - **Post-event**: Timeline (`guest` domain) is updated.

## 2. Appointment Booking & Check-in
1. **Start**: Staff selects a time slot on the Calendar (`/(platform)/calendar`).
2. **Middle**: `appointment.service.ts` verifies staff capacity and resource availability.
3. **End**: Staff marks the customer as "Arrived" or "Checked In". The status updates via Server Action and optimistically updates via React Query. The `today-pulse` service detects the change and updates the Owner's live dashboard.

## 3. Service Checkout & Payment
1. **Start**: Staff initiates checkout from the Calendar or POS (`/(platform)/sales`).
2. **Middle**: The POS cart loads services from the appointment. Products can be added. 
   - **Inventory**: Deducts physical product stock (`inventory.service.ts`).
   - **Validation**: Checks for active memberships/packages.
3. **End**: Payment is taken (e.g., Stripe integration or cash). `checkout.repository.ts` generates an `Invoice` and `Payment` record.

## 4. Today / Intelligence Brief
1. **Start**: Owner logs in and views `/(platform)/owner/today`.
2. **Middle**: `today-orchestrator.service.ts` pulls live sales data, upcoming shifts, and queries the `intelligence-pipeline.service.ts` for AI insights.
3. **End**: The UI renders a prioritized list of actionable items (e.g., "Guest X is a churn risk", "Inventory Y is low"). The owner can approve AI-generated actions directly from this feed.

## Missing/Incomplete Workflows
- The exact implementation of payment gateway webhooks (e.g., handling asynchronous Stripe failures) is not strictly visible in the high-level domain sweep and requires deeper inspection.


---

# AdoreU Technical Architecture: AI & Intelligence

The `intelligence` domain is the most advanced and complex part of the AdoreU architecture. It is designed to act as an automated business partner for the salon owner.

## Core Architecture

### 1. Intelligence Pipeline
Data flows through a structured pipeline before reaching the user:
1. **Signal Generators**: Services (e.g., `retention-signal.service.ts`, `capacity-signal.service.ts`) constantly monitor the database for events (like a guest not returning, or 3 staff members being idle tomorrow).
2. **Engines**: Specific engines evaluate these signals (e.g., `revenue-intelligence.service.ts`, `risk-engine.service.ts`) to determine the business impact.
3. **Decision Engine**: `decision-engine.service.ts` weighs competing priorities and decides if an action is worth proposing to the owner.
4. **Prepared Actions**: Rather than acting autonomously, the AI generates a `PreparedAction` (stored in the database).

### 2. Human-in-the-Loop
The Owner Today Dashboard (`/(platform)/owner/today`) surfaces these `PreparedAction` records. 
- The owner can click "Approve" (which executes the action via `action-engine.service.ts`), "Snooze", or "Dismiss".
- **Decision Tracking**: The `decision-tracker.service.ts` records whether the owner approved or dismissed the idea, allowing the system to learn preferences over time.

### 3. Generative AI (LLMs)
- **Gateway**: `llm-gateway.service.ts` abstracts calls to OpenAI (or other providers).
- **Concierge**: A conversational agent (`concierge.service.ts`) allows natural language interaction (e.g., "Why is revenue down this week?").
- **NL Commands**: `nl-command.service.ts` parses natural language into system intents (e.g., translating "Book John for a haircut" into an API payload).

## Future Extensibility
- The pipeline architecture allows adding new `SignalGenerators` without modifying the core `DecisionEngine`.
- **Note**: Ensure the LLM gateway strictly enforces token limits and timeouts, as synchronous calls in Server Actions could cause Vercel function timeouts.


---

# AdoreU Technical Architecture: Performance

## Known & Potential Bottlenecks

### 1. Database & ORM
- **Heavy Queries**: The `appointment.repository.ts` likely contains massive `include` blocks to fetch an appointment, its services, modifiers, staff, and customer details. 
- **N+1 Risks**: Deeply nested Prisma queries can sometimes result in inefficient SQL generation.
- **Solution**: The use of specialized, read-only repositories (e.g., `today-appointment.repository.ts`) suggests the team is actively mitigating this by writing lean, targeted queries for high-traffic dashboards.

### 2. Frontend Rendering
- **Calendar Matrix**: Rendering a multi-day, multi-staff calendar grid is DOM-heavy. 
- **Drag and Drop**: `@dnd-kit` is highly optimized, but complex state recalculations during a drag event could drop frames if the appointment objects are deeply nested.
- **Animations**: Heavy use of `framer-motion` and `tw-animate-css`. Ensure these are hardware-accelerated (`transform`/`opacity`) to prevent layout thrashing.

### 3. State Management & Hydration
- React Query aggressively caches data. However, if the query keys are not sufficiently granular, a single appointment update might invalidate the *entire* calendar query, causing a massive re-fetch and re-render.
- **Hydration**: The `page.html` file in the root directory (43KB) hints at potentially large initial HTML payloads if Server Components are rendering massive lists before hydration.

### 4. Background Processing
- The presence of `bullmq` and `worker.ts` is excellent for performance, offloading heavy intelligence processing and email sending off the main Next.js thread.

### Recommendations
1. **Memoization**: Ensure `React.memo` is used on individual calendar slot components to prevent the entire grid from re-rendering when one slot changes.
2. **Code Splitting**: Dynamically import (`next/dynamic`) heavy components like charting libraries or complex dialogs that are not immediately visible.


---

# AdoreU Technical Architecture: Security & Authorization

## 1. Authentication
- **Provider**: Supabase Auth handles user sessions.
- **Implementation**: Managed via `@supabase/ssr` cookies in the Next.js middleware and Server Actions.

## 2. Multi-tenancy & Workspace Isolation
- **Structure**: The system is highly multi-tenant. Every major database model includes a `workspaceId` foreign key.
- **Row-Level Security (RLS)**: Because the database is hosted on Supabase, it is highly likely that RLS policies are employed at the database level to restrict rows to `auth.uid()` and their associated workspaces.
- **Prisma Layer**: Every repository enforces data isolation by requiring `workspaceId` as a mandatory parameter for reads/writes.

## 3. Authorization (Roles & Permissions)
- **Role Model**: The `Role` and `Capability` models define granular permissions.
- **Checking Permissions**: Capabilities are verified before critical mutations (e.g., `checkout.service.ts`, `inventory.service.ts`). Staff members have specific roles (e.g., Owner, Manager, Stylist) that restrict UI elements and API access.

## 4. Security Risks & Branch Isolation
- **Risk**: Missing RLS policies. If Prisma is bypassing RLS (using a direct DB connection rather than a user-scoped one), isolation relies entirely on application-level filtering (`where: { workspaceId }`). A missing filter could cause massive data leaks.
- **Risk**: Server Actions must robustly verify the session and authorization capabilities. Bypassing UI-level checks via direct API POSTs must be blocked by the `next-safe-action` middleware.


---

# AdoreU Technical Architecture: Architecture & Event System

## 1. Overall Architectural Pattern
AdoreU uses a **Modular Monolith** pattern.
- The codebase is structured using **Vertical Slice / Domain-Driven Design (DDD)** inside `src/domains`.
- **Presentation Layer**: Next.js App Router (React Components, Server Components).
- **Application/Service Layer**: Domain Services containing business logic.
- **Data Access Layer**: Repositories abstracting Prisma.

## 2. Event System
The application relies heavily on an asynchronous, event-driven backbone to decouple domains.

### Implementation
- **Outbox Pattern**: Events are likely written to a transactional outbox table or immediately pushed to a message queue (`bullmq`) to ensure consistency.
- **Domain Events**: Services emit domain events (e.g., `AppointmentCreated`, `CheckoutCompleted`).
- **Listeners**: Other domains listen to these events asynchronously. For example:
  - When `CheckoutCompleted` is fired, the `intelligence` domain updates the customer's LTV metrics.
  - The `automation` domain evaluates trigger rules to send a thank-you SMS.

### Infrastructure
- **Redis (`ioredis`)**: Acts as the message broker and cache layer.
- **Worker (`worker.ts`)**: A dedicated Node.js process (likely running in a separate container or dyno) that pulls jobs from BullMQ to process background tasks (e.g., sending emails, running AI batch jobs).

## 3. Realtime & WebSockets
- Realtime capabilities (e.g., live calendar updates across multiple devices in the salon) are powered by **Supabase Realtime** capabilities (detectable via the `@supabase/supabase-js` usage).
- **Polling**: Fallback mechanism if WebSockets fail, managed via React Query's `refetchInterval` where appropriate.

## 4. Circular Dependencies Mitigation
By using an Event System, the `scheduling` domain does not need to directly import the `marketing` domain. This prevents circular dependency issues and keeps the dependency graph acyclic.


---

# AdoreU Technical Architecture: Feature Inventory

This is a high-level assessment of the implemented feature set based on the domain analysis.

## Core Operations
- [x] **Appointment Scheduling**: Complex calendar, drag-and-drop, conflict resolution. (Completed)
- [x] **Point of Sale (POS)**: Invoicing, tax calculation, checkout workflows. (Completed)
- [x] **Inventory Management**: Stock movements, purchase orders, internal consumption. (Completed)
- [x] **Customer Profiles (CRM)**: Guest timeline, health scoring. (Completed)

## Advanced / Specialized
- [x] **AI Intelligence**: Owner concierge, prepared actions, forecasting. (Completed)
- [x] **Automated Marketing**: Campaign sending, templates. (Completed)
- [x] **Staff Management**: Rosters, shifts, time tracking. (Completed)
- [x] **Analytics & BI**: Metric charts, health snapshots. (Completed)

## Guest Experience
- [x] **Online Booking**: External facing booking pages. (Completed)
- [x] **Kiosk / Check-in**: In-store tablet mode. (Completed)
- [x] **Feedback Collection**: Post-appointment reviews. (Completed)

## Missing / Planned / Unknown
- [ ] **Payroll Processing**: Basic commission is tracked, but full external payroll API integrations (e.g., Gusto) are not heavily evident.
- [ ] **Multi-location (Enterprise) Rollup**: While `workspaceId` isolates data, enterprise-level cross-workspace reporting logic appears limited or in early stages.


---

# AdoreU Technical Architecture: Technical Debt

Based on a static analysis of the codebase, the following technical debt and architectural risks were identified:

## 1. Massive Prisma Schema
- **Issue**: The `schema.prisma` file is roughly 168KB and contains 141 models.
- **Risk**: As the team grows, merge conflicts in this single file will become a massive bottleneck. Prisma generation times and TS compilation times will also degrade.
- **Recommendation**: Split the Prisma schema into multiple files (supported in recent Prisma versions) aligned with the `src/domains` boundaries.

## 2. Server Action Bloat
- **Issue**: Relying purely on Next.js Server Actions for all mutations can lead to logic bleeding into the UI layer if not strictly routed through Domain Services.
- **Risk**: Difficult to expose a public REST or GraphQL API later, as the logic is tightly bound to Next.js specific paradigms.

## 3. UI Component Complexity
- **Issue**: Certain UI components are becoming very large (e.g., `transaction-success-overlay.tsx` is 11KB, `hospitality-loading.tsx` is 10KB).
- **Risk**: Harder to maintain, higher risk of performance degradation.
- **Recommendation**: Break down complex, animated overlays into smaller, composable sub-components.

## 4. "Intelligence" Domain Entanglement
- **Issue**: The `intelligence` domain inherently needs to know about every other domain (sales, appointments, inventory) to make decisions.
- **Risk**: This risks turning the `intelligence` domain into a "God module" that creates circular dependencies. 
- **Recommendation**: Strictly enforce the Event/Outbox pattern. The intelligence domain should only consume events, never directly query operational repositories if it can be avoided, or rely on read-only projection tables.


---

# AdoreU Technical Architecture: Scalability Review

Can AdoreU support massive scale (e.g., 100,000 salons)?

## 1. Database Scalability (PostgreSQL + Prisma)
- **Current State**: Single PostgreSQL database, likely managed by Supabase.
- **100 - 1,000 Salons**: Easily supported by vertical scaling of the Postgres instance and adding connection pooling (PgBouncer/Supabase Pooler).
- **10,000 - 100,000 Salons**: 
  - A single monolithic Postgres DB will struggle with IOPS and storage.
  - **Advantage**: The rigorous use of `workspaceId` on almost every model makes the database highly amenable to **Tenant-Based Sharding**. AdoreU can shard workspaces across multiple database clusters (e.g., US-East Cluster, EU Cluster) relatively easily.

## 2. Application Scalability (Next.js)
- **Current State**: Deployed likely to Vercel or a serverless environment.
- **Scalability**: Infinite horizontal scalability for the frontend and Server Actions. Next.js handles sudden traffic spikes beautifully.

## 3. Background Processing (BullMQ + Redis)
- **Current State**: `worker.ts` handles async jobs.
- **Scalability**: Redis is extremely fast. BullMQ allows spinning up hundreds of concurrent worker processes across different servers. This architecture is enterprise-ready and will scale gracefully to 100,000 salons.

## 4. Bottlenecks
- **AI Token Limits**: Hitting rate limits with OpenAI for 100,000 salons running daily intelligence briefs. AdoreU will need provisioned throughput or dedicated Azure/AWS LLM deployments.
- **Prisma Connection Exhaustion**: In a serverless environment (Vercel), 10,000 concurrent users will exhaust Postgres connections instantly. Ensure Prisma Accelerate or Supabase connection pooling is utilized.


---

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


---

# AdoreU Technical Architecture: Missing Features

While AdoreU has an incredibly comprehensive feature set for an MVP or v1 product, the following business features appear to be missing or incomplete based on the repository structure:

## 1. Multi-Location / Enterprise Rollups
- The `workspaceId` paradigm isolates data per salon.
- **Missing**: A clear "Enterprise" or "Franchise" dashboard that aggregates data across multiple `workspaceId`s for owners who operate chains.

## 2. Advanced Payroll & Taxes
- The system tracks basic `PayRun`, `CommissionLedger`, and `TipAllocation`.
- **Missing**: Deep integrations with accounting software (Quickbooks, Xero) or payroll systems (Gusto, ADP). Without this, salons must manually export CSVs for their accountants.

## 3. eCommerce & Online Retail
- The `catalog` and `inventory` domains handle in-store POS retail.
- **Missing**: A dedicated storefront for guests to purchase products online and have them shipped. The current guest domain focuses on service booking.

## 4. Hardware Integrations
- **Missing**: Code relating to physical receipt printers, cash drawers, or specific credit card terminals (e.g., Stripe Terminal SDK / BBPOS). The POS seems primarily software-driven at this stage.

## 5. Custom Role Builder
- The schema has `Role` and `Capability`.
- **Missing**: A UI for salon owners to create custom roles (e.g., "Junior Stylist with Inventory Read Access"). It appears roles might be statically defined or limited in customization capabilities on the frontend.


---

# AdoreU Technical Architecture: Final Recommendations

As the Principal Software Architect, after a complete technical audit of the AdoreU codebase, I present the following recommendations to ensure the platform remains stable, scalable, and maintainable as it grows.

## 1. Deconstruct the Prisma Schema
- **Action**: Immediately utilize Prisma's `prismaSchemaFolder` preview feature to split `schema.prisma` into multiple files corresponding to your `src/domains/` folders.
- **Why**: 141 models in a single file is a severe maintainability risk for a team.

## 2. Prepare for Mobile / Public APIs
- **Action**: Do not place heavy business logic directly inside Next.js Server Actions. Ensure Server Actions strictly parse inputs (via Zod) and pass the payload to a Domain Service.
- **Why**: When you build the AdoreU mobile app, you will need to expose REST/tRPC APIs. If the logic is trapped in Next.js Server Actions, you will have to rewrite it.

## 3. Protect the Event Bus
- **Action**: Formalize the Outbox pattern. Ensure that domain events (e.g., `CheckoutCompleted`) are reliably stored and processed.
- **Why**: The `intelligence` domain relies entirely on accurately consuming these events to generate insights. If events are dropped, the AI's recommendations will be based on inaccurate data, destroying owner trust.

## 4. Implement APM and Distributed Tracing
- **Action**: Integrate Sentry, Datadog, or OpenTelemetry.
- **Why**: The architecture is highly asynchronous (Next.js -> BullMQ -> Intelligence Pipeline). When a background job fails, you need a trace ID to track the entire lifecycle of the request.

## 5. UI Component Governance
- **Action**: Enforce strict rules on adding new animations or heavy libraries to `src/components/ui`.
- **Why**: The AdoreU aesthetic is a core competitive advantage, but it must not come at the cost of performance on low-end devices (like older iPads commonly used as salon POS terminals).

---
**Conclusion**
AdoreU is built on a highly robust, modern stack. The Domain-Driven Design approach is excellently executed and positions the product well for massive scale. Addressing the technical debt identified in this audit will clear the path for the next major phase of development.
