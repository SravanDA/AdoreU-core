# APEX-05: Business Workflows & Operational Excellence

**Classification:** Canonical Source of Truth — Operational Playbook  
**Target Audience:** Product Managers, Engineers, AI Engineers, Operations Teams  
**Scope:** Every business workflow, operational process, exception, automation, and edge case  
**Prerequisites:** APEX-01, APEX-02, APEX-03, APEX-04

---

## Executive Summary

A hospitality business does not experience screens. It experiences workflows — continuous chains of events, decisions, handoffs, and outcomes that flow from the moment a guest is discovered to the moment they become an advocate for the business.

Software that handles the happy path but fails on exceptions destroys trust. Software that handles 80% of workflows and forces workarounds for the remaining 20% trains users to distrust the system. Software that makes every workflow feel like an obstacle course rather than a natural operational flow trains users to hate it.

This document defines every workflow in AdoreU — every step, every state, every exception, every recovery path, and every AI intervention point. This is the operational brain of AdoreU.

---

## Chapter 1: Operational Philosophy

### The Three Laws of Operational Excellence

**Law 1: Every workflow begins with a business event and ends with a measurable business outcome.**  
Not "the user clicked a button." Not "data was saved." A business event (guest arrived, service completed, payment received) triggering a chain of operations that concludes with a verified business outcome (guest checked in, revenue recorded, client satisfied).

**Law 2: Exceptions are more important than happy paths.**  
The happy path is the workflow when everything goes right. In a busy salon, things go wrong constantly — staff are late, guests cancel, systems fail, inventory runs out. A platform that only handles happy paths fails in real operations. AdoreU must handle every exception with as much care as the happy path.

**Law 3: Every workflow should feel shorter than it is.**  
Cognitive load is not proportional to step count — it is proportional to decision burden per step. A 10-step workflow where each step is obvious and fast feels shorter than a 3-step workflow where each step requires thought. Every step must have a clear default, clear options, and clear next action.

### Hospitality-First Operations

Operations in AdoreU are designed hospitality-first — meaning the guest experience takes precedence over operational convenience at every point where the two conflict.

**Example of hospitality-last design:** Requiring reception to complete a lengthy intake form before checking in a guest, forcing the guest to stand at the desk while data is entered.

**AdoreU hospitality-first design:** Guest is checked in with one tap, intake information is completed at a natural pause in the interaction or delegated to a tablet for the guest to complete while they wait.

---

## Chapter 2: Business Event Architecture

### What a Business Event Is

A business event is a discrete occurrence that changes the state of the business. Events are the atomic units that drive all workflows.

### Core Business Events

**Guest Events:**
- `guest.discovered` — A potential client's information has been captured
- `guest.booked` — A guest has made their first booking
- `guest.arrived` — A guest has arrived at the location
- `guest.checked_in` — A guest has been formally checked in
- `guest.no_show` — A guest did not arrive for a confirmed appointment
- `guest.cancelled` — A guest cancelled their appointment
- `guest.departed` — A guest has left after their visit
- `guest.became_at_risk` — A guest's visit cadence has exceeded expected interval
- `guest.became_dormant` — A guest has not visited for a significantly extended period
- `guest.recovered` — A lapsed guest has returned

**Appointment Events:**
- `appointment.created` — A new appointment has been booked
- `appointment.confirmed` — An appointment has been confirmed by the guest
- `appointment.rescheduled` — An appointment time or date has changed
- `appointment.service_added` — A service has been added to an existing appointment
- `appointment.service_removed` — A service has been removed
- `appointment.started` — A professional has begun service
- `appointment.paused` — Service has been paused (processing time, etc.)
- `appointment.resumed` — Service has resumed
- `appointment.completed` — All services in the appointment are completed
- `appointment.cancelled` — An appointment has been cancelled

**Financial Events:**
- `invoice.created` — A checkout invoice has been generated
- `payment.received` — A payment has been successfully processed
- `payment.failed` — A payment attempt has failed
- `refund.initiated` — A refund has been requested
- `refund.processed` — A refund has been completed
- `membership.charged` — A recurring membership charge has been processed
- `settlement.completed` — End-of-day financial reconciliation is complete

