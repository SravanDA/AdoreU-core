# Document 004 — Operational Event System

**Classification:** Engineering Reference  
**Owner:** Staff Engineer  
**Last Verified Against Codebase:** 2026-07-10  
**Version:** 1.0.0  

---

## Overview

The AdoreU Event System is the central nervous system of the platform. Every meaningful business action emits a domain event. Events are the primary mechanism for cross-domain coordination, AI intelligence triggering, and audit trail generation.

> **Engineering Constitution Rule (verbatim from `src/lib/events.ts`):**
> "Events are first-class citizens. Every meaningful business action emits an event."

---

## Architecture: Transactional Outbox Pattern

```
┌─────────────────────────────────────────────────────────────────┐
│  Service Layer (e.g., checkoutService.createInvoiceFromAppt)    │
│                                                                 │
│  db.$transaction(async (tx) => {                                │
│    1. Write business state (e.g., create Invoice)               │
│    2. outboxService.append(tx, eventPayload)                    │
│       → INSERT INTO domain_events (status = 'pending')          │
│  })                                                             │
│                                                                 │
│  After transaction commits:                                     │
│    3. outboxService.publish() → eventQueue.add() → Redis/BullMQ │
└─────────────────────────────────────────────────────────────────┘
                            │
                            ▼ Redis (Upstash / BullMQ)
┌─────────────────────────────────────────────────────────────────┐
│  Worker Process (src/worker.ts)                                 │
│                                                                 │
│  bullmq.Worker → picks up jobs                                  │
│  → routes to registered handlers (listeners)                    │
│  → DomainEvent.status = 'processed'                             │
└─────────────────────────────────────────────────────────────────┘
```

**Why Outbox?** The outbox pattern guarantees that events are never lost. If Redis is temporarily unavailable, the event exists in the database and can be re-published. This prevents the split-brain problem where a business state change occurs but the corresponding event is never fired.

### Key Files
| File | Purpose |
|---|---|
| `src/lib/events.ts` | Event bus interface, `EventTypes` constants, `publishEvent()` |
| `src/lib/events/outbox.service.ts` | Transactional outbox: `append()` + `publish()` |
| `src/lib/events/schemas.ts` | Zod payload schemas for each event type |
| `src/lib/queue/event-queue.ts` | BullMQ queue instance |
| `src/worker.ts` | Worker process, job dispatch |
| `src/lib/events.init.ts` | Registers all domain listeners on startup |
| `src/lib/events/listeners/` | Individual domain event handlers |

---

## Two Event Paths

### Path A — Synchronous (Simple Services)
Used when the event does NOT need to be guaranteed (acceptable to lose if system crashes mid-flight):

```typescript
// Direct EventBus.emit() → Redis queue
await eventBus.emit(EventTypes.APPOINTMENT_BOOKED, payload)
```

Used in: `appointment.service.ts`, `checkout.service.ts` (some events)

### Path B — Transactional Outbox (Critical Financial + Multi-Step Events)
Used when the event MUST be delivered (e.g., financial events, membership issuance):

```typescript
// Inside a Prisma transaction:
const publishFn = await outboxService.append(tx, {
  type: EventTypes.INVOICE_CREATED,
  workspaceId,
  entityType: "invoice",
  entityId: createdInvoice.id,
  performedBy,
  payload: { ... }
})

// After transaction commits:
await publishFn()
```

Used in: `checkout.service.createInvoiceFromAppointment()` for `INVOICE_CREATED`, `PACKAGE_REDEEMED`, `MEMBERSHIP_BENEFIT_APPLIED`

---

## Complete Event Catalogue

### Workspace Events
| Event Type | Constant | Trigger |
|---|---|---|
| `workspace.created` | `WORKSPACE_CREATED` | New workspace registered |
| `workspace.updated` | `WORKSPACE_UPDATED` | Workspace settings changed |

### User Events
| Event Type | Constant | Trigger |
|---|---|---|
| `user.signed_up` | `USER_SIGNED_UP` | New user account created |
| `user.logged_in` | `USER_LOGGED_IN` | User login |

### Customer Events
| Event Type | Constant | Trigger | Payload |
|---|---|---|---|
| `customer.created` | `CUSTOMER_CREATED` | New customer profile | customerId |
| `customer.updated` | `CUSTOMER_UPDATED` | Profile updated | customerId, fields |
| `customer.profile_updated` | `CUSTOMER_PROFILE_UPDATED` | Specific profile update | customerId |
| `customer.preferences_changed` | `CUSTOMER_PREFERENCES_CHANGED` | Preferences updated | customerId |
| `customer.archived` | `CUSTOMER_ARCHIVED` | Customer archived | customerId |
| `customer.health_changed` | `CUSTOMER_HEALTH_CHANGED` | Health score changed | previousHealth, newHealth, score |
| `customer.vip_status_changed` | `CUSTOMER_VIP_STATUS_CHANGED` | VIP status toggled | previousVip, newVip, reason |
| `customer.checked_in` | `CUSTOMER_CHECKED_IN` | Guest arrived (from appointment check-in) | appointmentId |

