# APEX-12: Guest Relationship Intelligence — Journeys, Care Plans & Lifetime Value

**Classification:** Canonical Source of Truth — Guest Intelligence  
**Target Audience:** Product Managers, AI Engineers, CX Designers, Backend Engineers  
**Scope:** Complete guest intelligence system — relationship health, journey architecture, care plans, LTV, and the memory system  
**Prerequisites:** APEX-01 through APEX-11

---

## Executive Summary

The guest relationship is the central asset of every hospitality business. More valuable than the location, more valuable than the equipment, more valuable than even the staff — the collection of deep, trusted relationships with clients who return, refer, and value what the business offers is irreplaceable.

AdoreU's guest relationship intelligence system is the most sophisticated capability in the platform. It transforms every guest from a database record into a fully understood relationship — with history, preferences, context, health score, care plan, journey stage, and a living model of what they need and value.

This is not CRM. CRM is a tool for managing contacts. This is Relationship Intelligence — a system that helps hospitality professionals do what the best ones already do naturally, at scale: remember everything, anticipate needs, and make every guest feel individually known.

---

## Chapter 1: The Relationship Philosophy

### What a Guest Relationship Actually Is

A guest relationship in a hospitality business is a series of trust investments:

**The guest invests:** Money, time, personal vulnerability (they hand you their appearance, their wellbeing, their confidence), and social capital (they refer people they care about).

**The professional invests:** Skill, attention, memory, care, and consistency.

The relationship deepens when the professional demonstrates that the guest's investments are valued and remembered. The relationship erodes when the professional treats the guest like a transaction — doesn't remember their preferences, doesn't notice their dissatisfaction, doesn't acknowledge their loyalty.

AdoreU's relationship intelligence system exists to amplify the professional's natural ability to build and sustain these deep relationships — not to replace the human dimension, but to ensure nothing important is forgotten and no opportunity to strengthen the relationship is missed.

### The Relationship Health Principle

Every guest relationship has a health state. Not just "active" or "inactive" — a rich health assessment that accounts for:
- Recency (when did they last visit?)
- Frequency (are they visiting as often as they used to?)
- Monetary (is their spend stable, growing, or declining?)
- Satisfaction (how satisfied do they appear based on all available signals?)
- Loyalty (how deeply committed are they — membership, referrals, consistent professional preference?)
- Engagement (do they respond to communication?)

This health assessment is not a single score — it is a multidimensional model that allows intelligent prioritization of attention.

---

## Chapter 2: The Guest Journey Architecture

### Guest Journey Definition

A guest journey is the complete arc of a guest's relationship with the business — from first discovery to deepest advocacy (or eventual departure). It is not a single visit — it is the entire lifetime experience.

Understanding which stage of the journey each guest is in determines what they need from the business, how to communicate with them, and what AdoreU's AI should prioritize on their behalf.

### The Six Journey Stages

**Stage 1: Discovery**  
Guest has become aware of the business. No visit yet. They may have: seen a social post, received a referral, found the business via search, or received an invitation.  
*AI focus: Conversion (getting them to book their first appointment)*  
*Risk: They may consider competitors. This window is time-sensitive.*

**Stage 2: First Experience**  
Guest has booked and is preparing for or has just completed their first visit.  
*AI focus: Impression quality (ensuring the first experience is exceptional), immediate rebooking*  
*Risk: First-visit impressions are disproportionately sticky — a poor first experience is very hard to recover from.*

**Stage 3: Relationship Building**  
Guest has visited 2–5 times. Still deciding how deeply they want to commit. Comparing against alternatives.  
*AI focus: Consistency, personalization depth, value demonstration*  
*Risk: This is the highest-churn stage. Guests who reach visit 6+ are significantly more likely to stay.*

**Stage 4: Established Loyalty**  
Guest visits consistently (6+ visits). Has a preferred professional. The business is their default for the service category.  
*AI focus: Deepening the relationship, introducing new services, membership conversion*  
*Risk: Complacency. The relationship is strong but can be eroded by perceived neglect or a significant service failure.*

**Stage 5: Advocacy**  
Guest actively refers others, posts reviews, is a brand ambassador. The relationship has reached its highest expression.  
*AI focus: Recognition, exclusive access, referral program activation, special experiences*  
*Risk: Advocates who feel unrecognized eventually disengage.*

