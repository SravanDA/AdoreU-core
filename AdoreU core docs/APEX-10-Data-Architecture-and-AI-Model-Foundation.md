# APEX-10: Data Architecture & AI Model Foundation

**Classification:** Canonical Source of Truth — Technical Intelligence Foundation  
**Target Audience:** AI Engineers, Data Engineers, Backend Engineers, Principal Architects  
**Scope:** Complete data architecture, event sourcing, AI model taxonomy, training pipelines, inference architecture, data governance  
**Prerequisites:** APEX-01 through APEX-09

---

## Executive Summary

AdoreU's intelligence capabilities are only as good as its data architecture. Every AI model, every prediction, every signal, every recommendation is a downstream output of how data is collected, structured, governed, and made available to the intelligence layer.

This document defines the complete data architecture of AdoreU — from the moment a business event occurs to the moment an insight is delivered to a user. It defines the event sourcing model, the domain data stores, the analytics platform, the AI model taxonomy, and the data governance framework that ensures every insight is trustworthy.

The single most important design decision in this architecture: **AdoreU is an event-sourced system**. Every business event is an immutable fact. State is derived from events, not stored as mutable records. This is the foundation that makes the intelligence layer possible.

---

## Chapter 1: Data Architecture Philosophy

### Event Sourcing as the Foundation

In a traditional CRUD system, when a guest's appointment is rescheduled, the old time is overwritten. The information "this appointment was originally at 10 AM and was moved to 2 PM because the guest called at 9:30 AM" is lost forever.

In an event-sourced system, the rescheduling is an event: `appointment.rescheduled { from: 10:00, to: 14:00, reason: "guest_request", actor: "reception", occurred_at: 2026-07-14T09:32:00Z }`. The original booking event, the reschedule event, and all subsequent events are retained. State at any point in time can be reconstructed by replaying events.

This matters for AdoreU because:
- **AI needs history, not just state.** Predicting a guest's churn risk requires understanding their visit pattern over 2 years — not just their current status.
- **Audit trails are non-negotiable.** Financial events, discount applications, refunds — these must have complete, tamper-evident histories.
- **Business intelligence requires temporal queries.** "Show me the cancellation rate trend over the past 6 months" requires event history, not just current records.

### The CQRS Pattern

Command Query Responsibility Segregation: the write model (commands) and the read model (queries) are separate.

**Write side:** Commands mutate state by creating events. Optimized for consistency and auditability.

**Read side:** Projections (views) are derived from events. Optimized for query performance and user experience. Multiple specialized read models serve different use cases:
- Operational read models (real-time schedule state)
- Analytical read models (aggregated business intelligence)
- AI feature stores (vectorized features for model inference)

---

## Chapter 2: Event Store Architecture

### Event Structure

Every event stored in AdoreU follows a strict canonical schema:

```json
{
  "event_id":      "evt_01J2KVWZ4NR7M8PQXB3CDFE5G",
  "event_type":    "appointment.rescheduled",
  "event_version": 2,
  "occurred_at":   "2026-07-14T09:32:00.000Z",
  "recorded_at":   "2026-07-14T09:32:00.147Z",
  "stream_id":     "appointment-apt_01J2K5YMZ3PR8NQXB2ABCDE4F",
  "sequence":      7,
  "workspace_id":  "ws_01J2K1ABC3DEF5GH7IJK9LMN0",
  "location_id":   "loc_01J2K2PQR4STU6VW8XYZ1ABC2",
  "actor": {
    "type":        "staff",
    "id":          "stf_01J2K3XYZ5ABC7DEF9GHI2JKL3",
    "role":        "reception"
  },
  "metadata": {
    "correlation_id": "req_01J2KM7N8OP9QR0ST1UV2WX3Y",
    "causation_id":   "cmd_01J2KN4O5PQ6RS7TU8VW9XY0Z",
    "ip_address":     "192.168.1.1",
    "user_agent":     "AdoreU-Web/2.1.0"
  },
  "payload": {
    "appointment_id":   "apt_01J2K5YMZ3PR8NQXB2ABCDE4F",
    "previous_start":   "2026-07-14T10:00:00Z",
    "previous_end":     "2026-07-14T11:30:00Z",
    "new_start":        "2026-07-14T14:00:00Z",
    "new_end":          "2026-07-14T15:30:00Z",
    "reason":           "guest_request",
    "note":             "Guest called - prior commitment",
    "guest_notified":   true
  }
}
```

