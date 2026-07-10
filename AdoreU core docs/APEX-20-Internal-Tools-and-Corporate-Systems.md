# APEX-20: Internal Tools & Corporate Systems

**Classification:** Canonical Source of Truth — Internal Operations  
**Target Audience:** Engineering Leadership, Internal Product Teams, Operations, Finance  
**Scope:** AdoreU's internal tooling — admin console, customer success platform, billing operations, support tooling, and internal data systems  
**Prerequisites:** APEX-01 through APEX-19

---

## Executive Summary

AdoreU's customer-facing product is only as good as the internal systems that support it. Every workspace that signs up must be onboarded correctly. Every billing event must be reconciled. Every support request must be resolved with full context. Every engineering incident must be investigated with the right data.

Internal tools are the operational substrate of AdoreU as a business. They are not glamorous, but they are the difference between a company that scales gracefully and one that drowns in manual coordination as it grows.

This document defines every internal system AdoreU operates — from the customer admin console to the support tooling to the billing infrastructure to the internal data platform.

---

## Chapter 1: The AdoreU Admin Console

### What the Admin Console Is

The Admin Console is AdoreU's internal control plane — the system through which AdoreU's own team manages every workspace, every customer account, every billing event, and every platform configuration.

Access to the Admin Console is strictly role-gated. No customer ever sees or accesses it. It is an internal-only surface.

### Admin Console Sections

**Workspace Management:**
- Search and view any workspace by name, email, ID, or phone
- View workspace configuration, feature flags, subscription status
- View all users within a workspace (not their data — only user accounts)
- Impersonate a workspace (with audit log — used only for debugging with consent)
- Modify workspace feature flag access
- Upgrade, downgrade, pause, or cancel workspace subscriptions
- View workspace health metrics (login frequency, feature usage, AI engagement)

**Customer Health Dashboard:**
- ARR (Annual Recurring Revenue) by cohort
- Churn rate and leading indicators
- Product engagement scores by workspace
- Support ticket volume by workspace
- Workspaces at risk (low engagement + recent tickets + billing issues)

**Billing Operations:**
- View all billing events (charges, refunds, disputes)
- Process manual billing adjustments
- Issue credits
- View and resolve failed payments
- Generate financial reconciliation reports
- Export billing data to accounting systems

**Platform Operations:**
- Feature flag management (create, modify, rollout)
- System health monitoring (live error rates, latency percentiles)
- Active incident management
- Deployment status
- Queue health (background job queues, webhook delivery queues)

**AI Platform Operations:**
- Model version registry (which model version is running for each capability)
- Model performance metrics (accuracy, drift, inference latency)
- Training job status
- Signal volume by type
- AI action approval rates (what % of prepared actions are being approved)

---

## Chapter 2: Customer Success Platform

### Customer Success Architecture

AdoreU's customer success function uses a structured platform to manage the health of every workspace relationship.

**Health Scoring (Product Health Score):**

Every workspace receives a composite health score updated weekly:

```
PRODUCT HEALTH SCORE — 7 components

1. Login Frequency (20%)
   How often does the owner/manager log in?
   Target: Daily during working days

2. Core Feature Usage (20%)
   Are bookings, checkouts, and guest profiles actively used?
   Target: All three used every working day

3. AI Engagement (15%)
   Is the Daily Brief being opened? Are signals being acted on?
   Target: Brief opened > 70% of days; signals acted on > 40%

4. Data Completeness (10%)
   How complete is the workspace configuration?
   Target: Service catalog, staff profiles, all configured

5. Guest Data Quality (10%)
   Average guest profile completeness
   Target: > 60% of guests have email or phone

6. Communication Activity (10%)
   Are automated messages being sent and received?
   Target: At least 1 active automation

7. Growth Indicators (15%)
   Is the workspace growing? New guests, repeat visits, revenue trend
   Target: Positive trend in 2+ indicators
```

