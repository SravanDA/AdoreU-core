# Document 005 — Intelligence Operating System

**Classification:** Product & Engineering Architecture  
**Owner:** Chief Architect / AI Lead  
**Last Verified Against Codebase:** 2026-07-10  
**Version:** 1.0.0  

---

## Overview

The AdoreU Intelligence Operating System (IOS) is the AI brain of the platform. It is not a chatbot, a report, or a dashboard. It is a **continuous business observation and decision engine** that:

1. **Observes** — monitors all business signals across 5 domain engines
2. **Understands** — assembles a real-time business context snapshot
3. **Decides** — applies rule-based decision logic with goal alignment
4. **Recommends** — narrates and ranks actions by business impact
5. **Acts** — executes approved actions with a human-in-the-loop trust ladder
6. **Learns** — tracks outcome vs expectation to calibrate future confidence

This document is the definitive technical reference for the Intelligence OS — its architecture, components, algorithms, data models, and current implementation status.

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         INTELLIGENCE OPERATING SYSTEM                        │
│                                                                              │
│  LAYER 1: SIGNAL LAYER                                                       │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │  5 Domain Signal Generators (run on events + cron)                    │ │
│  │  ┌──────────┐ ┌─────────┐ ┌──────────┐ ┌──────────┐ ┌─────────────┐  │ │
│  │  │ Capacity │ │ Revenue │ │Retention │ │Inventory │ │    Staff    │  │ │
│  │  │ Signal   │ │ Signal  │ │ Signal   │ │ Signal   │ │   Signal    │  │ │
│  │  └──────────┘ └─────────┘ └──────────┘ └──────────┘ └─────────────┘  │ │
│  │              Written to: Signal model (DB)                             │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                    │                                         │
│  LAYER 2: CONTEXT LAYER            ▼                                         │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │  BusinessContextService.assemble(workspaceId)                         │ │
│  │  → revenue snapshot + operations snapshot + team snapshot             │ │
│  │  → temporal context (day/hour/season) + workspace profile             │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                    │                                         │
│  LAYER 3: DECISION LAYER           ▼                                         │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │  decisionEngineService.generateDecisions(signals, context, goals)     │ │
│  │  → Rule catalogue evaluation (trigger pattern matching)               │ │
│  │  → Goal alignment scoring (0-100)                                     │ │
│  │  → Leverage Score: impact × confidence × goal_alignment / effort      │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                    │                                         │
│  LAYER 4: RECOMMENDATION LAYER     ▼                                         │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │  recommendationEngine.rankAndNarrate(decisions)                       │ │
│  │  → Sort by Leverage Score                                             │ │
│  │  → Generate action narrative (currently via template, not LLM)       │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                    │                                         │
│  LAYER 5: ACTION LAYER             ▼                                         │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │  PreparedAction → AutomationPolicy trust level                        │ │
│  │  Level 0: Inform   Level 1: Recommend   Level 2: Prepare             │ │
│  │  Level 3: Auto-execute   Level 4: Escalate                           │ │
│  │                                                                        │ │
│  │  Action Executors (7 implemented):                                    │ │
│  │  rebook | recovery-message | birthday-celebration | membership-renewal │ │
│  │  retail-recommendation | calendar-conflict-resolver | resource-reassign│ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                    │                                         │
│  LAYER 6: LEARNING LAYER           ▼                                         │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │  ActionOutcome.expectedImpact vs actualImpact                         │ │
│  │  → AutomationPolicy confidence score adjustment                       │ │
│  │  → BusinessMemory pattern recording                                   │ │
│  │  [⚠ NOT YET IMPLEMENTED — SCHEMA EXISTS, LOGIC NOT WIRED]           │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## Layer 1: Signal Engine

### What Are Signals?
A **Signal** is a detected business condition that requires attention. Signals are classified by:
- **Severity:** `info` | `warning` | `critical`
- **Status:** `active` | `read` | `dismissed` | `expired`
- **Domain:** capacity, revenue, retention, inventory, staff

Signals are persisted in the `Signal` database model, enabling cross-session persistence and historical analysis.

### Signal Generators

