I'll begin by reviewing the entire repository, schema, and all documentation before producing any analysis. Let me map the codebase first.

[3 tools called]

Let me explore the Prisma schema, source structure, and docs directory.

[3 tools called]

This is a large repository with 24 architecture docs and a 66KB schema. Let me read the core schema and dispatch parallel research agents to digest the docs and code.

[1 tool called]

Let me continue reading the schema and dispatch parallel research on the docs and code.

[3 tools called]

Let me read the rest of the schema and survey what's actually implemented in code.

[2 tools called]

I have now reviewed the full repository: the 66KB Prisma schema (~50 models), all 24 architecture/spec documents, and the actual implemented code in `src/domains`. Before the analysis, three findings materially shape this review and the board should know them up front:

1. **The implemented code is far deeper than the docs imply.** The intelligence, business, and checkout layers are real (weighted scoring, transactional integrity, event-driven loops), not demo stubs.
2. **The documents are intent manifestos, not specs.** Every doc is "Draft"; the differentiating intelligence and the entire Discover/Marketplace growth platform are explicitly deferred ("Month 2+", "Future", "Excluded from MVP").
3. **The "Engineering Constitution" referenced as a dependency does not actually exist** (its file slot contains Discover Vision text), and the Marketplace doc is duplicated. The data model is **single-location, single-currency (INR), single-country (IN)** at its core.

What follows is a brutally honest, board-level strategic review. I have not written code, migrations, or implementation plans.

---

# 1. Executive Summary

AdoreU is, today, a **well-architected single-location operational platform for the Indian salon/spa market with an embedded rules-based "decision layer."** It is genuinely good at what it has built. It is **not yet** — and is not currently on a path to become — "the world's best Beauty & Wellness Operating System." The gap is not quality; it is **scope, identity, and structural foresight.**

The brutal truths:

- **The brand promise and the product are misaligned.** AdoreU markets itself as an "AI-native operating system." The actual v1 is a rules engine with hardcoded fallback constants (`retentionPct = 72`, baseline `78`). The thing that would make it AI-native, and the thing that would make it impossible to replace (the Discover/Marketplace demand network), are *both* deferred to "future." **You are selling the moat you haven't built and underselling the engine you have.**

- **The single most dangerous decision is already made in the schema.** `Location` exists as a table, but `Appointment`, `Customer`, `Invoice`, `InventoryItem`, `Staff`, `Resource`, and every operational entity are scoped to `workspaceId` — **not `locationId`**. The entire data model equates one workspace with one physical location. At the stated 3-year vision (100 locations / 500 staff / 50,000 customers / multi-country), **this is a foundational rewrite, not a migration.** This is the #1 board-level risk.

- **There is no demand side.** Zenoti, Mindbody, Fresha, and Vagaro are hard to leave because they bring *customers* (marketplace) and *money movement* (integrated payments/payroll). AdoreU has neither. It is a supply-side tool that makes existing customers slightly better-managed. That is a feature, not a moat.

- **The relationship layer — the stated soul of the product — cannot act.** Memory, health, and opportunities are computed, but there is **no communications engine**: no WhatsApp/SMS/email sending, no campaigns, no consent/opt-in model, no automated recovery. The product can say "Call Priya, ₹18,000 at risk" but cannot send the message, track that it was sent, or measure recovery. The loop does not close.

- **The strongest, most defensible assets are the parts the team seems least proud of:** the checkout/commission pipeline, the inventory state machines, and the ServiceSession V2 model (formula tracking, before/after media, consumption-with-waste). These are *deeper* than several competitors and are being under-positioned in favor of an unbuilt AI narrative.

**The strategic reframe AdoreU must accept:** It will not win on "AI." It can win on **operational depth + relationship memory + transparent decisions + (eventually) a trust-based demand network.** The order of investment is currently inverted.

---

# 2. Capability Depth Matrix

Scores: Current (what is built/modeled) vs Enterprise Benchmark (Zenoti/Boulevard tier).