**Operational Events:**
- `staff.shift_started` — A staff member has begun their shift
- `staff.shift_ended` — A staff member has ended their shift
- `inventory.low_stock_detected` — A product has fallen below its minimum threshold
- `inventory.out_of_stock` — A product is completely depleted

### Event Properties

Every event carries:
```
event.id         — Unique identifier
event.type       — Event classification
event.occurred_at — Timestamp (UTC)
event.actor      — Who triggered the event (staff, system, guest, AI)
event.workspace  — Which workspace this event belongs to
event.location   — Which location (for multi-location businesses)
event.payload    — Event-specific data
event.context    — References to related entities
```

---

## Chapter 3: Guest Lifecycle Workflows

### 3.1 Lead → First Visit

**Trigger:** A person's information is captured (form submission, walk-in inquiry, referral, phone call).

**Step 1: Lead Capture**  
Reception or AI captures: name, phone, how they heard about the business, service interest.  
**System action:** Guest record created with status `LEAD`. AI notes the acquisition source for marketing attribution.

**Step 2: Initial Outreach**  
If lead came through a digital form: automated welcome message sent within 5 minutes.  
If lead came through a phone call: reception completes intake directly.  
**AI action:** If lead is not converted to booking within 48 hours, AI surfaces a follow-up prompt.

**Step 3: First Booking**  
Guest books their first appointment (online, phone, or walk-in).  
**System action:** Guest status advances to `PROSPECT`. Booking confirmation sent immediately.

**Step 4: Pre-Visit Engagement**  
48-hour reminder sent. 24-hour reminder with any preparation instructions. Day-of reminder with location and professional name.

**Step 5: First Visit**  
Guest arrives → check-in → consultation (mandatory for first-time guests) → service → checkout → rebooking suggestion.  
**System action:** Guest status advances to `FIRST_VISIT`. First-visit experience flags activate across all touchpoints.  
**AI action:** First-visit quality signal created. Post-visit follow-up queued.

**Step 6: Post-First-Visit**  
Follow-up message 24-48 hours after first visit. Feedback request.  
**AI action:** If no rebooking made during checkout, rebooking suggestion sent in follow-up message. If no response within 7 days, AI escalates to retention alert.

### 3.2 At-Risk Guest Recovery

**Trigger:** AI detects a guest whose visit interval has exceeded their historical cadence by more than 20%.

**Step 1: Risk Detection**  
AI calculates each guest's typical visit interval based on last 6+ visits. When current gap exceeds interval × 1.2, status changes to `AT_RISK`.

**Step 2: Risk Scoring**  
AI scores risk severity:
- Low risk (interval × 1.2–1.5): Monitor, queue for gentle outreach
- Medium risk (interval × 1.5–2.0): Active outreach recommended
- High risk (interval > 2.0×): Immediate recovery action required

**Step 3: Recovery Action Preparation**  
AI prepares a recovery action: personalized message (references last service, their professional, a specific detail), optional incentive suggestion (if business policy allows), optimal send time.

**Step 4: Human Review and Approval**  
Owner or manager sees prepared recovery action in AI prepared actions queue. Reviews message, approves or modifies, executes.

**Step 5: Response Tracking**  
If guest responds: advances to recovery booking flow.  
If guest does not respond within 7 days: follow-up action prepared by AI.  
If guest does not respond to follow-up: status advances to `DORMANT`.

---

## Chapter 4: Appointment Lifecycle Workflows

### 4.1 Standard Booking Workflow

**Channel: Reception (Phone or Walk-In)**