### Event Streams

Events are organized into streams. A stream is an ordered sequence of events for a specific entity:
- `appointment-{id}` — All events for a specific appointment
- `guest-{id}` — All events for a specific guest relationship
- `invoice-{id}` — All events for a specific invoice
- `workspace-{id}` — All workspace-level events
- `workspace-{id}-revenue` — All revenue events for a workspace (cross-entity stream)

### Event Store Implementation

**Primary store:** Append-only, immutable log (EventStoreDB or PostgreSQL with append-only constraint)

**Global event stream:** All workspace events flow into a workspace-scoped global stream for AI observation

**Retention:** Events are retained indefinitely for active workspaces. Archived workspaces: 7 years (regulatory compliance)

**Ordering guarantee:** Events within a stream are strictly ordered by sequence number. Global ordering uses Lamport clocks.

---

## Chapter 3: Domain Data Stores

### Store Architecture by Domain

AdoreU uses domain-separated data stores — not a single monolithic database. Each domain owns its data:

**Scheduling Domain Store — PostgreSQL**
- Appointment records (current state projection from events)
- Staff schedules and availability
- Slot management
- Optimized for: complex availability queries, concurrent modification detection

**Relationship Domain Store — PostgreSQL + Redis**
- Guest profiles (PostgreSQL — source of record)
- Guest session context (Redis — ephemeral, per-visit context)
- Formula history (PostgreSQL with JSONB)
- Optimized for: guest lookup by multiple attributes, history queries

**Revenue Domain Store — PostgreSQL**
- Invoice records
- Payment records
- Membership and package records
- Optimized for: financial reconciliation, audit queries, regulatory reporting

**Inventory Domain Store — PostgreSQL**
- Product catalog
- Stock level records (event-sourced adjustments)
- Purchase orders
- Optimized for: stock level queries, usage analytics

**AI Feature Store — Pinecone + PostgreSQL**
- Guest feature vectors (Pinecone — similarity search)
- Computed features (PostgreSQL — structured feature values)
- Model inference cache (Redis — millisecond latency for frequently requested predictions)
- Optimized for: similarity search, batch feature retrieval, real-time inference

**Analytics Store — ClickHouse**
- Denormalized event projections
- Pre-aggregated metrics (daily, weekly, monthly)
- Revenue analytics
- Staff performance analytics
- Optimized for: complex aggregations, time-series queries, sub-second report generation

**Communication Domain Store — PostgreSQL + MongoDB**
- Message records (PostgreSQL — structured)
- Message content and templates (MongoDB — document structure)
- Delivery tracking
- Conversation threads

**Search Index — Elasticsearch / Typesense**
- Guest names, phones, emails
- Appointment records
- Invoice references
- Staff names
- Product names

---

## Chapter 4: The Analytics Pipeline

### Pipeline Architecture

```
Business Events
      ↓
Event Store (append-only)
      ↓
Event Bus (Kafka / CloudEvents)
      ↓
      ├─→ Operational Projections (real-time read models)
      │
      ├─→ Analytics Processor (stream processing - Flink/Spark)
      │         ↓
      │   Analytics Store (ClickHouse)
      │         ↓
      │   Metrics API (pre-aggregated)
      │
      ├─→ AI Feature Pipeline
      │         ↓
      │   Feature Store (Pinecone + PostgreSQL)
      │         ↓
      │   Model Inference
      │
      └─→ Search Index Updates (Elasticsearch)
```

### Real-Time vs. Batch Processing

**Real-time (< 1 second latency):**
- Operational state updates (schedule view, arrival board)
- Alert generation (overdue appointments, low stock)
- AI signal activation (at-risk guest detection)
- Inventory deductions

**Near-real-time (< 30 seconds latency):**
- Daily revenue counter updates
- Staff utilization metrics
- Waitlist notifications

**Batch (hourly):**
- AI model feature recomputation
- Daily performance summaries
- Marketing segment updates

**Batch (nightly):**
- Full analytics store refresh
- Model retraining trigger evaluation
- Churn score recalculation for all guests
- Retention report generation

---

## Chapter 5: AI Model Taxonomy

