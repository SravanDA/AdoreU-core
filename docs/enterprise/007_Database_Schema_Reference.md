# Document 007 — Database Schema Reference

**Classification:** Engineering Reference  
**Owner:** Staff Engineer / Data Architect  
**Last Verified Against Codebase:** 2026-07-10  
**Version:** 1.0.0  
**Source:** `prisma/schema.prisma` (4,570 lines, ~166 models, ~60 enums)

---

## Overview

This document is the human-readable reference for the AdoreU PostgreSQL database schema. It is organized by business domain, not alphabetically. Every model includes its purpose, key fields, relationships, and business rules.

---

## Schema Design Principles

1. **Tenant isolation**: Every model has `workspaceId` as a required field with a mandatory `@@index([workspaceId])` or `@@unique([workspaceId, ...])` constraint
2. **Audit timestamps**: Every model has `createdAt` and `updatedAt` (where applicable)
3. **Soft deletes**: Most entity models use `status` fields rather than hard `DELETE` operations
4. **Immutability**: Financial records, event logs, and audit logs use append-only patterns
5. **JSON for flexibility**: Business configuration, metadata, and context stored as `Json` fields for schema-safe evolution
6. **Decimal precision**: All monetary fields use `Decimal` (not `Float`) to prevent floating-point drift

---

## Scale Reference

| Metric | Value |
|---|---|
| Total models | ~166 |
| Total enums | ~60 |
| Schema file | 4,570 lines |
| Estimated tables (production) | ~170+ (models + join tables) |
| Index count | ~200+ |
| Largest model (fields) | `Appointment` (~50 fields), `Customer` (~55 fields) |

---

## Part 1: Identity & Access Models

### User
```
User {
  id            String  @id @default(cuid())
  email         String  @unique
  name          String?
  image         String?
  emailVerified DateTime?
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
  
  accounts      Account[]
  sessions      Session[]
  memberships   UserWorkspaceMembership[]
}
```

### UserWorkspaceMembership
```
UserWorkspaceMembership {
  id           String  @id
  userId       String
  workspaceId  String
  role         String   // owner|manager|receptionist|professional
  isPrimaryOwner Boolean @default(false)
  pinHash      String?  // bcrypt hash of 4-digit PIN
  pinLockedUntil DateTime?
  pinFailureCount Int @default(0)
  isActive     Boolean @default(true)
  experienceTemplate String? // owner_experience|manager_experience|...
  
  @@unique([userId, workspaceId])
  @@index([workspaceId])
}
```

### Role & Capabilities
```
Role {
  id          String @id
  workspaceId String
  name        String
  description String?
  isSystem    Boolean @default(false)  // System roles cannot be deleted
  
  capabilities RoleCapability[]
  @@unique([workspaceId, name])
}

RoleCapability {
  roleId       String
  capabilityId String
  @@unique([roleId, capabilityId])
}

Capability {
  id              String @id
  code            String @unique  // e.g., "checkout.discount.apply"
  domain          String
  description     String
  requiresApproval Boolean @default(false)
  scopeOptions    Json?  // Available scope values
}

CapabilityDelegation {
  id           String  @id
  workspaceId  String
  fromUserId   String  // Delegating authority
  toUserId     String  // Receiving authority
  capabilityCode String
  scope        String?
  reason       String?
  expiresAt    DateTime
  revokedAt    DateTime?
  revokedBy    String?
}
```

### Security Models
```
ApprovalToken {
  id          String  @id
  workspaceId String
  token       String  @unique
  issuedBy    String  // Manager who issued
  issuedTo    String? // Staff member it's for (optional)
  capability  String  // What it grants
  usedAt      DateTime?
  usedBy      String?
  expiresAt   DateTime
}

DeviceSession {
  id          String @id
  workspaceId String
  deviceId    String
  deviceName  String?
  mode        String   // kiosk|shared|personal
  currentUserId String? // Who is currently logged in
  lockedAt    DateTime?
  lastActivity DateTime
}

AuditLog {
  id          String @id
  workspaceId String
  userId      String?
  action      String   // e.g., "checkout.finalized"
  entityType  String
  entityId    String
  before      Json?    // State before change
  after       Json?    // State after change
  metadata    Json?
  createdAt   DateTime
}
```

---

## Part 2: Workspace & Configuration Models