#### 1. Capacity Signal Generator
`src/domains/intelligence/core/signal-generators/capacity-signal.service.ts`

| Signal Code | Severity | Condition |
|---|---|---|
| `LOW_UTILIZATION_TODAY` | warning | Today's booked minutes < 70% of capacity |
| `CRITICALLY_LOW_UTILIZATION` | critical | Today's booked minutes < 40% of capacity |
| `HIGH_UTILIZATION_ALERT` | info | Today's booked minutes > 95% of capacity (overbooked risk) |
| `OPEN_SLOT_ALERT` | info | Cancellation created gap > 30 minutes |

#### 2. Revenue Signal Generator
`src/domains/intelligence/core/signal-generators/revenue-signal.service.ts`

| Signal Code | Severity | Condition |
|---|---|---|
| `REVENUE_BEHIND_PACE` | warning | Today's revenue < 70% of expected daily pace (30-day avg / days_in_month) |
| `REVENUE_CRITICALLY_BEHIND` | critical | Today's revenue < 40% of expected daily pace |
| `VIP_OVERDUE` | warning | VIP customer overdue by >1× their typical visit rhythm |
| `HIGH_DISCOUNT_RATE` | warning | Today's discount rate > 15% of total revenue |

#### 3. Retention Signal Generator
`src/domains/intelligence/core/signal-generators/retention-signal.service.ts`

| Signal Code | Severity | Condition |
|---|---|---|
| `VIP_OVERDUE` | critical | VIP customer last visit > expected rhythm × 1.5 |
| `HIGH_CHURN_RISK` | warning | >10% of last-30-day customers showing at_risk health |
| `REBOOKING_RATE_LOW` | warning | Rebooking rate < 40% |
| `NO_SHOW_PATTERN` | warning | Same customer no-showed 2+ times this month |

#### 4. Inventory Signal Generator
`src/domains/intelligence/core/signal-generators/inventory-signal.service.ts`

| Signal Code | Severity | Condition |
|---|---|---|
| `LOW_STOCK_WARNING` | warning | InventoryItem.currentStock <= reorderPoint |
| `OUT_OF_STOCK_WARNING` | critical | InventoryItem.currentStock = 0 with upcoming appointments using it |
| `PRODUCT_WASTE_HIGH` | warning | InternalConsumption.amountWasted > threshold (30% of mixed) |

#### 5. Staff Signal Generator
`src/domains/intelligence/core/signal-generators/staff-signal.service.ts`

| Signal Code | Severity | Condition |
|---|---|---|
| `UTILIZATION_IMBALANCE` | warning | Top staff utilization > 90% while others < 40% |
| `CERTIFICATION_EXPIRING` | warning | StaffCertification.expiresAt within 30 days |
| `PERFORMANCE_ANOMALY` | info | Staff revenue this month < 60% of their 3-month average |

### Signal Lifecycle
```
Generator detects condition
        │
        ▼
db.signal.upsert({ type, workspaceId }) → creates or updates Signal.status = 'active'
        │
        ▼
intelligence-pipeline reads active signals → generates decisions
        │
        ▼
Condition resolved (e.g., revenue catches up) → Signal.status = 'expired'
OR
Owner reads/dismisses → Signal.status = 'read' | 'dismissed'
```

---

## Layer 2: Business Context Assembly

`src/domains/intelligence/scoring/business-context.service.ts`

The context assembly gathers a real-time snapshot of the business state that the decision engine uses as environment variables for its rules.

### IntelligenceContext Structure
```typescript
{
  workspaceId: string,
  revenue: {
    today: number,           // Revenue collected today
    monthly: number,         // MTD revenue
    vsLastPeriod: number,    // % change vs last period
  },
  operations: {
    capacity: {
      totalMinutes: number,  // Total staff available minutes today
      bookedMinutes: number, // Committed minutes from appointments
      utilizationRate: number,
    },
    appointmentsToday: number,
    completedToday: number,
  },
  team: {
    onDuty: [{ id, name }],
    utilization: number,     // Average utilization across on-duty staff
  },
  profile: {
    businessType: "salon",   // [HARDCODED — not from DB]
    pricingTier: "mid",      // [HARDCODED]
    maturityStage: "growing", // [HARDCODED]
    monthlyRevenueTarget: 100000, // [HARDCODED]
    workingDays: [1,2,3,4,5,6]   // [HARDCODED]
  },
  temporal: {
    isWeekend: boolean,
    isHoliday: false,        // [HARDCODED — no holiday API]
    season: "normal",        // [HARDCODED]
    dayOfWeek: 0-6,
    hourOfDay: 0-23,
  },
  activeCampaigns: [],       // [HARDCODED — always empty]
  metadata: {
    assembledAt: Date,
    staleAfterMs: 300000,    // 5-minute cache
  }
}
```

