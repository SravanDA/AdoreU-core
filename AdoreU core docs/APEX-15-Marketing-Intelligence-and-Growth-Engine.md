# APEX-15: Marketing Intelligence & Growth Engine

**Classification:** Canonical Source of Truth — Marketing & Growth  
**Target Audience:** Product Managers, Marketing Teams, AI Engineers, Business Owners  
**Scope:** Complete marketing system — audience intelligence, campaigns, automation, referrals, loyalty, and growth analytics  
**Prerequisites:** APEX-01 through APEX-14

---

## Executive Summary

Marketing in hospitality is fundamentally different from marketing in e-commerce. You are not trying to reach anonymous consumers with mass messages — you are nurturing existing relationships with people who have trusted you with their personal wellbeing and appearance.

The most effective marketing a hospitality business can do is the kind that feels like it is not marketing at all: a warm check-in after a new client's first visit, a thoughtful birthday message that references their preferred service, a midweek offer that acknowledges it's been a while and you'd love to see them.

AdoreU's marketing intelligence system is built on this principle: every communication is an act of relationship management, not an advertising transaction.

---

## Chapter 1: Marketing Philosophy

### Relationship Marketing vs. Transaction Marketing

**Transaction marketing:** Reach as many people as possible with a compelling offer. Optimize for conversions. Measure by click-through rate.

**Relationship marketing:** Nurture the people who already trust you. Deepen the relationship through relevance and recognition. Measure by retention, LTV, and referrals.

AdoreU is a relationship marketing system. It does not enable mass email blasts to purchased lists. It enables deeply personalized, perfectly timed communication with people who have invited the business into their lives.

### The Communication Consent Framework

Every marketing communication must be:
- **Consented:** The guest has explicitly opted in to this type of communication
- **Relevant:** The communication is connected to the guest's actual relationship with the business
- **Respectful:** The frequency and tone respect the guest's time and intelligence
- **Valuable:** The guest is better off for having received it

Marketing that violates these principles is not marketing — it is spam. AdoreU does not enable spam.

---

## Chapter 2: Audience Intelligence

### What Makes Hospitality Audiences Different

In most marketing software, audiences are defined by demographic or behavioral attributes from external data. In AdoreU, audiences are defined by relationship attributes — data the business has earned through genuine service relationships.

This means AdoreU audiences are:
- **Accurate:** Based on verified, first-party relationship data
- **Actionable:** Based on signals that indicate genuine opportunity
- **Permission-respecting:** Based only on data the guest has provided through their relationship

### Audience Builder

AdoreU's audience builder allows creation of precisely targeted audiences using any combination of:

**Visit attributes:**
- Last visit date (within X days / more than X days ago)
- Visit frequency (more than X / less than X visits in period)
- Total lifetime visits (threshold-based)
- Visit trend (increasing / stable / decreasing)

**Service attributes:**
- Has received specific service type
- Has never received specific service type (opportunity)
- Last service in specific category was more than X weeks ago
- Upcoming service due (based on typical cadence)

**Value attributes:**
- LTV above / below threshold
- Average spend per visit above / below threshold
- Membership status (is/is not a member)
- Membership tier (specific tier)

**Relationship attributes:**
- Journey stage (specific stage or stages)
- Risk score above threshold
- Has referred at least X guests
- Has never referred (referral activation opportunity)

**Communication attributes:**
- Has not been contacted in X days
- Has previously responded to specific campaign type
- Communication preference (specific channel)
- Has opted in to specific communication type

**Birthday/anniversary attributes:**
- Birthday within next X days
- Business anniversary within next X days (join date)
- Upcoming service anniversary

### AI-Powered Audiences

Beyond manual audience building, AdoreU's AI creates intelligent audiences automatically:

**"Most likely to rebook this week"** — Guests whose historical rebooking timing predicts they are in their rebooking window.

**"Best candidates for colour introduction"** — Guests who only book cuts but whose profile (visit frequency, spend, relationship depth) suggests they are candidates for their first colour.

**"Membership conversion candidates"** — High-frequency guests not on a membership whose visit pattern makes membership financially beneficial to both parties.

**"Referral activation"** — Guests with highest satisfaction signals and social engagement who have never made a referral — highest probability of referral conversion.

---

## Chapter 3: Campaign Architecture

### Campaign Types

**Retention Campaigns:**  
Re-engage guests who haven't been in recently. Time-sensitive — effectiveness drops sharply after 12 weeks of inactivity.

**Win-Back Campaigns:**  
Reach guests who are dormant (12+ weeks). More aggressive — may include a compelling offer. Lower baseline response rate.

**Birthday Campaigns:**  
Triggered by upcoming birthday. High engagement rate (feels personal, well-timed). Typically includes a small gift or offer.

**Rebooking Campaigns:**  
Gentle nudge for guests who left without rebooking. Sent at the optimal time based on the guest's historical rebooking window.

**Upsell Campaigns:**  
Targeted introduction of new services to guests whose profile suggests receptivity. Example: introducing keratin treatments to colour clients.

**Membership Campaigns:**  
Promote membership to non-members who meet the profile of current members (high frequency, consistent spend).