| Domain | Current | Benchmark | Gap | Why |
|---|---|---|---|---|
| Customers | 55 | 95 | 40 | Rich (memory, health, VIP, LTV, referral) but **no consent/marketing opt-in, no household/family linking, no structured preferences, no segmentation, no merge/dedupe**. |
| Staff/Team | 45 | 90 | 45 | Roles, commission, schedules, services exist. **No time clock, no shift templates, no skill levels/certifications/licenses, no payroll, no productivity targets, no leave management.** |
| Services | 60 | 90 | 30 | Good (duration, price types, deposit, rebook weeks, resource/product links). **No variants/add-ons, no intake forms, no online-bookable flag, no dynamic/tiered pricing, no service-level consent.** |
| Appointments | 65 | 92 | 27 | Strong lifecycle, conflict detection, multi-service/multi-staff, rebook prediction. **No recurring appts, no group/class bookings, no online self-booking, waitlist not automated, no card-on-file no-show protection.** |
| Checkout | 70 | 90 | 20 | **Best-built domain.** Tax, tips, discounts, packages, memberships, commission, inventory, split, refund, settlement. **Missing: real payment gateway, card-on-file, gift cards, store credit/wallet balance, GST compliance (CGST/SGST/HSN/e-invoice).** |
| Inventory | 65 | 88 | 23 | PO + audit state machines, consumption, formula, waste. **No multi-location stock, supplier catalog, barcode/scan, reorder automation, lot/expiry tracking.** |
| Products | 55 | 85 | 30 | Retail/consumable, cost, category. **No e-commerce, no online retail, no vendor management, no kit/bundle.** |
| Memberships | 60 | 88 | 28 | Plans, benefits, usage cycles, recurring billing job. **No real gateway/dunning, no upgrade/downgrade flow, no family/shared, no freeze policy engine, no proration.** |
| Packages | 60 | 85 | 25 | Definition, services, redemption, expiry. **No transfer/sharing, no partial-refund valuation, no package upsell engine.** |
| Revenue/Business | 55 | 92 | 37 | Health, decision engine, risk engine, settlement. **No forecasting, no P&L, no payroll cost, no real accounting export, no benchmarking, no budgets/targets.** |
| Relationships | 55 | 90 | 35 | Memory, health, interactions, feedback, timeline. **No outbound comms, no campaigns, no consent, no loyalty/points, no referral tracking automation, no NPS pipeline.** |
| Schedule | 60 | 90 | 30 | Calendar views, conflict, dnd. **No online booking, no waitlist auto-fill, no resource optimization, no recurring, no overbooking policy.** |
| Resources | 60 | 85 | 25 | Types, buffers, blocks. **No maintenance schedules, no capacity, no multi-location, no resource utilization analytics.** |
| Service Sessions | 50 | 80 | 30 | Ambitious V2 (states, formula, media, consumption, compliance, actors). **Risk: parallel to AppointmentService — two sources of truth; unclear if wired end-to-end.** |
| Today/Business OS | 50 | 85 | 35 | Daily brief, priority, opportunities, signals, decision records. **Rules-based with magic-number fallbacks; cold-start = "unavailable"; cannot act on its own recommendations.** |

**Weighted assessment: AdoreU sits at ~57/100 against an enterprise benchmark — strong for an early single-founder build, but the gaps cluster in exactly the areas that define "operating system" vs "tool": money movement, communications, multi-location, demand.**

---

# 3. Capability Relationship Matrix

Where domains *should* interact but the schema/code does not connect them:

| Relationship | Status | Business Impact |
|---|---|---|
| Customer ↔ Communications (send/track) | **Missing** | Critical — relationship engine cannot act |
| Customer ↔ Consent/Marketing opt-in | **Missing** | Legal + deliverability blocker |
| Appointment ↔ Online Booking demand | **Missing** | No top-of-funnel; pure supply tool |
| Service ↔ Inventory forecasting | Partial (consumption logged, no forecast) | Stockouts, margin loss |
| Membership ↔ Rebooking/Retention | Weak (separate signals) | Renewal leakage |
| Package ↔ Retention/Churn | Weak | Expiry-driven churn invisible |
| Staff ↔ Customer loyalty/request | **Missing** (no "preferred staff" link) | Hospitality failure |
| Staff ↔ Payroll ↔ Commission | Partial (commission only) | Cannot run a real business payroll |
| Resource ↔ Service capacity planning | **Missing** | Overbooking, idle assets |
| Customer ↔ Household/Family | **Missing** | Shared memberships, family billing |
| Location ↔ everything operational | **Broken by design** | Blocks multi-location entirely |
| Feedback ↔ Reviews ↔ Discover trust | **Missing** | No trust asset for demand network |
| ServiceSession ↔ Commission/Tips split | Partial (SessionActor has fields, unclear wiring) | Multi-staff pay disputes |
| Intelligence ↔ Action execution | **Missing** (`authorizeDecisionAction` is a stub) | Decisions never auto-execute |
| Inventory ↔ Multi-location transfer | **Missing** | Chain operations impossible |