### Relationship Events
| Event Type | Constant | Trigger |
|---|---|---|
| `memory.created` | `MEMORY_CREATED` | New relationship memory note |
| `feedback.received` | `FEEDBACK_RECEIVED` | Feedback submitted via link |
| `feedback.submitted` | `FEEDBACK_SUBMITTED` | In-app feedback submitted |
| `feedback.resolved` | `FEEDBACK_RESOLVED` | Feedback marked resolved |

### Journey Events
| Event Type | Constant | Trigger |
|---|---|---|
| `journey.started` | `JOURNEY_STARTED` | Customer journey activated |
| `journey.paused` | `JOURNEY_PAUSED` | Journey put on hold |
| `journey.resumed` | `JOURNEY_RESUMED` | Journey re-activated |
| `journey.completed` | `JOURNEY_COMPLETED` | Journey outcome achieved |

### Service Catalog Events
| Event Type | Constant | Trigger |
|---|---|---|
| `service.created` | `SERVICE_CREATED` | New service created |
| `service.updated` | `SERVICE_UPDATED` | Service details changed |
| `service.deactivated` | `SERVICE_DEACTIVATED` | Service deactivated |

### Team Events
| Event Type | Constant | Trigger |
|---|---|---|
| `team_member.created` | `TEAM_MEMBER_CREATED` | New staff member added |
| `team_member.updated` | `TEAM_MEMBER_UPDATED` | Staff details changed |
| `team_member.status_changed` | `TEAM_MEMBER_STATUS_CHANGED` | Active/inactive/on_leave |
| `team_member.invited` | `STAFF_INVITED` | Invitation sent |
| `team_member.invitation_accepted` | `INVITATION_ACCEPTED` | Staff accepted invite |
| `team_member.invitation_revoked` | `INVITATION_REVOKED` | Invite cancelled |
| `team_member.deactivated` | `TEAM_MEMBER_DEACTIVATED` | Staff deactivated |
| `team_member.reactivated` | `TEAM_MEMBER_REACTIVATED` | Staff reactivated |
| `team_member.role_changed` | `TEAM_MEMBER_ROLE_CHANGED` | Role changed |

### Role & Security Events
| Event Type | Constant | Trigger |
|---|---|---|
| `role.created` | `ROLE_CREATED` | Custom role created |
| `role.updated` | `ROLE_UPDATED` | Role capabilities changed |
| `auth.pin_setup_completed` | `PIN_SETUP_COMPLETED` | PIN set for staff |
| `auth.pin_reset_requested` | `PIN_RESET_REQUESTED` | PIN reset initiated |
| `auth.security_lockout_triggered` | `SECURITY_LOCKOUT_TRIGGERED` | 3 failed PINs |
| `auth.session_revoked` | `SESSION_REVOKED` | Session invalidated |

### Approval Events
| Event Type | Constant | Trigger |
|---|---|---|
| `approval.requested` | `APPROVAL_REQUESTED` | Manager approval needed |
| `approval.granted` | `APPROVAL_GRANTED` | Approval given |
| `approval.used` | `APPROVAL_USED` | Single-use token consumed |

### Appointment Events
| Event Type | Constant | Trigger | Payload |
|---|---|---|---|
| `appointment.booked` | `APPOINTMENT_BOOKED` | New appointment | customerId, startsAt, type |
| `appointment.updated` | `APPOINTMENT_UPDATED` | Details changed | customerId |
| `appointment.confirmed` | `APPOINTMENT_CONFIRMED` | Confirmed | depositPaid? paymentId? |
| `appointment.checked_in` | `APPOINTMENT_CHECKED_IN` | Guest arrived | — |
| `appointment.in_service` | `APPOINTMENT_IN_SERVICE` | Service started | — |
| `appointment.completed` | `APPOINTMENT_COMPLETED` | Service done | customerId |
| `appointment.cancelled` | `APPOINTMENT_CANCELLED` | Cancelled | reason |
| `appointment.no_show` | `APPOINTMENT_NO_SHOW` | Marked no-show | — |
| `appointment.rescheduled` | `APPOINTMENT_RESCHEDULED` | Time/date changed | newStartsAt |
| `appointment.time_changed` | `APPOINTMENT_TIME_CHANGED` | Time specifically changed | oldStartsAt, newStartsAt |
| `appointment.staff_changed` | `APPOINTMENT_STAFF_CHANGED` | Staff changed | oldStaffId, newStaffId |
| `appointment.services_changed` | `APPOINTMENT_SERVICES_CHANGED` | Service list changed | customerId, servicesCount |