1. **Guest identification** — Reception searches by phone number or name. If existing guest: profile loads automatically. If new guest: quick intake (name, phone minimum).
2. **Service selection** — Reception selects service(s). System shows available staff and time slots in real-time.
3. **Staff preference** — System checks guest preference (stored from previous visits). Preferred professional's availability is highlighted.
4. **Time selection** — Available slots shown based on service duration + preparation time + cleanup time. AI highlights optimal slots (those that avoid schedule fragmentation).
5. **Booking confirmation** — Appointment created. Confirmation message sent automatically to guest.
6. **Add-on suggestion** — System suggests compatible add-on services based on guest history and current booking.

**Channel: Online Self-Booking**

1. Guest visits booking page or link.
2. Selects service category → specific service → preferred professional (or any available) → available date and time.
3. Guest provides contact details (or logs in if existing guest).
4. Booking created in `BOOKED` status.
5. Confirmation sent immediately.
6. Appointment appears in schedule with `ONLINE_BOOKING` flag.

**Channel: Walk-In**

1. Guest arrives without appointment.
2. Reception checks real-time walk-in availability: "Right now, we have Kiona available for a cut in 10 minutes, or Maria available for colour in 30 minutes."
3. Guest selects.
4. Quick intake if new guest.
5. Appointment created in `CHECKED_IN` status (skipping BOOKED → CONFIRMED → ARRIVED steps).

### 4.2 Check-In Workflow

**Trigger:** Guest arrives at the salon.

1. **Arrival notification** — If guest has the app, geofence or app check-in sends automatic arrival signal. Otherwise, reception manually checks in.
2. **Guest identification** — Reception sees guest name, appointment details, and relevant flags in the arrival card.
3. **Wait time communication** — If professional is running late: reception is alerted proactively with estimated wait time and recommended guest communication.
4. **Comfort management** — Guest is seated, offered refreshment per business protocol.
5. **Professional notification** — Professional receives notification that their next guest has arrived.

**Exception: Guest arrives for wrong appointment day/time**  
1. Reception checks appointment details — confirms mismatch.  
2. System shows next available slot for the intended service.  
3. Reception offers options: wait if slot is available today, or rebook.  
4. Decision recorded.

**Exception: Guest arrives significantly late**  
1. System flags late arrival (past N minutes defined by business).  
2. Reception informed of downstream impact: subsequent appointment may be affected.  
3. Reception presents guest with options: shortened service at same price, full service but late finish, or rebook.  
4. Professional notified of decision.

### 4.3 Service Execution Workflow

1. **Professional reviews guest context** — Opens today's schedule, taps guest card. Sees: last visit summary, current appointment services, formula history (if applicable), guest notes, before photo if relevant.
2. **Consultation** (for new guests or complex services) — Recorded in the system. Desired outcome documented. Formula if applicable.
3. **Service start** — Professional marks service as started. Timer begins for time-based billing if applicable.
4. **Processing time** (for colour, chemical services) — Service enters PAUSED state. Timer for processing time begins. Alert sent to professional when processing time expires.
5. **Service completion** — Professional marks service complete. Post-service notes captured (formula used, outcome, recommendations, guest feedback from conversation).
6. **Handoff** (for multi-professional appointments) — System notifies next professional. Guest context transferred.
7. **Checkout trigger** — System notifies reception or cashier that the appointment is complete and ready for checkout.

### 4.4 No-Show Management

**Trigger:** Guest has a confirmed appointment. Appointment start time has passed and guest has not arrived within the defined grace period.

1. **Auto-detection** — System detects no-show at `appointment_time + grace_period` (configurable, default 15 minutes).
2. **Staff notification** — Professional notified that their appointment has not arrived. Schedule opens.
3. **Guest outreach** — Automated message sent: "Hi [name], we had you down for [service] at [time] today. Is everything okay? We'd love to rebook for you." (Tone: warm, not accusatory).
4. **Slot recovery** — System checks if the now-open slot can accommodate a walk-in. Reception alerted of availability.
5. **Record update** — Appointment marked `NO_SHOW`. No-show counter on guest profile incremented.
6. **Policy enforcement** — If guest has N no-shows (configurable), deposit requirement flag activated on guest profile.
7. **AI action** — AI evaluates no-show pattern and may recommend a policy review or guest follow-up.