> **⚠️ Critical Implementation Gaps:**
> - `profile` object is entirely hardcoded — should read from `WorkspaceSetupProfile` + `WorkspaceSettings`
> - `isHoliday` is always `false` — should check `Holiday` model
> - `activeCampaigns` is always empty — should query active `Promotion` records

---

## Layer 3: Decision Engine

`src/domains/intelligence/core/decision-engine.service.ts`

### Decision Rule Structure
```typescript
interface DecisionRule {
  code: string,
  category: "recovery" | "retention" | "operations" | "revenue" | "growth",
  triggerPattern: string[],  // Required signal codes
  contextFilter?: (context) => boolean,  // Optional context guard
  evaluate: (signals, context, goals) => {
    urgency: "immediate" | "soon" | "planned",
    estimatedBusinessImpact: number,  // ₹ value
    effortMinutes: number,
    confidence: number,               // 0-100
    intent: string,                   // Action intent code
    payload: Record<string, any>,
  }
}
```

### Decision Generation Algorithm
```
FOR each rule in ruleCatalogue:
  1. Check trigger pattern: all required signal codes must be in active signals
  2. Check context filter: if defined, must return true
  3. Evaluate rule: compute urgency, impact, effort, confidence, intent, payload
  4. Calculate Goal Alignment Score (0-100):
     - Baseline: 50
     - If rule.category matches highest-priority BusinessGoal.metric: +40-45
  5. Add to decisions array
  
SORT decisions by LeverageScore = (impact × confidence × goalAlignment) / effort
```

### Implemented Decision Rules (3 of planned many)

#### Rule 1: RECOVERY_SAME_DAY_AVAILABILITY
```
Triggers when: LOW_UTILIZATION_TODAY + REVENUE_BEHIND_PACE
Context guard: hour < 15 (enough day remaining)
Evaluation:
  - unbookedMinutes = totalCapacity - bookedMinutes
  - impact = unbookedMinutes × ₹2.5/min (heuristic)
  - urgency = "immediate"
  - confidence = 85
Intent: LaunchFlashCampaign { target: "same_day", discount: 15 }
```

#### Rule 2: RETENTION_VIP_OUTREACH
```
Triggers when: VIP_OVERDUE
Evaluation:
  - impact = sum(signal.metrics.lifetimeValue) × 0.1 (10% LTV at risk)
  - urgency = "soon"
  - confidence = 90
Intent: SendConciergeMessage { customerIds: [...] }
```

#### Rule 3: INVENTORY_EMERGENCY_ORDER
```
Triggers when: OUT_OF_STOCK_WARNING
Evaluation:
  - impact = ₹5,000 (fixed heuristic for lost sales)
  - urgency = "immediate"
  - confidence = 100
Intent: CreatePurchaseOrder { autoOrder: true }
```

> **Gap:** Only 3 rules implemented. The platform architecture supports a full rule catalogue. Additional rules needed:
> - `REBOOKING_RATE_LOW` → campaign to lapsed customers
> - `STAFF_UTILIZATION_IMBALANCE` → schedule rebalancing
> - `MEMBERSHIP_EXPIRY_CLUSTER` → renewal campaign
> - `NO_SHOW_PATTERN` → deposit enforcement recommendation
> - `HIGH_DISCOUNT_RATE` → discount policy review
> - `PEAK_HOUR_OPPORTUNITY` → yield pricing recommendation

---

## Layer 4: Recommendation Engine

`src/domains/intelligence/core/recommendation.engine.ts`