### Workspace
```
Workspace {
  id              String @id
  name            String
  slug            String @unique
  organizationId  String?
  industry        String?
  phone           String?
  email           String?
  address         Json?   // { street, city, state, pincode, country }
  timezone        String @default("Asia/Kolkata")
  currency        String @default("INR")
  currencySymbol  String @default("₹")
  logo            String?
  coverImage      String?
  isActive        Boolean @default(true)
  onboardingStep  Int @default(0)
  onboardingCompleted Boolean @default(false)
  
  settings        WorkspaceSettings?
  locations       Location[]
  members         UserWorkspaceMembership[]
}
```

### WorkspaceSettings
```
WorkspaceSettings {
  workspaceId           String @id
  
  // Business Config
  lateArrivalGraceMinutes   Int @default(10)
  depositRequiredAbove      Decimal?  // ₹ threshold requiring deposit
  defaultDepositPercent     Int @default(30)
  churnThresholdDays        Int @default(90)  // Days before customer marked "lost"
  averageTicketValue        Decimal @default(1000)
  
  // AI Config
  aiEnabled                 Boolean @default(true)
  aiAutoActionEnabled       Boolean @default(false)
  aiConfidenceThreshold     Int @default(80)
  aiDailyActionLimit        Int @default(50)
  
  // Communication
  whatsappEnabled           Boolean @default(false)
  smsEnabled                Boolean @default(false)
  emailEnabled              Boolean @default(false)
  
  // Operations
  requireCheckIn            Boolean @default(false)
  allowWalkIns              Boolean @default(true)
  doubleBookingAllowed      Boolean @default(false)
}
```

### FeatureFlag
```
FeatureFlag {
  id          String @id
  workspaceId String
  flag        String  // Flag name
  enabled     Boolean @default(false)
  metadata    Json?
  
  @@unique([workspaceId, flag])
}
```

### Organization
```
Organization {
  id           String @id
  name         String
  type         String   // franchise|enterprise|group
  billingPlan  String?
  ssoEnabled   Boolean @default(false)
  ssoProvider  String?
  ssoConfig    Json?
  
  workspaces   Workspace[]
}
```

---

## Part 3: Scheduling & Appointment Models

### Appointment
Core booking record (~50 fields):
```
Appointment {
  id              String @id
  workspaceId     String
  customerId      String
  locationId      String?
  
  // Timing
  startsAt        DateTime
  endsAt          DateTime
  durationMinutes Int
  
  // Staff
  primaryStaffId  String?
  
  // Type & Status
  type            AppointmentType  // scheduled|walk_in|blocked|recovery
  status          AppointmentStatus  // (12-state FSM)
  
  // Notes
  internalNote    String?
  clientNote      String?
  
  // Financial
  depositAmount   Decimal?
  depositPaid     Boolean @default(false)
  depositPaymentId String?
  
  // No-show & Cancellation
  noShowAt        DateTime?
  cancelledAt     DateTime?
  cancelledBy     String?
  cancellationReason String?
  
  // Rescheduling
  rescheduleCount Int @default(0)
  originalStartsAt DateTime?
  rescheduledFrom  String?   // FK to previous appointment
  
  // Runtime
  checkInTime     DateTime?
  completedAt     DateTime?
  overrideConflict Boolean @default(false)
  
  // Tracking
  source          String?   // online|walk_in|staff|ai_rebook
  leadId          String?
  
  // Recovery
  isRework        Boolean @default(false)
  reworkOf        String?   // FK to original appointment
  
  @@index([workspaceId])
  @@index([workspaceId, status])
  @@index([workspaceId, startsAt])
  @@index([workspaceId, customerId])
  @@index([workspaceId, primaryStaffId])
}
```

### AppointmentService (Line Items)
```
AppointmentService {
  id            String @id
  appointmentId String
  serviceId     String
  serviceVariantId String?
  
  // Pricing
  durationMinutes    Int
  estimatedDurationMinutes Int
  actualDurationMinutes    Int?
  price              Decimal
  
  // Assignment
  primaryStaffId     String?
  assistantStaffIds  String[]  // Array of staff IDs
  
  // Status
  status      ServiceItemStatus  // pending|in_progress|completed|skipped
  sortOrder   Int @default(0)
  
  staff       AppointmentServiceStaff[]
}
```

