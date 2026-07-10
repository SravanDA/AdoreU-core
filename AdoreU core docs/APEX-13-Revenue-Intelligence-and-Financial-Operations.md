# APEX-13: Revenue Intelligence & Financial Operations

**Classification:** Canonical Source of Truth — Financial Operations  
**Target Audience:** Product Managers, Backend Engineers, Finance Teams, Business Owners  
**Scope:** Complete revenue architecture — invoicing, payments, memberships, packages, gift vouchers, financial reporting, and revenue intelligence  
**Prerequisites:** APEX-01 through APEX-12

---

## Executive Summary

Revenue intelligence in AdoreU goes far beyond invoice generation and payment processing. It is a comprehensive financial operating system that tracks every dollar that enters the business, understands why it came, predicts what will come next, and identifies every opportunity to improve the financial health of the business.

The average hospitality business leaves 20–35% of potential revenue on the table through poor scheduling, missed upsell moments, membership opportunities not captured, and cancellations not recovered. AdoreU's revenue intelligence system exists to close this gap systematically.

---

## Chapter 1: Revenue Philosophy

### Revenue as a Byproduct of Excellence

The most sustainable revenue growth in a hospitality business comes from doing the service excellently, building deep relationships, and making it effortless for satisfied clients to come back, spend more, and bring others.

Revenue optimization in AdoreU is therefore never about extracting more from existing guests — it is about ensuring every business has the structure, intelligence, and tools to convert excellent service into sustainable financial performance.

### The Revenue Intelligence Pyramid

```
Revenue Health
(Is the business financially sustainable and growing?)
          ↑
Revenue Quality
(Is revenue coming from the right sources — retention, not just acquisition?)
          ↑
Revenue Recovery
(Are we capturing all revenue we should be earning?)
          ↑
Revenue Operations
(Are all financial transactions accurate, compliant, and reconciled?)
```

---

## Chapter 2: Pricing Architecture

### Pricing Models

AdoreU supports four pricing models, individually or in combination:

**Fixed Pricing:** Standard price for a defined service. Most common. No variation based on demand or timing.

**Tiered Pricing (by professional):** The same service is priced differently by professional based on seniority/demand.
```
Haircut — Standard: $65
Haircut — Senior Stylist: $85
Haircut — Master Stylist: $110
```

**Time-Based Pricing:** Price calculated from actual service duration (for consultative services where exact scope is variable).

**Membership Pricing:** Members pay a different (typically discounted) rate for defined services, funded by their recurring membership fee.

### Price List Management

**Service catalog pricing:**
- Base price per service per professional tier
- Duration default (and allowed range)
- Deposit requirement (if applicable)
- Cancellation policy (hours before, fee amount)
- Tax applicability

**Dynamic price modifiers:**
- Length surcharge (hair length adjustments)
- Complexity surcharge (manual override with reason)
- Early booking discount (configurable)
- Off-peak discount (configurable)

### Price Change Management

When prices change:
1. New price defined with effective date
2. Existing appointments booked at old price are honored at old price until effective date
3. New bookings after effective date use new price
4. Audit log records: old price, new price, who changed it, when
5. AI alerts: "Price change taking effect in 7 days. 12 affected appointments will be honored at previous pricing."

---

## Chapter 3: Invoice Architecture

### Invoice Lifecycle

```
DRAFT
(Created when checkout is initiated, pre-payment)
      ↓ (services confirmed, discounts applied)
OPEN
(Ready for payment)
      ↓ (partial payment received)
PARTIALLY_PAID
      ↓ (final payment received)
PAID
      ↓ (refund requested and processed)
REFUNDED (full) | PARTIALLY_REFUNDED
      
Exception paths:
OPEN → VOIDED (if appointment cancelled before payment)
PAID → PARTIALLY_REFUNDED (selective refund)
```

### Invoice Data Model