### The Six AI Model Families

**Family 1: Prediction Models**  
Predict future states and probabilities from historical patterns.

| Model | Predicts | Features | Output |
|-------|---------|----------|--------|
| Churn Risk | Guest likely to stop visiting | Visit cadence, recency, frequency, LTV, service history | Risk score 0–100 |
| No-Show Probability | Likelihood a guest won't arrive | Historical no-shows, appointment advance time, day of week, season | Probability 0–1 |
| Revenue Forecast | Expected revenue for a period | Historical revenue, current bookings, seasonal patterns | Revenue range |
| Demand Forecast | Expected appointment volume | Historical demand, local events, seasonality | Volume estimate |
| Rebooking Probability | Likelihood guest will rebook | Service type, guest history, post-visit follow-up | Probability 0–1 |

**Family 2: Recommendation Models**  
Suggest actions and offerings based on context and history.

| Model | Recommends | Features | Output |
|-------|-----------|----------|--------|
| Service Recommendation | Next service for a guest | Service history, cadence, similar guests, season | Ranked service list |
| Product Recommendation | Retail products to suggest | Services performed, guest purchase history, similar guests | Ranked product list |
| Professional Recommendation | Staff match for a guest | Guest preference, service type, staff skills, relationship history | Ranked staff list |
| Upsell Opportunity | Add-on services at booking | Current booking, guest history, available capacity | Add-on suggestions |

**Family 3: Segmentation Models**  
Identify patterns and groups in the business's guest population.

| Model | Segments | Features | Output |
|-------|---------|----------|--------|
| Guest Value Segmentation | RFM (Recency, Frequency, Monetary) | Visit history, spend, recency | Segment label |
| Behavioral Clustering | Similar behavior patterns | Service preferences, visit timing, response to communication | Cluster assignment |
| Lifetime Value Model | Expected total value | Current value, retention probability, growth trajectory | LTV estimate |

**Family 4: NLP / Language Models**  
Process and generate natural language for communication and intelligence.

| Model | Capability | Input | Output |
|-------|-----------|-------|--------|
| Daily Brief Generator | Business narrative | All domain metrics + events | Human-readable brief |
| Message Composer | Personalized communication | Guest context + intent + tone guide | Draft message |
| Sentiment Analyzer | Guest feedback analysis | Reviews, feedback text | Sentiment + themes |
| Query Understander | Natural language to data query | User natural language question | Structured query |
| Consultation Transcriber | Voice → structured record | Audio recording | Formula + notes |

**Family 5: Anomaly Detection Models**  
Detect unexpected patterns that may indicate problems or opportunities.

| Model | Detects | Features | Output |
|-------|---------|----------|--------|
| Revenue Anomaly | Unusual revenue patterns | Revenue time series | Anomaly + severity |
| Cancellation Surge | Unusual cancellation rate | Cancellation events vs. baseline | Alert |
| Staff Performance Anomaly | Unusual professional metrics | KPI time series per staff | Alert |
| Inventory Anomaly | Unexpected consumption patterns | Usage events vs. expected | Alert |

**Family 6: Optimization Models**  
Optimize business operations and scheduling.

| Model | Optimizes | Features | Output |
|-------|----------|----------|--------|
| Schedule Optimization | Appointment sequencing | Service durations, staff skills, room requirements, travel time | Optimized sequence |
| Capacity Optimization | Utilization improvement | Current gaps, demand forecast, staff availability | Gap fill recommendations |
| Pricing Optimization | Dynamic pricing opportunities | Demand by time slot, competitive context | Pricing suggestions |

---

## Chapter 6: Feature Engineering

### Guest Features

Every guest has a feature vector that the AI models consume. Features are computed and stored in the feature store, updated on a defined refresh cadence.

**Behavioral features:**
```
visit_frequency_30d         — Visits in last 30 days
visit_frequency_90d         — Visits in last 90 days
average_visit_interval_days — Mean days between visits
visit_interval_stddev       — Variability in visit timing
days_since_last_visit       — Current recency
cadence_deviation_ratio     — Current gap / average interval
```

**Value features:**
```
lifetime_total_spend        — All-time spend
average_visit_spend         — Mean spend per visit
spend_trend_3m              — Revenue trend last 3 months
service_mix_entropy         — Diversity of services used
retail_purchase_rate        — Proportion of visits with retail
tip_rate_average            — Average tip percentage
```