### ServiceSession (Floor-Level State Machine)
```
ServiceSession {
  id              String @id
  workspaceId     String
  appointmentId   String
  appointmentServiceId String
  
  currentState    SessionState
  // pending|consultation|preparation|execution|processing|finishing|completed|rework|aborted
  
  actualStartTime  DateTime?
  actualEndTime    DateTime?
  totalDurationMs  Int?
  
  primaryActorId   String?    // Staff member running the session
  resourceId       String?    // Room/bed/equipment in use
  
  reworkOf         String?    // If this is a rework session
  
  events           SessionEventLog[]
  actors           SessionActor[]
}
```

### StaffSchedule
```
StaffSchedule {
  id          String @id
  workspaceId String
  staffId     String
  date        DateTime  // Specific date
  startsAt    String?   // "09:00" (local time)
  endsAt      String?   // "18:00"
  isOff       Boolean @default(false)
  note        String?
  
  @@unique([workspaceId, staffId, date])
}
```

---

## Part 4: Revenue & Financial Models

### Invoice
```
Invoice {
  id              String @id
  workspaceId     String
  appointmentId   String? @unique  // One invoice per appointment
  customerId      String
  
  // Amounts (all Decimal for precision)
  subtotal        Decimal
  discountAmount  Decimal @default(0)
  taxAmount       Decimal @default(0)
  totalAmount     Decimal
  paidAmount      Decimal @default(0)
  balanceDue      Decimal
  
  // Status
  status          InvoiceStatus  // draft|finalized|locked|cancelled|refunded|void
  
  // Identifiers
  invoiceNumber   String @unique  // Sequential, human-readable
  idempotencyKey  String? @unique  // Prevents duplicate creation
  
  // Timestamps
  finalizedAt     DateTime?
  lockedAt        DateTime?
  dueDate         DateTime?
  
  // Relations
  items           InvoiceItem[]
  payments        Payment[]
  pricingSession  PricingSession?
  
  @@index([workspaceId])
  @@index([workspaceId, status])
  @@index([workspaceId, customerId])
}
```

### InvoiceItem (Line Items)
```
InvoiceItem {
  id          String @id
  invoiceId   String
  workspaceId String
  
  itemType    String  // service|product|package|membership|gift_card|tip|other
  itemId      String?
  name        String
  description String?
  
  quantity    Decimal
  unitPrice   Decimal
  
  // Adjustments
  discountAmount Decimal @default(0)
  taxAmount      Decimal @default(0)
  totalAmount    Decimal
  
  // Staff
  staffId     String?  // Staff assigned to this line item
}
```

### PricingSession (Active Checkout Context)
```
PricingSession {
  id          String @id
  workspaceId String
  invoiceId   String @unique
  
  // Locking for concurrent access prevention
  lockedBy    String?
  lockedAt    DateTime?
  version     Int @default(1)  // Optimistic lock version
  
  // Snapshot of the computed pricing context (JSON)
  snapshot    Json    // Full PricingSessionContext at last compute()
  
  adjustments PricingAdjustment[]
  pendingApprovals ApprovalRequest[]
}
```

### PricingPolicy (Governance Rules)
```
PricingPolicy {
  id          String @id
  workspaceId String
  type        PolicyType  // (13 policy types)
  name        String
  isActive    Boolean @default(true)
  priority    Int @default(0)  // Higher = evaluated first
  
  // Scope
  appliesTo   String?  // all|service|product|category
  entityIds   String[] // Specific entity IDs this applies to
  
  // Limits
  maxValue    Decimal?  // Maximum discount %, ₹ amount, etc.
  minValue    Decimal?  // Minimum selling price
  
  // Role restrictions
  allowedRoles String[]  // Roles that can bypass this policy
  
  // Time restrictions
  startTime   String?   // "09:00" — active from
  endTime     String?   // "18:00" — active until
  daysOfWeek  Int[]     // 0=Sunday, 6=Saturday
  
  // Budget
  dailyBudget Decimal?  // For campaign_restriction type
  usedToday   Decimal @default(0)
  budgetResetAt DateTime?
}
```