```json
{
  "invoice_id":     "inv_01J3KVWZ4NR7M8PQ",
  "workspace_id":   "ws_...",
  "location_id":    "loc_...",
  "guest_id":       "gst_...",
  "appointment_id": "apt_...",
  
  "status":         "PAID",
  "created_at":     "2026-07-14T14:30:00Z",
  "paid_at":        "2026-07-14T14:45:00Z",
  
  "line_items": [
    {
      "type":            "service",
      "description":     "Haircut & Blowout",
      "professional_id": "stf_...",
      "quantity":        1,
      "unit_price":      85.00,
      "discount":        0,
      "subtotal":        85.00
    },
    {
      "type":            "retail",
      "product_id":      "prd_...",
      "description":     "Oribe Dry Texturizing Spray",
      "quantity":        1,
      "unit_price":      44.00,
      "discount":        0,
      "subtotal":        44.00
    }
  ],
  
  "subtotal":        129.00,
  "discount_total":    0.00,
  "tax_total":        11.61,
  "total":           140.61,
  "tip":              25.00,
  "grand_total":     165.61,
  
  "payments": [
    {
      "payment_id":   "pay_...",
      "method":       "card",
      "card_last4":   "4242",
      "amount":       165.61,
      "processed_at": "2026-07-14T14:45:22Z",
      "status":       "succeeded"
    }
  ],
  
  "discounts_applied": [],
  "membership_redemptions": [],
  "package_redemptions": [],
  
  "notes":          "Guest requested separate receipt for retail",
  "sent_to":        "email:sarah@example.com"
}
```

---

## Chapter 4: Payment Processing

### Payment Methods Supported

**Card Payments (Stripe integration):**
- Credit and debit cards (Visa, Mastercard, Amex, Discover)
- Apple Pay, Google Pay
- Card-present (terminal) and card-not-present (online booking deposits)
- 3DS authentication where required

**Cash:**
- Manual cash entry
- Change calculation
- Cash drawer integration (where available)

**Digital Payments:**
- PayNow, PayLah! (Singapore)
- UPI (India)
- Bank transfer (with reference tracking)
- Regional payment methods per market

**Stored Credit:**
- Gift vouchers (issued and redeemed in-app)
- Account credit (from refunds or goodwill adjustments)

**Split Payments:**
- Any combination of methods
- Running total shows remaining balance per payment added
- Minimum split of 2, maximum of 5 payment methods

### Terminal Integration

Physical payment terminals integrate with AdoreU via:
- Stripe Terminal (primary)
- SumUp (secondary market)
- Square Reader (secondary market)

Terminal workflow:
1. Invoice finalized → "Process Card Payment" initiated
2. Amount sent to terminal
3. Guest taps/inserts/swipes
4. Authorization received
5. Invoice marked paid automatically
6. Receipt offered (digital via message or print via receipt printer)

### Failed Payment Handling

If a payment fails:
1. Clear error displayed (decline reason if available from gateway)
2. Alternative payment methods offered
3. If all methods fail: invoice marked `PAYMENT_FAILED`, appointment flag set
4. Follow-up queue item created for next day
5. Guest receives polite follow-up within 24 hours

---

## Chapter 5: Discount Architecture

### Discount Types

**Manual Discount (by staff):**
- Percentage or fixed amount
- Applied per line item or to total
- Requires authorization if above staff member's discount authority level
- Reason required for audit

**Promotional Code:**
- Code-based discount with defined validity
- Single-use or multi-use
- Percentage or fixed amount
- Eligible services configurable

**Loyalty Discount:**
- Automatically applied based on loyalty tier
- Accumulated points → redemption value

**Membership Discount:**
- Automatically applied for member-eligible services
- Defined per membership plan

**Referral Discount:**
- Applied to referred guest's first visit
- Applied to referrer's next visit (reward)
- Tracked to referral chain

**Goodwill Adjustment:**
- Applied by manager for service recovery
- Full explanation required
- Generates audit record and customer service flag

### Discount Authority Matrix

| Discount Amount | Who Can Apply |
|----------------|---------------|
| 0–10% | Any staff member |
| 11–25% | Senior staff or manager |
| 26–50% | Manager only |
| 51%+ | Owner only |
| 100% (comped service) | Owner only, with mandatory reason |