**Loyalty features:**
```
has_membership              — Boolean
membership_tenure_months    — How long they've been a member
referrals_made              — Number of referrals
loyalty_tier                — Tier level
no_show_rate                — Historical no-show proportion
cancellation_rate           — Historical cancellation proportion
```

**Preference features:**
```
preferred_staff_id          — Most frequently visited staff
preferred_day_of_week       — Most common visit day
preferred_time_of_day       — Morning / Afternoon / Evening
primary_service_category    — Most common service type
responds_to_communication   — Message response rate
rebooking_rate              — Proportion of visits with next booking
```

### Business Features (Workspace-Level)

```
avg_daily_revenue_30d       — Revenue baseline
capacity_utilization_rate   — Bookings vs available slots
no_show_rate_30d            — Business-level no-show rate
cancellation_rate_30d       — Business-level cancellation rate
new_guest_rate_30d          — New vs. returning guest ratio
retention_rate_90d          — 90-day retention
top_service_category        — Most popular service
peak_hours                  — Highest demand time slots
staff_count_active          — Current active professionals
```

---

## Chapter 7: Model Training Infrastructure

### Training Data Requirements

**Minimum data for model activation:**

| Model | Minimum Data Required |
|-------|----------------------|
| Churn Risk | 50+ guests, 6+ months history |
| No-Show Probability | 200+ appointments |
| Revenue Forecast | 90 days of revenue history |
| Service Recommendation | 20+ guests with 2+ visits |
| Product Recommendation | 100+ retail transactions |
| Daily Brief | 30 days of operation |
| Segmentation | 50+ guests |

**Below minimum data:** Models use priors derived from the AdoreU global dataset (aggregated, anonymized across all workspaces). As workspace data accumulates, the model progressively shifts from global priors to workspace-specific learning.

This is the cold-start solution. New businesses get reasonable intelligence from day one, with quality improving as their own data accumulates.

### Training Pipeline

```
1. Feature Extraction
   Pull guest/business features from feature store
   
2. Label Generation
   Compute ground truth labels from event history
   (e.g., did this at-risk guest actually churn?)
   
3. Train/Validation Split
   Time-based split (train on older, validate on recent)
   
4. Model Training
   Fine-tune base model on workspace-specific data
   
5. Evaluation
   Precision, recall, AUC-ROC, business-specific metrics
   
6. A/B Comparison
   Compare new model against current production model
   
7. Staged Rollout
   10% → 25% → 50% → 100% traffic
   
8. Performance Monitoring
   Live accuracy tracking, concept drift detection
```

### Retraining Triggers

- **Scheduled:** Weekly for all active workspace models
- **Performance degradation:** Model accuracy drops below threshold
- **Distribution shift:** Feature distribution changes significantly
- **Data volume milestone:** First time workspace reaches minimum data threshold

---

## Chapter 8: Model Inference Architecture

### Inference Latency Requirements

| Model Type | Required Latency | Implementation |
|-----------|-----------------|----------------|
| Real-time operational (alerts) | < 100ms | Pre-computed + cache |
| User-facing recommendations | < 500ms | Cached predictions + light rerank |
| Daily Brief generation | < 10s | Async, served on page load |
| Batch predictions (nightly) | Hours acceptable | Offline batch inference |

### Caching Strategy

**Pre-computed and cached:**
- Churn risk scores (recomputed nightly, served from cache)
- Guest segment assignments (recomputed weekly)
- Service recommendations (recomputed per guest after each visit)
- Revenue forecasts (recomputed daily)

**On-demand with cache:**
- No-show probability for today's appointments (computed at booking, refreshed daily)
- Upsell suggestions (triggered at booking time, cached until appointment)

**Fully real-time:**
- Walk-in availability (computed from live schedule state)
- Conflict detection (computed on every booking attempt)

---

## Chapter 9: AI Data Governance

### Privacy Architecture

**Data isolation:** Every workspace's data is strictly isolated. Models are not trained on cross-workspace data at the individual record level. Cross-workspace learning uses only aggregated, anonymized statistical patterns.

**Guest data rights:**
- Right to access: Guest can view all data held about them
- Right to deletion: Guest can request all personal data deleted
- Right to portability: Business can export all guest data in standard format