### JournalEntry & LedgerLine (Double-Entry Accounting)
```
JournalEntry {
  id           String @id
  workspaceId  String
  referenceType String  // invoice|refund|adjustment|transfer
  referenceId  String
  description  String?
  postedAt     DateTime
  postedBy     String?
  
  lines        LedgerLine[]
}

LedgerLine {
  id             String @id
  journalEntryId String
  workspaceId    String
  accountCode    String
  accountType    AccountType  // ASSET|LIABILITY|EQUITY|REVENUE|EXPENSE
  debit          Decimal @default(0)
  credit         Decimal @default(0)
  description    String?
}
```

### CommissionLedger
```
CommissionLedger {
  id          String @id
  workspaceId String
  invoiceId   String
  staffId     String
  
  type        String   // percentage|fixed
  baseAmount  Decimal  // Amount commission was calculated on
  rate        Decimal  // % or ₹ rate
  amount      Decimal  // Computed commission
  
  status      String   // draft|pending|paid|void
  
  itemType    String?  // service|product|tip
  itemId      String?
  
  paidAt      DateTime?
  payRunId    String?
  
  @@index([workspaceId, staffId])
  @@index([workspaceId, invoiceId])
}
```

---

## Part 5: Guest & CRM Models

### Customer
Core record (~55 fields):
```
Customer {
  id          String @id
  workspaceId String
  
  // Basic
  fullName    String
  phone       String?
  email       String?
  
  // Profile
  dateOfBirth DateTime?
  gender      String?
  anniversary DateTime?
  profession  String?
  
  // Classification
  source      String?      // walk_in|referral|online|social|other
  relationshipHealth String? // healthy|active|at_risk|lost
  isVip       Boolean @default(false)
  vipOverride String?      // manual_vip|manual_revoked|null
  lifecycleStage String?   // (14 lifecycle states)
  maturityLayer String?    // new|engaged|dependent|advocate
  riskScore   Int?         // 0-100
  
  // Visit Stats
  totalVisits        Int @default(0)
  totalSpend         Decimal @default(0)
  lifetimeValue      Decimal @default(0)
  averageTicketValue Decimal @default(0)
  lastVisitDate      DateTime?
  nextAppointmentDate DateTime?
  expectedNextVisit  DateTime?
  visitRhythmDays    Int?    // Expected days between visits
  
  // AI Fields
  aiRelationshipSummary String?  // GPT-generated summary
  aiNextBestAction      String?  // GPT-generated recommendation
  aiRecoveryOpportunities Json?  // Structured recovery plans
  profile360Cache       Json?   // Cached 360 profile
  cacheUpdatedAt        DateTime?
  
  // Contact
  preferredContactMethod String?
  doNotContact          Boolean @default(false)
  
  @@index([workspaceId])
  @@index([workspaceId, lifecycleStage])
  @@index([workspaceId, relationshipHealth])
  @@index([workspaceId, isVip])
}
```

### RelationshipMemory (AI-Enhanced Notes)
```
RelationshipMemory {
  id          String @id
  workspaceId String
  customerId  String
  
  category    String   // preference|sensitivity|milestone|feedback|observation|system
  content     String   // The actual note
  
  // Vector embedding for semantic search
  embedding   Float[]  // 1536 dimensions (text-embedding-3-small)
  
  isPrivate   Boolean @default(false)  // Staff-only note
  addedBy     String?
  
  @@index([workspaceId, customerId])
}
```

### CustomerLifecycle (7-Dimensional Health)
```
CustomerLifecycle {
  id          String @id @unique  // customerId (1:1 relationship)
  workspaceId String
  customerId  String @unique
  
  // Lifecycle
  currentStage    String  // (14 lifecycle states)
  previousStage   String?
  stageEnteredAt  DateTime
  maturityLayer   String  // new|engaged|dependent|advocate
  
  // 7-Dimensional Health Scores (0-100 each)
  overallHealthScore    Int
  relationshipHealth    Int
  trustHealth           Int
  engagementHealth      Int
  revenueHealth         Int
  visitHealth           Int
  journeyHealth         Int
  
  // Revenue
  lifetimeValue         Decimal @default(0)
  annualizedValue       Decimal @default(0)
  averageTransactionValue Decimal @default(0)
  
  // Retention
  retentionRiskScore    Int @default(0)  // 0-100, higher = more at risk
  churnProbability      Float @default(0)
  expectedNextVisit     DateTime?
  visitRhythmDays       Int?
  
  // Cache
  profile360Cache       Json?
  cacheUpdatedAt        DateTime?
  
  nextEvaluationAt      DateTime?
  
  @@index([workspaceId])
  @@index([workspaceId, currentStage])
  @@index([workspaceId, overallHealthScore])
}
```

