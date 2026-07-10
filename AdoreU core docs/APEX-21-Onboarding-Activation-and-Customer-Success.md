# APEX-21: Onboarding, Activation & Customer Success

**Classification:** Canonical Source of Truth — Customer Lifecycle  
**Target Audience:** Product Managers, Customer Success, Growth Teams, UX Designers  
**Scope:** Complete customer lifecycle from first touchpoint through deep activation and long-term success  
**Prerequisites:** APEX-01 through APEX-20

---

## Executive Summary

The best product in the world fails if customers don't understand how to use it, don't set it up correctly, or abandon it before experiencing its value. Onboarding is not an afterthought or a support burden — it is the most critical product surface AdoreU has.

The moment a business signs up to AdoreU, they are making a bet that the product will improve how they operate. Every minute of friction in onboarding is a minute they spend doubting that bet. Every moment of clarity — "this is going to be easy" — compounds their confidence and accelerates activation.

This document defines the complete onboarding and activation system: from the first landing on the sign-up page to the moment the business is fully operational and deeply engaged with AdoreU's intelligence capabilities.

---

## Chapter 1: The Activation Philosophy

### What Activation Actually Means

Activation is not completing a sign-up form. Activation is not watching a tutorial video. Activation is the moment a business owner says — out loud or in their head — "this actually works for my business."

For AdoreU, that moment is specific: **the first real appointment booked, the first real guest checked in, and the first invoice processed**. Until those three things happen with real data (not demo data), the business has not activated.

Everything in the onboarding experience is engineered toward reaching that moment as quickly as possible.

### The Time-to-Value Imperative

The longer a business takes to reach activation, the higher the churn risk. Research across SaaS platforms consistently shows that time-to-first-value is the single strongest predictor of 30-day retention.

**AdoreU's time-to-value targets:**
- Time to first appointment booked: < 30 minutes from sign-up
- Time to first complete checkout: < 2 hours from sign-up
- Time to Daily Brief (AI active): < 7 days
- Time to full operational adoption: < 14 days

These are not aspirational — they are engineering and design requirements.

---

## Chapter 2: The Sign-Up Flow

### Pre-Sign-Up: Intent Qualification

Before a business reaches the sign-up form, AdoreU understands their context through the entry point they used:
- **Direct sign-up:** Likely high intent, limited context. Request minimal information.
- **Referral from existing user:** High trust, high intent. Pre-populate referral context.
- **Google/social ad:** Variable intent. Short form, get them in, qualify later.
- **Partner referral:** Known context. Pre-configure workspace for the partner's use case.

### The Sign-Up Form

**Required at sign-up (nothing more):**
1. Full name
2. Business name
3. Business type (salon / spa / barber / medspa / wellness / other) — dropdown
4. Number of staff (1 / 2–5 / 6–15 / 16+) — determines onboarding path
5. Email address
6. Password

That's it. Asking for more at sign-up increases abandonment without meaningful qualification benefit.

**Post-sign-up email:** Verification email sent immediately. Click-to-verify required within 24 hours (account is active but limited until verified).

### Trial Configuration

All new accounts start on a 14-day full-featured trial. No credit card required until trial ends.

Trial logic:
- Day 1: Full access, white-glove onboarding experience
- Day 10: "4 days remaining" nudge with summary of what they've done and what they haven't
- Day 13: Upgrade prompt with friction-minimized payment flow
- Day 14: Trial ends — account enters read-only mode (they can see everything, add nothing)
- Day 21: Account archived if no upgrade (data retained 90 days per APEX-18 policy)

---

## Chapter 3: The Onboarding Experience

### The Onboarding Hub

Immediately after sign-up, the user lands in the Onboarding Hub — a dedicated experience that is separate from the main product. This matters: dropping a new user into the full product immediately is overwhelming. The Onboarding Hub is a guided, progressive setup experience.

**Onboarding Hub Structure:**

```
WELCOME TO ADOREU
Setup progress: ██████░░░░ 60%

COMPLETED ✓
□ Create your account
□ Add your first service
□ Add your first staff member

IN PROGRESS ↻
□ Book your first test appointment

UPCOMING
□ Set up your payment method
□ Configure your booking page
□ Invite your team

SKIP TO PRODUCT →
(available after core setup is complete)
```