**Stage 6: At Risk / Dormant**  
Visit cadence has declined significantly. Guest may be considering or have already found an alternative.  
*AI focus: Recovery — the right message, the right offer, the right timing*  
*Risk: Each week without action reduces recovery probability.*

### Journey Progression and Regression

Guest journeys do not only move forward. Guests regress — an established loyal client can become at-risk. The AI continuously monitors journey position and alerts when a guest moves in a negative direction.

**Progression triggers (examples):**
- First Visit → Relationship Building: completes and rebooks
- Relationship Building → Established Loyalty: 6th confirmed visit
- Established Loyalty → Advocacy: makes a confirmed referral

**Regression triggers (examples):**
- Established Loyalty → At Risk: visit interval exceeds average × 1.5
- At Risk → Dormant: no visit in 3+ months, no response to outreach
- Any stage → Departed: explicit cancellation or clear signal of permanent departure

---

## Chapter 3: Guest Profile Architecture

### The Comprehensive Guest Profile

Every guest in AdoreU has a rich, structured profile that grows more complete with every interaction. The profile is not a form to fill in — it is a living intelligence record that captures everything the business knows about this person.

**Identity layer:**
```
name                    — Full name (preferred name separate)
preferred_name          — What they like to be called
phone_numbers           — Primary + alternate, with preferred
email_addresses         — Primary + alternate
date_of_birth           — For birthday recognition
pronouns                — Personal pronouns (optional, respecting disclosure)
photo                   — For recognition at arrival
address                 — For records, not for marketing without consent
```

**Relationship layer:**
```
acquired_via            — How they found the business
acquisition_date        — First contact date
journey_stage           — Current journey position
relationship_score      — Multi-factor health score 0–100
preferred_professional  — Their primary trusted professional
secondary_professional  — Backup preference
visit_count             — Total confirmed visits
lifetime_value          — All-time verified spend
predicted_ltv           — AI-estimated future lifetime value
anniversary_date        — Date of first service
```

**Preference layer:**
```
service_preferences     — Preferred service types and specifics
communication_channel   — WhatsApp / SMS / Email / Phone
communication_timing    — Morning / Afternoon / Evening preference
contact_frequency_pref  — How often they want to hear from the business
product_preferences     — Known product affinities
in_salon_preferences    — Music preference, conversation style, refreshment
accessibility_needs     — Any physical requirements
```

**Health flags:**
```
medical_notes           — Health conditions relevant to services (e.g., allergies, conditions)
pregnancy_status        — For service safety (with appropriate permissions)
contraindications       — Service types to avoid and why
```

**Behavioral intelligence (AI-computed):**
```
churn_risk_score        — Current churn probability 0–100
engagement_score        — Communication responsiveness
no_show_risk            — Historical no-show probability
rebooking_likelihood    — Probability of rebooking this visit
upsell_receptivity      — Response rate to service additions
retail_propensity       — Historical retail purchase rate
```

---

## Chapter 4: The Memory System

### What Business Memory Is

The most powerful thing a human professional can do is remember. Remember the guest's name, remember that they mentioned their daughter's wedding three months ago, remember that they prefer silence during the first 15 minutes, remember that they had a bad reaction to a certain product two years ago.

Human memory is imperfect, especially at scale. A salon with 500 active clients across 5 staff cannot hold every important detail in human memory. The Memory System is AdoreU's answer to this challenge.

### Memory Categories

**Service memories:**
- Formula records (exact formulas used for chemical services)
- Technique notes ("prefers blended, not blocked highlights")
- Service outcomes ("took well to 30vol, minimal breakage")
- Before/after photos indexed by date

**Personal memories:**
- Life events mentioned during visits ("son starting university")
- Upcoming occasions ("mother's 70th birthday next month")
- Preferences disclosed ("always cold, prefers heated chair")
- Conversation topics (with recency — "we discussed her renovation project in April")

**Relationship memories:**
- Who referred them
- Who they have referred
- Any complaint history and resolution
- Any special gestures or recognition received

**Service history:**
- Chronological service record
- Products used and purchased
- Reactions (positive and negative) to services and products

### Memory Capture Workflow

Memories are captured at the natural moments they arise:

**During consultation (pre-service):** Professional notes the guest's stated preferences and any relevant personal context.

**During service:** For services with processing time (colour, treatments), there is a natural pause for note-taking. The professional can add quick notes that are auto-saved.

**Post-service:** After marking service complete, a brief notes field is presented for any important observations or formula notes.