### Visit
```
Visit {
  id          String @id
  workspaceId String
  customerId  String
  appointmentId String? @unique
  invoiceId   String? @unique
  
  visitDate   DateTime
  
  // Services performed
  servicesPerformed String[]  // Service IDs
  staffIds          String[]  // Staff IDs who served
  
  // Financial
  totalSpend   Decimal @default(0)
  tipAmount    Decimal @default(0)
  
  // Quality
  rating       Int?  // 1-5
  feedbackId   String?
  
  durationMinutes Int?
  notes       String?
  
  @@index([workspaceId, customerId])
  @@index([workspaceId, visitDate])
}
```

---

## Part 6: Journey & Consultation Models

### CustomerJourney
```
CustomerJourney {
  id          String @id
  workspaceId String
  customerId  String
  
  title       String
  description String?
  
  // Status
  status      JourneyStatus  // draft|active|paused|at_risk|completed|abandoned|cancelled
  healthStatus JourneyHealth  // healthy|watch|at_risk|critical
  
  // Timeline
  startDate   DateTime
  targetEndDate DateTime?
  completedAt DateTime?
  
  // Progress
  totalSessions     Int @default(0)
  completedSessions Int @default(0)
  progressPercent   Int @default(0)
  
  // Revenue Tracking
  realizedRevenue          Decimal @default(0)
  remainingRevenueOpportunity Decimal @default(0)
  forecastRevenue          Decimal @default(0)
  
  // Links
  templateId    String?
  consultationId String?
  
  steps  CustomerJourneyStep[]
  
  @@index([workspaceId, customerId])
  @@index([workspaceId, status])
}
```

### Consultation
```
Consultation {
  id          String @id
  workspaceId String
  customerId  String
  
  // Reality Assessment
  realityIntegrityScore   Int?    // Overall condition score
  realityDensity          String? // fine|medium|coarse
  realityPorosity         String? // low|normal|high|damaged
  realityElasticity       String? // low|normal|high
  
  // Risk
  riskLevelDetected       String? // low|moderate|high|extreme|negligible
  riskCategories          String[] // chemical|medical|expectation|timeline|financial|operational
  
  // Confidence
  confidenceScore         Int?    // 0-100
  confidenceFactors       String[] // previous_history|repeat_customer|known_formula|...
  
  // Outcome
  outcome                 String? // approved_plan|alternative_plan|...
  complexity              String? // routine|moderate|advanced|expert
  escalationType          String? // none|manager_review|master_review|clinical_review|patch_test
  
  // Lifecycle
  patchTestRequired       Boolean @default(false)
  patchTestDate           DateTime?
  patchTestResult         String?
  liabilityWaiverRequired Boolean @default(false)
  liabilityWaiverSigned   Boolean @default(false)
  
  // Staff
  conductedById    String
  reviewedById     String?
  
  assets           ConsultationAsset[]
  servicePaths     ConsultationServicePath[]
}
```

---

## Part 7: Intelligence & AI Models

### Signal
```
Signal {
  id          String @id
  workspaceId String
  
  type        String    // Signal code (e.g. "LOW_UTILIZATION_TODAY")
  severity    String    // info|warning|critical
  status      String    // active|read|dismissed|expired
  
  title       String
  description String?
  
  entityType  String?   // Optional: "customer"|"staff"|"product"
  entityId    String?
  
  metadata    Json      // { domain, confidence, metrics }
  
  expiresAt   DateTime?
  readAt      DateTime?
  dismissedAt DateTime?
  
  @@index([workspaceId, status])
  @@index([workspaceId, severity])
}
```