---

# 4. Enterprise Benchmark Comparison

| Competitor | Does Better | Does Worse | AdoreU Should Copy | Should Never Copy |
|---|---|---|---|---|
| **Zenoti** | Multi-location/enterprise chains, marketing automation, payroll, hardware POS, forms/consent, gift cards, "Zeenie" AI | Bloated, slow, expensive, steep onboarding, ugly | Multi-location architecture, consent/forms, gift cards, payroll | Feature bloat, configuration sprawl, enterprise-implementation onboarding |
| **Boulevard** | Premium UX, self-booking, card-on-file no-show protection, precision scheduling, "Duo" parallel services | US-only, expensive, thin marketplace | Card-on-file flow, contactless checkout, parallel-service scheduling, UX polish | High price gating, US-centric tax assumptions |
| **Mindbody** | **Consumer marketplace (demand gen)**, class/fitness scheduling, ClassPass | Dated UI, fragmented, nickel-and-dime | The marketplace/demand network concept (your Discover), dynamic pricing | Pay-to-rank marketplace economics, UI debt |
| **Meevo** | Salon-specific smart scheduling, marketing, memberships at depth | US/regional, less modern | Smart scheduling heuristics, membership depth | Closed ecosystem |
| **Vagaro** | All-in-one cheap, marketplace, payroll, forms | Cluttered, "does everything poorly" | Breadth at low price for SMB, payroll | "Everything" positioning that kills focus |
| **Fresha** | **Free + marketplace + payments take-rate**, huge consumer demand, no-show protection | Aggressive monetization, support quality | Free-to-start + payments monetization, marketplace flywheel, no-show deposits | Hidden fees, payment lock-in resentment, support neglect |

**Verdict:** Every durable competitor monetizes either **payments**, **demand (marketplace)**, or **enterprise scale (multi-location)**. AdoreU currently has **none of the three** as a moat. Its differentiation (calm UX + intelligence + memory) is real but **copyable in 6–12 months** by Boulevard/Zenoti, who already have the money and demand layers.

---

# 5. Luxury Hospitality Review

What premium venues need that AdoreU does not yet model:

- **Staff need:** client's last formula/color, allergies (modeled ✓ via memory/formula), **preferred staff, preferred beverage, conversation preferences, "do not upsell" flags, last conversation topic, running tab/card-on-file** (mostly missing).
- **Receptionists need:** **arrival prep sheet** (who's coming, VIP flags, balance due, prior no-shows, preferred room) — partially derivable, not assembled. **No "guest is here" real-time board across stations.**
- **Owners need:** **per-guest profitability, lifetime trajectory, at-risk VIP queue with one-tap recovery** — computed but **not actionable** (no comms).
- **Customers expect the business to remember:** allergies (✓), formula (✓), preferences (✗ structured), **family/partner who also visits (✗), milestones/anniversaries (partial via DOB), preferred contact channel & consent (✗), photos before/after (✓ ServiceSession media)**.

**Missing hospitality capabilities:** card-on-file/seamless checkout, gratuity prompts at-table, consent/waiver forms, intake questionnaires, beverage/amenity tracking, VIP arrival alerts, "regular's usual" auto-suggestion, multi-guest party booking (couple's spa), gift cards, concierge messaging thread.

---

# 6. Operational Readiness Review (Open-Tomorrow Simulation)

| Stage | AdoreU Status | Where It Fails |
|---|---|---|
| Lead | **No lead capture, no online presence** | Entire top-of-funnel absent |
| Booking | Internal booking strong; **no customer self-booking** | Phone-only; competitors offer 24/7 self-serve |
| Arrival | Check-in exists | No arrival board, no auto-notify staff, no balance/consent prompt |
| Consultation | ServiceSession `consultation` state + formula ✓ | Not clearly wired to booking; no intake forms |
| Service | ServiceSession execution, actors, media ✓ | Parallel to AppointmentService — sync risk |
| Checkout | **Strong** (tax/tips/discount/package/membership/commission) | **No real payment gateway** — cash/manual only |
| Rebooking | Rebook prediction exists | Cannot send rebook reminder (no comms) |
| Membership | Plans + recurring job ✓ | Simulated debit; no gateway/dunning |
| Package | Redemption ✓ | No expiry-reminder comms |
| Complaint | Feedback model ✓ | No resolution workflow/SLA, no comms |
| Refund | Refund + reversal engine ✓ | No gateway refund; manual only |
| Inventory | Deduction, PO, audit ✓ | No reorder alerts → comms; single-location |
| Payroll | **Commission only** | **No payroll** — owner cannot pay staff from system |
| Daily Settlement | Settlement + discrepancy ✓ | Cash-only reconciliation; no card/UPI auto-recon |

**The business literally cannot collect a card/UPI payment through AdoreU.** Given the INR/India target, **UPI is non-negotiable** and it is simulated. This alone disqualifies it as a primary operating system for most Indian salons today.

---

# 7. Business OS Review

| Component | Reality | What Prevents "OS" Feel |
|---|---|---|
| Today | Real brief/priority/opportunities/signals | Cold-start "unavailable"; cannot act; rules + magic numbers |
| Business | Real health/decision/risk engines, persisted decision records + outcome evaluator | No forecasting, no P&L, no payroll, no benchmarking |
| Relationship Hub | Memory/health/timeline real | **Cannot communicate** — read-only relationship |
| Decision Engine | Leverage = (Impact×Confidence×Urgency)/Effort ✓ | `authorizeDecisionAction` is a `console.log` stub — decisions can't execute |
| Risk Engine | Capacity + burnout detection ✓ | Inventory/customer risk are Phase-3 TODOs |
| Business Fitness | Aggregates real scores | Dial is illustrative; thresholds unvalidated |

**An operating system acts.** AdoreU observes and recommends but **executes almost nothing** end-to-end (no message sent, no payment taken, no PO placed automatically, no decision auto-actioned). It is a **decision-support system**, not an operating system — yet.

---

# 8. Competitive Moat Strategy

What could make AdoreU impossible to replace (none exist yet at strength):

1. **Relationship Memory Graph that travels with the customer across businesses** (with consent) — a portable trust/preference layer no single-tenant competitor can match. *This is the strongest untapped moat.*
2. **Trust-based Discover network** — verified-visit reviews + outcome-based matching creates two-sided network effects (the Mindbody/Fresha moat). Currently 100% future.
3. **Intelligence layer that closes the loop** — recommend → act → measure outcome → learn. The `outcome-evaluator` is the seed; without comms/execution it cannot compound.
4. **Operational depth as switching cost** — formula history, consumption analytics, multi-staff session economics. Real and defensible if completed.
5. **Embedded payments + capital** — once money flows through AdoreU (UPI/cards), switching becomes painful and a revenue engine appears.

**The moat order should be: Payments → Communications → Demand network → Portable memory. Currently the team is building none of these and polishing the rules engine.**

---

# 9. Top 100 Missing Capabilities

**Payments & Money (1–15):** 1) UPI gateway 2) Card gateway 3) Card-on-file/tokenization 4) No-show/late-cancel deposit capture 5) Gift cards 6) Store credit/wallet balance model 7) Auto card/UPI settlement reconciliation 8) Refund-to-source 9) GST compliance (CGST/SGST/IGST split) 10) HSN/SAC codes 11) E-invoicing (IRN) 12) Payment links 13) Installments/BNPL 14) Surcharge/convenience-fee rules 15) Multi-currency.

**Communications (16–28):** 16) WhatsApp send 17) SMS send 18) Email send 19) Delivery/read tracking 20) Two-way inbox 21) Consent/opt-in/opt-out model 22) Appointment reminders 23) Rebooking nudges 24) Birthday/anniversary automations 25) Win-back campaigns 26) Review-request automation 27) Template library 28) Quiet-hours/frequency caps.

**Demand & Discovery (29–38):** 29) Customer self-booking 30) Public booking page 31) Marketplace listing 32) Verified reviews surface 33) Intent/outcome search 34) Promotions/offers engine 35) Waitlist auto-fill from cancellations 36) Recurring appointments 37) Group/class/couple bookings 38) Lead capture/CRM intake.

