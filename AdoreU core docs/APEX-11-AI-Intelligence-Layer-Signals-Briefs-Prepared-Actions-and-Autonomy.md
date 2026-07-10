# APEX-11: AI Intelligence Layer — Signals, Briefs, Prepared Actions & AI Autonomy

**Classification:** Canonical Source of Truth — AI Product Layer  
**Target Audience:** AI Product Managers, AI Engineers, Product Managers, UX Designers  
**Scope:** The complete AI product experience — how intelligence is packaged, presented, and acted upon  
**Prerequisites:** APEX-01 through APEX-10

---

## Executive Summary

APEX-10 defined the data and model foundations. This document defines the product layer that sits above those models — how intelligence is packaged, presented, personalized, and acted upon by the humans who run hospitality businesses.

The AI Intelligence Layer is the most differentiated part of AdoreU. Competitors have scheduling. Competitors have invoicing. No competitor has an intelligence layer that observes the entire business, synthesizes patterns across thousands of data points, prepares human-quality actions, and learns continuously from the outcomes.

The central design challenge: AI intelligence must make users feel more capable, not more surveilled. It must feel like a trusted advisor, not a surveillance system. Every design decision in this layer must pass the "does this feel helpful or creepy?" test.

---

## Chapter 1: The AI Intelligence Framework

### The Four Intelligence Products

AdoreU's AI delivers intelligence through four distinct products:

**Product 1: The Daily Brief**  
A daily narrative prepared by AI that gives each user a role-specific summary of what matters today. Not a dashboard of metrics — a coherent narrative with highlighted priorities.

**Product 2: Signals**  
Persistent observations about the business state that require awareness or action. Signals are AI-detected patterns that deviate from expected norms or represent important trends.

**Product 3: Opportunities**  
Proactively identified revenue and relationship opportunities — specific, actionable, time-bounded. "You have 3 open slots on Wednesday afternoon. Here are 4 clients who historically respond well to midweek offers."

**Product 4: Prepared Actions**  
Complete, ready-to-execute actions that the AI has assembled on behalf of the user — requiring only review and approval. Not "you should send a message" — the message is drafted, the audience is selected, the timing is optimized.

### The Intelligence Priority Framework

All intelligence is prioritized using a four-level framework:

**Critical:** Requires immediate action. Business impact if not addressed within hours.  
*Example: "Payment terminal offline. 3 checkouts pending."*

**High:** Should be addressed today. Significant business impact potential.  
*Example: "Your top revenue client hasn't rebooked and is 4 weeks past her usual interval."*

**Medium:** Should be addressed this week. Meaningful opportunity or risk.  
*Example: "Your Wednesday slots have been consistently 40% empty for 6 weeks."*

**Low:** Informational. Interesting but not urgent.  
*Example: "Your colour service revenue grew 12% last month."*

---

## Chapter 2: The Daily Brief

### What the Daily Brief Is

The Daily Brief is a personalized, role-specific business narrative generated fresh every morning for each AdoreU user. It is the first thing a user should see when they start their day with AdoreU.

It is not a collection of metrics. It is not a list of alerts. It is a coherent narrative — written in natural language, drawing connections between data points that no dashboard can show.

### Daily Brief Design Principles

**Narrative over data:** The Brief tells a story. "Yesterday was your strongest Tuesday in 3 months, driven by colour services — Emma had her best day of the quarter." Not: "Revenue: $2,840. Change: +14%."

**Relevant over comprehensive:** The Brief says what matters today, not everything that happened. It makes editorial judgments about significance.

**Personalized by role:** The owner's brief and the manager's brief are different documents, even if they describe the same business day.

**Honest about uncertainty:** When the AI is uncertain, it says so. "I'm still building my understanding of your seasonal patterns, so this forecast has wider-than-usual uncertainty bounds."

**Action-connected:** Every significant observation in the Brief connects to a signal, opportunity, or prepared action. Reading the Brief should prompt clear next steps.

### Owner Daily Brief Structure