**AI-assisted memory:** AI reviews service records and surfaces relevant memories before each appointment: "Last time Sarah mentioned an upcoming holiday. Check in on how it went." The AI extracts patterns from historical notes to surface the most relevant context.

### Formula History

For chemical services (colour, chemical treatments, straightening, perms), the formula is critical safety and quality information. A guest who changes professionals must have their formula history available.

**Formula record structure:**
```
service_date:        2026-07-14
service_type:        Colour Refresh
professional:        Emma Williams

formula: {
  roots: {
    product:     "Wella Koleston Perfect",
    shade:       "7/43",
    developer:   "30vol",
    ratio:       "1:1"
  },
  lengths: {
    product:     "Wella Koleston Perfect",
    shade:       "9/8",
    developer:   "20vol",
    ratio:       "1:1"
  }
}

processing_time:     45 min
result_assessment:   "Excellent lift, minimal banding, client very happy"
next_appointment:    "6 weeks for refresh"
```

---

## Chapter 5: Care Plans

### What a Care Plan Is

A care plan is a structured, time-bound protocol for a guest's ongoing service relationship. It goes beyond a single appointment to create a connected sequence of services, home care instructions, and follow-up touchpoints that deliver the best possible outcome.

Care plans are used for:
- Chemical service recovery (post-bleach, post-relaxer protocols)
- Scalp treatment programs (10-week scalp health program)
- Hair growth or restoration programs (specific home care + in-salon treatment cadence)
- Skin treatment series (microneedling series, peel programs)
- Wellness programs (massage therapy progression, physiotherapy follow-up)

### Care Plan Architecture

```
Care Plan: Brazilian Blowout Recovery Protocol

GUEST: Sarah Mitchell
CREATED BY: Emma Williams
START DATE: 2026-07-14
DURATION: 4 weeks
STATUS: Active

PHASES:
─────────────────────────────────────────
Phase 1: Days 1–3 (Critical)
□ No washing, no water contact
□ No tucking behind ears
□ No hair ties or clips
Professional note: Sleep on silk pillowcase

Phase 2: Days 4–7 (Sensitive)
□ Wash with sodium-free shampoo only
□ Air dry only (no heat)
□ Use treatment conditioner (sold today)

Phase 3: Weeks 2–4 (Maintenance)
□ Continue sodium-free regimen
□ Limit heat styling to 2x/week
□ Return for blowout assessment: July 28

FOLLOW-UP TOUCHPOINTS:
─────────────────────────────────────────
Day 3:    Check-in message (auto-scheduled by AI)
Day 7:    "How is the treatment settling?" message
Day 14:   Reminder for Week 2 check
Jul 28:   Assessment appointment (pre-booked)

RECOMMENDED PRODUCTS:
─────────────────────────────────────────
• Kenra Platinum Silkening Mist (sold)
• Kerastase Nutritive Shampoo (recommended)
```

### Care Plan AI Intelligence

The AI actively manages care plans:
- Sends follow-up messages at the prescribed touchpoints
- Alerts the professional if a check-in message goes unresponded
- Reminds the guest of their next in-salon phase appointment
- Flags if the guest's next appointment doesn't align with the care plan timeline

---

## Chapter 6: Lifetime Value Architecture

### The AdoreU LTV Model

Lifetime Value (LTV) is the total revenue a guest will generate over their entire relationship with the business. Understanding and maximizing LTV is the most important financial lever for a hospitality business.

**Historical LTV:** Verified actual spend to date.

**Predicted LTV:** AI-estimated total future spend based on:
- Current visit frequency and spend per visit
- Journey stage and historical retention rates
- Service category mix (higher-value services increase LTV)
- Membership status (members have 2.3x higher LTV on average)
- Referral behavior (advocates have 3.1x higher LTV)
- Churn risk (current risk-adjusted future value)

**LTV Segments:**

| Segment | Characteristics | Action Priority |
|---------|----------------|----------------|
| Champions | High LTV, high frequency, low churn risk | Advocacy activation, exclusive recognition |
| Loyal | Good LTV, consistent frequency | Upsell, membership retention |
| Potential | Lower LTV but high growth trajectory | Investment in relationship depth |
| At Risk High Value | High historical LTV, elevated churn risk | Immediate recovery priority |
| At Risk Low Value | Low LTV, elevated churn risk | Recovery attempted, lower priority |
| New Promise | Early stage, positive signals | Nurture through relationship building stages |