### Setup Steps in Detail

**Step 1: Business Profile (5 minutes)**
Business name, address, phone, website, trading hours.  
These are pre-filled from sign-up where possible. Minimal corrections needed.

**Step 2: First Service (3 minutes)**
Add one service to get started. Just name, duration, and price.  
AI suggestion: "Most [business type] businesses start with [suggested service]. We've pre-filled a template — just adjust the price."  
No need to add everything now — they can add more later.

**Step 3: First Staff Member (3 minutes)**
Add themselves or their first professional: name, role, services they perform.  
The AI immediately connects this staff member to the service added in Step 2.

**Step 4: First Test Appointment (5 minutes)**
"Let's book a test appointment so you can see how AdoreU works."  
Walk through the booking flow with a demo guest. Shows the schedule, the confirmation, the arrival flow, and the checkout. This is the Aha Moment — when the product becomes real.

**Step 5: Payment Method (3 minutes)**
Add a payment method for their subscription.  
Deferred until after the Aha Moment — requiring payment before value is demonstrated increases churn.

**Step 6: Booking Page (5 minutes)**
Configure and preview their public booking page.  
Copy a unique URL. Option to embed the booking widget on their website.

**Step 7: Invite Team (2 minutes)**
Add team member email addresses to invite them.  
Optional — can be done later.

**Total estimated onboarding time: 26 minutes.**  
With AI assistance and pre-populated suggestions: 15–20 minutes.

---

## Chapter 4: Progressive Disclosure

### The Core Principle

AdoreU has extraordinary depth — dozens of features, multiple AI capabilities, rich configuration. Showing all of this at once to a new user is the fastest path to overwhelm and abandonment.

Progressive disclosure is the design principle that ensures users see what they need when they need it, not everything at once.

**Implementation of progressive disclosure in AdoreU:**

**Week 1 (Core operations only):**
- Scheduling, guest management, checkout
- Basic staff management
- Booking confirmation and reminders

**Week 2 (Intelligence layer introduction):**
- Daily Brief activates (with explanation of what it is)
- First signals surface
- AI features introduced contextually, not all at once

**Week 3–4 (Depth features):**
- Inventory management
- Advanced reporting
- Marketing automation introduction
- Membership and packages (if applicable)

**Month 2+ (Advanced capabilities):**
- AI autonomy expansion options
- API and integrations
- Multi-location (if applicable)
- Franchise features (if applicable)

Each feature is introduced at the moment it is most relevant — not in a sequential tutorial.

### Contextual Feature Introduction

When a user first encounters a feature, a contextual introduction appears:

```
✦ INTRODUCING: THE DAILY BRIEF

Each morning, I prepare a briefing specifically for your
business — yesterday's performance, today's outlook, and
the things most worth your attention.

Your first brief is ready now.

[Read Your First Brief]  [Learn More]  [Dismiss]
```

This is not a pop-up tour. It appears once, at the natural moment the feature becomes relevant, and is connected to real content (their actual brief, not a demo).

---

## Chapter 5: The Adoption Journey

### Activation to Full Adoption

After activation (first complete appointment + checkout), the journey to full adoption continues:

**Milestone 1: First week operational (Days 1–7)**  
*Goal:* Running daily operations entirely through AdoreU  
*Indicators:* Daily login, all appointments booked in AdoreU, all checkouts processed  
*AI contribution:* Daily Brief active, first signals appearing  

**Milestone 2: AI-engaged (Days 8–21)**  
*Goal:* Using AI insights to make decisions  
*Indicators:* Daily Brief opened > 50% of mornings, at least 1 signal acted on  
*AI contribution:* Personalized recommendations improving as data accumulates  

**Milestone 3: Guest intelligence active (Days 22–45)**  
*Goal:* Using guest profiles, memories, and relationship intelligence  
*Indicators:* Guest profiles populated, notes being added post-service, formula history being used  
*AI contribution:* Guest churn signals appearing, rebooking intelligence active  