### PreparedAction
```
PreparedAction {
  id          String @id
  workspaceId String
  
  actionType  String    // e.g., "rebooking", "recovery_message"
  title       String
  description String?
  
  // Intelligence scores
  confidence  Int       // 0-100
  urgency     String    // immediate|soon|planned
  estimatedImpact Decimal?
  effortMinutes   Int?
  
  // Target
  entityType  String?
  entityId    String?
  
  // Execution context
  payload     Json      // What the executor needs to run
  
  // Lifecycle
  status      String    // pending|approved|executed|expired|declined
  expiresAt   DateTime
  
  approvedBy  String?
  approvedAt  DateTime?
  executedAt  DateTime?
  declinedAt  DateTime?
  declineReason String?
  
  // Learning
  expectedOutcomeImpact Decimal?
  
  @@index([workspaceId, status])
  @@index([workspaceId, actionType])
}
```

### AutomationPolicy
```
AutomationPolicy {
  id          String @id
  workspaceId String
  actionType  String    // e.g., "rebooking"
  
  currentLevel    Int @default(2)  // 0-4 trust ladder
  successCount    Int @default(0)
  failureCount    Int @default(0)
  confidenceScore Float @default(75)
  
  @@unique([workspaceId, actionType])
}
```

### AIDecisionLog (Immutable Audit)
```
AIDecisionLog {
  id          String @id
  workspaceId String
  
  decisionType  String  // recommendation|prepared_action|auto_execute
  actionType    String
  entityType    String?
  entityId      String?
  
  confidence    Int
  reasoning     Json    // Structured explanation
  proposedAction Json   // What was proposed
  
  humanResponse  String? // accepted|rejected|modified
  modifiedAction Json?
  
  executedAt    DateTime?
  outcomeSuccess Boolean?
  outcomeImpact  Decimal?
  measuredAt    DateTime?
  
  @@index([workspaceId])
  @@index([workspaceId, actionType])
}
```

### HealthSnapshot
```
HealthSnapshot {
  id          String @id
  workspaceId String
  type        String    // business|staff|service
  score       Int       // 0-100
  status      String    // excellent|healthy|watch|at_risk|critical
  factors     Json      // { dimension: score } breakdown
  snapshotAt  DateTime
  
  @@index([workspaceId, type])
  @@index([workspaceId, snapshotAt])
}
```

---

## Part 8: Today Domain Models

### CustomersAtRisk (Pre-computed)
```
CustomersAtRisk {
  id                 String @id
  workspaceId        String
  customerId         String
  
  fullName           String
  phone              String?
  
  // Risk data
  overdueByDays      Int
  expectedRhythmDays Int
  annualRevenue      Decimal @default(0)
  
  // Contact
  lastContactedAt    DateTime?
  preferredMethod    String?
  
  // Scoring
  recoveryScore      Int @default(0)   // How recoverable (0-100)
  urgencyScore       Int @default(0)   // How urgent (0-100)
  
  refreshedAt        DateTime @default(now())
  
  @@unique([workspaceId, customerId])
  @@index([workspaceId])
}
```

### SnoozedAction
```
SnoozedAction {
  id          String @id
  workspaceId String
  userId      String
  actionId    String  // ID of the action being snoozed
  
  snoozeCount Int @default(1)
  snoozedAt   DateTime @default(now())
  snoozedUntil DateTime
  expiresAt   DateTime  // Auto-clears at workspace midnight
  
  @@unique([workspaceId, userId, actionId])
  @@index([workspaceId, userId])
}
```

### TodayEvent (Analytics Log)
```
TodayEvent {
  id          String @id
  workspaceId String
  userId      String
  
  eventType   TodayEventType  // (13 event types)
  
  // IDs only — no PII stored
  entityId    String?
  entityType  String?
  
  metadata    Json?   // Additional context (no PII)
  
  createdAt   DateTime @default(now())
  
  @@index([workspaceId])
  @@index([workspaceId, userId])
  @@index([workspaceId, createdAt])
}
```

---

## Part 9: Entitlement Models

### EntitlementBlueprint (Product Definition)
```
EntitlementBlueprint {
  id          String @id
  workspaceId String
  
  type        String   // membership|package
  name        String
  description String?
  
  price       Decimal
  
  // Membership-specific
  billingCycle String?  // monthly|quarterly|annual
  autoRenew    Boolean @default(false)
  
  // Package-specific
  sessionCount Int?     // null = unlimited
  validityDays Int?     // How long sessions are valid
  
  isActive     Boolean @default(true)
  
  benefits     EntitlementBlueprintBenefit[]
  
  @@unique([workspaceId, name])
  @@index([workspaceId])
}
```