### LTV Impact Levers

**Lever 1: Visit frequency.** Increasing a guest from 8 visits/year to 10 visits/year (2 additional visits at average spend) has compounding LTV impact when applied to the entire client base.

**Lever 2: Spend per visit.** Retail attachment, service upsells, and premium service migration all increase per-visit value.

**Lever 3: Retention.** A guest retained for 5 years vs. 3 years generates dramatically more value. The most powerful LTV lever is keeping guests longer.

**Lever 4: Referrals.** A referring guest's LTV calculation must include the LTV of their referred clients (attributed value). This dramatically changes how referrers are prioritized.

**Lever 5: Membership.** Members visit more often, spend more per visit, and churn less. Converting a high-frequency non-member to a member is one of the highest-impact individual actions in the business.

---

## Chapter 7: Guest Communication Intelligence

### The Right Message, Right Person, Right Time

AdoreU's communication intelligence system ensures every guest communication is:
- **Relevant:** Connected to the guest's specific situation, not a generic broadcast
- **Timely:** Sent at the optimal moment (AI-determined per guest)
- **Personal:** Written in a warm, specific tone that references real history
- **Measured:** Frequency governed to avoid over-communication

### Communication Frequency Governance

Every guest has a communication frequency model:
- **Explicit preference:** What they've said they want (captured at sign-up or during visit)
- **Behavioral signal:** How they respond to different frequencies (opens, responses, unsubscribes)
- **AI recommendation:** Optimal frequency based on guest segment and communication type

**Hard limits (not overrideable):**
- Maximum 2 marketing communications per week per guest
- No communication between 9 PM and 8 AM
- No communication the day after an unsubscribe event

### Guest Communication Preferences

```
channel_preference:          WhatsApp
backup_channel:              SMS
email_preference:            Receipts only
sms_preference:              Reminders only

marketing_opt_in:            true
marketing_frequency_pref:    "Occasional" (less than 2x/month)

transactional_preference:    All (reminders, confirmations, receipts)
service_follow_up:           true
birthday_message:            true
```

---

## Chapter 8: Guest Intelligence Dashboards

### The Guest Intelligence View (Manager/Owner)

A portfolio view of the entire guest relationship health:

**Relationship Health Summary:**
```
Total Active Guests:     847
Champions (top 10%):      85  │██████ 
Loyal:                   312  │████████████████████
Potential:               231  │███████████████
At Risk:                  89  │████████
New (< 3 visits):        130  │█████████

Churn Risk Distribution:
Low Risk (0–30):         534  63%
Medium Risk (31–60):     224  26%  ← monitor
High Risk (61–100):       89  11%  ← action required
```

**Attention Required:**
- 12 guests are high-risk and haven't been contacted in 14+ days
- 4 guests have cancelled more than twice in the past 30 days
- 7 new guests from last month have not rebooked

### The Individual Guest Intelligence View

When viewing a specific guest, the intelligence panel provides:

1. **Relationship snapshot** — Journey stage, health score, time as client, total visits, LTV
2. **Visit timeline** — Chronological with service details, AI highlights of important moments
3. **Active signals** — Any current AI flags about this guest
4. **Care plans** — Any active protocols
5. **Formula history** — Quick access to all chemical service records
6. **Communication history** — All touchpoints with this guest and outcomes
7. **Memories** — Curated important details to know before the next visit
8. **AI assistant prompt** — "Tell me what I need to know about Sarah before her appointment"

---

## Guest Relationship Intelligence Deliverables

✅ Guest relationship philosophy (relationship as trust investment)  
✅ The 6-stage guest journey architecture (Discovery → Advocacy, with regression paths)  
✅ Journey progression and regression triggers  
✅ Comprehensive guest profile architecture (5 layers: identity, relationship, preference, health flags, behavioral intelligence)  
✅ The Memory System (4 memory categories, capture workflows, AI-assisted surfacing)  
✅ Formula history structure for chemical services  
✅ Care Plan architecture (structure, phases, AI management)  
✅ LTV model (historical, predicted, 6 LTV segments, 5 impact levers)  
✅ Communication intelligence (relevance, timing, frequency governance, hard limits)  
✅ Guest communication preferences schema  
✅ Guest intelligence dashboards (portfolio view + individual view)  

---

*This document is the guest intelligence specification of AdoreU. Every feature, workflow, and AI capability that involves a guest's relationship with the business must be designed according to the principles and systems defined here.*