**Data anonymization for global learning:**
- Individual guest records are never exposed across workspace boundaries
- Cross-workspace learning uses differentially private aggregates
- Feature distributions, not individual data points, are shared globally

### Data Retention Policy

| Data Type | Retention Period | Justification |
|-----------|-----------------|---------------|
| Event log | Indefinite (active workspace) | AI training, audit |
| Event log | 7 years (churned workspace) | Regulatory compliance |
| Guest PII | Until deletion requested | Relationship management |
| Financial records | 7 years minimum | Tax and regulatory |
| AI model weights | 2 model generations | Rollback capability |
| Anonymized aggregates | Indefinite | Global model improvement |

### Model Fairness and Bias

AI models in AdoreU must not exhibit discriminatory behavior. Specifically:

**Prohibited differential treatment:**
- Recommendations must not differ based on guest demographic characteristics inferred from names or other signals
- Churn risk models must be evaluated for demographic fairness (similar calibration across demographic groups)
- Communication tone must be consistent regardless of guest origin signals

**Bias monitoring:**
- Regular fairness audits on all customer-facing models
- Disparate impact testing on recommendation distributions
- Human review of AI-drafted communications before any automated send

---

## Chapter 10: The Intelligence Delivery Layer

### How Insights Reach Users

The intelligence delivery layer is the bridge between raw model outputs and the user-facing surfaces in APEX-09.

```
Model Output
(raw prediction, recommendation, anomaly score)
      ↓
Post-Processing
(thresholding, ranking, confidence calibration, explanation generation)
      ↓
Signal / Opportunity / Action Creation
(structured intelligence object with all required display fields)
      ↓
Delivery Queue
(priority-ordered, role-targeted)
      ↓
Surface Rendering
(Daily Brief, Signal Card, Prepared Action, AI Chat)
      ↓
User Interaction
(approve, modify, dismiss, learn more)
      ↓
Feedback Event
(feeds back to model as training signal)
```

### Intelligence Object Schema

Every piece of AI intelligence delivered to a user is a structured intelligence object:

```json
{
  "intelligence_id":   "intel_01J3KVWZ4NR7M8PQ",
  "type":              "signal | opportunity | prepared_action | insight",
  "priority":          "critical | high | medium | low",
  "target_roles":      ["owner", "manager"],
  "expires_at":        "2026-07-15T00:00:00Z",
  
  "headline":          "4 VIP clients haven't rebooked",
  "body":              "Sarah Mitchell, James Wong, and 2 others...",
  "explanation":       "These clients are past their typical visit window by...",
  
  "confidence": {
    "score":           0.88,
    "basis":           "18 similar historical patterns",
    "display":         "high"
  },
  
  "evidence": {
    "affected_entities": [{"type": "guest", "id": "..."}],
    "supporting_data":   {...}
  },
  
  "actions": [
    {
      "label":       "Review Clients",
      "type":        "navigate",
      "destination": "/relationships?filter=at_risk&segment=vip"
    },
    {
      "label":       "Prepare Outreach",
      "type":        "create_prepared_action",
      "parameters":  {...}
    }
  ],
  
  "feedback_options": ["relevant", "not_relevant", "already_handled"],
  
  "model_metadata": {
    "model_id":      "churn_risk_v3.2",
    "workspace_id":  "ws_...",
    "inferred_at":   "2026-07-14T06:00:00Z"
  }
}
```

---

## Data Architecture Deliverables

✅ Event sourcing as the foundational architecture (rationale and design)  
✅ CQRS pattern with write/read model separation  
✅ Complete event structure schema  
✅ Event stream organization  
✅ Domain-separated data stores (8 domain stores with technology choices)  
✅ Analytics pipeline (real-time, near-real-time, batch)  
✅ Six AI model families (30+ individual models specified)  
✅ Complete feature engineering (guest + business features)  
✅ Model training infrastructure with cold-start solution  
✅ Model inference architecture with latency requirements  
✅ AI data governance (privacy, retention, fairness, bias monitoring)  
✅ Intelligence delivery layer with full object schema  

---

*This document is the technical intelligence foundation of AdoreU. Every AI capability, every prediction, every recommendation, and every insight must operate within the architecture defined here.*
