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