**Milestone 4: Growth tools active (Days 46–90)**  
*Goal:* Using marketing and growth features  
*Indicators:* First campaign sent, automation active, loyalty or membership running  
*AI contribution:* Audience intelligence suggesting optimal targeting  

**Milestone 5: Deep adopter (Day 90+)**  
*Goal:* AdoreU is the operating system of the business — irreplaceable  
*Indicators:* Daily active usage across all core modules, AI regularly driving business decisions  
*AI contribution:* Prepared actions being approved, model accuracy high from business-specific training  

---

## Chapter 6: In-App Help & Support

### Help Architecture

**Contextual help (in the page):**
- Every page has a help icon (?)
- Clicking surfaces a contextual help panel relevant to the current page
- No navigating away — help is in context

**AI help assistant:**
- Persistent chat widget (bottom-right corner on all screens)
- Understands the current page context
- Answers product questions: "How do I add a deposit?" "Why is my revenue different from yesterday?"
- Escalates to human support if the question requires it

**Video library:**
- Short-form (< 3 minutes) videos for every key workflow
- Embedded within the help panel, not linked to YouTube
- Searchable by topic

**Guided tours (on demand):**
- Available for any module from the help panel
- "Take a tour of Scheduling" — interactive overlay on the real product
- Available any time, not just at onboarding

### Proactive Help

The system proactively surfaces help when it detects that a user might be stuck:

- User has been on a page for > 2 minutes without action → "Need help with [page name]?" gentle prompt
- User has encountered an error → help panel opens automatically with relevant article
- User has not completed a critical setup step after 3 days → gentle reminder with direct link

---

## Chapter 7: Onboarding for Different Business Types

### Onboarding Variants

The onboarding experience adapts to the business type and size declared at sign-up:

**Solo operator (1 staff):**
- Staff step skipped (they are the only staff)
- Simplified booking view (no staff selection needed)
- Focus on personal scheduling and client management
- Commission skipped (no commission tracking needed for solo)

**Small team (2–5 staff):**
- Full onboarding as described above
- Team invitation step highlighted
- Commission configuration included

**Established business (6–15 staff):**
- Accelerated onboarding (less hand-holding)
- Import existing data offered (guest list via CSV, service catalog)
- Staff bulk invite via CSV upload
- Dedicated onboarding call offered (optional)

**Enterprise / Multi-location:**
- Implementation team engaged (not self-service)
- Data migration support
- Custom configuration
- Training sessions for management and staff

### Business Category Customization

Beyond size, the onboarding experience adapts to business category:

**Hair salon:** Services pre-populated with hair service templates. Formula history feature highlighted early. Staff tier language aligned to salon conventions.

**Spa / Wellness:** Room management highlighted. Treatment series and care plans emphasized. Longer appointment durations in templates.

**Barbershop:** Walk-in flow highlighted. Faster booking flow emphasized. Commission models tailored to barbershop conventions.

**Medical aesthetics:** Consent forms and consultation records highlighted. Product compliance features emphasized. Extended client medical history fields.

---

## Onboarding & Activation Deliverables

✅ Activation philosophy (specific definition: first real booking + checkin + checkout)  
✅ Time-to-value targets (first booking < 30 min, first checkout < 2 hours, AI < 7 days)  
✅ Pre-sign-up intent qualification  
✅ Minimal sign-up form (6 fields only)  
✅ Trial configuration (14 days, no credit card, day-by-day logic)  
✅ Onboarding Hub (separate from main product, 7 steps, ~26 minutes total)  
✅ Progressive disclosure framework (Week 1 → Week 2 → Week 3–4 → Month 2+)  
✅ Contextual feature introduction (moment-relevant, connected to real content)  
✅ 5-milestone adoption journey (with AI contribution per milestone)  
✅ In-app help architecture (contextual, AI assistant, video library, guided tours)  
✅ Proactive help triggers  
✅ Onboarding variants (4 business sizes, 4 business categories)  

---

*This document is the onboarding and customer lifecycle specification of AdoreU. Every onboarding experience, activation flow, and success touchpoint must be designed according to the principles and systems defined here.*
