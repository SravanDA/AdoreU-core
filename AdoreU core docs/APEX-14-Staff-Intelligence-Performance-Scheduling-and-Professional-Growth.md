# APEX-14: Staff Intelligence — Performance, Scheduling & Professional Growth

**Classification:** Canonical Source of Truth — Staff Operations & Intelligence  
**Target Audience:** Product Managers, Business Owners, HR Operations, Engineers  
**Scope:** Complete staff management system — scheduling, performance intelligence, commission, professional development, and staff experience  
**Prerequisites:** APEX-01 through APEX-13

---

## Executive Summary

Staff are the most important asset in any hospitality business. They are the relationship, the skill, and the experience. No software can replace them. But software can profoundly affect whether they thrive, whether they stay, and whether they grow.

The best staff intelligence system is invisible to the professional — it handles administrative burden, surfaces relevant guest context at the right moment, tracks their performance without surveillance, and supports their growth without condescension. The worst staff system is one that makes professionals feel monitored rather than supported.

AdoreU's staff intelligence system is designed from the professional's perspective: what do they need to do their best work? Everything else follows from that question.

---

## Chapter 1: Staff Management Philosophy

### The Professional Is the Product

In a hospitality business, the professional is not a resource — they are the product. A guest who books with Emma is not buying a haircut from the salon; they are buying Emma's expertise, Emma's hands, Emma's memory of their hair, and the trust that has built over years of consistent service.

Staff management decisions that treat professionals as interchangeable units destroy the relationship capital that is the business's greatest asset. AdoreU must never facilitate management approaches that dehumanize staff.

### Privacy in Performance Intelligence

Performance data is a powerful and dangerous tool. Used well, it helps professionals understand where they are growing and where they need support. Used poorly, it creates anxiety, competition, and distrust.

AdoreU's principles for staff performance data:
- **Default visibility:** Staff see their own data, not each other's
- **Manager visibility:** Managers see team data in aggregate; individual data is available but not the default view
- **Owner visibility:** Full visibility with context
- **AI in performance:** AI identifies patterns and surfaces coaching opportunities — never delivers unsupported verdicts

---

## Chapter 2: Staff Profile Architecture

### Staff Profile Components

**Identity:**
```
name                   — Full name
preferred_name         — What they go by
phone                  — Primary contact
email                  — Work email
date_joined            — Employment start date
role_title             — Job title
employment_type        — Full-time / Part-time / Contractor / Freelance
primary_location       — Which location they primarily work at
available_locations    — Other locations they can work at
```

**Professional profile:**
```
specializations        — Service types they are trained for
service_authorizations — Specific services they are cleared to perform
tier_level             — Junior / Mid / Senior / Master / Creative Director
bio                    — Public-facing professional description
portfolio_photos       — Before/after work gallery
years_experience       — Total industry experience
certifications         — Professional qualifications
```

**Scheduling:**
```
schedule_type          — Fixed / Rotating / Custom
default_work_hours     — Standard hours per day/week
locations_and_days     — Where and when they work
break_rules            — Minimum break requirements
overtime_rules         — Applicable rules
max_clients_per_day    — Configurable maximum
booking_buffer         — Buffer time between appointments
service_durations      — Their specific duration overrides (if different from catalog)
```

**Commission:**
```
commission_model       — Fixed salary / Commission only / Base + commission
base_salary            — If applicable
commission_rate        — Service commission %
retail_commission_rate — Retail sales commission %
tier_commission_rates  — Different rates by service category
```

---

## Chapter 3: Scheduling Architecture

### Availability Calculation

AdoreU calculates real-time availability for every staff member using a multi-factor model:

```
Available Slot = Work Hours − Existing Appointments − Buffer Time − Breaks − Blocks

Where:
Work Hours   = Scheduled work time at this location
Appointments = All confirmed appointments (not cancelled)
Buffer Time  = Pre/post appointment buffer per service type
Breaks       = Scheduled lunch and break periods
Blocks        = Manual unavailability blocks (training, meetings, personal)
```

### Schedule Management

**Recurring schedule:** Staff have a default recurring schedule (e.g., Tue–Sat, 9 AM–6 PM). This repeats until explicitly changed.

**Schedule exceptions:** Individual days can be overridden (day off, different hours, different location).