**Multi-location & Enterprise (39–50):** 39) Location-scoped operations 40) Cross-location customer/visit history 41) Inter-location inventory transfer 42) Per-location pricing/tax 43) Per-location staff scheduling 44) Regional/area manager role 45) Franchise/brand hierarchy 46) Consolidated chain reporting 47) Central catalog with local overrides 48) Per-location settlement 49) Cross-location booking 50) Org-level RBAC.

**Staff & HR (51–60):** 51) Time clock/attendance 52) Shift templates/rota 53) Leave/PTO management 54) Skill levels & certifications/license expiry 55) Payroll run 56) Productivity targets 57) Tip pooling rules engine 58) Staff goals/coaching plans 59) Onboarding checklist 60) Staff document storage.

**Customer Depth (61–70):** 61) Structured preferences (staff/product/room/beverage) 62) Household/family linking 63) Merge/dedupe 64) Consent & privacy center 65) Photo/media consent 66) Loyalty points/tiers 67) Referral program tracking 68) Segmentation/tags engine 69) Customer portal 70) Document/waiver vault.

**Services & Catalog (71–78):** 71) Variants/add-ons 72) Intake/consultation forms 73) Dynamic/peak pricing 74) Online-bookable flags 75) Service bundles 76) Add-on upsell prompts 77) Service-level required forms/consent 78) Service SLA/duration learning.

**Inventory & Retail (79–85):** 79) Reorder automation/alerts 80) Supplier catalog/management 81) Barcode/scan 82) Lot/batch & expiry tracking 83) Multi-location stock 84) E-commerce/retail online 85) Professional-use vs retail split analytics.

**Analytics & Finance (86–93):** 86) Revenue forecasting 87) P&L statement 88) Expense-to-revenue/profitability 89) Demand forecasting 90) Benchmarking (vs peers) 91) Budgets & targets 92) Accounting export (Tally/Zoho/QuickBooks) 93) Cohort/LTV analytics.

**Platform & Trust (94–100):** 94) Real RBAC/permissions enforcement 95) Audit-log UI/exports 96) Data export/portability 97) Notifications across channels 98) Offline/PWA resilience 99) Hardware POS/printer/cash drawer 100) API/webhooks for integrations.

---

# 10. Top 100 Missing Relationships (condensed by cluster)

**Money flows (1–15):** Invoice↔Gateway, Invoice↔GST-engine, Payment↔Settlement-auto-recon, Customer↔Wallet, Customer↔GiftCard, Customer↔Store-credit, Refund↔Gateway, Appointment↔Deposit-capture, Membership↔Gateway-dunning, Package↔Refund-valuation, Invoice↔Accounting-export, Tip↔Payroll, Commission↔Payroll, Payment↔Card-on-file, Customer↔Outstanding-balance.

**Communication loops (16–35):** Customer↔Consent, Customer↔Channel-preference, Opportunity↔Message-send, Decision↔Message-send, Appointment↔Reminder, Rebook-prediction↔Nudge, Membership-expiry↔Renewal-message, Package-expiry↔Reminder, Feedback↔Resolution-thread, Review-request↔Completed-visit, Birthday↔Greeting, At-risk-health↔Win-back, Signal↔Notification, Waitlist↔Slot-open-alert, Inventory-low↔PO-alert, Staff↔Schedule-change-notice, Customer↔Two-way-inbox, Message↔Delivery-status, Campaign↔Segment, Segment↔Health-state.

**Demand network (36–50):** Business↔Discover-page, Service↔Online-bookable, Availability↔Public-booking, Review↔Trust-score, Feedback↔Public-review, Customer↔Marketplace-identity, Promotion↔Discover, Booking↔Appointment(external), Capacity↔Promoted-slot, Outcome↔Match-quality, Memory↔Portable-profile, Referral↔Reward, Lead↔Customer-conversion, Discover-view↔Conversion, Brand↔Gallery/Media.

**Multi-location (51–65):** Location↔Appointment, Location↔Customer-visit, Location↔Inventory, Location↔Staff-schedule, Location↔Pricing, Location↔Tax, Location↔Settlement, Location↔Resource, Location↔Membership-usage, Customer↔Cross-location-history, Inventory↔Transfer, Org↔Location-hierarchy, Manager↔Multi-location-scope, Catalog↔Local-override, Report↔Chain-rollup.