**Health Score Thresholds:**
- 85–100: Healthy — advocate conversion candidate
- 70–84: Engaged — standard success motion
- 50–69: At Risk — proactive outreach required
- Below 50: Critical — immediate intervention

### Customer Success Playbooks

**Onboarding Playbook (Days 1–30):**
- Day 1: Welcome call scheduled (for accounts above SMB threshold)
- Day 3: Check that service catalog is configured
- Day 7: Check that first real bookings are happening
- Day 14: First AI engagement review
- Day 30: 30-day success review — metrics, feedback, open questions

**At-Risk Intervention Playbook:**
- CS alert when health score drops below 70
- Outreach within 48 hours of alert
- Identify root cause: product confusion, business change, satisfaction issue
- Tailored intervention based on root cause
- 30-day follow-up to confirm recovery

**Expansion Playbook:**
- Identify workspaces with healthy score and growing usage
- Identify applicable expansion opportunities: additional locations, higher plan, marketplace applications
- Outreach framed as value-adding, not upselling

---

## Chapter 3: Billing Infrastructure

### Subscription Management

AdoreU's subscription system handles the complete lifecycle of every workspace's commercial relationship.

**Subscription states:**
```
TRIAL → ACTIVE → [PAST_DUE → ACTIVE | CANCELLED]
                          └→ [PAUSED → ACTIVE | CANCELLED]
```

**Plan structure:**
- Starter: Single location, core features, limited AI
- Growth: Single location, full features, full AI, limited API
- Professional: Multi-location, full features, full AI, full API
- Enterprise: Custom pricing, custom features, dedicated support, SLA

**Billing cycles:**
- Monthly: Charged on the same date each month
- Annual: Charged annually with discount (typically 15–20% off monthly)
- Quarterly: Available for specific markets

**Usage-based billing (addons):**
- Additional SMS volume above plan limit
- Additional API calls above plan limit
- Additional staff seats above plan limit
- Additional locations above plan limit

### Revenue Recognition

AdoreU recognizes revenue according to ASC 606 / IFRS 15:
- Monthly subscriptions: Recognized in the month of service
- Annual subscriptions: Recognized pro-rata over 12 months (not on payment date)
- One-time implementation fees: Recognized over the implementation period
- Marketplace revenue share: Recognized when the underlying transaction occurs

The billing infrastructure maintains revenue recognition schedules and generates reports compatible with accounting reconciliation.

### Dunning Management

When a payment fails, the dunning system manages recovery:

```
Day 0:  Payment attempt fails
        → Email notification: "Payment failed"
        → Retry in 3 days

Day 3:  Retry
        → If success: subscription continues normally
        → If fail: Email + in-app notification "Please update payment method"
        → Retry in 5 days

Day 8:  Retry
        → If success: subscription continues normally
        → If fail: Account enters PAST_DUE state
        → Data access continues; some features restricted
        → CS team alerted for high-value accounts

Day 21: Final retry
        → If success: subscription continues normally
        → If fail: Subscription CANCELLED
        → Grace period: 7 days data access only (read-only)
        → Day 28: Data archived (not deleted) for 90 days
```

---

## Chapter 4: Support Operations

### Support Channel Architecture

AdoreU provides support through three channels tiered by plan:

**In-app Help (All plans):**
- Contextual help articles triggered by current page
- Video tutorials for key workflows
- AI-powered help search ("How do I...?")
- Self-service troubleshooting flows

**Email/Ticket Support (Growth+):**
- Support requests submitted via in-app form
- Response SLA: 24 hours (Growth), 12 hours (Professional)
- Full ticket history available to customer

**Priority Support (Enterprise):**
- Dedicated Slack channel
- Named Customer Success Manager
- Response SLA: 4 hours
- Emergency escalation path

### Support Tooling

Support agents use a purpose-built internal tool that provides:

**Workspace context panel:**
- Complete workspace state (subscription, features, health score)
- Recent events (bookings, invoices, errors) for the past 72 hours
- Active AI signals and their status
- Recent support history