**Shift management:** For businesses using shift-based scheduling:
- Shifts defined by manager/owner
- Staff assigned to shifts
- Shift confirmations sent to staff
- Shift coverage management for absences

**Leave management:** Staff leave (vacation, sick, personal) is recorded as schedule blocks. AI flags upcoming leave that will impact booked appointments.

### The Booking Algorithm

When a new appointment is being created, the booking algorithm must determine who is available:

```
INPUTS:
- Requested service(s)
- Requested date/time (or "any available")
- Guest preference (specific professional or any)
- Guest historical professional (if no preference stated)

ALGORITHM:
1. Filter staff authorized for requested services
2. Calculate available time slots for each authorized staff member
3. If guest has preference: highlight preferred staff's availability first
4. If guest has no preference: rank by: availability + guest relationship history + current utilization balance
5. Apply buffer rules to prevent scheduling conflicts
6. Check room/resource availability (if required for service)
7. Return ranked available options

AI ENHANCEMENT:
- Flag optimal slots (those that don't fragment the schedule)
- Identify slots that could fill existing gaps
- Note if a staff member is approaching their maximum daily load
- Alert if no staff are authorized for the requested service
```

---

## Chapter 4: Staff Performance Intelligence

### The Staff Performance Model

Performance in a hospitality context is multidimensional. Reducing it to revenue alone misses the full picture and incentivizes behaviors that harm guest relationships.

**The Six Performance Dimensions:**

**1. Revenue Performance**
- Revenue generated per working day
- Average ticket value
- Retail attachment rate
- Service upsell rate

**2. Client Experience**
- Rebooking rate (% of clients who rebook before leaving)
- Client retention rate (% of their clients who return within expected interval)
- New client conversion (% of first-time clients who return)
- Guest satisfaction signals (feedback scores, complaint rate)

**3. Operational Reliability**
- Schedule adherence (appointments running on time)
- Appointment completion rate (no walk-outs)
- No-show rate for their clients (indirect signal of relationship quality)
- Documentation completion (formulas, notes recorded post-service)

**4. Professional Growth**
- New services added over period
- Certification completions
- Training attendance
- Peer knowledge sharing

**5. Team Contribution**
- Client coverage when teammates are absent
- Mentoring of junior staff
- Referrals to colleagues

**6. Capacity Utilization**
- Utilization rate (appointments vs. available hours)
- Peak vs. off-peak distribution
- Walk-in acceptance rate

### Performance Dashboard (Professional's Own View)

```
MY PERFORMANCE — July 2026

REVENUE
This month:     $8,420    ↑ 12% vs. last month
Daily average:  $421      Target: $400 ✓
Best day:       $780      (July 10, Saturday)

CLIENT EXPERIENCE
Rebooking rate: 84%       ↑ from 79% last month
Retention:      91%       On track
New client return: 67%    Below target (aim: 75%)

TOP TIP: Your new client conversion is your biggest
opportunity. 3 new clients from June haven't booked
again. I've prepared a follow-up message. [Review]

REVENUE BY SERVICE
Colour:         $4,200 (50%)  ████████████████████
Haircut:        $2,940 (35%)  ██████████████
Treatments:     $1,260 (15%)  ██████

NEXT MONTH PREVIEW
Appointments booked: 68
Est. revenue:        $7,800–$8,400
```

### Manager Performance View

Managers see team performance in aggregate, with the ability to drill into individuals:

```
TEAM PERFORMANCE — July 2026

                 Revenue    Utiliz.  Rebook%  Retail%
Emma Williams   $8,420     92%      84%      38%
Marco Reyes     $6,180     78%      79%      22%  ← coaching opportunity
Kiona Thompson  $7,240     85%      81%      31%
Ana Santos      $5,920     74%      86%      18%  ← retail coaching needed
```

AI flags for manager:
- "Marco's utilization has dropped 10 points in the past 3 weeks — worth a conversation"
- "Ana's rebooking rate is excellent but retail is significantly below team average"

---

## Chapter 5: Commission & Payroll

### Commission Models

**Simple Commission:**
All services × fixed commission rate
```
Total service revenue: $8,420
Commission rate:        30%
Commission earned:      $2,526
```

**Tiered Commission:**
Higher rates for higher revenue tiers
```
$0–$5,000:    28%
$5,001–$8,000: 32%
$8,001+:       35%

Revenue:        $8,420
Earned:
  $5,000 × 28% = $1,400
  $3,000 × 32% = $960
  $420 × 35%  = $147
  ────────────────────
  Total:          $2,507
```