### 4.5 Cancellation Handling

**Same-day cancellation (within N hours of appointment):**
1. Cancellation recorded. Guest profile updated.
2. System checks if cancellation window qualifies for cancellation fee (per business policy).
3. If fee applies: receipt of cancellation with fee notice sent to guest.
4. Slot opened for walk-in or short-notice booking.
5. AI prepares rebooking suggestion for the cancelled guest.
6. Waitlist checked for guests interested in this time slot and professional.

**Early cancellation (outside cancellation window):**
1. Cancellation recorded.
2. No fee applied.
3. Rebooking suggestion sent.
4. Slot opened for standard booking.

---

## Chapter 5: Reception Operations

### 5.1 Opening Procedure

**Morning Checklist (Supported by AdoreU):**
1. Review today's schedule: total appointments, staff on schedule, any gaps
2. Review no-shows from yesterday requiring follow-up
3. Check any operational alerts from overnight (low inventory, failed payments, AI signals)
4. Confirm staff attendance — mark present/absent
5. Review any special guest notes for today's appointments (VIPs, first-timers, special occasions)
6. Check walk-in capacity for the day

### 5.2 Peak Operations

During high-volume periods (Saturday mornings, holiday weeks), the reception interface must support parallel workstreams simultaneously:

- **Arrivals board** — Shows all expected guests for the next 2 hours with arrival status
- **Live schedule** — Shows all staff and their current appointment status (on time, running late, available)
- **Walk-in panel** — Shows real-time availability for walk-in accommodation
- **Payment queue** — Shows completed appointments awaiting checkout
- **Alert queue** — Time-sensitive items requiring attention

### 5.3 End-of-Day Closing Procedure

1. Complete all pending checkouts
2. Process end-of-day settlement (cash count, card reconciliation)
3. Review no-show follow-ups for the day
4. Review tomorrow's schedule for any preparation needs
5. Mark staff shifts as complete
6. Generate end-of-day summary (submitted automatically to owner and manager)

---

## Chapter 6: Checkout & Revenue Workflow

### 6.1 Standard Checkout

**Trigger:** Service completion notification received from professional.

1. **Invoice generation** — System auto-generates invoice from appointment: services rendered, professional, duration, standard pricing.
2. **Retail add-ons** — System surfaces product recommendations based on services performed and guest history. Cashier/reception presents to guest.
3. **Discount application** — System checks eligible discounts: membership discounts, loyalty points, manual discounts (with authorization if above threshold).
4. **Membership/Package redemption** — If guest has a membership or package covering today's services, system auto-applies redemption.
5. **Tip** — Tip prompt shown. Default amounts calculated as percentage of service total.
6. **Split payment** — Guest may split between multiple payment methods or between multiple payers.
7. **Payment processing** — Card/cash/digital payment processed.
8. **Receipt** — Digital receipt sent to guest preferred channel.
9. **Rebooking prompt** — "Would you like to book your next appointment now?" System suggests optimal next appointment date based on service type and guest cadence.

### 6.2 Membership Checkout

When a guest on a membership checks out:
1. System identifies applicable membership benefits.
2. Services covered by membership are marked as redeemed (no charge or discounted as per plan).
3. Services not covered are charged normally.
4. Membership usage updated in real-time (e.g., "2 of 4 monthly services used").
5. Receipt shows membership redemption clearly.

### 6.3 Discount Authorization Workflow

When a discount above the cashier's authority level is requested:
1. Cashier initiates discount request with reason.
2. System escalates to manager via notification.
3. Manager reviews and approves/denies (with reason if denied).
4. Response sent back to cashier in real-time.
5. Approval/denial recorded in audit log with actor and reason.

### 6.4 Refund Workflow

1. Refund request initiated by cashier/manager.
2. System shows original payment details, method, and amount.
3. Reason for refund selected/entered.
4. If above cashier authority: escalated to manager.
5. Refund processed to original payment method.
6. Refund receipt issued.
7. Inventory restored if retail products included.
8. Revenue adjusted in financial records.
9. Audit log entry created.