```
GREETING + DATE CONTEXT
"Good morning, Priya. It's Thursday — your busiest day of the week."

YESTERDAY'S PERFORMANCE
"Yesterday: $3,240 across 16 appointments (Emma and Marco both had excellent days).
This was 8% above your Wednesday average."

TODAY'S OUTLOOK
"Today you have 22 appointments booked — 94% of available capacity.
Forecast revenue: $4,100–$4,400."

KEY SIGNAL (highest priority)
"One thing to watch: 4 clients are past their expected return window,
including two VIPs. I've prepared outreach for all four."

OPPORTUNITY
"Your Saturday colour slots next week are filling fast — 
only 2 open. Last Saturday you turned away 3 walk-in colour requests.
Consider adding capacity or prioritizing bookings."

PREPARED ACTIONS READY
"3 prepared actions ready for your review."
```

### Manager/Reception Daily Brief Structure

```
TODAY'S SCHEDULE BRIEF
"22 appointments across 5 staff. Fully booked until 2 PM.
Kiona has a gap at 2:30 that can take a cut or treatment."

ATTENTION ITEMS
"2 guests haven't confirmed yet for today — I'll send reminders now.
James Wong's 11 AM is a first-time visit — worth a warm welcome."

YESTERDAY'S CLOSE
"Yesterday closed at $3,240. End-of-day was clean. No pending items."

ONE THING TO KNOW
"It's Sarah Mitchell's birthday this week — she's booked for Saturday.
Might be nice to have something small ready."
```

### Professional Daily Brief Structure

```
YOUR DAY
"You have 6 clients today. Your first is Emma at 9 AM — 
she's returning for her 6-week colour refresh.
Last formula: Wella 7/43 roots, 9/8 lengths."

CLIENT TO WATCH
"Your 2 PM is Priya Sharma — third visit, first time with colour.
She mentioned a special event in October at her last consultation."

TODAY'S GOAL
"If you rebook all 6 clients today, you'll hit your weekly
personal target. Current: 4 of 6 rebooked."
```

---

## Chapter 3: Signals

### What a Signal Is

A signal is an AI-detected observation about the business that deviates meaningfully from expected patterns. Signals are not predictions — they are observations about what is already happening or has happened.

### Signal Taxonomy

**Retention Signals:**
- At-risk guest detected (visit interval exceeded)
- Dormant guest cohort growing
- VIP guest approaching churn threshold
- Post-new-client retention rate declining

**Revenue Signals:**
- Revenue tracking below target for the period
- High-value service category revenue declining
- Average ticket value declining
- Commission-heavy appointments dropping

**Operational Signals:**
- No-show rate elevated (vs. rolling average)
- Cancellation surge in progress
- Specific time slot consistently underperforming
- Staff utilization imbalanced across team

**Inventory Signals:**
- Product stock below minimum threshold
- Usage rate change detected (possible theft/waste)
- Product approaching expiry

**Quality Signals:**
- Guest satisfaction score declining
- Specific staff member's rebooking rate declining
- New client conversion rate (first visit → return) declining

**Growth Signals:**
- Referral rate increasing (positive)
- Organic discovery increasing (positive)
- Booking lead time increasing (demand signal)

### Signal Lifecycle

```
DETECTED
AI model identifies deviation from expected pattern
      ↓
EVALUATED
Severity scored. Priority assigned.
Context enriched (which guests, what period, how significant)
      ↓
SURFACED
Signal delivered to appropriate role(s)
      ↓
      ├─→ ACKNOWLEDGED
      │   User has seen signal, no action taken
      │
      ├─→ ACTION TAKEN
      │   User acted on signal (via prepared action or custom)
      │         ↓
      │   RESOLVED
      │   Signal resolved (pattern corrected)
      │         ↓
      │   OUTCOME MEASURED
      │   Did the action improve the metric?
      │
      └─→ DISMISSED
          User dismissed signal
          Feedback option: "not relevant" | "already handled" | "snooze"
```

### Signal Presentation Rules

1. **Maximum 3 active signals** visible in the primary view. More exist in the signal feed but are not pushed.
2. **One critical signal at a time.** Multiple simultaneous critical signals are a system error — something is wrong with the signal prioritization.
3. **Signals expire.** A signal not acted on within its relevance window auto-resolves and is moved to history.
4. **Signals learn from dismissal.** Repeated dismissal of a signal type calibrates the AI's threshold for that workspace.

---

## Chapter 4: Opportunities

### What an Opportunity Is