**Service Category Commission:**
Different rates by service type
```
Colour services:    35%
Haircut services:   28%
Treatments:         25%
Retail:             12%
```

**Payroll Export:**
AdoreU calculates all commission and generates payroll-ready data for export to:
- Xero
- QuickBooks
- MYOB
- Generic CSV for any payroll system

---

## Chapter 6: Professional Development Intelligence

### Growth Tracking

AdoreU tracks professional development over time:

**Skill development:**
- Services authorized (list grows as training is completed)
- Services performing best (by revenue, rebooking rate)
- Services with improvement opportunity (AI identifies)
- Certifications achieved and expiry dates

**Career progression:**
- Tier advancement history (Junior → Mid → Senior)
- Revenue milestones reached
- Client milestones (first 100 clients, first VIP client)
- Training completed

### AI Coaching Intelligence

AdoreU's AI identifies coaching opportunities and surfaces them to managers — not as performance management, but as professional development signals.

**Examples of AI coaching intelligence:**
- "Marco's new client conversion rate has been declining for 6 weeks. This may indicate a consultation technique opportunity."
- "Ana is the team's highest rebooker but sells almost no retail. A targeted retail training session could unlock significant revenue."
- "Kiona has been performing colour services significantly faster than average — may benefit from a technique review to ensure quality is maintained."

**Important:** These signals are surfaced to managers as coaching topics, not as performance criticisms. The language is deliberately constructive and opportunity-framed.

---

## Chapter 7: Staff Experience Design

### What Staff Need from AdoreU

The professional's experience of AdoreU determines whether they adopt it, whether they use it well, and whether they stay with a business that uses it.

**Staff need:**
1. **Their schedule, clearly.** What appointments do I have today, in what order, with how much time?
2. **Guest context, pre-loaded.** Who is coming next, what do they usually want, what's their history?
3. **Minimal documentation burden.** Capture formula and notes quickly, not through a lengthy form.
4. **Their performance, honestly.** How am I doing? What can I improve?
5. **To feel recognized.** When they do well, it should be acknowledged.

**Staff do not need:**
1. Complex navigation between multiple sections during service
2. Administrative tasks that break their professional flow
3. Surveillance-style performance tracking with peer comparisons
4. Notifications while they are with a client

### The Professional's Daily View

```
MY DAY — Emma Williams, Tuesday July 15

NEXT UP: Sarah Mitchell at 10:00 AM
  Colour Refresh (full colour) + Blow-dry
  ⚡ VIP client · 18 visits · 3.5 years
  Last visit: June 3 (6 weeks ago — right on schedule)
  Last formula: Wella 7/43 roots, 9/8 lengths — loaded ▸
  Note: Mentioned her daughter's engagement. Follow up!

TODAY'S SCHEDULE
  9:00 AM    Priya Sharma      ✓ Completed
  10:00 AM   Sarah Mitchell    ● In 12 min
  12:30 PM   James Wong        Confirmed
  2:00 PM    New Client        Confirmed (consultation booked)
  3:30 PM    Ana Rodriguez     Confirmed
  4:45 PM    BREAK
  5:30 PM    Mei Chen          Confirmed

TODAY'S GOAL
  Rebook 5 of 6 today to hit your weekly target.
  Currently: 3 rebooked. 3 to go.
```

---

## Staff Intelligence Deliverables

✅ Staff management philosophy (professional-as-product, privacy in performance)  
✅ Staff profile architecture (5 sections: identity, professional, scheduling, commission, certifications)  
✅ Availability calculation model  
✅ Booking algorithm (with AI enhancement)  
✅ Six-dimension performance model (Revenue, Experience, Reliability, Growth, Team, Utilization)  
✅ Professional's own performance dashboard  
✅ Manager performance view with AI flags  
✅ Commission models (simple, tiered, category-based) with payroll export  
✅ Professional development intelligence (skill tracking, career progression)  
✅ AI coaching intelligence (constructive, opportunity-framed)  
✅ Staff experience design principles  
✅ The Professional's daily view  

---

*This document is the staff intelligence specification of AdoreU. Every feature, dashboard, notification, and AI insight that involves a staff member's work must be designed according to the principles defined here.*