### Discount Impact Reporting

The AI tracks and reports discount impact:
- Total discount given in period
- Discount as % of gross revenue
- Which discount types are most used
- Which staff members apply the most discretionary discounts
- Impact on net revenue per discounted appointment vs. non-discounted

---

## Chapter 6: Membership System

### Membership Types

**Service Bundle Membership:**
Guest pays a recurring monthly or annual fee and receives a defined bundle of services.
```
The Gold Membership — $199/month
Includes:
• 1 full-price haircut per month
• 20% off all colour services
• 15% off retail purchases
• Priority booking access
• Birthday gift (1 complimentary blow-dry)
```

**Discount Membership:**
Guest pays a smaller recurring fee for blanket discounts across all services.
```
The Loyalty Membership — $49/month
Includes:
• 15% off all services
• 10% off retail
• Access to member-only booking windows
```

**Top-Up Membership:**
Guest pre-loads an account balance at a discount.
```
The Credits Membership
Load $500 → receive $575 in service credits
Load $1000 → receive $1200 in service credits
```

### Membership Billing Architecture

**Billing engine:**
- Charges processed on the same date each month (or anniversary for annual)
- Retry logic: 3 attempts over 7 days on payment failure
- Grace period: Configurable (default 7 days after final failed retry)
- Grace period behavior: Member benefits continue during grace period; guest notified

**Proration:**
- If a member joins mid-cycle: first charge prorated to end of current cycle
- If a member cancels mid-cycle: access continues until cycle end (no partial refund by default — configurable)
- If a member's plan changes: proration calculated at change date

**Renewal intelligence:**
- AI identifies members approaching renewal with declining visit frequency
- Renewal-risk members receive personalized "renew and rebook" communication
- Members who don't renew are immediately enrolled in win-back sequence

### Membership Metrics

**Key membership KPIs tracked by AI:**
- Active member count and trend
- Churn rate per membership tier
- Monthly recurring revenue (MRR) from memberships
- Average member visit frequency vs. non-member
- Member LTV vs. non-member LTV
- Benefit utilization rate (are members using their benefits?)
- Net promoter score for members vs. non-members

---

## Chapter 7: Package & Gift Voucher System

### Prepaid Service Packages

Packages allow guests to pre-purchase a set of services at a bundled price.

```
10-Treatment Facial Package — $850
(vs. $950 at individual price — save $100)

Package tracks:
• Total sessions: 10
• Sessions used: 3
• Sessions remaining: 7
• Expiry date: January 14, 2027
• Original purchase: $850
• Value per remaining session: $121.43
```

**Package usage at checkout:**
1. System detects guest has an applicable package
2. Package redemption automatically applied to eligible services
3. Package balance updated in real-time
4. Receipt shows: "Package Session Redeemed (7 remaining)"

**Package expiry management:**
- AI alerts when a guest's package is approaching expiry with unused sessions
- "Sarah has 4 sessions remaining on her facial package expiring in 30 days"
- Prepared action: personalized message encouraging bookings

### Gift Vouchers

**Issue types:**
- Monetary value (e.g., "$100 gift voucher")
- Service-specific (e.g., "1 × Full Colour Service")

**Voucher lifecycle:**
```
ISSUED → SENT → VIEWED → REDEEMED | EXPIRED | REFUNDED
```

**Redemption:**
- Guest provides voucher code at checkout
- System validates: valid code, not expired, not previously redeemed, correct service type (if service-specific)
- Value applied to invoice
- Remaining balance (for partial redemption) tracked on voucher

**Gift voucher reporting:**
- Outstanding liability (value of unredeemed vouchers)
- Redemption rate by issue date
- Revenue from voucher sales vs. revenue from voucher redemption

---

## Chapter 8: Financial Reporting & Revenue Intelligence

### Core Financial Reports