Receives decisions, ranks by Leverage Score, generates natural language narratives:

```
LeverageScore = (estimatedBusinessImpact × confidence × goalAlignmentScore) / effortMinutes
```

Recommendations are returned as `IntelligenceRecommendation`:
```typescript
{
  id: string,
  title: string,
  narrative: string,    // Human-readable explanation
  urgency: string,
  category: string,
  estimatedImpact: number,
  confidence: number,
  leverageScore: number,
  intent: string,
  payload: Record<string, any>,
  decisionIds: string[],
}
```

---

## Layer 5: Action Layer

### Prepared Action Lifecycle
```
Decision generated (confidence ≥ threshold)
        │
        ▼
PreparedAction created (status: 'pending', expiresAt: now + TTL)
        │
        ├─[AutomationPolicy.level = 2 (Prepare)]
        │  → Shown to owner with "Execute" button
        │  → Owner clicks → status: 'approved' → executor runs
        │
        ├─[AutomationPolicy.level = 3 (Auto-execute)]
        │  → aiDailyActionLimit checked (from WorkspaceSettings)
        │  → confidence ≥ aiConfidenceThreshold
        │  → executor runs automatically → status: 'executed'
        │
        └─[PreparedAction.expiresAt reached]
           → status: 'expired' → no action taken
```

### Action Executors (7 Implemented)

| Executor | File | What It Does |
|---|---|---|
| `rebook` | `rebook.executor.ts` | Books a new appointment for a lapsed customer |
| `recovery-message` | `recovery-message.executor.ts` | Prepares a personalized recovery WhatsApp message |
| `birthday-celebration` | `birthday-celebration.executor.ts` | Schedules birthday message and offer |
| `membership-renewal` | `membership-renewal.executor.ts` | Initiates membership renewal workflow |
| `retail-recommendation` | `retail-recommendation.executor.ts` | Adds retail product recommendation to next visit brief |
| `calendar-conflict-resolver` | `calendar-conflict-resolver.executor.ts` | Resolves double-booking by proposing alternative staff |
| `resource-reassign` | `resource-reassign.executor.ts` | Reassigns a resource (room/bed/equipment) when conflict detected |

### Automation Policy Trust Ladder
`AutomationPolicy` (per workspaceId, per actionType):

| Level | Name | Behavior |
|---|---|---|
| 0 | Inform | Show in intelligence feed, no action UI |
| 1 | Recommend | Show with recommendation card, no pre-fill |
| 2 | Prepare | Pre-fill action form, show "Execute" button |
| 3 | Auto-execute | Run automatically if confidence ≥ threshold |
| 4 | Escalate | Send to manager inbox for decision |

Trust level starts at 2 (default) and adjusts based on:
- `successCount` — incremented when `ActionOutcome.isSuccessful = true`
- `failureCount` — incremented when `ActionOutcome.isSuccessful = false`

> **⚠️ Current State:** Trust level adjustment logic exists in `trust.service.ts` but the learning loop (`ActionOutcome` → `AutomationPolicy` confidence recalibration) is not wired.

---

## Layer 6: AI Service (OpenAI Integration)

`src/domains/intelligence/engines/ai.service.ts`

This service is the **real** OpenAI integration (as opposed to the mocked `llm-gateway.service.ts`):

### Functions

#### generateRelationshipSummary(customerId)
- **Model:** GPT-4o
- **Input:** Last 5 appointments + last 10 interactions
- **Output:** 3 sentences summarizing the relationship
- **Storage:** `Customer.aiRelationshipSummary`
- **Triggered by:** `appointment.completed` event via `ai.listeners.ts`

#### generateNextBestAction(customerId)  
- **Model:** GPT-4o-mini
- **Input:** Last 3 appointments with service history
- **Output:** 1 specific next interaction recommendation (<20 words)
- **Storage:** `Customer.aiNextBestAction`
- **Triggered by:** `appointment.completed` event via `ai.listeners.ts`

#### generateEmbedding(text)
- **Model:** text-embedding-3-small
- **Input:** Relationship memory text
- **Output:** 1536-dimension float array
- **Storage:** `RelationshipMemory.embedding` (pgvector)
- **When to use:** When a new memory is created (not yet automatically triggered)