### Visit Events
| Event Type | Constant | Trigger | Payload |
|---|---|---|---|
| `visit.created` | `VISIT_CREATED` | Visit record created | customerId, totalAmount |

### Revenue Events
| Event Type | Constant | Trigger | Payload |
|---|---|---|---|
| `invoice.created` | `INVOICE_CREATED` | Invoice draft created | invoiceNumber, totalAmount |
| `invoice.finalized` | `INVOICE_FINALIZED` | Checkout completed | customerId, totalAmount |
| `invoice.locked` | `INVOICE_LOCKED` | Invoice locked | — |
| `invoice.unlocked` | `INVOICE_UNLOCKED` | Invoice unlocked | — |
| `invoice.refunded` | `INVOICE_REFUNDED` | Refund processed | — |
| `payment.received` | `PAYMENT_RECEIVED` | Payment recorded | invoiceId, amount, method |
| `settlement.completed` | `SETTLEMENT_COMPLETED` | Daily settlement done | — |
| `refund.issued` | `REFUND_ISSUED` | Refund issued | — |
| `ledger.posted` | `FINANCIAL_LEDGER_POSTED` | Journal entry created | — |

### Membership / Package Events
| Event Type | Constant | Trigger |
|---|---|---|
| `membership.purchased` | `MEMBERSHIP_PURCHASED` | Membership bought |
| `membership.renewed` | `MEMBERSHIP_RENEWED` | Membership renewed |
| `membership.expired` | `MEMBERSHIP_EXPIRED` | Membership expired |
| `membership.cancelled` | `MEMBERSHIP_CANCELLED` | Membership cancelled |
| `membership.benefit_applied` | `MEMBERSHIP_BENEFIT_APPLIED` | Benefit used at checkout |
| `package.purchased` | `PACKAGE_PURCHASED` | Package bought |
| `package.redeemed` | `PACKAGE_REDEEMED` | Session redeemed |
| `package.expired` | `PACKAGE_EXPIRED` | Package expired |
| `package.exhausted` | `PACKAGE_EXHAUSTED` | All sessions used |

### Inventory Events
| Event Type | Constant | Trigger |
|---|---|---|
| `stock.adjusted` | `STOCK_ADJUSTED` | Manual stock adjustment |
| `stock.low_alert` | `STOCK_LOW_ALERT` | Below reorder point |
| `stock.product_consumed` | `PRODUCT_CONSUMED` | Product consumed in service |

### Inbox Events
| Event Type | Constant | Trigger |
|---|---|---|
| `inbox_item.created` | `INBOX_ITEM_CREATED` | New inbox item |
| `inbox_item.resolved` | `INBOX_ITEM_RESOLVED` | Inbox item resolved |

---

## Priority Event Classification

### P0 Events (Core Business — Emitted, Handlers Registered)
These events are emitted and have active listener handlers:

| Event | Handler | Action |
|---|---|---|
| `appointment.completed` | `ai.listeners.ts` | Generate AI profile update (GPT-4o) |
| `invoice.finalized` | `health.listeners.ts` | Update customer health + LTV |
| `customer.health_changed` | `signal.listeners.ts` | Create customer signal |

### P0 Events (Defined, No Handler Implemented)
These event types are defined in `EventTypes` with the comment "Missing P0 Events" in the source:

| Event | Intended Reaction |
|---|---|
| `guest.returned` | Update CustomerLifecycle, clear at-risk signals |
| `guest.churned` | Create churn signal, trigger recovery workflow |
| `guest.risk_level_changed` | Update CustomerSignal, alert owner in Today |
| `appointment.running_late` | Create floor exception, notify reception |
| `appointment.staff_reassigned` | Update resource blocks, notify affected customer |
| `service_execution.started` | Begin ServiceSession timing |
| `service_execution.completed` | Record actual vs estimated time |
| `consultation.completed` | Link to JourneyPlan, trigger follow-up |
| `journey.step_completed` | Update JourneyPlan progress |
| `journey.stalled` | Create recovery signal |
| `journey.abandoned` | Update CustomerLifecycle, create win-back opportunity |
| `care_plan.item_completed` | Update CarePlan progress |
| `outcome.improved` | Update Outcome progress metrics |
| `outcome.declined` | Alert staff, trigger care plan revision |
| `recovery.initiated` | Log recovery attempt |
| `recovery.succeeded` | Update CustomerLifecycle |
| `recovery.failed` | Escalate, create signal |
| `communication.sent` | Log interaction, update last contact |
| `communication.delivered` | Confirm delivery |
| `communication.failed` | Retry or escalate |
| `waitlist.matched` | Notify customer, create booking opportunity |
| `resource.conflict_detected` | Alert reception |
| `schedule.conflict_detected` | Alert reception |
| `formula.recorded` | Link to CustomerMemory |
| `yield.opportunity_identified` | Add to owner opportunities |