**Referral Campaigns:**  
Activate referrals from satisfied clients. Includes clear value proposition for both referrer and referred.

**Seasonal Campaigns:**  
Time-bound promotions tied to seasonal demand. Weddings season, summer, holiday gifts, back-to-school, etc.

**Event Campaigns:**  
Triggered by specific business events: new professional joining, new service launching, anniversary of the business.

### Campaign Builder

```
CAMPAIGN BUILDER

Step 1: AUDIENCE
[Select from saved audiences] or [Build new]
→ Estimated reach: 47 guests

Step 2: MESSAGE
[WhatsApp] [SMS] [Email]
Template: [Select] or [Write new]

Preview:
┌──────────────────────────────────────┐
│ Hi {{first_name}}! It's been a little│
│ while since we've seen you 🌿        │
│                                      │
│ {{professional_name}} is thinking of │
│ you — and has a couple of openings   │
│ this week if you're due for your     │
│ {{last_service_type}}.               │
│                                      │
│ Book here: [link]                    │
└──────────────────────────────────────┘

Personalization tokens: {{first_name}}, 
{{professional_name}}, {{last_service_type}},
{{days_since_visit}}, {{next_available_slot}},
{{membership_benefit}}

Step 3: TIMING
○ Send now
○ Schedule: [Date] [Time]
○ Send at optimal time (AI-recommended per recipient)

Step 4: REVIEW & SEND
[Preview for 5 random recipients] [Send]
```

### Message Personalization Engine

Every campaign message is personalized at the token level — not just the name. The personalization engine populates:

- Guest's first name (from profile)
- Their preferred professional's name
- Their last service type
- How many days since their last visit
- Their next available slot with preferred professional
- Their membership tier (if applicable)
- Their upcoming occasion (if known)
- Seasonal context

A single campaign template produces 47 different messages for 47 different guests — each one feeling like it was written specifically for that person.

---

## Chapter 4: Marketing Automation

### What Marketing Automation Is in AdoreU

Automation in AdoreU is not mass email blasting on a schedule. It is the systematic execution of relationship maintenance activities that would be impossible to do manually at scale.

The key distinction: **every automated communication must be indistinguishable from a personally sent message**.

If a guest can tell the message was automated — if it feels generic, mistimed, or irrelevant — the automation has failed.

### Core Automation Rules

**Appointment Lifecycle Automations (transactional — always active):**
- Booking confirmation: immediately on booking
- 48-hour reminder: 48 hours before appointment
- 24-hour reminder: 24 hours before appointment
- Same-day reminder: 2 hours before appointment
- Post-visit follow-up: 24–48 hours after appointment
- Rebooking prompt: 7 days after visit if no next appointment booked

**Relationship Automations (require configuration):**
- At-risk guest outreach: when churn risk exceeds threshold
- Birthday message: 7 days before birthday
- Business anniversary message: on annual anniversary of first visit
- Post-no-show outreach: 4 hours after missed appointment
- Win-back series: 4 weeks, 8 weeks, 12 weeks after last visit

**Review Automations:**
- Review request: 48 hours after a visit where satisfaction signals are positive
- Review thank-you: when a review is received

### Automation Governance

**Human review checkpoint:** Any automation that involves a discount or special offer requires owner approval before activation. Standard automations (reminders, follow-ups) can be activated without per-message approval.

**Frequency protection:** The automation engine enforces communication frequency limits even across multiple automation rules. A guest who triggers 3 automation rules simultaneously will receive only the highest-priority message within the defined frequency window.

**Opt-out processing:** Any opt-out is processed immediately and propagated to all automation queues. An opted-out guest must not receive any marketing communication within the same session they opted out.

---

## Chapter 5: Referral Programme

### The Referral Economy

Referrals are the highest-quality acquisition channel for hospitality businesses:
- Zero acquisition cost
- Pre-qualified trust (the referee vouches for the business)
- Higher first-visit conversion rate
- Higher long-term retention rate

AdoreU makes referral programmes systematic without making them feel mercenary.

### Referral Programme Design

**Structure:**
- Referrer reward: Incentive for the person who refers
- Referred guest reward: Incentive for the new guest to book
- Double-sided or single-sided (configurable)

**Reward types:**
- Service credit (most common — keeps the value in the business)
- Discount on next service
- Free add-on service
- Points/loyalty accumulation

**Referral tracking:**
- Every guest has a unique referral link
- When a new guest books via the link, referral is tracked
- When new guest's first appointment is completed, referral is confirmed
- Both rewards applied at confirmation

### Referral Intelligence

**Who refers most:** AI identifies the referral leaders in the business. These advocates deserve special recognition.

**What makes someone refer:** AI models referral probability based on: visit count, satisfaction signals, service type, social engagement patterns.

**Referral chain value:** AI calculates the total value tree of referred clients — a client who referred 3 clients who each referred 2 more has generated significant value beyond their personal LTV.

---

## Chapter 6: Loyalty Programme

### Loyalty Programme Architecture

AdoreU supports two loyalty models:

**Model 1: Points-Based Loyalty**
- Guests earn points for every dollar spent
- Points redeemable for services, products, or discounts
- Point multipliers for specific behaviors (referrals, reviews, off-peak visits)