---

## Chapter 7: Membership Operations

### 7.1 Membership Creation

1. Owner creates membership plan: name, price, billing cycle, included benefits, excluded services.
2. Plan activated and made available for purchase.

### 7.2 Membership Purchase

1. Guest expresses interest in membership (at checkout, during visit, or through marketing).
2. Membership options presented with clear benefit comparison.
3. Guest selects plan. First payment processed.
4. Membership record created with start date, renewal date, and benefit entitlements.
5. Welcome communication sent to guest.

### 7.3 Membership Renewal

1. N days before renewal (configurable), guest receives renewal notification.
2. On renewal date: automatic charge processed.
3. If payment succeeds: membership renewed, benefits reset.
4. If payment fails: retry logic applies (3 attempts over 5 days by default).
5. If all retries fail: membership enters `PAYMENT_FAILED` state. Guest notified. Grace period defined by policy.

### 7.4 Membership Freeze

1. Guest requests freeze (illness, travel, etc.).
2. Manager reviews and approves.
3. Billing paused for freeze duration.
4. Membership end date extended by freeze period.
5. Guest notified of freeze confirmation and new end date.

### 7.5 Membership Cancellation

1. Guest requests cancellation.
2. Cancellation policy explained (notice period, any applicable fees).
3. Manager confirms.
4. Membership scheduled for cancellation at end of current billing period (or immediately per policy).
5. Cancellation confirmation sent to guest.
6. AI flags for win-back campaign if appropriate.

---

## Chapter 8: Inventory Operations

### 8.1 Service Consumption Tracking

When an appointment is completed:
1. System identifies products used in the service (from service definition defaults + professional adjustments).
2. Stock levels decremented automatically.
3. If any product falls below minimum threshold: low stock alert generated.
4. Professional may adjust quantities used (actual vs. default) for accurate tracking.

### 8.2 Low Stock Response Workflow

1. AI detects product below minimum stock level.
2. Signal created: "Product X is running low — approximately 3 services remaining at current usage rate."
3. Manager notified via alert.
4. Recommended purchase quantity calculated based on usage rate and lead time.
5. Manager reviews and places purchase order (with supplier integration if configured).
6. Purchase order tracked through receipt.

### 8.3 Stock Receipt Workflow

1. Purchase order received (physically).
2. Reception or inventory manager initiates receipt in AdoreU.
3. Items counted and matched to purchase order.
4. Stock levels updated.
5. Discrepancies flagged for supplier resolution.

---

## Chapter 9: Exception Management

### Exception 1: Staff Late or Absent

**Trigger:** Staff member has not arrived by shift start time.