### Cost Tracking
`AICostAccountingService.recordCost()` is called after every LLM operation:
- Records: `workspaceId`, `feature`, `computeMs`, `apiCost`
- Stored in `AICostLog` model
- Enables per-workspace, per-feature cost attribution

---

## Layer 6 (Continued): LLM Gateway vs AI Service

Two different AI interfaces exist in the codebase — this is a design inconsistency:

| Aspect | `ai.service.ts` | `llm-gateway.service.ts` |
|---|---|---|
| Status | **REAL** — uses OpenAI SDK | **MOCKED** — returns hardcoded string |
| PII handling | Not masked (sends customer name to OpenAI) | Calls `maskPII()` before sending |
| Cost tracking | Via `AICostAccountingService` | Via `AICostAccountingService` |
| Provider | OpenAI (gpt-4o, gpt-4o-mini, text-embedding-3-small) | Any (provider-agnostic interface) |
| Use cases | Customer summaries, next actions, embeddings | General business intelligence narration |

**Recommendation:** Migrate `ai.service.ts` to go through `llm-gateway.service.ts` to enforce PII masking and cost tracking at the gateway level. Connect the gateway to a real LLM provider.

---

## Owner Intelligence Dashboard

`src/domains/intelligence/services/owner-intelligence.service.ts`

The owner dashboard aggregates data from multiple intelligence engines in parallel:

```typescript
const [
  revenueData,       // revenueIntelligenceService.getRevenueIntelligence()
  retentionData,     // retentionIntelligenceService.getRetentionIntelligence()
  capacityData,      // capacityIntelligenceService.getCapacityIntelligence()
  staffData,         // staffIntelligenceService.getStaffIntelligence()
  growthData,        // growthEngineService.getGrowthIntelligence()
  signals,           // db.signal.findMany({ status: 'active' })
  opportunities,     // db.opportunity.findMany({ status: 'identified' })
  businessGoals,     // db.businessGoal.findMany()
] = await Promise.all([...])
```

### Business Health Score (Owner View)
Computed by `business-health.service.computeHealthScore()`:

```
6 dimensions, each normalized 0-100:
  1. Retention rate (30-70% range → 0-100 scale)
  2. Revenue momentum (direction + collection rate)
  3. Growth score (new customers vs lapsed)
  4. Profitability (estimated margin %)

Overall = arithmetic mean of 6 daily snapshot dimensions (cron):
  Relationships, Rebooking, Team, Reputation, Revenue Quality, Operations
```

---

## Intelligence Domain Models Reference

### Signal Model
```
Signal {
  id, workspaceId
  type: string           // Signal code (e.g. "LOW_UTILIZATION_TODAY")
  severity: info|warning|critical
  status: active|read|dismissed|expired
  title, description
  entityType?, entityId? // Optional affected entity
  metadata: Json         // { domain, confidence, metrics }
  expiresAt?, readAt?, dismissedAt?
  createdAt
}
```

### Opportunity Model
```
Opportunity {
  id, workspaceId
  type: string           // Opportunity category
  priority: high|medium|low
  status: identified|actioned|dismissed|expired|converted
  title, description
  potentialValue: Decimal // ₹ value estimate
  entityType?, entityId?
  metadata: Json
  actionedAt?, actionedBy?, expiresAt?
  createdAt
}
```

### BusinessMemory Model
```
BusinessMemory {
  id, workspaceId
  category: seasonality|pricing|campaign|customer_behavior|operational
  pattern: string         // Pattern description
  confidence: Float (0-100)
  dataPoints: Int         // Number of observations supporting this pattern
  firstObserved, lastConfirmed
}
```

### AutomationPolicy Model
```
AutomationPolicy {
  id, workspaceId
  actionType: string      // e.g., "rebooking", "recovery", "waitlist_fill"
  currentLevel: Int (0-4) // Trust level
  successCount, failureCount
  confidenceScore: Float  // Calibrated confidence
  createdAt, updatedAt
  
  UNIQUE: [workspaceId, actionType]
}
```