**Operational intelligence (66–85):** Service↔Inventory-forecast, Appointment-demand↔Stock-forecast, Resource↔Capacity-plan, Staff↔Utilization-target, Staff↔Customer-preference, Customer↔Preferred-staff, ServiceSession↔Commission-split, ServiceSession↔Tip-split, Formula↔Next-visit-suggestion, Consumption↔Cost-of-service, Cost-of-service↔Margin, Margin↔Pricing-recommendation, No-show↔Deposit-policy, Cancellation↔Waitlist-fill, Health↔Churn-prediction, Package-usage↔Upsell, Membership-usage↔Upgrade, Decision↔Auto-execute, Decision↔Outcome↔Learning, Risk↔Inventory/Customer.

**Trust, HR, compliance (86–100):** Staff↔Certification-expiry-block-booking, Service↔Required-consent, Customer↔Waiver, Compliance↔Booking-gate, Staff↔Time-clock↔Payroll, Attendance↔Schedule, Leave↔Availability, Audit↔Entity-history-UI, Customer↔Data-export, Consent↔Campaign-eligibility, Household↔Shared-membership, Family↔Shared-billing, Loyalty↔Points-accrual, Points↔Redemption-at-checkout, Referral↔LTV-attribution.

---

# 11. Top 50 Shallow / Under-Modeled Areas

1) No location scoping (everything = workspace) 2) `taxSettings` Json is unspecified (no real GST engine) 3) Payments simulated (no gateway) 4) `authorizeDecisionAction` is a console.log stub 5) Magic-number health fallbacks (72, 78, 2) 6) `staff-intelligence` timeline is mock data 7) Membership auto-debit simulated 8) Avatar upload blocked on missing field 9) Wallet payment method enum with no wallet balance model 10) Customer preferences unstructured (free-text notes) 11) No consent/opt-in fields 12) Memory categories too coarse (no preferred-staff/product) 13) ServiceSession parallels AppointmentService (dual truth) 14) Feedback has no resolution workflow 15) Reviews not separated from feedback / not public 16) Commission single-rule, no tiers/bonuses 17) No tip-pooling rules (only allocations) 18) Resource has buffers but no maintenance/capacity 19) WorkingHour is workspace-level, not per-staff/location 20) StaffSchedule is date-by-date, no templates 21) No recurring appointments 22) No group/class model 23) Waitlist status-only, no auto-fill 24) Deposit fields exist but flow incomplete 25) Invoice tax is flat rate, not GST-split 26) No HSN/SAC/e-invoice 27) PurchaseOrder has no supplier entity (string name) 28) No reorder thresholds→action 29) No lot/expiry on inventory 30) Expense model is flat (no categories/vendors/approval) 31) DailySettlement is cash-centric 32) No payroll model at all 33) Role.permissions Json never enforced (visibility-only) 34) No real auth/session model beyond authId 35) HealthSnapshot factors Json unstructured 36) DailyBrief content is a string (no structured components) 37) TodayPriority single-row per role/day (no history/ranking record) 38) Opportunity/Signal metadata Json unvalidated 39) No segmentation/tags 40) No loyalty model 41) Referral is self-relation only, no rewards 42) Visit vs Appointment boundary asserted but thin 43) BusinessDecisionRecord successCriteria Json unstructured 44) Compliance records minimal (type string, no template) 45) Formula notes free-text (no structured recipe) 46) MediaAttachment no consent link 47) No notification channel routing 48) No customer-facing surface at all 49) Discover/Marketplace 100% unbuilt 50) No forecasting anywhere despite "decision center" claim.

---

# 12. Top 50 Operational Risks