**Safe debugging tools:**
- View workspace configuration without accessing business data
- Reproduce UI state using workspace configuration (not data)
- View error logs for specific operations
- Check integration health (payment terminal, WhatsApp connection)

**Resolution tools:**
- Issue credits
- Extend trials
- Adjust feature access temporarily
- Send system-generated notifications
- Escalate to engineering with pre-populated context

### Support Intelligence

The support system uses AI to improve support quality:

**Issue classification:** Incoming tickets automatically classified by type (billing, technical, product question, feedback).

**Similar ticket detection:** "This issue is similar to 47 tickets last month. Here's what resolved them."

**First-response draft:** AI drafts first response based on ticket content and resolution history. Support agent reviews and sends.

**Resolution prediction:** "Based on this ticket type and workspace state, estimated resolution time is 1.5 hours."

---

## Chapter 5: Internal Data Platform

### The Internal Data Warehouse

AdoreU operates an internal data warehouse separate from the product's operational data stores. The data warehouse is used exclusively for internal analysis — product analytics, business intelligence, customer health, and financial reporting.

**What lives in the internal data warehouse:**
- Aggregated product usage metrics (anonymized at workspace level)
- Subscription and revenue data (for internal finance)
- Customer health scores and trends
- Support ticket analytics
- AI model performance metrics
- Infrastructure cost and efficiency metrics

**What does NOT live in the internal data warehouse:**
- Any workspace-level guest data (PII)
- Any workspace financial records
- Any workspace business intelligence data

This separation is absolute. AdoreU's internal analysis uses aggregated, anonymized signals — never individual guest data from customer workspaces.

### Internal Analytics

**Business intelligence dashboards (internal):**
- Daily: MRR, new signups, churn, active workspaces
- Weekly: Product engagement trends, support volume, AI feature adoption
- Monthly: Cohort analysis, NPS trends, revenue forecasts

**Product analytics:**
- Feature adoption by plan and cohort
- User journey analysis (which features lead to expansion)
- AI intelligence engagement rates
- Booking workflow completion rates

---

## Chapter 6: Internal Communication & Coordination

### Engineering-to-Product Communication

**Incident communication:**
- P1/P2 incidents: Auto-notification to engineering leadership + product leadership
- Status page updates: Public-facing, updated within 15 minutes of incident declaration
- Post-incident summary: Shared with customer success within 24 hours for affected workspace communication

**Release communication:**
- Release notes prepared for every deployment
- User-facing changes flagged for in-app notification
- API changes flagged for developer communication

### Documentation Infrastructure

**Internal knowledge base:**
- Engineering runbooks (one per alert, per system, per incident type)
- Product decisions and rationale (decision log)
- Architecture diagrams (auto-generated from infrastructure code where possible)
- Customer success playbooks
- Support resolution database

**Documentation quality standards:**
- Every runbook: last reviewed date, owner, tested date
- Every API: documented before deployment
- Every architecture decision: recorded in Architecture Decision Records (ADRs)

---

## Internal Tools Deliverables

✅ Admin Console (6 sections: workspace management, customer health, billing, platform ops, AI ops)  
✅ Workspace impersonation with audit log  
✅ Product Health Score (7-component composite score with thresholds)  
✅ Customer Success playbooks (onboarding, at-risk intervention, expansion)  
✅ Subscription management (states, plan structure, usage-based billing)  
✅ Revenue recognition architecture (ASC 606 / IFRS 15)  
✅ Dunning management (28-day recovery cycle)  
✅ Support channel architecture (3 tiers with SLAs)  
✅ Support tooling (context panel, debugging tools, resolution tools)  
✅ Support intelligence (AI classification, similar ticket detection, response drafting)  
✅ Internal data warehouse (clear separation from customer data)  
✅ Internal analytics (daily/weekly/monthly dashboards)  
✅ Engineering-to-product communication protocols  
✅ Documentation infrastructure standards  

---

*This document defines the internal operational infrastructure of AdoreU. Every internal tool, internal process, and internal data system must be built and maintained according to the standards defined here.*