### EntitlementBlueprintBenefit
```
EntitlementBlueprintBenefit {
  id           String @id
  blueprintId  String
  workspaceId  String
  
  type         BenefitType  // service_allowance|discount|wallet_credit
  
  // For service_allowance
  serviceId    String?
  sessionCount Int?      // null = unlimited per cycle
  
  // For discount
  discountType  String?  // percentage|fixed
  discountValue Decimal?
  appliesToAll  Boolean @default(false)
  serviceIds    String[]  // Which services get the discount
  
  // For wallet_credit
  creditAmount  Decimal?
  creditCycle   String?   // monthly|per_visit
  
  description   String?
}
```

### CustomerEntitlement (Active Instance)
```
CustomerEntitlement {
  id          String @id
  workspaceId String
  customerId  String
  blueprintId String
  
  type        String   // membership|package
  status      String   // active|paused|cancelled|expired|frozen
  
  // Dates
  startDate   DateTime
  endDate     DateTime?
  renewalDate DateTime?
  
  // Freeze
  frozenAt    DateTime?
  unfreezeAt  DateTime?
  freezeDays  Int @default(0)
  
  // Sessions (for packages)
  totalSessions     Int?
  usedSessions      Int @default(0)
  remainingSessions Int?  // Computed: total - used
  
  // Financial
  purchasePrice     Decimal
  invoiceId         String?
  
  events            EntitlementEvent[]
  ledger            EntitlementLedgerEntry[]
  beneficiaries     EntitlementBeneficiary[]
  
  @@index([workspaceId, customerId])
  @@index([workspaceId, status])
}
```

---

## Part 10: Inventory Models

### InventoryItem (Current Stock)
```
InventoryItem {
  id          String @id
  workspaceId String
  productId   String @unique
  
  currentStock   Decimal @default(0)
  unit           String    // ml|g|pieces|bottles
  reorderPoint   Decimal @default(0)   // Alert threshold
  reorderQuantity Decimal @default(0)  // How much to order
  
  costPrice      Decimal?   // Per unit cost
  lastCostPrice  Decimal?   // Last purchase price
  
  locationId     String?    // For multi-location stock
  
  updatedAt      DateTime @updatedAt
  
  movements      StockMovement[]
  
  @@index([workspaceId])
}
```

### StockMovement (Immutable Ledger)
```
StockMovement {
  id            String @id
  workspaceId   String
  inventoryItemId String
  productId     String
  
  type          StockMovementType  // opening_stock|purchase|sale|consumption|adjustment|return|damage
  
  quantity      Decimal   // Positive = in, negative = out
  unitCost      Decimal?
  totalCost     Decimal?
  
  // Reference
  referenceType String?   // invoice|purchase_order|audit|appointment
  referenceId   String?
  
  note          String?
  performedBy   String?
  
  createdAt     DateTime @default(now())
  
  @@index([workspaceId, productId])
  @@index([workspaceId, type])
}
```

---

## Part 11: Team & Payroll Models

### TeamMember
```
TeamMember {
  id          String @id
  workspaceId String
  userId      String?
  
  // Identity
  fullName    String
  email       String?
  phone       String?
  
  // Employment
  role        TeamRole    // owner|manager|receptionist|professional
  employmentType String   // FULL_TIME|PART_TIME|CONTRACT
  status      TeamMemberStatus  // active|inactive|on_leave|suspended
  
  // HR
  joinDate    DateTime?
  dateOfBirth DateTime?
  gender      String?
  
  // Performance (live)
  revenueGenerated   Decimal @default(0)
  retentionRate      Float @default(0)
  guestSatisfaction  Float @default(0)
  rebookingRate      Float @default(0)
  
  // AI
  aiCoachingInsights   Json?
  aiStrengths          Json?
  aiGrowthOpportunities Json?
  
  // Bio
  bio         String?
  specialties String[]
  photo       String?
  
  certifications StaffCertification[]
  services       StaffService[]
  commissionRules StaffCommissionRule[]
  schedules      StaffSchedule[]
  
  @@unique([workspaceId, email])
  @@index([workspaceId])
  @@index([workspaceId, role])
  @@index([workspaceId, status])
}
```