**Severity-ranked.**
1) Cannot take UPI/card payments (India) 2) Multi-location impossible without schema rewrite 3) Relationship engine cannot send any message 4) No payroll — owner can't pay staff 5) No GST-compliant invoicing (legal exposure) 6) No consent model (privacy/DPDP Act exposure) 7) Decisions can't auto-execute (OS promise unmet) 8) Dual booking truth (Appointment vs ServiceSession) sync bugs 9) Cold-start "unavailable" intelligence = weak first impression 10) Magic-number health misleads owners 11) No card-on-file → unprotected no-shows 12) No self-booking → no growth channel 13) No accounting export → owner double-entry 14) Inventory single-location → chain stockouts 15) No supplier entity → procurement chaos 16) No reorder alerts → stockouts 17) No lot/expiry → expired product liability (clinics) 18) No certification gating → unlicensed service liability 19) No waiver/consent gating → clinical/legal risk 20) Feedback has no SLA → complaints rot 21) No two-way inbox → missed customer messages 22) Simulated membership debit → revenue leakage 23) No dunning → failed-renewal churn 24) RBAC not enforced → data-access risk 25) No data export → lock-in resentment / portability gap 26) Settlement cash-only → card/UPI mismatch 27) No offline/PWA → front-desk downtime 28) No hardware POS → manual receipts 29) No demand forecast → over/understaffing 30) Resource conflicts handled, but no maintenance windows → double-book broken equipment 31) Per-staff hours not modeled → scheduling errors 32) No recurring appts → manual rebooking burden 33) No group bookings → couples/parties turned away 34) No gift cards → lost seasonal revenue 35) No store credit → refund friction 36) Tip-pooling absent → staff disputes 37) Commission single-rule → payout errors at scale 38) ServiceSession waste tracking unused downstream → no margin insight 39) No notification routing → alerts missed 40) Audit log has no UI → disputes unresolvable 41) DailyBrief string → can't localize/act 42) No multi-currency → blocks multi-country vision 43) No timezone-per-location → scheduling errors at scale 44) Magic fallbacks fabricate metrics on empty data → trust erosion 45) No e-invoice → B2B clients can't claim ITC 46) No partial-refund valuation on packages → disputes 47) No leave management → ghost availability 48) No customer portal → all load on front desk 49) Onboarding "5 min" but intelligence empty → activation-perception gap 50) Founder-scale codebase (single dev) → bus-factor/operational continuity risk.

---

# 13. Top 50 Competitive Opportunities