**Daily Revenue Report:**
```
DATE: July 14, 2026

REVENUE SUMMARY
Service Revenue:        $3,240.00
Retail Revenue:           $485.00
Membership Revenue:       $596.00
Gift Voucher Sales:       $200.00
─────────────────────────────────
Gross Revenue:          $4,521.00
Discounts Given:         -$185.00
Net Revenue:            $4,336.00
Tax Collected:            $390.24
Tips Collected:           $480.00

PAYMENT METHODS
Card:                   $3,820.00  88%
Cash:                     $516.00  12%

STAFF PERFORMANCE
Emma Williams:          $1,280.00  (4 clients)
Marco Reyes:            $960.00   (3 clients)
Kiona Thompson:         $1,000.00  (3 clients)
```

**Revenue Trend Analysis (AI-generated):**
- Weekly revenue vs. prior weeks
- Month-to-date vs. same period last year
- Service category performance trends
- Professional revenue trends
- New vs. returning guest revenue split

**Cohort Revenue Analysis:**
- Revenue by guest acquisition cohort (guests acquired in Q1 2025, etc.)
- Shows how revenue from each cohort evolves over time
- Identifies which acquisition sources produce the most valuable long-term clients

### Revenue Intelligence Insights

The AI continuously analyses revenue patterns and surfaces intelligence:

**Revenue composition insights:**
"Your retail attachment rate has dropped from 32% to 18% over the past 6 weeks. This represents approximately $840/week in lost retail revenue."

**Pricing opportunity:**
"Your 90-minute colour services are consistently completed in 75 minutes. Consider whether to adjust pricing or duration to improve accuracy."

**Timing insights:**
"Your Saturday morning slots generate 34% of your weekly revenue in 12% of your operating hours. Adding 2 Saturday appointments would have outsized revenue impact."

**Discount health:**
"Discretionary discounts are 4.2% of your revenue this month — up from 2.8% last month. This appears to be concentrated with 2 staff members."

---

## Chapter 9: End-of-Day Financial Close

### The Close Procedure

The end-of-day financial close is a structured process that ensures every financial record is complete and accurate before the business day ends.

**Close checklist:**
1. All in-progress appointments marked complete
2. All checkouts processed (no pending invoices for completed appointments)
3. Cash count completed and entered
4. Cash vs. expected variance recorded (with explanation if variance exists)
5. Day's tips confirmed and allocated by professional
6. Petty cash expenses recorded (if applicable)
7. Day summary generated and sent to owner

**Close report:**
```
DAY CLOSE SUMMARY — July 14, 2026

Total Appointments: 22  |  Completed: 22  |  No-Shows: 1  |  Cancellations: 0
Total Revenue: $4,521.00  |  Discounts: $185.00  |  Net: $4,336.00

Cash Expected: $516.00  |  Cash Counted: $516.00  |  Variance: $0.00
Card Settled: $3,820.00  ✓ (verified with terminal)

Tips Collected: $480.00
  Emma Williams: $195.00
  Marco Reyes:   $140.00
  Kiona:         $145.00

CLOSE STATUS: ✓ Balanced. No issues.
Closed by: Priya Sharma at 7:42 PM
```

---

## Revenue Intelligence Deliverables

✅ Revenue philosophy (excellence-first, intelligence-powered)  
✅ Revenue Intelligence Pyramid  
✅ Pricing architecture (4 pricing models, price list management, change management)  
✅ Invoice lifecycle with complete data model  
✅ Payment processing (8+ payment methods, terminal integration, failed payment handling)  
✅ Discount architecture (6 types, authority matrix, impact reporting)  
✅ Membership system (3 types, billing engine, proration, renewal intelligence)  
✅ Membership KPI framework  
✅ Package and gift voucher system  
✅ Core financial reports (daily revenue, trend, cohort)  
✅ AI revenue intelligence insights (4 insight types)  
✅ End-of-day financial close procedure and close report  

---

*This document is the revenue intelligence foundation of AdoreU. Every financial feature, payment flow, pricing decision, and reporting capability must be designed according to the principles and systems defined here.*