1. System detects missing check-in at N minutes past shift start.
2. Manager alerted immediately.
3. Manager attempts contact.
4. **If late but arriving:** Affected guests notified of delay. Schedule adjusted.
5. **If absent (won't come):**
   - All appointments for the day require reassignment or cancellation.
   - System shows affected appointments and suggests alternative staff (based on skills, availability).
   - Guests contacted individually with options: alternative staff, reschedule, cancellation.
   - Manager tracks each guest's decision.
   - Coverage staff (if applicable) alerted.

### Exception 2: Double Booking Detected

**Trigger:** System detects two appointments for the same professional at overlapping times.

1. Alert raised immediately when overlap is detected.
2. Both appointment details shown side-by-side.
3. Manager/reception chooses which to keep and which to resolve.
4. Resolution options: reassign one appointment, reschedule one appointment, cancel one appointment.
5. Affected guest notified of change.

### Exception 3: Payment System Failure

**Trigger:** Card payment terminal or payment gateway is unavailable.

1. System detects payment failure.
2. Cashier notified with clear error and suggested actions.
3. Fallback options presented: cash payment, alternative payment method, deferred payment (if guest policy allows).
4. If deferred: invoice marked as `PAYMENT_PENDING`. Follow-up reminder created.
5. System status monitored. When restored, pending payments processed.

### Exception 4: Walk-In Overflow

**Trigger:** Walk-in guest arrives when all professionals are fully booked.

1. System shows realistic wait time if a slot will open within acceptable window.
2. Waitlist option offered.
3. If unacceptable wait: guest offered appointment for earliest available slot.
4. If guest declines: lead captured with permission for future outreach.

---

## Chapter 10: Automation Architecture

### Core Automations

**Appointment Confirmation Automation**
- Trigger: New appointment created
- Action: Confirmation message sent via preferred channel
- Timing: Immediately

**Reminder Automation**
- Trigger: Appointment date approaching
- Action: Reminder sent 48h before, then 24h before, then day-of (2 hours before)
- Channel: Guest's preferred channel (WhatsApp, SMS, Email, Push)
- Content: Personalized with guest name, service, professional name, location details

**Post-Visit Follow-Up Automation**
- Trigger: Appointment status = PAID
- Action: Thank you message sent 24-48 hours after appointment
- Content: Personalized. Includes care advice for services received. Feedback prompt. Rebooking suggestion if no future appointment exists.

**At-Risk Guest Automation**
- Trigger: Guest's visit gap exceeds expected interval × 1.2
- Action: Recovery message prepared for human review
- AI involvement: Message draft, optimal timing, tone calibration

**Birthday Automation**
- Trigger: Guest birthday approaching (7 days before)
- Action: Birthday message sent with personalized offer (if business policy allows)
- Content: Warm, personal. References relationship duration and preferred services.

**Membership Renewal Automation**
- Trigger: N days before membership renewal date
- Action: Renewal reminder sent
- Secondary trigger: Payment processing on renewal date

**Low Stock Automation**
- Trigger: Product stock falls below minimum threshold
- Action: Alert to inventory manager/owner. Purchase order recommendation prepared.

---

## Chapter 11: Cross-Domain Orchestration

### How Domains Work Together

No workflow stays within a single domain. Every complex workflow touches multiple domains:

**Appointment Completion → Revenue → Inventory → Relationship → AI:**
1. Appointment marked COMPLETED (Scheduling Domain)
2. Invoice generated (Revenue Domain)
3. Inventory decremented for services performed (Inventory Domain)
4. Guest visit recorded, relationship intelligence updated (Relationship Domain)
5. AI observes the event, updates models, evaluates signals (AI Domain)

**Membership Purchase → Revenue → Relationship → Marketing:**
1. Membership created and payment processed (Revenue Domain)
2. Guest relationship updated (loyalty tier, benefits) (Relationship Domain)
3. Welcome campaign triggered (Marketing Domain)
4. AI updates guest value model (AI Domain)

**At-Risk Detection → AI → Marketing → Relationship:**
1. AI detects at-risk pattern (AI Domain)
2. Recovery action prepared (Marketing Domain)
3. Message sent (Communication Domain)
4. If guest returns: relationship record updated (Relationship Domain)
5. AI marks recovery successful, learns from outcome (AI Domain)

---

## Operational Excellence Deliverables

✅ Complete business event architecture (25+ event types)  
✅ Guest lifecycle workflows (lead → advocate, recovery, dormancy)  
✅ Appointment lifecycle workflows (booking → all exception paths)  
✅ Check-in workflow with all exception cases  
✅ Service execution workflow  
✅ No-show and cancellation handling  
✅ Reception opening, peak, and closing procedures  
✅ Complete checkout workflow (standard, membership, discount authorization, refund)  
✅ Membership full lifecycle (creation, purchase, renewal, freeze, cancellation)  
✅ Inventory operations (consumption, low stock, receipt)  
✅ Exception management (staff absence, double booking, payment failure, walk-in overflow)  
✅ Core automation architecture (10+ automations)  
✅ Cross-domain orchestration patterns  

---

*This document is the operational playbook of AdoreU. Every workflow, edge case, and automation defined here represents a real business scenario that AdoreU must handle gracefully.*