### PayRun
```
PayRun {
  id          String @id
  workspaceId String
  
  periodStart DateTime
  periodEnd   DateTime
  
  status      String   // draft|processing|approved|paid|cancelled
  
  totalGross  Decimal @default(0)
  totalNet    Decimal @default(0)
  totalDeductions Decimal @default(0)
  
  processedAt DateTime?
  approvedBy  String?
  paidAt      DateTime?
  
  lineItems   PayRunLineItem[]
  
  @@index([workspaceId])
}
```

---

## Part 12: Marketing & Audience Models

### AudienceDefinition
```
AudienceDefinition {
  id          String @id
  workspaceId String
  
  name        String
  description String?
  type        AudienceType  // rule_based|dynamic|ai_generated|snapshot
  
  // Rules (for rule_based)
  rules       Json    // Array of filter criteria
  
  // AI generation
  aiPrompt    String?  // For ai_generated type
  aiReasoning String?  // Why this audience was suggested
  
  isActive    Boolean @default(true)
  
  estimatedSize Int?   // Last known audience size
  lastCalculatedAt DateTime?
  
  snapshots   AudienceSnapshot[]
  
  @@index([workspaceId])
}
```

---

## Enum Reference

### Core Business Enums
| Enum | Values |
|---|---|
| `AppointmentType` | scheduled, walk_in, blocked, recovery |
| `AppointmentStatus` | pending_deposit, booked, confirmed, checked_in, in_service, processing, finishing, service_complete, checkout_pending, checked_out, closed, cancelled, no_show |
| `SessionState` | pending, consultation, preparation, execution, processing, finishing, completed, rework, aborted |
| `InvoiceStatus` | draft, finalized, locked, cancelled, refunded, void |
| `TeamRole` | owner, manager, receptionist, professional |
| `TeamMemberStatus` | active, inactive, on_leave, suspended |
| `EmploymentType` | FULL_TIME, PART_TIME, CONTRACT |
| `JourneyStatus` | draft, active, paused, at_risk, completed, abandoned, cancelled |
| `JourneyHealth` | healthy, watch, at_risk, critical |
| `RelationshipHealth` | healthy, active, at_risk, overdue, lost |
| `BenefitType` | service_allowance, discount, wallet_credit |
| `StockMovementType` | opening_stock, purchase, sale, consumption, adjustment, return, damage |
| `AudienceType` | rule_based, dynamic, ai_generated, snapshot |
| `AccountType` | ASSET, LIABILITY, EQUITY, REVENUE, EXPENSE |
| `PolicyType` | (13 types) max_discount_percentage, max_discount_amount, min_selling_price, margin_protection, role_permission, stacking_rule, category_exclusion, product_exclusion, time_restriction, customer_limit, daily_budget, campaign_restriction, ai_guardrail |
| `TodayEventType` | TODAY_LOADED, MISSION_ACTION_VIEWED, ACTION_INTENT_RECORDED, ACTION_COMPLETED, ACTION_FAILED, ACTION_SNOOZED, ACTION_DISMISSED, ACTION_UNDONE, ACTION_EXPIRED, CUSTOMER_CONTACTED, BOOKING_NAVIGATED_FROM_TODAY, MOMENT_PREPARED, DAY_CLOSED |

---

## Schema Health Observations

### Strong Points
- Consistent `workspaceId` indexing on every model
- `Decimal` for all monetary values (correct)
- Immutable event log models (`SessionEventLog`, `TodayEvent`, `AIDecisionLog`, `StockMovement`)
- Pre-computed tables for expensive queries (`CustomersAtRisk`, `HealthSnapshot`)
- Natural key uniqueness constraints on business entities

### Areas of Concern
| Issue | Model(s) | Severity |
|---|---|---|
| Denormalized LTV on `Customer` and `CustomerLifecycle` | Customer, CustomerLifecycle | Medium — potential drift |
| `profile360Cache` JSON blob on Customer | Customer | Low — acceptable with `cacheUpdatedAt` invalidation |
| No cascade delete strategy documented | All models | Medium — orphaned records risk |
| `Int[]` for staff IDs (no FK) | `AppointmentService.assistantStaffIds` | Medium — referential integrity not enforced |
| `embedding Float[]` not using pgvector typed column | `RelationshipMemory` | Medium — may not have vector index |

---

## Version History

| Version | Date | Changes |
|---|---|---|
| 1.0.0 | 2026-07-10 | Initial creation from full schema audit |