### AIDecisionLog Model (Immutable Audit Trail)
```
AIDecisionLog {
  id, workspaceId
  decisionType: "recommendation"|"prepared_action"|"auto_execute"
  actionType: "rebooking"|"recovery"|"waitlist_fill"|...
  entityType, entityId
  confidence: Int
  reasoning: Json         // Structured explanation of decision
  proposedAction: Json    // What was proposed
  humanResponse: "accepted"|"rejected"|"modified"?
  modifiedAction: Json?
  executedAt?, outcomeSuccess?, outcomeImpact?, measuredAt?
  createdAt
}
```

---

## Today Page Intelligence (Separate from APEX Pipeline)

The Today Dashboard has its own simpler intelligence system that complements the APEX pipeline:

### The One Thing Algorithm
Located in `today-mission.service.ts`:

```
1. Inputs:
   - CustomersAtRisk (pre-computed table, refreshed every 2h)
   - ExpiringEntitlements (live query, filtered to next 7 days)
   - Today's appointments (for context)
   
2. Generate candidates:
   - Each CustomerAtRisk → { id, priority: 2, annualRevenue, confidencePercent: 92, effortMinutes: 2 }
   - Each ExpiringEntitlement → { id, priority: 2, annualRevenue, confidencePercent: 88, effortMinutes: 2 }
   
3. Filter: remove snoozed IDs + dismissed IDs
   
4. Rank via actionRankerService.rank() (multi-factor scoring)
   
5. #1 result = "The One Thing"
```

### ActionRankerService Scoring
`src/shared/services/action-ranker.service.ts`

The ranker computes a composite score per candidate:
```
score = (priority_weight × priority_score)
      + (revenue_weight × normalized_annual_revenue)
      + (confidence_weight × confidencePercent)
      - (effort_weight × effortMinutes)
```

Weights vary by `businessType`. For a salon:
- High-value customer retention actions score highest
- Low-effort, high-confidence actions preferred
- Critical operations (open checkouts, overdue no-shows) always prioritized

---

## Recovery Intelligence

`src/domains/intelligence/workflows/recovery-engine.service.ts`

Three specialized services for customer recovery:

### RecoveryScoringService
Scores each at-risk customer's recovery potential:
- Visit history depth (recent visits = more data = higher scoring confidence)
- LTV (high-value customers prioritized)
- Days overdue (moderate overdue = more recoverable than extremely lapsed)
- Previous recovery attempts (diminishing returns)

### RecoveryAlgorithmService
Selects the optimal recovery strategy:
- `immediate_personal_call` — for VIP, >₹50k LTV
- `whatsapp_offer` — for regular, 30-90 days lapsed
- `email_newsletter` — for lapsed >90 days
- `write_off` — for >180 days, low LTV, repeated failed recoveries

### CommunicationPreviewService
Generates a preview of what the recovery message would look like before execution.

---

## Intelligence System Gaps Summary

| Gap | Severity | Evidence |
|---|---|---|
| LLM gateway is mocked | Critical | `llm-gateway.service.ts:26` — hardcoded string |
| Goals layer always empty | High | `intelligence-pipeline.service.ts:76` — `const goals: any[] = []` |
| Context profile hardcoded | High | `intelligence-pipeline.service.ts:57-62` — hardcoded businessType, tier, target |
| Learning loop not wired | High | `ActionOutcome` model populated but no feedback → `AutomationPolicy` |
| 3 of ~20 decision rules implemented | High | `decision-engine.service.ts:21-76` |
| Vector search not implemented | Medium | `RelationshipMemory.embedding` field exists, no semantic query code |
| Signal auto-expiry not scheduled | Medium | No cron job removes stale signals |
| `BusinessMemory` patterns not written | Medium | No code writes to `BusinessMemory` |
| PII sent to OpenAI in `ai.service.ts` | High | Customer name + interaction content sent without masking |
| AI service not rate-limited | Medium | No per-workspace request throttling |
| APEX pipeline not on a schedule | High | Called on demand, not continuously |

---

## Version History

| Version | Date | Changes |
|---|---|---|
| 1.0.0 | 2026-07-10 | Initial creation from full codebase traversal |