### P1 Events (Intelligence Triggers — Defined, No Implementation)
| Event | Intended Use |
|---|---|
| `guest.preference_changed` | Update memory, recalibrate AI profile |
| `guest.network_expanded` | Update NetworkLTVProjection |
| `membership.usage_anomaly` | Fraud detection signal |
| `membership.approaching_renewal` | Trigger renewal outreach |
| `package.sessions_low` | Trigger upsell opportunity |
| `staff.utilization_threshold` | Load balance recommendation |
| `staff.certification_expiring` | HR alert |
| `inventory.reorder_point` | Auto-generate PO recommendation |
| `business.health_changed` | Owner Today dashboard alert |
| `daily_settlement.discrepancy` | Finance alert |

### P2 Events (Growth & Analytics — Defined, No Implementation)
| Event | Intended Use |
|---|---|
| `guest.milestone_reached` | Celebration message trigger |
| `guest.referral_converted` | Referral reward trigger |
| `service.popularity_changed` | Pricing recommendation |
| `staff.performance_milestone` | Coaching insight |
| `workspace.capacity_forecast_changed` | Yield management alert |

---

## Event Payload Schema Validation

All events have Zod schemas defined in `src/lib/events/schemas.ts`. When `publishEvent()` is called:

1. The payload is validated against its schema
2. If validation fails → `console.warn()` (not blocking — event is still emitted)
3. If no schema defined → `console.warn("No schema defined for event type: ...")`

> **Gap:** Validation failures are non-blocking. A malformed event payload will still reach the queue and listeners. Strict validation (blocking invalid events) is not yet enforced.

---

## Worker Architecture

`src/worker.ts` — the BullMQ worker process:

```typescript
// Worker listens to the event queue
const worker = new Worker('events', async (job) => {
  const { type, ...payload } = job.data
  
  // Dispatch to all registered handlers for this event type
  const handlers = eventBus.getHandlers(type)
  if (handlers) {
    await Promise.all([...handlers].map(h => h(payload)))
  }
  
  // Mark DomainEvent as processed in DB
  await db.domainEvent.update({ where: { id: job.id }, data: { status: 'processed' } })
})
```

**Deployment:** The worker runs as a separate Node.js process. It is NOT part of the Vercel serverless function. It must be deployed separately (likely as a long-running container/process).

---

## Event Flow Diagram: Full Appointment-to-Payment Lifecycle

```
Staff books appointment
        │
        ▼
appointment.booked
        │
        ▼ (async)
[intelligence] checks for VIP status, updates signals

Staff confirms → appointment.confirmed
Guest arrives → appointment.checked_in
              → customer.checked_in (parallel)
Service starts → appointment.in_service
Service ends   → appointment.completed
              → visit.created (parallel)
              
              [async — ai.listeners.ts]
              → OpenAI: generateRelationshipSummary()
              → OpenAI: generateNextBestAction()
              → db.customer.update({ aiRelationshipSummary, aiNextBestAction })

Staff creates invoice (checkout)
        │ [transaction]
        ├── Invoice created
        ├── CommissionLedger entries (draft)
        ├── outbox.append(INVOICE_CREATED)
        └── [transaction ends]
        
        └── outbox.publish() → BullMQ → invoice.created

Staff finalizes invoice
        │ [transaction]
        ├── Invoice.status = 'finalized'
        ├── CommissionLedger: draft → pending
        ├── Retail inventory deducted
        ├── Consumable inventory deducted
        ├── Gift cards issued (if any)
        └── Entitlements issued (if any)
        
        [post-transaction]
        └── eventBus.emit(INVOICE_FINALIZED)
        
        [async — health.listeners.ts]
        → Customer health score recalculated
        → CustomerLifecycle.overallHealthScore updated
        → Customer LTV updated

Staff records payment → payment.received
```

---

## Event System Gaps & Remediation Plan

| Gap | Impact | Recommended Fix |
|---|---|---|
| 43 event types defined but not handled (P0+P1+P2) | Major intelligence features non-functional | Implement handlers in phases — P0 first |
| Event validation non-blocking | Malformed events can corrupt listeners | Add strict validation mode with DLQ |
| No Dead Letter Queue (DLQ) | Failed events silently discarded | Configure BullMQ DLQ + alerting |
| No event replay capability | Cannot re-process historical events | Implement `DomainEvent` replay API |
| Worker deployment not documented | Ops risk | Document deployment + health check |
| No event schema versioning | Breaking changes without migration | Implement event schema version field |
| `customer.checked_in` emitted from scheduling | Wrong domain boundary | Move to guest domain listener |

---

## Version History

| Version | Date | Changes |
|---|---|---|
| 1.0.0 | 2026-07-10 | Initial creation from full codebase traversal |