An opportunity is a specific, bounded chance to improve business performance that the AI has identified and quantified. Unlike signals (which are about what's wrong), opportunities are about what could be better.

### Opportunity Types

**Revenue Opportunities:**
- Capacity gaps that could be filled (specific slots, specific staff)
- Upsell opportunities for upcoming appointments (guests who typically respond to add-ons)
- Membership conversion candidates (high-frequency guests not on membership)
- Package pre-purchase for upcoming services (bulk discount captures loyalty)

**Retention Opportunities:**
- Re-engagement window for at-risk guests (within the highest-response period)
- Birthday and anniversary recognition (within 7-day window)
- Milestone celebration triggers (10th visit, 2-year anniversary)
- Post-treatment care plan follow-up timing

**Growth Opportunities:**
- Referral program activation for high-satisfaction advocates
- Review request timing (optimal post-visit window)
- New service introduction for guests likely to respond
- Off-peak demand stimulation (when specific clients are historically available)

**Operational Opportunities:**
- Schedule optimization suggestions (sequence improvements)
- Staff skill development gaps (services with demand but no supply)
- Room/resource utilization improvements

### Opportunity Presentation

Every opportunity is presented with:
1. **The opportunity statement** — Clear, specific, quantified
2. **Why now** — Why the AI identified this at this moment
3. **Expected outcome** — Predicted impact (with confidence range)
4. **The recommended action** — Exactly what to do
5. **Effort required** — How much work this will take
6. **Time sensitivity** — When this opportunity expires

```
OPPORTUNITY

💰 Fill your Wednesday afternoon gaps
   
   You have 3 open slots next Wednesday (2 PM–5 PM). 
   These have been empty for 4 consecutive Wednesdays.
   
   WHY NOW: Next week is the 3rd of the month — historically
   your highest midweek demand period.
   
   RECOMMENDED ACTION: Offer these slots to 6 clients who 
   responded positively to your last midweek promo (April).
   
   EXPECTED OUTCOME: 2–3 bookings. $280–$420 additional revenue.
   
   EFFORT: 1 click to review and send. I've drafted the message.
   
   [Review Prepared Campaign] [Snooze 3 days] [Dismiss]
```

---

## Chapter 5: Prepared Actions

### What a Prepared Action Is

A prepared action is the most powerful expression of AdoreU's AI — a complete, ready-to-execute action that the AI has assembled on behalf of the business owner or manager.

The AI does not say "you should send a message." It drafts the message, selects the optimal audience, recommends the best channel and timing, and presents everything for human review in a single approval action.

The human's role shifts from **execution** to **judgment**. They review what the AI has prepared, apply their knowledge and values, and either approve (AI executes), modify (human adjusts, AI executes), or decline (AI learns from the choice).

### Prepared Action Types

**Communication Actions:**
- Retention message to at-risk guest
- Birthday offer to upcoming birthday client
- Re-engagement campaign to dormant segment
- Post-visit care advice follow-up
- Rebooking suggestion to unbooked clients

**Booking Actions:**
- Rebook a cancelled appointment (AI identifies next best slot)
- Fill a no-show slot with an available walk-in from waitlist
- Schedule next appointment based on service cadence (e.g., 6-week colour)

**Financial Actions:**
- Membership renewal reminder campaign
- Package purchase offer to high-frequency non-member
- Gift voucher promotion to advocacy segment

**Operational Actions:**
- Inventory reorder (pre-populated purchase order)
- Staff schedule adjustment (to optimize for predicted demand)

### The Prepared Action Object

Every prepared action has a complete, reviewable representation:

```
┌─ ✦ PREPARED ACTION ────────────────────────────────────────┐
│                                                             │
│ TYPE: Retention Outreach                                    │
│ PRIORITY: High                                              │
│ CREATED: Today, 6:00 AM                                     │
│ EXPIRES: Tomorrow, 9:00 AM                                  │
│                                                             │
│ FOR: Sarah Mitchell                                         │
│ REASON: 9 weeks since last visit (6-week average interval)  │
│                                                             │
│ ACTION: Send WhatsApp message                               │
│ CHANNEL: WhatsApp (Sarah's preferred channel)               │
│ SEND TIME: Today, 10:30 AM (AI-optimal time for Sarah)      │
│                                                             │
│ MESSAGE PREVIEW:                                            │
│ ─────────────────────────────────────────────              │
│ Hi Sarah! It's been a little while and we've been          │
│ thinking of you 🌿                                          │
│                                                             │
│ Emma has a couple of spots open this week if you're         │
│ due for your colour refresh. Would love to see you!        │
│ ─────────────────────────────────────────────              │
│                                                             │
│ EXPECTED OUTCOME: 64% rebooking rate on similar messages   │
│ CONFIDENCE: ●●●●○ 82%                                       │
│                                                             │
│ [✓ Approve & Send] [✎ Edit Message] [⏰ Reschedule] [✕]    │
└─────────────────────────────────────────────────────────────┘
```

### Prepared Action Approval Policies

**Human approval required for all communication actions.** No message is sent to a guest without explicit human review and approval. This is non-negotiable.

**Human approval required for all financial actions.** No charge, discount, or purchase order is processed without explicit human approval.

**Configurable autonomy for operational actions.** Certain operational actions (sending pre-configured appointment reminders, generating reorder notifications) can be set to auto-execute within defined parameters. This requires explicit configuration by the owner.

---

## Chapter 6: The AI Autonomy Spectrum

### The Five Autonomy Levels

Every AI capability in AdoreU operates at a defined autonomy level. The level determines the degree of human involvement required.

**Level 1: Observe**  
AI observes business events. No output visible to users. Builds models.  
*Example: Tracking appointment cadence for every guest.*

**Level 2: Inform**  
AI surfaces observations and insights. No action required. Purely informational.  
*Example: "Your Tuesday revenue has been growing for 8 consecutive weeks."*

**Level 3: Recommend**  
AI recommends specific actions. Human decides whether to act and how.  
*Example: "I suggest offering a midweek promotion to these 12 clients."*

**Level 4: Prepare**  
AI prepares complete, ready-to-execute actions for human approval.  
*Example: Full message campaign drafted, audience selected, timing optimized. One-click approval.*

**Level 5: Execute**  
AI executes within defined parameters without per-action human approval.  
*Example: Automated appointment reminders sent at configured intervals without individual approval.*

### How Autonomy Levels Are Assigned

**Default new workspace:** All capabilities start at Level 3 maximum. Level 5 is not available until the workspace has operated for 90 days and has explicitly configured and approved automation rules.

**Autonomy expansion:** Owner explicitly expands autonomy for specific capability types. Each expansion requires: understanding what the automation does, setting parameters, and confirming.

**Autonomy contraction:** Any user can flag an AI action for review. Owner can reduce autonomy at any time.

**Audit at every level:** Every AI action at every autonomy level is logged with full context: what was done, why, by which model, with what confidence.

---

## Chapter 7: The AI Conversation Interface

### When Conversation is the Right Interface

The Daily Brief, signals, and prepared actions handle the AI's proactive intelligence. The conversation interface handles reactive intelligence — when a user has a specific question the AI-native surfaces don't already answer.

**Appropriate uses of AI conversation:**
- Ad-hoc business intelligence queries ("Which staff member had the highest tip rate last month?")
- What-if analysis ("If I increase my colour service price by 10%, how might it affect bookings?")
- Client-specific queries ("Tell me everything relevant about Sarah before her appointment tomorrow")
- Explanation requests ("Why did my revenue drop last Tuesday?")
- Campaign ideas ("Suggest 3 marketing ideas for the summer season")
- Policy questions ("What is the optimal cancellation policy for a business at my scale?")

**Not appropriate uses of AI conversation:**
- Anything that should be a prepared action (the AI proactively prepares)
- Simple data lookups (better served by search)
- Real-time operational management (better served by the operational dashboard)

### Conversation Interface Design

The AI conversation is not a chatbot. It is a command-line interface for intelligence — fast, structured, and deeply integrated with the business context.

**Context awareness:** The AI conversation always knows the current user's role, the business's state, and the last 30 days of business context. The user does not need to explain their business in every query.

**Structured responses:** Wherever possible, AI responses include structured data visualizations, not just text. "Your top 5 clients by revenue this quarter" includes a ranked list with values, not a paragraph.

**Action integration:** AI conversation responses can trigger prepared actions. "Send a message to my at-risk clients" results in a prepared action appearing for review — not the conversation sending a message directly.

**Conversation memory:** Within a session, the AI remembers context. Follow-up questions build on previous responses. Cross-session memory is limited to explicit preferences (not conversation content).

---

## Chapter 8: AI Trust & Safety

### The Trust Architecture

User trust in AI is earned through consistency, transparency, and demonstrated accuracy over time. The trust architecture ensures trust is built correctly and maintained.

**Transparency by default:** The AI always shows its work. Every recommendation includes an explanation. Every confidence score is explained. The basis for every insight is available on request.

**Graceful degradation:** When the AI is uncertain, it says so explicitly — and degrades to making less specific recommendations rather than making specific recommendations with low confidence.

**Correction feedback loops:** Every time a user corrects, dismisses, or modifies an AI recommendation, the correction is captured as a training signal. The AI improves from every correction.

**Explainability architecture:**  
Every intelligence output has an explanation stored alongside it:
- Which model produced this
- What input features drove the recommendation
- What historical patterns support it
- What the AI would need to be more confident

### AI Safety Boundaries

**Things AdoreU's AI will never do without explicit owner approval:**
- Send any communication to a guest
- Process any financial transaction
- Delete or modify any business record
- Access any data outside the workspace's own data

**Things AdoreU's AI will never do, period:**
- Make recommendations that appear discriminatory
- Suggest pricing that could constitute price gouging
- Generate content that is misleading about the business
- Share any workspace data with any other workspace

**AI failure modes and handling:**
- Model unavailable → Fall back to rule-based intelligence (not an error state, graceful degradation)
- Confidence below threshold → Do not surface to user (only surface when the AI is confident enough to be useful)
- Contradictory signals → Surface both with explanation, let human decide
- Anomaly in model behavior → Auto-pause model, alert engineering

---

## Chapter 9: The Learning System

### How AdoreU's AI Gets Better Over Time

The AI learning system captures every interaction outcome and feeds it back into the model training pipeline.

**Signal feedback:**
- When a user acts on a signal → positive signal for that signal type
- When a user dismisses "not relevant" → threshold adjustment
- When an action on a signal produces no improvement → outcome signal

**Recommendation feedback:**
- When a recommended service is purchased → positive recommendation signal
- When a recommendation is ignored → neutral or mild negative signal
- When a guest explicitly says they don't want that service → strong negative signal

**Prepared action feedback:**
- Approved actions: was the outcome what was predicted?
- Modified actions: what did the human change? (teaches the AI what it got wrong)
- Dismissed actions: why? (feeds type-specific dismissal learning)

**Communication outcome feedback:**
- Did the message result in a booking?
- Did the guest respond positively, negatively, or not at all?
- What was the booking value vs. the expected outcome?

### The Learning Flywheel

```
More usage
    ↓
More feedback signals
    ↓
Better model accuracy
    ↓
More useful intelligence
    ↓
More trust
    ↓
More usage (higher engagement, higher autonomy grants)
    ↓
[Flywheel continues]
```

This flywheel is AdoreU's most powerful competitive moat. Every business that uses AdoreU feeds a learning system that makes AdoreU better — not just for that business, but (via anonymized aggregate learning) for all businesses. A competitor entering the market starts cold; AdoreU's models have observed millions of hospitality business events.

---

## AI Intelligence Layer Deliverables

✅ Four intelligence product framework (Brief, Signals, Opportunities, Prepared Actions)  
✅ Intelligence priority framework (Critical / High / Medium / Low)  
✅ Daily Brief structure by role (Owner, Manager/Reception, Professional)  
✅ Signal taxonomy (Retention, Revenue, Operational, Inventory, Quality, Growth)  
✅ Signal lifecycle with feedback loop  
✅ Signal presentation rules  
✅ Opportunity type taxonomy with presentation format  
✅ Prepared Action complete specification (object schema, approval policies)  
✅ AI Autonomy Spectrum (5 levels with governance rules)  
✅ AI Conversation Interface design and appropriate uses  
✅ AI Trust & Safety architecture (transparency, correction, boundaries)  
✅ AI failure modes and graceful degradation  
✅ Learning system and the intelligence flywheel  

---

*This document is the AI product specification of AdoreU. Every intelligence feature, every signal, every prepared action, and every AI interaction must be designed and implemented according to the principles and specifications defined here.*