```
Standard earn rate:    1 point per $1 spent
Colour services:       1.5x multiplier
Referral bonus:        200 points
Review bonus:          50 points
Birthday bonus:        100 points

Redemption:
500 points = $10 credit
1000 points = $25 credit (better rate at higher redemption)
```

**Model 2: Tier-Based Loyalty**
- Guests advance through tiers based on spend or visits in a period
- Higher tiers unlock better benefits

```
TIER STRUCTURE
───────────────────────────────────────────
Bronze   0–$999 annual spend
         5% service discount, priority booking
         
Silver   $1,000–$2,499 annual spend
         10% service discount, retail discount, birthday gift
         
Gold     $2,500–$4,999 annual spend
         15% service discount, 10% retail, dedicated stylist priority
         
Platinum $5,000+ annual spend
         20% service discount, 15% retail, exclusive access,
         annual complimentary treatment
```

### Loyalty Intelligence

**Point liability management:** AI tracks total outstanding points liability (total redeemable value of all unspent points). This is a real financial liability that owners need to understand.

**Engagement analysis:** Which tiers are most engaged? Which are at risk of tier drop (approaching the lower threshold from above)? What communication can protect tier status?

**Programme health:** Is the loyalty programme profitable? AI calculates: cost of loyalty benefits vs. incremental revenue from loyalty-driven behavior.

---

## Chapter 7: Growth Analytics

### Key Growth Metrics

**Acquisition metrics:**
- New clients per period (and trend)
- Acquisition channel breakdown (referral, online, walk-in, social)
- Cost per acquisition (if paid channels are used)
- Time to first visit (from lead to booking to arrival)

**Activation metrics:**
- First-visit conversion (booked → arrived → completed)
- Day-1 rebooking rate (rebooked before leaving first visit)

**Retention metrics:**
- 30-day retention (% of new clients who return within 30 days)
- 90-day retention
- 12-month retention
- Cohort retention curves (by acquisition month)

**Revenue metrics:**
- Revenue growth rate
- Revenue per client (growing or shrinking?)
- Service category revenue mix

**Referral metrics:**
- Referral rate (% of clients who refer at least once)
- Viral coefficient (total new clients via referral / referring clients)
- Referral quality (LTV of referred vs. organically acquired clients)

### Cohort Analysis

The most powerful retention tool is cohort analysis — seeing exactly how each month's new clients are retained over time.

```
COHORT RETENTION ANALYSIS

Cohort       Month 1  Month 2  Month 3  Month 6  Month 12
Jan 2025       87%      71%      62%      48%       38%
Feb 2025       89%      74%      65%      51%       --
Mar 2025       91%      76%      67%       --        --
Apr 2025       88%      75%       --        --        --
May 2025       90%       --        --        --        --

↑ Improving trend — recent cohorts retaining better than older ones.
This corresponds with the new onboarding flow launched in February.
```

---

## Chapter 8: Communication Channel Management

### Channel Architecture

AdoreU manages communication across five channels:

**WhatsApp Business:**
- Highest engagement rate (85%+ open rates)
- Rich media support (images, documents, buttons)
- Two-way conversation support
- Requires Meta Business verification
- Template pre-approval required for marketing messages

**SMS:**
- Broad reach (no app required)
- High open rates
- Character limit constraints
- Best for: reminders, simple follow-ups, time-sensitive communications

**Email:**
- Best for: detailed care instructions, receipts, campaign newsletters
- Lower open rates than WhatsApp/SMS
- Best channel for rich visual content
- Best for guests who prefer email communication

**Push Notifications (app users):**
- Only for guests with the AdoreU client app installed
- Best for: appointment reminders, time-sensitive offers
- Frequency must be strictly controlled to avoid notification fatigue

**In-App Messaging (guest-facing):**
- When guests log into the client app
- Best for: informational, discovery, non-urgent content

### Channel Selection Logic

When sending a communication, the channel selection follows:

1. Check guest's explicit channel preference
2. If no preference: use the channel with highest historical engagement for this guest
3. If no history: use business's default channel
4. If primary channel fails delivery: fall back to secondary channel
5. If all channels fail: log for manual follow-up

---

## Marketing Intelligence Deliverables

✅ Marketing philosophy (relationship marketing, consent framework)  
✅ Audience intelligence (manual builder + 4 AI-powered audiences)  
✅ Campaign architecture (8 campaign types)  
✅ Campaign builder with personalization engine (10+ tokens)  
✅ Marketing automation (7 transactional automations, 5 relationship automations)  
✅ Automation governance (frequency protection, opt-out handling)  
✅ Referral programme (structure, reward types, tracking, referral intelligence)  
✅ Loyalty programme (2 models: points-based and tier-based)  
✅ Loyalty intelligence (liability management, engagement analysis)  
✅ Growth analytics (acquisition, activation, retention, referral metrics)  
✅ Cohort retention analysis  
✅ Communication channel management (5 channels, selection logic)  

---

*This document is the marketing intelligence specification of AdoreU. Every campaign, automation, audience, and channel feature must be designed according to the principles and systems defined here.*