1) Embedded UPI/cards (India-first money moat) 2) WhatsApp-native comms (India's dominant channel — huge wedge) 3) Trust-based Discover network 4) Portable consented relationship memory 5) Closed-loop decisions (recommend→act→measure) 6) GST/e-invoice done beautifully (most tools do it badly) 7) Formula + before/after media as switching cost (color/clinic) 8) Consumption-with-waste → true cost-of-service & margin (rare) 9) Multi-staff session economics (tip/commission split) — Boulevard "Duo" parity+ 10) No-show deposit protection 11) Self-booking with intelligence (suggest best slot/staff) 12) Calm UX as wedge vs Zenoti/Mindbody bloat 13) Membership-driven retention engine 14) Waitlist auto-fill (revenue recovery) 15) Reactivation campaigns from at-risk health 16) Verified-visit reviews 17) Outcome-based matching ("color specialist, quiet room") 18) Owner "one decision a day" simplicity 19) India SMB price point + free tier 20) Payroll for Indian salons (underserved) 21) Loyalty without complexity 22) Family/household memberships 23) Gift cards + store credit 24) Hardware-light POS 25) Offline-first front desk 26) Vernacular-language comms 27) Inventory reorder automation 28) Supplier marketplace 29) Capital/financing on payment data 30) Benchmarking ("you vs similar salons in your city") 31) Demand forecasting for staffing 32) Dynamic pricing for off-peak 33) Consent/waiver/forms (clinic wedge) 34) Cross-location customer recognition 35) Franchise/brand console 36) Embedded retail e-commerce 37) Staff mobile app (My Day) 38) Customer mobile app/portal 39) Review→Discover trust flywheel 40) Referral rewards engine 41) NPS + sentiment pipeline 42) AI summarization of memory (when ready) 43) Auto-formula suggestion from history 44) Smart rebooking at checkout 45) Tip prompts at-table 46) Concierge messaging for VIPs 47) Anniversary/milestone automation 48) Profitability-per-customer view 49) Open API/integration marketplace 50) Multi-country expansion on a clean location model.

---

# 14. Deletion Recommendations (Luxury = Removal)

**Remove, defer, or consolidate to reduce surface and risk:**

1. **Collapse ServiceSession V2 into the Appointment/AppointmentService lifecycle** or formally make it the single source of truth — **do not run two parallel models.** This is the highest-value deletion: it removes a class of sync bugs and conceptual debt. The valuable parts (formula, media, consumption, actors) should hang off the existing appointment graph.
2. **Delete the "AI-native" positioning** until the loop closes. Reposition as "the decision-center / relationship OS." The brand claim is currently a liability (it sets an expectation the product breaks at cold-start).
3. **Cut the duplicated Marketplace doc and the mislabeled files**; the missing Engineering Constitution must be written or the dependency removed.
4. **Remove magic-number fallbacks** (72/78/2) from owner-facing intelligence — show "learning" empty states instead. Fabricated metrics destroy trust faster than blank ones.
5. **Defer InventoryAudit/PurchaseOrder depth** if it is slowing payments/comms — procurement is not the wedge for the first 1,000 customers.
6. **Defer Discover/Marketplace docs from the active roadmap** — they are aspirational and create false scope; revisit only after payments + comms ship.
7. **Drop `wallet` from PaymentMethod** until a wallet balance model exists (dead enum = confusion).
8. **Remove the `authorizeDecisionAction` stub from any owner-visible flow** — a decision that "executes" via console.log is worse than no execute button.
9. **Consolidate Feedback + Reviews** into one model with visibility states rather than two concepts.
10. **Stop adding new top-level intelligence surfaces.** Per the team's own constitution, intelligence should enhance domains, not become domains.

---

# 15. 12-Month Roadmap (Strategic, Not Implementation)

**Theme: Become a real operating system — make it *act* and *get paid*. Stop polishing the rules engine.**

- **H1 — Money & Messages (the two missing nerves):**
  - Integrated UPI + card payments, card-on-file, no-show deposits, settlement auto-reconciliation.
  - GST-compliant invoicing (CGST/SGST/IGST, HSN/SAC, e-invoice).
  - Communications engine: WhatsApp/SMS/email send + delivery tracking + **consent model**.
  - Close the loop: opportunities/decisions → send message → record interaction → measure outcome. Replace the `authorizeDecisionAction` stub.
  - Customer self-booking page (top-of-funnel).

- **H2 — Trust, Retention, and Operational Truth:**
  - Resolve the ServiceSession/Appointment duality (one model).
  - Structured preferences + consent center; reviews surfaced from verified visits.
  - Reminders, rebooking nudges, win-back, membership/package expiry automations.
  - Gift cards + store credit; waitlist auto-fill.
  - Replace magic-number intelligence with real computed baselines; honest cold-start.
  - Payroll (commission→pay run) for staff.

**Explicitly NOT in 12 months:** marketplace network, multi-country, autonomous AI. Earn those.

---

# 16. 3-Year Roadmap

- **Year 1:** Single-location OS that takes money, communicates, and closes the intelligence loop. Win Indian SMB salons/spas on payments + WhatsApp + calm UX.
- **Year 2:** **Re-platform onto a location-first data model** (the unavoidable rewrite — do it deliberately, early, while data volume is small). Ship multi-location, regional roles, cross-location customer history, inventory transfer, per-location pricing/tax. Add forecasting, benchmarking, profitability. Begin Discover pages (auto-generated, verified reviews) as a soft demand layer.
- **Year 3:** Activate the **trust-based demand network** (marketplace + outcome matching + portable consented memory) — the only true network-effect moat — plus enterprise/franchise console, multi-country/multi-currency, and embedded capital/financing on payment data. *Only here does "world's best OS" become defensible.*

**The architectural decision that will become the bottleneck if untouched: `workspaceId` as the universal operational scope.** Every quarter it remains unaddressed multiplies the eventual migration cost. The board should treat the **location-first re-platform as a Year-2 certainty to be funded now**, not a "future" maybe.

---

## Closing Board Statement

AdoreU has built a genuinely impressive *engine* and wrapped it in an *aspiration* it cannot yet honor. The team's instincts on UX, relationship-centricity, and transparent intelligence are correct and rare. But the product today is a **supply-side, single-location, payment-less, message-less decision-support tool** describing itself as an AI-native operating system.

To become what AdoreU *must* become, the order of operations must invert:
**get paid → communicate → fix the location model → then earn the AI and the network.**

The biggest thing the current team cannot see: **they are over-investing in the narrative layer (AI, marketplace docs) and under-investing in the two literal nerves of an operating system — money movement and customer communication — both of which are absent.** Build those, and the intelligence they've already written becomes a moat instead of a demo.