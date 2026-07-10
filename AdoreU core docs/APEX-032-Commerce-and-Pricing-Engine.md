# APEX-032 — Commerce & Pricing Engine Master Architecture

**Classification:** Canonical Source of Truth — Commerce Platform Architecture
**Target Audience:** Founders, Principal Engineers, Staff Engineers, Product Managers, Finance Teams
**Prerequisites:** APEX-01, APEX-13, MioSalon Discount Architecture Audit, Entitlement System Architecture
**Scope:** Complete commerce pricing engine — from catalog pricing through calculation pipeline to ledger settlement

---

## User Review Required

> [!IMPORTANT]
> This document is a **complete architecture specification** spanning 22 sections. It is designed to become a permanent foundation document for AdoreU Commerce — the single source of truth for all monetary calculations across the platform.
>
> **Before approving**, please review:
> 1. The bounded context ownership boundaries (Section 2)
> 2. The Pricing Adjustment model and stacking rules (Sections 4-5)
> 3. The Calculation Pipeline order of operations (Section 6)
> 4. The database ER design (Section 18)
> 5. The future extensibility guarantees (Section 22)

> [!WARNING]
> This specification intentionally **supersedes** the current checkout pipeline architecture (`checkout.engines.ts`, `checkout.pipeline.ts`). The existing engines (PackageEngine, MembershipEngine, DiscountEngine, TaxEngine) will be refactored into the new Pricing Adjustment Engine described here. This is not a patch — it is a generational upgrade from a discount feature to a commerce platform.

---

# SECTION 1 — Commerce Vision

## Why the Pricing Engine Exists

Every software system that handles money eventually confronts a fundamental question: **who owns the price?**

In every competitor we studied — MioSalon, Fresha, Zenoti, Booksy, Vagaro, Mindbody — the answer is fragmented. The checkout screen calculates discounts. The membership module applies benefits. The package system deducts sessions. The coupon module validates codes. Each module performs its own arithmetic, its own tax interaction, and its own display logic.

This fragmentation creates an architectural inevitability: **price corruption**. When six modules independently compute monetary values, they will diverge. When they diverge, the business cannot answer basic questions: *What was the real price? Why was this number charged? Who authorized this reduction?*

The Pricing Engine exists to make this impossible.

**The Pricing Engine is the single computational authority for all monetary values in AdoreU.** No screen, no module, no service, and no AI agent may independently calculate a price, apply a discount, determine a tax amount, or compute a total. All monetary computation flows through one pipeline, governed by one set of rules, producing one deterministic result.

## Commerce Philosophy

AdoreU Commerce is built on three axioms:

### Axiom 1: Intent Over Calculation

The user expresses **business intent**: "Give Sarah 20% off because she's a VIP." The engine determines the **calculation**: apply 20% to the billable subtotal after package redemptions, before tax, respecting the minimum selling price policy. The UI displays the **business result**: "VIP Discount: -₹780."

The user never sees the calculation. The user never performs arithmetic. The user never wonders if the system did the right thing.

### Axiom 2: Adjustments Are Events, Not Properties

A discount is not a number field on an invoice item. A discount is an **event** — it has identity, type, scope, reason, actor, timestamp, authorization, and lifecycle state. It can be created, approved, applied, reversed, reported on, and audited.

This axiom is the root cause fix for every problem discovered in the MioSalon audit. When a discount is a property (a percentage column on a line item), intent is destroyed, provenance is lost, and reporting is impossible. When a discount is an event, every question has an answer.

### Axiom 3: The Engine Is the Truth

The Pricing Engine does not cache results. It does not store derived values as source of truth. Every time a price is needed, the engine computes it from authoritative inputs: catalog prices, active policies, customer entitlements, and applied adjustments. The computed result is then persisted as an immutable snapshot for the invoice record and ledger integration.

## Core Principles

| # | Principle | What It Means |
|---|-----------|---------------|
| 1 | **Single Source of Truth** | All price computation flows through the Pricing Engine. No exception. |
| 2 | **Intent Preservation** | The user's original intent (₹500 off, 15% VIP, free session) is stored verbatim and never converted or distributed. |
| 3 | **Deterministic Computation** | Given the same inputs, the engine always produces the same output. No randomness, no external dependencies in the hot path. |
| 4 | **Immutable Audit Trail** | Every pricing decision — every adjustment applied, every policy evaluated, every approval granted — is recorded as an immutable event. |
| 5 | **Tax Correctness** | The Pricing Engine never calculates tax. It provides the Tax Engine with the correct taxable amounts per item, per jurisdiction, per tax-inclusive/exclusive mode. |
| 6 | **Ledger Alignment** | Every pricing outcome maps deterministically to journal entries. Discounts have their own account. Promotions have their own account. The ledger reflects reality. |
| 7 | **Policy Governance** | Business rules (max discount, min selling price, approval thresholds) are enforced by policy, not by hope. |
| 8 | **Backwards Compatibility** | New pricing capabilities (surge pricing, AI pricing, contract pricing) are added as new adjustment types, never by modifying existing ones. |

## Non-Negotiable Rules

1. **No screen shall perform price arithmetic.** If a UI component needs a price, it calls the Pricing Engine.
2. **No adjustment shall exist without a reason.** Every pricing modification — manual or automatic — carries a machine-readable reason code and optional human-readable note.
3. **No adjustment shall exceed policy without approval.** The Policy Engine evaluates every adjustment before it is applied.
4. **No tax calculation shall occur inside the Pricing Engine.** Tax is delegated to the Tax Engine. The Pricing Engine provides taxable amounts.
5. **No financial amount shall use floating-point arithmetic.** All monetary values use `Decimal(12,2)` or integer minor units (paise/cents).
6. **No invoice shall be modified after locking.** Locked invoices are immutable. Changes require void-and-reissue or credit notes.

---

# SECTION 2 — Commerce Domain Architecture

## Bounded Contexts

```mermaid
graph TB
    subgraph "Commerce Platform"
        PE["Pricing Engine<br/>Owns: Price computation,<br/>Adjustment resolution,<br/>Pipeline execution"]
        
        CE["Catalog Engine<br/>Owns: Base prices,<br/>Service definitions,<br/>Product definitions,<br/>Price lists"]
        
        AE["Adjustment Engine<br/>Owns: Discount lifecycle,<br/>Coupon management,<br/>Promotion rules,<br/>Stacking resolution"]
        
        POL["Policy Engine<br/>Owns: Business rules,<br/>Approval thresholds,<br/>Margin protection,<br/>Stacking policies"]
        
        APR["Approval Engine<br/>Owns: Approval workflows,<br/>Escalation,<br/>Authorization tokens"]
    end

    subgraph "Financial Platform"
        TE["Tax Engine<br/>Owns: Tax calculation,<br/>Jurisdiction rules,<br/>GST/VAT compliance"]
        
        LE["Ledger Engine<br/>Owns: Journal entries,<br/>Account balances,<br/>Revenue recognition"]
        
        SE["Settlement Engine<br/>Owns: Daily close,<br/>Cash reconciliation,<br/>Payment reconciliation"]
        
        PAY["Payment Engine<br/>Owns: Payment processing,<br/>Refund processing,<br/>Payment methods"]
    end

    subgraph "Entitlement Platform"
        ENT["Entitlement Engine<br/>Owns: Memberships,<br/>Packages, Vouchers,<br/>Wallet, Loyalty"]
    end

    subgraph "Experience Layer"
        CK["Checkout Orchestrator<br/>Owns: Cart management,<br/>Invoice lifecycle,<br/>UX coordination"]
    end

    CK -->|"compute_pricing(cart)"| PE
    PE -->|"resolve_base_price(item)"| CE
    PE -->|"resolve_adjustments(context)"| AE
    PE -->|"evaluate_policies(adjustments)"| POL
    PE -->|"request_approval(adjustment)"| APR
    PE -->|"compute_tax(taxable_amounts)"| TE
    PE -->|"resolve_entitlements(customer)"| ENT
    CK -->|"post_journal(pricing_result)"| LE
    CK -->|"process_payment(amount)"| PAY
```

## Service Boundaries & Ownership

| Bounded Context | Owns | Does NOT Own |
|----------------|------|-------------|
| **Pricing Engine** | Price computation pipeline, adjustment application, result assembly | Tax calculation, payment processing, ledger posting, UI |
| **Catalog Engine** | Base prices, price lists, price tiers, scheduled prices, staff-tier prices | Discounts, promotions, tax rates |
| **Adjustment Engine** | Discount entities, coupon entities, promotion rules, stacking resolution | Price computation, approval decisions, policy definitions |
| **Policy Engine** | Max discount rules, min selling price, margin protection, stacking policies | Enforcement (that's the Pricing Engine), approval workflow |
| **Approval Engine** | Approval requests, approval grants, escalation chains, authorization tokens | What needs approval (that's the Policy Engine) |
| **Tax Engine** | Tax rates, jurisdiction rules, tax computation, inclusive/exclusive handling | Prices, discounts, anything pre-tax |
| **Entitlement Engine** | Membership plans, package definitions, voucher lifecycle, benefit resolution | How benefits translate to price adjustments (that's the Pricing Engine) |
| **Checkout Orchestrator** | Cart state, invoice lifecycle (draft → locked → paid), UX flows | Price computation, tax computation, ledger posting |
| **Ledger Engine** | Journal entries, account balances, double-entry integrity | Price computation, invoice management |
| **Settlement Engine** | Daily close, cash reconciliation, payment aggregation | Individual payments, individual invoices |
| **Payment Engine** | Payment capture, refund processing, payment method management | Invoice totals, tax amounts |

## Dependency Graph

```
Checkout Orchestrator
    ├── Pricing Engine (synchronous, hot path)
    │     ├── Catalog Engine (read base prices)
    │     ├── Entitlement Engine (read customer entitlements)
    │     ├── Adjustment Engine (resolve applicable adjustments)
    │     ├── Policy Engine (validate adjustments)
    │     ├── Approval Engine (if policy requires approval)
    │     └── Tax Engine (compute taxes on final amounts)
    ├── Payment Engine (process payments)
    └── Ledger Engine (post journal entries, async)
         └── Settlement Engine (daily aggregation, batch)
```

**Critical path performance budget:** Pricing Engine must return a complete pricing result in **< 100ms** for a cart with ≤ 20 items.

## Domain-Driven Design Alignment

The Commerce Platform follows DDD tactical patterns:

- **Aggregate Roots:** `PricingSession`, `PricingAdjustment`, `Coupon`, `Promotion`, `PricingPolicy`, `ApprovalRequest`
- **Value Objects:** `Money`, `Percentage`, `TaxableAmount`, `AdjustmentScope`, `AdjustmentMode`
- **Domain Events:** `PricingComputed`, `AdjustmentApplied`, `AdjustmentRejected`, `ApprovalRequested`, `ApprovalGranted`, `PolicyViolated`
- **Domain Services:** `PricingPipeline`, `AdjustmentResolver`, `StackingResolver`, `PolicyEvaluator`

---

# SECTION 3 — Pricing Architecture

## Pricing Hierarchy

Every item in AdoreU has a **resolved price** — the price the customer actually pays. This price is determined by evaluating a hierarchy of pricing sources, where more specific sources override less specific ones:

```
┌─────────────────────────────────────────────┐
│  Level 8: Cart Override (manual price edit)  │  ← Most specific
├─────────────────────────────────────────────┤
│  Level 7: Contract Pricing                   │
├─────────────────────────────────────────────┤
│  Level 6: Customer Tier Pricing              │
├─────────────────────────────────────────────┤
│  Level 5: Campaign / Promotion Pricing       │
├─────────────────────────────────────────────┤
│  Level 4: Staff Tier Pricing                 │
├─────────────────────────────────────────────┤
│  Level 3: Location Pricing                   │
├─────────────────────────────────────────────┤
│  Level 2: Scheduled Pricing (time-based)     │
├─────────────────────────────────────────────┤
│  Level 1: Catalog Base Price                 │  ← Least specific
└─────────────────────────────────────────────┘
```

**Resolution rule:** The engine walks the hierarchy from Level 8 down to Level 1. The first level that has an active price for the item-in-context wins. If no override exists at any level, the Catalog Base Price is used.

### Level 1: Catalog Base Price

The price defined on the Service or Product entity. This is the "list price" — the default price shown in the catalog and used when no overrides apply.

```
Service: Haircut & Blowout
Base Price: ₹2,500
Currency: INR
Price Type: fixed | starting_from | per_minute
```

### Level 2: Scheduled Pricing

Time-bound price changes with a defined effective date range. Used for seasonal pricing, price increases, and promotional pricing periods.

```
Price Schedule:
  Service: Haircut & Blowout
  Price: ₹2,800
  Effective From: 2026-08-01
  Effective To: null (permanent)
  Reason: "Annual price revision"
  Created By: owner_abc
```

**Existing appointment protection:** Appointments booked before the effective date honor the price at time of booking. New bookings after the effective date use the new price.

### Level 3: Location Pricing

Different locations may have different price lists reflecting local market conditions.

```
Location Override:
  Location: Anna Nagar Branch
  Service: Haircut & Blowout
  Price: ₹2,200  (lower than flagship)
```

### Level 4: Staff Tier Pricing

The same service priced differently based on the professional's seniority or specialization tier.

```
Staff Tier: Master Stylist
  Service: Haircut & Blowout
  Price: ₹3,500

Staff Tier: Senior Stylist
  Price: ₹2,800

Staff Tier: Stylist
  Price: ₹2,500 (catalog default)
```

### Level 5: Campaign / Promotion Pricing

A temporary price set by a marketing campaign or promotion. Not a discount — this is a **different base price** for the duration of the campaign.

```
Campaign: Summer Launch
  Service: Keratin Treatment
  Campaign Price: ₹4,500 (normally ₹6,000)
  Valid: June 1 – July 31, 2026
  Conditions: First-time customers only
```

### Level 6: Customer Tier Pricing

Specific pricing for customer segments (VIP, Corporate, Employee).

```
Customer Tier: VIP
  Service: Haircut & Blowout
  Price: ₹2,200 (permanent VIP rate)
```

### Level 7: Contract Pricing

Negotiated prices for corporate accounts, franchise agreements, or bulk contracts.

```
Contract: Acme Corp Employee Wellness
  Service: Any Massage
  Price: ₹1,800 (corporate rate)
  Valid: 2026-01-01 to 2026-12-31
```

### Level 8: Cart Override (Manual Price Edit)

An explicit price override entered by staff at checkout. This is a **first-class concept** — stored as a deliberate business decision, never silently reverted.

```
Cart Override:
  Item: Haircut & Blowout (for Sarah)
  Original Price: ₹2,500
  Override Price: ₹2,000
  Reason: "Negotiated rate — returning after 6 months"
  Entered By: receptionist_priya
  Requires Approval: No (within staff discount limit)
```

> [!IMPORTANT]
> **Root cause fix for MioSalon BUG-1:** Cart overrides are stored as a separate `override_price` field. All subsequent calculations (bill-level discounts, tax) use the override price, never the catalog price. The override is never reverted by any operation.

### Future Pricing Types

The hierarchy is extensible. Future pricing types slot into existing levels or add new levels:

- **Surge / Demand Pricing** → Level 5 (campaign equivalent, auto-generated by AI)
- **AI Dynamic Pricing** → Level 5 (AI-recommended price, requires business opt-in)
- **Usage / Metered Pricing** → Level 1 variant (base price per unit)
- **Subscription Pricing** → Level 7 variant (contract-like, recurring)

---

# SECTION 4 — Pricing Adjustment Engine

## Universal Pricing Adjustment Model

Every modification to a resolved price — whether it's a manual discount, a coupon, a membership benefit, a package redemption, a loyalty reward, or an AI recommendation — is modeled as a **Pricing Adjustment**.

```
PricingAdjustment {
  id:               string          // Unique identifier
  type:             AdjustmentType  // discount | redemption | benefit | reward | comp | surcharge
  source:           AdjustmentSource // manual | coupon | promotion | membership | package | 
                                     // voucher | loyalty | referral | employee | corporate |
                                     // ai | system
  scope:            AdjustmentScope  // item | category | cart
  mode:             AdjustmentMode   // percentage | fixed_amount | new_price | free
  value:            Decimal          // The adjustment value (e.g., 15 for 15%, or 500 for ₹500)
  
  // Targeting
  targetItemIds:    string[]?       // Specific items (for item-scope)
  targetCategoryIds: string[]?      // Specific categories (for category-scope)
  
  // Identity & Audit
  reasonCode:       ReasonCode       // vip | complaint | promotion | first_visit | birthday | ...
  reasonNote:       string?          // Free-text explanation
  appliedBy:        string           // Who applied it (staff_id or "system")
  approvedBy:       string?          // Who approved it (if approval was required)
  approvalToken:    string?          // Proof of authorization
  
  // Source Reference
  sourceEntityId:   string?          // e.g., coupon_id, promotion_id, membership_id
  sourceEntityType: string?          // e.g., "coupon", "promotion", "membership"
  
  // Lifecycle
  status:           AdjustmentStatus // pending_approval | approved | applied | rejected | 
                                     // reversed | expired
  priority:         int              // Evaluation order (lower = higher priority)
  stackingGroup:    string?          // Adjustments in the same group are mutually exclusive
  isExclusive:      boolean          // If true, no other adjustments can combine with this
  
  // Computed (by engine, immutable after application)
  computedAmount:   Decimal?         // The actual ₹ value of this adjustment after computation
  
  // Timestamps
  createdAt:        DateTime
  appliedAt:        DateTime?
  expiresAt:        DateTime?
}
```

## Adjustment Types

| Type | Description | Examples |
|------|-------------|---------|
| `discount` | Reduces the price | Manual discount, coupon, promo, VIP |
| `redemption` | Consumes a pre-purchased entitlement | Package session, voucher balance |
| `benefit` | Applies a membership/loyalty benefit | Free session, member percentage off |
| `reward` | Grants a loyalty/referral reward | Points redemption, referral credit |
| `comp` | Complimentary — full or partial | Service recovery, employee comp |
| `surcharge` | Increases the price | Complexity surcharge, length surcharge, rush fee |

## Adjustment Scopes

| Scope | Applies To | How Computed |
|-------|-----------|-------------|
| `item` | A single line item | Adjustment applied to that item's resolved price |
| `category` | All items in a category | Adjustment applied to each qualifying item |
| `cart` | The entire cart/invoice | Adjustment applied to the total billable amount |

**Critical difference from MioSalon:** Cart-scope adjustments are NEVER distributed to individual items. They exist as a separate line in the billing summary. Items retain their original prices. The cart adjustment is a deduction from the total.

## Adjustment Modes

| Mode | Input | Computation |
|------|-------|-------------|
| `percentage` | e.g., 15 | `billable_amount × (value / 100)` |
| `fixed_amount` | e.g., 500 | Deducts exactly ₹500 |
| `new_price` | e.g., 2000 | Overrides the price to ₹2,000 |
| `free` | N/A | Sets the effective price to ₹0 |

## Adjustment Priority & Stacking

### Priority Rules

Adjustments are evaluated in strict priority order. Lower priority number = evaluated first.

```
Priority 0:  Entitlement Redemptions (packages, vouchers)
Priority 10: Entitlement Benefits (membership discounts, free sessions)
Priority 20: Automatic Promotions (active campaigns, auto-apply rules)
Priority 30: Coupon Redemptions (entered coupon codes)
Priority 40: Loyalty Rewards (points redemption)
Priority 50: Manual Discounts (staff-applied)
Priority 60: Surcharges (complexity, length, rush)
Priority 90: AI Recommendations (suggested adjustments, requires confirmation)
```

### Stacking Rules

| Rule | Behavior |
|------|----------|
| **Within same priority:** | Exclusive by default. Only the best (highest value) adjustment applies. |
| **Across priorities:** | Compound by default. Each priority level's adjustments apply sequentially. |
| **Exclusive adjustments:** | An adjustment marked `isExclusive = true` prevents all other adjustments (any priority). |
| **Stacking groups:** | Adjustments in the same `stackingGroup` are mutually exclusive. The best one wins. |
| **Policy override:** | The Policy Engine can override any stacking rule per business configuration. |

### Stacking Example

```
Cart: Haircut ₹2,500 + Facial ₹3,000 = ₹5,500

Active Adjustments:
  1. Package Redemption (Priority 0): Haircut is covered → -₹2,500
  2. Membership Benefit (Priority 10): 15% off all services → -₹450 (on remaining ₹3,000)
  3. Manual Discount (Priority 50): ₹200 off bill → -₹200

Computation:
  Resolved Subtotal:            ₹5,500
  After Package Redemption:     ₹3,000  (Haircut free)
  After Membership 15%:         ₹2,550  (₹450 off Facial)
  After Manual ₹200:            ₹2,350  (₹200 off bill)
  Tax (18% on ₹2,350):         ₹423
  Grand Total:                  ₹2,773

Display:
  Haircut & Blowout              ₹2,500   Package Session ✓
  Facial Treatment               ₹3,000
  ─────────────────────────────────────────
  Subtotal                       ₹5,500
  Package Redemption            -₹2,500
  Membership (Gold 15%)          -₹450
  VIP Discount                   -₹200
  ─────────────────────────────────────────
  Net Amount                     ₹2,350
  GST (18%)                       ₹423
  ─────────────────────────────────────────
  Total                          ₹2,773
  You saved ₹3,150!
```

## Adjustment Conflicts

| Conflict | Resolution |
|----------|-----------|
| Two item-level discounts on the same item | Apply the one with higher value (best-for-customer) unless policy says otherwise |
| Cart discount + item discount | Both apply (different scopes). Cart discount applies to remaining amount after item discounts. |
| Promotion + Coupon | Depends on stacking policy. Default: exclusive (best one wins). Configurable to allow both. |
| Membership benefit + Manual discount | Both apply (different priorities). Membership first, then manual on remainder. |
| Multiple coupons | Default: only one coupon per cart. Configurable. |
| Adjustment exceeds 100% | Engine caps at 100%. Net price never goes below ₹0. |
| Adjustment below minimum selling price | Policy Engine rejects. Requires manager approval override. |

## Adjustment Lifecycle

```mermaid
stateDiagram-v2
    [*] --> created : User/system creates adjustment
    created --> pending_approval : Policy requires approval
    created --> applied : No approval needed
    pending_approval --> approved : Approver grants
    pending_approval --> rejected : Approver denies
    pending_approval --> expired : Approval timeout
    approved --> applied : Applied to pricing session
    applied --> reversed : Manually reversed or refund
    rejected --> [*]
    expired --> [*]
    reversed --> [*]
    applied --> [*] : Invoice finalized (immutable)
```

---

# SECTION 5 — Discount System

The discount system is a specialization of the Pricing Adjustment Engine. Every discount type is implemented as a `PricingAdjustment` with `type = 'discount'` and a specific `source`.

## Discount Type Matrix

| Discount Type | Source | Scope | Mode | Auto/Manual | Approval? | Priority |
|--------------|--------|-------|------|-------------|-----------|----------|
| **Manual (Staff)** | `manual` | item \| cart | percentage \| fixed_amount | Manual | Per policy | 50 |
| **Automatic (Rules)** | `promotion` | item \| category \| cart | percentage \| fixed_amount \| free | Automatic | No | 20 |
| **Coupon** | `coupon` | item \| category \| cart | percentage \| fixed_amount | Manual (code entry) | No | 30 |
| **Promotion** | `promotion` | item \| category \| cart | percentage \| fixed_amount \| new_price | Automatic | No | 20 |
| **Campaign** | `promotion` | category \| cart | percentage \| fixed_amount | Automatic | No | 20 |
| **Membership** | `membership` | item \| category | percentage \| free | Automatic | No | 10 |
| **Package** | `package` | item | free | Automatic | No | 0 |
| **Voucher** | `voucher` | cart | fixed_amount | Manual (code entry) | No | 0 |
| **Wallet** | `wallet` | cart | fixed_amount | Manual | No | 0 |
| **Loyalty** | `loyalty` | cart | fixed_amount | Manual (points) | No | 40 |
| **Referral** | `referral` | cart \| item | percentage \| fixed_amount | Automatic | No | 30 |
| **Corporate** | `corporate` | item \| category | percentage \| new_price | Automatic | No | 10 |
| **Employee** | `employee` | item \| category | percentage | Automatic | Per policy | 10 |
| **VIP** | `manual` | cart | percentage \| fixed_amount | Manual | Per policy | 50 |
| **Comp** | `manual` | item | free | Manual | Always | 50 |
| **Price Match** | `manual` | item | new_price | Manual | Per policy | 50 |
| **First Visit** | `promotion` | cart | percentage | Automatic | No | 20 |
| **Birthday** | `promotion` | item \| cart | percentage \| free | Automatic | No | 20 |
| **Festival** | `promotion` | category \| cart | percentage | Automatic | No | 20 |
| **Dynamic AI** | `ai` | item \| cart | percentage \| fixed_amount | Suggested (confirm) | No | 90 |

## Reason Code Taxonomy

```
ReasonCode:
  # Customer Relationship
  vip                    # VIP customer privilege
  loyalty_reward         # Loyalty points redemption
  first_visit            # First-time customer incentive
  birthday               # Birthday reward
  referral               # Referral program reward
  win_back               # Customer recovery incentive
  
  # Service Recovery
  complaint              # Service recovery after complaint
  correction             # Billing error correction
  goodwill               # Goodwill gesture
  service_delay          # Compensation for excessive wait
  
  # Business Strategy
  promotion              # Active promotion/campaign
  seasonal               # Seasonal/festival discount
  bundle                 # Multi-service bundle
  off_peak               # Off-peak pricing incentive
  
  # Entitlement
  membership_benefit     # Membership plan benefit
  package_redemption     # Package session redemption
  voucher_redemption     # Gift voucher redemption
  wallet_credit          # Wallet credit application
  
  # Organizational
  employee               # Employee discount
  corporate              # Corporate account rate
  partner                # Strategic partner rate
  
  # AI
  ai_recommendation      # AI-suggested pricing optimization
  ai_retention           # AI-triggered retention discount
  
  # Other
  price_match            # Competitor price match
  negotiated             # Negotiated rate
  comp                   # Complimentary service
  custom                 # Custom reason (requires note)
```

---

# SECTION 6 — Calculation Engine

## Order of Operations

The Pricing Engine executes a deterministic, ordered pipeline. The order is inviolable.

```
STAGE 1: RESOLVE BASE PRICES
  For each item in cart:
    Walk the Pricing Hierarchy (Section 3)
    Determine the resolved base price
    Store: item.resolvedPrice, item.priceSource (catalog | schedule | location | ...)

STAGE 2: APPLY PRICE OVERRIDES
  For each item with a manual override:
    item.effectivePrice = item.overridePrice
    item.priceOverrideReason = reason
  For items without override:
    item.effectivePrice = item.resolvedPrice

STAGE 3: COMPUTE LINE TOTALS
  For each item:
    item.lineTotal = item.effectivePrice × item.quantity

STAGE 4: RESOLVE ENTITLEMENTS
  Query customer's active entitlements (packages, memberships)
  Generate PricingAdjustments for applicable entitlements
  Priority 0: Package redemptions (free sessions)
  Priority 10: Membership benefits (percentage off, free sessions)

STAGE 5: RESOLVE AUTOMATIC ADJUSTMENTS
  Query active promotions, campaigns, rules
  Evaluate eligibility conditions per item
  Generate PricingAdjustments for qualifying promotions
  Priority 20: Automatic promotions

STAGE 6: APPLY MANUAL ADJUSTMENTS
  Collect all manually-applied adjustments (discounts, coupons, loyalty)
  Priority 30: Coupons
  Priority 40: Loyalty rewards
  Priority 50: Manual discounts
  Priority 60: Surcharges

STAGE 7: EVALUATE POLICIES
  For each adjustment:
    Check against max discount policy
    Check against min selling price policy
    Check against margin protection policy
    Check role permission for this adjustment amount
  If violation: Mark adjustment as pending_approval or rejected

STAGE 8: RESOLVE STACKING
  Within each priority group: Apply exclusion rules
  Across priority groups: Apply compounding
  Compute final adjustedAmount per item and per cart

STAGE 9: COMPUTE TAXABLE AMOUNTS
  For each item:
    item.taxableAmount = max(0, item.lineTotal - item.itemAdjustments)
  For cart-level adjustments:
    Distribute proportionally across items for tax purposes (internal only)
  Compute total taxable amount

STAGE 10: DELEGATE TO TAX ENGINE
  Send: { items: [{ id, taxableAmount, taxCategoryId, locationId }] }
  Receive: { items: [{ id, taxRates: [...], taxAmount, taxBreakdown }] }
  Tax Engine handles: GST/CGST/SGST/IGST, inclusive/exclusive, jurisdiction

STAGE 11: ASSEMBLE PRICING RESULT
  Compute: subtotal, totalAdjustments, netAmount, totalTax, grandTotal
  Generate: PricingResult with full breakdown for UI, invoice, and ledger
```

## Precision & Decimal Strategy

| Rule | Value |
|------|-------|
| Internal computation precision | `Decimal(12, 4)` — 4 decimal places during intermediate calculations |
| Storage precision | `Decimal(12, 2)` — 2 decimal places for all persisted monetary values |
| Rounding mode | `ROUND_HALF_UP` (Banker's rounding for tax; standard rounding for prices) |
| Rounding timing | Round only at the final stage (Stage 11). Never round intermediate values. |
| Currency | Stored as `currency_code` (ISO 4217) alongside every monetary value. Default: workspace currency. |
| Minor units | Not used in this phase. Decimal storage is sufficient for supported currencies. |

## Tax Interaction Rules

| Scenario | Pricing Engine Responsibility | Tax Engine Responsibility |
|----------|-------------------------------|--------------------------|
| Tax-exclusive pricing | Compute pre-tax amounts. Send to Tax Engine. Add tax to total. | Compute tax on provided amounts. |
| Tax-inclusive pricing | Provide the inclusive price. Tax Engine reverse-calculates. | Reverse-calculate: extract tax from inclusive price. |
| Discount on tax-exclusive | Apply discount to pre-tax price. Send reduced amount to Tax Engine. | Tax on reduced amount. |
| Discount on tax-inclusive | Apply discount to inclusive price. Send reduced inclusive amount. | Reverse-calculate tax on reduced inclusive amount. |
| Mixed items (some inclusive, some exclusive) | Tag each item with `isTaxInclusive`. Send both types. | Handle each item per its flag. |
| Multiple tax rates per item | Not Pricing Engine's concern. | Apply multiple tax slabs per item (GST: CGST + SGST or IGST). |

> [!IMPORTANT]
> **Root cause fix for MioSalon BUG-3:** The `isTaxInclusive` flag is evaluated per item, per cart, per workspace. The Tax Engine receives this flag and adjusts its computation accordingly. The Pricing Engine never computes tax — it only provides taxable amounts with the correct inclusive/exclusive semantics.

---

# SECTION 7 — Tax Integration

## Interaction Protocol

The Pricing Engine and Tax Engine communicate through a strict contract:

```typescript
// Pricing Engine → Tax Engine
interface TaxComputationRequest {
  workspaceId: string
  locationId: string
  items: TaxableItem[]
  transactionDate: Date
}

interface TaxableItem {
  id: string
  itemType: 'service' | 'product' | 'membership' | 'package'
  taxableAmount: Decimal        // The amount to tax (after all adjustments)
  isTaxInclusive: boolean       // Whether taxableAmount includes tax
  taxCategoryId: string?        // HSN/SAC code for GST, tax category for VAT
  overrideTaxRate: Decimal?     // Item-level tax rate override (from catalog)
}

// Tax Engine → Pricing Engine
interface TaxComputationResult {
  items: TaxResultItem[]
  totalTaxAmount: Decimal
}

interface TaxResultItem {
  id: string
  taxableAmount: Decimal        // Final taxable base (may differ from input for inclusive)
  taxAmount: Decimal             // Total tax for this item
  effectiveTaxRate: Decimal      // The rate actually applied
  breakdown: TaxBreakdownLine[]  // e.g., [{ type: 'CGST', rate: 9, amount: 450 }, { type: 'SGST', rate: 9, amount: 450 }]
}
```

## Tax Rules Owned by Tax Engine (Not Pricing Engine)

1. **Jurisdiction determination** — Based on location, customer location, place of supply
2. **Rate lookup** — GST rate tables, HSN/SAC classification
3. **Inclusive ↔ Exclusive conversion** — Reverse-calculating pre-tax amount from inclusive price
4. **Inter-state vs. Intra-state** — IGST vs. CGST+SGST determination
5. **Exemptions** — Tax-exempt items, zero-rated supplies
6. **Cess** — Additional cess calculations
7. **Rounding** — Per-item or per-invoice tax rounding per jurisdiction rules

## Cart-Level Adjustment Tax Distribution

When a cart-level adjustment (e.g., "₹500 off bill") needs to be distributed for tax purposes:

```
Distribution Method: PROPORTIONAL (by line total)

Example:
  Item A: ₹2,000 (40% of ₹5,000 subtotal)
  Item B: ₹3,000 (60% of ₹5,000 subtotal)
  Cart Discount: ₹500

  Tax Distribution:
    Item A taxable: ₹2,000 - (₹500 × 40%) = ₹2,000 - ₹200 = ₹1,800
    Item B taxable: ₹3,000 - (₹500 × 60%) = ₹3,000 - ₹300 = ₹2,700

  This distribution is INTERNAL to the Tax Engine.
  The UI shows: "Cart Discount: -₹500" as a single line.
  The receipt shows: per-item tax based on proportional allocation.
```

---

# SECTION 8 — Checkout Integration

## How Checkout Consumes the Pricing Engine

The Checkout Orchestrator is a **thin coordinator**. It manages cart state and invoice lifecycle but delegates all price computation to the Pricing Engine.

```
┌─────────────────────────────────────────────────────┐
│                 CHECKOUT FLOW                         │
│                                                       │
│  1. Add/Remove Items  ──→  pricingEngine.compute()   │
│  2. Apply Discount    ──→  pricingEngine.compute()   │
│  3. Apply Coupon      ──→  pricingEngine.compute()   │
│  4. Change Quantity   ──→  pricingEngine.compute()   │
│  5. Override Price    ──→  pricingEngine.compute()   │
│  6. Remove Adjustment ──→  pricingEngine.compute()   │
│                                                       │
│  Every change triggers a full re-computation.         │
│  The engine is stateless — it takes the full cart     │
│  context and returns the complete pricing result.     │
│                                                       │
│  7. Lock Invoice      ──→  Snapshot pricing result    │
│  8. Accept Payment    ──→  Use locked amounts         │
│  9. Finalize          ──→  Post to ledger             │
└─────────────────────────────────────────────────────┘
```

## Live Recalculation

Every cart mutation triggers a full pricing recalculation. The engine is designed for this — it is stateless and idempotent.

```typescript
// Pseudo-interface
interface PricingEngineInput {
  workspaceId: string
  locationId: string
  customerId: string | null
  cart: CartItem[]
  adjustments: PricingAdjustment[]    // All manually-applied adjustments
  overrides: PriceOverride[]          // Manual price edits
  context: {
    transactionDate: Date
    channel: 'pos' | 'online' | 'app'
    staffId: string                   // Who is performing checkout
  }
}

interface PricingEngineOutput {
  items: PricedItem[]                 // Per-item breakdown
  adjustments: AppliedAdjustment[]    // All adjustments (auto + manual) with computed amounts
  subtotal: Decimal                   // Sum of line totals before adjustments
  totalAdjustments: Decimal           // Sum of all adjustment amounts
  netAmount: Decimal                  // Subtotal - adjustments
  taxBreakdown: TaxBreakdown          // From Tax Engine
  totalTax: Decimal
  grandTotal: Decimal                 // Net + Tax
  savings: Decimal                    // Total customer savings (for display)
  warnings: PricingWarning[]          // Policy warnings, near-limit alerts
  requiresApproval: ApprovalRequest[] // Adjustments needing approval
}
```

## Invoice Lifecycle Integration

```mermaid
stateDiagram-v2
    [*] --> draft : Checkout initiated
    draft --> draft : Items/adjustments modified (re-compute)
    draft --> locked : Staff confirms & locks
    locked --> draft : Unlock (cancel checkout)
    locked --> partially_paid : Partial payment received
    locked --> paid : Full payment received
    partially_paid --> paid : Remaining payment received
    paid --> [*] : Complete
    
    paid --> refund_pending : Refund requested
    refund_pending --> partially_refunded : Partial refund processed
    refund_pending --> refunded : Full refund processed
    partially_refunded --> [*]
    refunded --> [*]
    
    draft --> voided : Cancelled before payment
    voided --> [*]
```

**Draft:** Pricing is recalculated on every change. No amounts are persisted to the invoice yet.

**Locked:** The pricing result is **snapshotted** and written to the invoice record. The snapshot includes all adjustments, all computed amounts, and the full tax breakdown. This snapshot is the financial record of truth. No recalculation occurs after locking.

**Paid:** Payments are recorded against the locked amounts. Ledger journals are posted.

**Refund:** Refunds create reversal adjustments and reversal journal entries. They never modify the original invoice — they create compensating records.

---

# SECTION 9 — Ledger Integration

## Accounting Events from Pricing

The Pricing Engine produces pricing results. The Checkout Orchestrator translates these into ledger events:

### Invoice Created (Draft → Locked)

```
Journal Entry: Revenue Recognition
  Debit:  ACCOUNTS_RECEIVABLE    ₹2,773
  Credit: REVENUE_SERVICE        ₹2,350 (net service revenue)
  Credit: TAX_PAYABLE            ₹423   (GST collected)
```

### Discount Accounting

Each adjustment type maps to a specific ledger account:

| Adjustment Source | Ledger Treatment |
|------------------|-----------------|
| Manual Discount | Contra-revenue: `DISCOUNT_ALLOWANCE` (debit) |
| Promotion | Marketing expense: `EXPENSE_PROMOTIONS` (debit), `REVENUE_SERVICE` (credit at full price) |
| Membership Benefit | Deferred revenue unwind: `LIABILITY_MEMBERSHIP` (debit), `REVENUE_SERVICE` (credit) |
| Package Redemption | Deferred revenue unwind: `LIABILITY_PACKAGE` (debit), `REVENUE_SERVICE` (credit) |
| Voucher Redemption | Liability reduction: `LIABILITY_GIFT_CARD` (debit), `REVENUE_SERVICE` (credit) |
| Comp (free) | `EXPENSE_COMPS` (debit), `REVENUE_SERVICE` (credit at full price) |
| Loyalty Reward | `EXPENSE_LOYALTY` (debit), `REVENUE_SERVICE` (credit) |
| Employee Discount | `EXPENSE_EMPLOYEE_BENEFITS` (debit), `REVENUE_SERVICE` (credit at full price) |

### Example: Invoice with Package + Membership + Manual Discount

```
Gross Revenue (at catalog prices):  ₹5,500
Package Redemption:                -₹2,500
Membership 15%:                      -₹450
Manual VIP Discount:                 -₹200
Net Revenue:                        ₹2,350
Tax:                                  ₹423
Total Charged:                      ₹2,773

Journal Entry:
  Debit:  ACCOUNTS_RECEIVABLE      ₹2,773
  Debit:  LIABILITY_PACKAGE        ₹2,500  (unwinding deferred revenue)
  Debit:  LIABILITY_MEMBERSHIP       ₹450  (unwinding deferred revenue)
  Debit:  DISCOUNT_ALLOWANCE         ₹200  (contra-revenue for manual discount)
  Credit: REVENUE_SERVICE          ₹5,500  (gross revenue recognized)
  Credit: TAX_PAYABLE               ₹423
```

This produces accurate financial statements where:
- **Revenue** is reported at gross (catalog price)
- **Discounts** are visible as contra-revenue or expense
- **Package/Membership** liabilities are correctly unwound
- **Tax** is correctly computed on the net amount

---

# SECTION 10 — Approval Engine

## Approval Workflow

```mermaid
sequenceDiagram
    participant Staff as Front Desk
    participant PE as Pricing Engine
    participant POL as Policy Engine
    participant APR as Approval Engine
    participant Mgr as Manager

    Staff->>PE: Apply 30% discount
    PE->>POL: Evaluate adjustment
    POL-->>PE: VIOLATION: Exceeds staff limit (max 15%)
    PE->>APR: Create approval request
    APR-->>Staff: "Requires manager approval"
    
    alt In-Person Approval
        Staff->>Mgr: "Can you approve this?"
        Mgr->>APR: Approve (enters PIN or scans badge)
        APR-->>PE: Approval granted (token)
        PE->>PE: Apply adjustment with approval token
    else Remote Approval
        APR->>Mgr: Push notification
        Mgr->>APR: Approve from mobile
        APR-->>PE: Approval granted (token)
    else Timeout
        APR-->>Staff: "Approval expired. Please try again."
    end
```

## Role-Based Limits

```
DiscountAuthorityMatrix:
  staff:
    max_item_discount_percentage:    15
    max_cart_discount_percentage:     10
    max_cart_discount_amount:         1000    # ₹
    can_comp:                        false
    can_override_price:              true     # within margin
    max_price_reduction_percentage:  20

  senior_staff:
    max_item_discount_percentage:    25
    max_cart_discount_percentage:     20
    max_cart_discount_amount:         2500
    can_comp:                        false
    can_override_price:              true
    max_price_reduction_percentage:  30

  manager:
    max_item_discount_percentage:    50
    max_cart_discount_percentage:     40
    max_cart_discount_amount:         10000
    can_comp:                        true
    can_override_price:              true
    max_price_reduction_percentage:  50

  owner:
    max_item_discount_percentage:    100
    max_cart_discount_percentage:     100
    max_cart_discount_amount:         unlimited
    can_comp:                        true
    can_override_price:              true
    max_price_reduction_percentage:  100
```

## Emergency Approvals

For scenarios where the manager is unavailable:

1. **Time-limited override:** Owner can pre-authorize a staff member for elevated limits for a specific duration (e.g., "Priya can approve up to 30% today")
2. **PIN-based escalation:** A separate manager PIN can be entered at the POS to unlock elevated permissions for a single transaction
3. **Post-facto approval:** The discount is applied with `status = pending_review`. A post-checkout approval queue allows managers to retroactively review and approve/flag

---

# SECTION 11 — Policy Engine

## Policy Types

```typescript
interface PricingPolicy {
  id: string
  workspaceId: string
  locationId: string?         // null = all locations
  type: PolicyType
  isActive: boolean
  priority: number            // Lower = higher priority
  conditions: PolicyCondition[]
  action: PolicyAction
  createdBy: string
  effectiveFrom: Date
  effectiveTo: Date?
}

type PolicyType =
  | 'max_discount_percentage'     // Cap total discount at X%
  | 'max_discount_amount'         // Cap total discount at ₹X
  | 'min_selling_price'           // Item cannot be sold below ₹X
  | 'margin_protection'           // Maintain minimum gross margin of X%
  | 'role_permission'             // Role X can only give up to Y%
  | 'stacking_rule'               // Define which adjustments can combine
  | 'category_exclusion'          // Category X is excluded from promotions
  | 'product_exclusion'           // Product Y is excluded from discounts
  | 'time_restriction'            // Discount only valid during hours X-Y
  | 'customer_limit'              // Customer can only use this discount N times
  | 'daily_budget'                // Max ₹X in discounts per staff per day
  | 'campaign_restriction'        // Campaign Z only applies to condition set
  | 'ai_guardrail'                // AI pricing stays within X% of catalog

type PolicyAction = 'block' | 'require_approval' | 'warn' | 'log'
```

## Policy Evaluation Order

```
1. Check item-level policies (min selling price, product exclusion)
2. Check category-level policies (category exclusion, margin protection)
3. Check cart-level policies (max discount %, max discount ₹, daily budget)
4. Check role-level policies (role permissions)
5. Check stacking policies (which adjustments can combine)
6. Check time-based policies (hour restrictions, day restrictions)
7. Check customer-level policies (per-customer limits)
```

---

# SECTION 12 — Event Architecture

## Pricing Domain Events

```
# Pricing Session Events
pricing.session_started          # Cart created / pricing initiated
pricing.computed                 # Full pricing result computed
pricing.result_locked            # Pricing result snapshotted for invoice

# Adjustment Events
pricing.adjustment_created       # New adjustment added to session
pricing.adjustment_applied       # Adjustment computed and applied
pricing.adjustment_rejected      # Adjustment rejected by policy
pricing.adjustment_reversed      # Adjustment removed or reversed
pricing.adjustment_expired       # Time-limited adjustment expired

# Approval Events
pricing.approval_requested       # Adjustment requires approval
pricing.approval_granted         # Approval given
pricing.approval_denied          # Approval denied
pricing.approval_expired         # Approval request timed out

# Policy Events
pricing.policy_evaluated         # Policy checked against adjustment
pricing.policy_violated          # Adjustment violated a policy
pricing.policy_overridden        # Policy override by authorized user

# Coupon Events
pricing.coupon_validated         # Coupon code validated
pricing.coupon_applied           # Coupon applied to session
pricing.coupon_rejected          # Coupon invalid or expired
pricing.coupon_exhausted         # Coupon usage limit reached

# Settlement Events
pricing.invoice_settled          # Invoice fully paid
pricing.revenue_recognized       # Revenue posted to ledger
```

All events are persisted to the event store with:
- `event_id` (UUID)
- `event_type` (string)
- `aggregate_id` (pricing_session_id or adjustment_id)
- `workspace_id`
- `payload` (JSON — full event data)
- `occurred_at` (timestamp)
- `performed_by` (actor)

---

# SECTION 13 — State Machines

## Adjustment Lifecycle

```mermaid
stateDiagram-v2
    [*] --> created
    created --> pending_approval : Policy requires approval
    created --> applied : No approval needed
    pending_approval --> approved : Approver grants
    pending_approval --> rejected : Approver denies
    pending_approval --> expired : Timeout
    approved --> applied : Engine applies
    applied --> reversed : User removes / refund
    rejected --> [*]
    expired --> [*]
    reversed --> [*]
    applied --> [*] : Invoice finalized
```

## Coupon Lifecycle

```mermaid
stateDiagram-v2
    [*] --> draft : Created
    draft --> active : Published
    active --> applied : Used in a session
    active --> exhausted : Usage limit reached
    active --> expired : Expiry date passed
    active --> deactivated : Manually disabled
    applied --> active : Session cancelled (coupon released)
    exhausted --> [*]
    expired --> [*]
    deactivated --> active : Reactivated
```

## Promotion Lifecycle

```mermaid
stateDiagram-v2
    [*] --> draft : Created
    draft --> scheduled : Start date in future
    scheduled --> active : Start date reached
    active --> paused : Temporarily disabled
    paused --> active : Resumed
    active --> completed : End date reached
    active --> cancelled : Manually ended early
    completed --> [*]
    cancelled --> [*]
```

---

# SECTION 14 — Reporting Architecture

## Core Commerce Reports

### Revenue Lost to Adjustments

```
Report: Adjustment Impact Analysis
Period: Last 30 days

| Adjustment Type    | Count | Total Value | % of Gross Revenue |
|--------------------|-------|-------------|-------------------|
| Manual Discounts   |   142 |    ₹87,400  |             3.2%  |
| Membership Benefits|    89 |    ₹45,200  |             1.7%  |
| Package Redemptions|   234 |   ₹312,000  |            11.5%  |
| Promotions         |    67 |    ₹34,800  |             1.3%  |
| Coupons            |    23 |    ₹11,500  |             0.4%  |
| Comps              |     8 |     ₹6,400  |             0.2%  |
| Employee Discounts |    12 |     ₹9,600  |             0.4%  |
|────────────────────|───────|─────────────|───────────────────|
| TOTAL              |   575 |   ₹506,900  |            18.7%  |
```

### Staff Discount Analysis

```
Report: Discount by Staff Member
Period: Last 30 days

| Staff Member    | Discounts Given | Total Value | Avg Discount % | Approval Rate |
|-----------------|-----------------|-------------|----------------|---------------|
| Priya Sharma    |              34 |    ₹22,400  |          12.3% |          100% |
| Ravi Kumar      |              28 |    ₹18,200  |          14.1% |           92% |
| Meera Patel     |              18 |    ₹8,600   |           8.7% |          100% |
| Arjun Singh     |              42 |    ₹31,200  |          18.5% |           78% |  ← ⚠️ FLAG
```

### Reason Analysis

```
Report: Discount by Reason
| Reason          | Count | Total Value | Trend (vs prior period) |
|-----------------|-------|-------------|------------------------|
| VIP             |    45 |    ₹28,500  | ↑ 12%                  |
| Complaint       |    12 |     ₹8,400  | ↓ 23%                  |
| Promotion       |    67 |    ₹34,800  | ↑ 45%                  |
| First Visit     |    18 |     ₹5,600  | → Stable               |
```

### Promotion ROI

```
Report: Campaign ROI
| Campaign        | Discount Given | Revenue From Campaign | New Customers | ROI   |
|-----------------|----------------|----------------------|---------------|-------|
| Summer Launch   |       ₹34,800  |           ₹142,000  |            23 | 4.1x  |
| Birthday Month  |        ₹8,200  |            ₹38,400  |             0 | 4.7x  |
| Refer a Friend  |       ₹12,400  |            ₹89,600  |            18 | 7.2x  |
```

### Fraud / Leakage Detection

AI monitors for:
- Staff consistently giving max allowed discounts
- Discounts given to same customer repeatedly by same staff
- Comp services without corresponding complaint records
- Discounts given during non-peak hours (when oversight is reduced)
- Discount amounts that suspiciously match exact item prices (indicating potential theft)
- Manual price overrides that reduce price below cost

---

# SECTION 15 — AI Integration

## AI-Generated Pricing Recommendations

```
AI Signal: "Dynamic Pricing Opportunity"

Context: Saturday 2pm-5pm slots are consistently fully booked 2 weeks in advance.
         Tuesday 10am-12pm slots have 40% vacancy.

Recommendation:
  Option A: Increase Saturday peak pricing by 10% for premium services
  Option B: Offer 15% off Tuesday morning bookings via auto-promotion

Staff sees:
  "📊 AI Pricing Insight: Saturday peak slots could support ₹275 more per slot.
   Tuesday mornings could attract 4 more bookings with a 15% incentive.
   [Review] [Dismiss]"
```

## AI Margin Protection

The AI monitors every manual discount in real-time:

```
Scenario: Staff enters 40% discount on a ₹6,000 Keratin Treatment

AI evaluates:
  Cost of goods (products consumed): ₹2,200
  Staff time cost (2 hours × ₹500/hr): ₹1,000
  Total cost: ₹3,200
  
  Discounted price: ₹3,600
  Gross margin after discount: ₹400 (11.1%)
  Normal gross margin: ₹2,800 (46.7%)

AI action:
  ⚠️ "This discount reduces margin to 11%. Minimum margin policy is 20%.
      Suggested maximum discount: 30% (₹4,200, margin 23.8%).
      [Override with approval] [Adjust to 30%]"
```

## AI Fraud Detection

```
Pattern: Discount Velocity Anomaly

Detection:
  Staff member "Arjun" has given 8 discounts in the last 2 hours,
  averaging 22% per discount. His 30-day average is 4 discounts/day at 12%.

AI Alert (to Manager):
  "🚨 Unusual discount activity detected.
   Arjun Singh has given 8 discounts today (avg 22%).
   This is 3× his normal pattern.
   [Review Transactions] [Dismiss]"
```

## AI Dynamic Pricing Architecture

```
Future State:

AI Pricing Agent monitors:
  ├── Demand signals (booking velocity, waitlist length)
  ├── Capacity signals (utilization, staff availability)
  ├── Market signals (competitor pricing, seasonal trends)
  ├── Customer signals (price sensitivity, LTV prediction)
  └── Cost signals (product costs, labor costs)

AI generates:
  PricingAdjustment {
    type: 'discount' or 'surcharge'
    source: 'ai'
    priority: 90 (lowest — always overrideable by manual)
    status: 'suggested' (never auto-applied without business opt-in)
    confidence: 0.85
    reasoning: "Based on 3-month demand pattern..."
  }
```

---

# SECTION 16 — Performance Architecture

## Caching Strategy

```
Layer 1: Catalog Price Cache
  Key: workspace:{id}:catalog:{item_id}:price
  TTL: 5 minutes (invalidated on price change)
  Storage: In-memory (per-process)

Layer 2: Customer Entitlement Cache
  Key: workspace:{id}:customer:{id}:entitlements
  TTL: 30 seconds (short — entitlements change during checkout)
  Storage: In-memory

Layer 3: Active Policies Cache
  Key: workspace:{id}:policies:active
  TTL: 5 minutes (invalidated on policy change)
  Storage: In-memory

Layer 4: Active Promotions Cache
  Key: workspace:{id}:promotions:active
  TTL: 1 minute
  Storage: In-memory
```

**Cache invalidation:** Event-driven. When a price, policy, or promotion changes, an event is published that invalidates the relevant cache entries.

## Concurrency & Race Conditions

| Scenario | Protection |
|----------|-----------|
| Two staff check out same customer simultaneously | Optimistic locking on PricingSession. Second checkout gets a conflict error. |
| Package redemption during concurrent checkouts | Optimistic locking on CustomerEntitlement. Decrement with version check. |
| Coupon redeemed by two customers simultaneously | Atomic decrement of `remaining_uses` with database-level constraint. |
| Price changed during active checkout | Checkout uses the price at time of cart creation. Price changes only affect new carts. |
| Policy changed during active checkout | Policy at time of lock is used. Policy changes only affect new pricing computations. |

## Idempotency

Every pricing computation is idempotent. Given the same `PricingEngineInput`, the engine always returns the same `PricingEngineOutput`. There are no side effects during computation. Side effects (entitlement consumption, coupon decrement) only occur at invoice finalization.

## Performance Targets

| Metric | Target |
|--------|--------|
| Pricing computation (≤ 5 items) | < 50ms |
| Pricing computation (≤ 20 items) | < 100ms |
| Pricing computation (≤ 50 items) | < 200ms |
| Tax Engine call | < 20ms |
| Policy evaluation | < 10ms |
| Total checkout lock time | < 500ms |

---

# SECTION 17 — API Design

## Core Pricing API

```typescript
// ─── COMMANDS ───

// Compute pricing for a cart (no side effects)
POST /api/pricing/compute
Body: PricingEngineInput
Response: PricingEngineOutput

// Apply a manual adjustment
POST /api/pricing/sessions/{sessionId}/adjustments
Body: { type, source, scope, mode, value, reasonCode, reasonNote, targetItemIds? }
Response: PricingAdjustment

// Remove an adjustment
DELETE /api/pricing/sessions/{sessionId}/adjustments/{adjustmentId}
Response: void

// Validate a coupon code
POST /api/pricing/coupons/validate
Body: { code, workspaceId, customerId?, cart }
Response: { valid, coupon?, adjustment?, reason? }

// Apply a coupon
POST /api/pricing/sessions/{sessionId}/coupons
Body: { code }
Response: PricingAdjustment

// Override an item price
POST /api/pricing/sessions/{sessionId}/overrides
Body: { itemId, newPrice, reason }
Response: PriceOverride

// ─── QUERIES ───

// Get active promotions for display
GET /api/pricing/promotions/active?workspaceId={id}
Response: Promotion[]

// Get adjustment history for an invoice
GET /api/pricing/invoices/{invoiceId}/adjustments
Response: AppliedAdjustment[]

// Get discount analytics
GET /api/pricing/analytics/discounts?workspaceId={id}&period={period}
Response: DiscountAnalytics

// ─── EVENTS (Published) ───

pricing.computed
pricing.adjustment_applied
pricing.adjustment_rejected
pricing.approval_requested
pricing.policy_violated
pricing.coupon_applied
pricing.invoice_settled
```

---

# SECTION 18 — Database Design

## Core Models

```prisma
// ─── PRICING SESSION ───
// Represents an active pricing computation context (a checkout in progress)
model PricingSession {
  id              String              @id @default(cuid())
  workspaceId     String              @map("workspace_id")
  locationId      String?             @map("location_id")
  customerId      String?             @map("customer_id")
  invoiceId       String?             @map("invoice_id")  // Linked when invoice is created
  status          PricingSessionStatus @default(active)    // active | locked | completed | cancelled
  
  // Snapshot of computation result (populated on lock)
  subtotal        Decimal?            @db.Decimal(12, 2)
  totalAdjustments Decimal?           @map("total_adjustments") @db.Decimal(12, 2)
  netAmount       Decimal?            @map("net_amount") @db.Decimal(12, 2)
  totalTax        Decimal?            @map("total_tax") @db.Decimal(12, 2)
  grandTotal      Decimal?            @map("grand_total") @db.Decimal(12, 2)
  totalSavings    Decimal?            @map("total_savings") @db.Decimal(12, 2)
  resultSnapshot  Json?               @map("result_snapshot") // Full PricingEngineOutput as JSON
  
  version         Int                 @default(1)  // Optimistic locking
  createdAt       DateTime            @default(now()) @map("created_at")
  updatedAt       DateTime            @updatedAt @map("updated_at")
  lockedAt        DateTime?           @map("locked_at")
  
  adjustments     PricingAdjustment[]
  overrides       PriceOverride[]
  approvalRequests ApprovalRequest[]  @relation("SessionApprovals")
  
  workspace       Workspace           @relation(fields: [workspaceId], references: [id], onDelete: Cascade)
  invoice         Invoice?            @relation(fields: [invoiceId], references: [id])
  
  @@index([workspaceId, status])
  @@index([workspaceId, customerId])
  @@index([invoiceId])
  @@map("pricing_sessions")
}

// ─── PRICING ADJUSTMENT ───
// The universal adjustment entity — discounts, redemptions, benefits, surcharges
model PricingAdjustment {
  id                String              @id @default(cuid())
  sessionId         String              @map("session_id")
  workspaceId       String              @map("workspace_id")
  
  // Classification
  type              AdjustmentType      // discount | redemption | benefit | reward | comp | surcharge
  source            AdjustmentSource    // manual | coupon | promotion | membership | package | ...
  scope             AdjustmentScope     // item | category | cart
  mode              AdjustmentMode      // percentage | fixed_amount | new_price | free
  
  // Value
  value             Decimal             @db.Decimal(12, 2) // The input value (e.g., 15 for 15%)
  computedAmount    Decimal?            @map("computed_amount") @db.Decimal(12, 2) // The computed ₹ amount
  
  // Targeting
  targetItemIds     Json?               @map("target_item_ids")     // string[] — specific items
  targetCategoryIds Json?               @map("target_category_ids") // string[] — specific categories
  
  // Identity & Audit
  reasonCode        String              @map("reason_code")
  reasonNote        String?             @map("reason_note")
  appliedBy         String              @map("applied_by")
  approvedBy        String?             @map("approved_by")
  approvalToken     String?             @map("approval_token")
  
  // Source Reference (link back to originating entity)
  sourceEntityId    String?             @map("source_entity_id")
  sourceEntityType  String?             @map("source_entity_type")
  
  // Stacking
  priority          Int                 @default(50)
  stackingGroup     String?             @map("stacking_group")
  isExclusive       Boolean             @default(false) @map("is_exclusive")
  
  // Lifecycle
  status            AdjustmentStatus    @default(applied) // created | pending_approval | approved | applied | rejected | reversed | expired
  
  createdAt         DateTime            @default(now()) @map("created_at")
  appliedAt         DateTime?           @map("applied_at")
  reversedAt        DateTime?           @map("reversed_at")
  expiresAt         DateTime?           @map("expires_at")
  
  session           PricingSession      @relation(fields: [sessionId], references: [id], onDelete: Cascade)
  
  @@index([sessionId])
  @@index([workspaceId, source])
  @@index([workspaceId, reasonCode])
  @@index([workspaceId, appliedBy])
  @@index([workspaceId, createdAt])
  @@index([sourceEntityId, sourceEntityType])
  @@map("pricing_adjustments")
}

// ─── PRICE OVERRIDE ───
// Manual price edit on a cart item
model PriceOverride {
  id              String          @id @default(cuid())
  sessionId       String          @map("session_id")
  itemId          String          @map("item_id")       // cart item reference
  originalPrice   Decimal         @map("original_price") @db.Decimal(12, 2)
  overridePrice   Decimal         @map("override_price") @db.Decimal(12, 2)
  reason          String
  enteredBy       String          @map("entered_by")
  approvedBy      String?         @map("approved_by")
  createdAt       DateTime        @default(now()) @map("created_at")
  
  session         PricingSession  @relation(fields: [sessionId], references: [id], onDelete: Cascade)
  
  @@unique([sessionId, itemId])
  @@map("price_overrides")
}

// ─── COUPON ───
model Coupon {
  id              String          @id @default(cuid())
  workspaceId     String          @map("workspace_id")
  code            String          // Unique code (scoped to workspace)
  name            String          // Display name (e.g., "SUMMER20")
  description     String?
  
  // Adjustment Template
  scope           AdjustmentScope
  mode            AdjustmentMode
  value           Decimal         @db.Decimal(12, 2)
  
  // Validity
  status          CouponStatus    @default(active) // draft | active | exhausted | expired | deactivated
  maxUses         Int?            @map("max_uses")
  maxUsesPerCustomer Int?         @map("max_uses_per_customer")
  usesCount       Int             @default(0) @map("uses_count")
  validFrom       DateTime        @map("valid_from")
  validTo         DateTime?       @map("valid_to")
  
  // Conditions
  minCartAmount   Decimal?        @map("min_cart_amount") @db.Decimal(12, 2)
  maxDiscountAmount Decimal?      @map("max_discount_amount") @db.Decimal(12, 2)
  applicableServiceIds Json?      @map("applicable_service_ids")
  applicableCategoryIds Json?     @map("applicable_category_ids")
  customerSegment String?         @map("customer_segment") // new | returning | vip | all
  
  // Stacking
  stackingGroup   String?         @map("stacking_group")
  isExclusive     Boolean         @default(true) @map("is_exclusive")
  
  createdAt       DateTime        @default(now()) @map("created_at")
  updatedAt       DateTime        @updatedAt @map("updated_at")
  createdBy       String          @map("created_by")
  
  workspace       Workspace       @relation(fields: [workspaceId], references: [id], onDelete: Cascade)
  
  @@unique([workspaceId, code])
  @@index([workspaceId, status])
  @@index([code])
  @@map("coupons")
}

// ─── PROMOTION ───
model Promotion {
  id              String            @id @default(cuid())
  workspaceId     String            @map("workspace_id")
  name            String
  description     String?
  
  // Type
  triggerType     PromotionTrigger  // automatic | conditional | time_based
  
  // Adjustment Template
  scope           AdjustmentScope
  mode            AdjustmentMode
  value           Decimal           @db.Decimal(12, 2)
  
  // Validity
  status          PromotionStatus   @default(draft) // draft | scheduled | active | paused | completed | cancelled
  validFrom       DateTime          @map("valid_from")
  validTo         DateTime?         @map("valid_to")
  
  // Conditions
  conditions      Json?             // Structured conditions: { customerSegment, minCartAmount, dayOfWeek, timeRange, ... }
  applicableServiceIds Json?        @map("applicable_service_ids")
  applicableCategoryIds Json?       @map("applicable_category_ids")
  
  // Limits
  maxRedemptions  Int?              @map("max_redemptions")
  redemptionCount Int               @default(0) @map("redemption_count")
  maxDiscountAmount Decimal?        @map("max_discount_amount") @db.Decimal(12, 2)
  
  // Stacking
  stackingGroup   String?           @map("stacking_group")
  isExclusive     Boolean           @default(false) @map("is_exclusive")
  
  createdAt       DateTime          @default(now()) @map("created_at")
  updatedAt       DateTime          @updatedAt @map("updated_at")
  createdBy       String            @map("created_by")
  
  workspace       Workspace         @relation(fields: [workspaceId], references: [id], onDelete: Cascade)
  
  @@index([workspaceId, status])
  @@index([workspaceId, validFrom, validTo])
  @@map("promotions")
}

// ─── PRICING POLICY ───
model PricingPolicy {
  id              String          @id @default(cuid())
  workspaceId     String          @map("workspace_id")
  locationId      String?         @map("location_id")
  type            PolicyType
  name            String
  description     String?
  isActive        Boolean         @default(true) @map("is_active")
  priority        Int             @default(0)
  
  // Rule Configuration
  config          Json            // Policy-specific configuration
  action          PolicyAction    @default(require_approval)  // block | require_approval | warn | log
  
  effectiveFrom   DateTime        @map("effective_from")
  effectiveTo     DateTime?       @map("effective_to")
  
  createdAt       DateTime        @default(now()) @map("created_at")
  updatedAt       DateTime        @updatedAt @map("updated_at")
  createdBy       String          @map("created_by")
  
  workspace       Workspace       @relation(fields: [workspaceId], references: [id], onDelete: Cascade)
  
  @@index([workspaceId, isActive, type])
  @@map("pricing_policies")
}

// ─── APPROVAL REQUEST ───
model ApprovalRequest {
  id              String              @id @default(cuid())
  workspaceId     String              @map("workspace_id")
  sessionId       String?             @map("session_id")
  adjustmentId    String?             @map("adjustment_id")
  
  requestType     String              @map("request_type")  // discount_approval | price_override | comp
  requestedBy     String              @map("requested_by")
  description     String              // Human-readable description of what needs approval
  
  // What's being requested
  requestPayload  Json                @map("request_payload")
  
  // Decision
  status          ApprovalStatus      @default(pending) // pending | approved | denied | expired
  decidedBy       String?             @map("decided_by")
  decidedAt       DateTime?           @map("decided_at")
  decisionNote    String?             @map("decision_note")
  approvalToken   String?             @map("approval_token") @unique
  
  expiresAt       DateTime            @map("expires_at")
  createdAt       DateTime            @default(now()) @map("created_at")
  
  session         PricingSession?     @relation("SessionApprovals", fields: [sessionId], references: [id])
  workspace       Workspace           @relation(fields: [workspaceId], references: [id], onDelete: Cascade)
  
  @@index([workspaceId, status])
  @@index([requestedBy, status])
  @@map("approval_requests")
}

// ─── PRICING EVENT LOG ───
// Immutable event store for all pricing-related events
model PricingEvent {
  id              String          @id @default(cuid())
  workspaceId     String          @map("workspace_id")
  eventType       String          @map("event_type")
  aggregateId     String          @map("aggregate_id")  // session_id or adjustment_id
  aggregateType   String          @map("aggregate_type") // pricing_session | pricing_adjustment
  payload         Json
  performedBy     String          @map("performed_by")
  occurredAt      DateTime        @default(now()) @map("occurred_at")
  
  @@index([workspaceId, eventType])
  @@index([aggregateId, aggregateType])
  @@index([workspaceId, occurredAt])
  @@map("pricing_events")
}

// ─── ENUMS ───

enum PricingSessionStatus {
  active
  locked
  completed
  cancelled
}

enum AdjustmentType {
  discount
  redemption
  benefit
  reward
  comp
  surcharge
}

enum AdjustmentSource {
  manual
  coupon
  promotion
  membership
  package
  voucher
  wallet
  loyalty
  referral
  employee
  corporate
  ai
  system
}

enum AdjustmentScope {
  item
  category
  cart
}

enum AdjustmentMode {
  percentage
  fixed_amount
  new_price
  free
}

enum AdjustmentStatus {
  created
  pending_approval
  approved
  applied
  rejected
  reversed
  expired
}

enum CouponStatus {
  draft
  active
  exhausted
  expired
  deactivated
}

enum PromotionStatus {
  draft
  scheduled
  active
  paused
  completed
  cancelled
}

enum PromotionTrigger {
  automatic       // Always applied if conditions met
  conditional     // Applied when specific conditions are met
  time_based      // Applied during specific hours/days
}

enum PolicyType {
  max_discount_percentage
  max_discount_amount
  min_selling_price
  margin_protection
  role_permission
  stacking_rule
  category_exclusion
  product_exclusion
  time_restriction
  customer_limit
  daily_budget
  campaign_restriction
  ai_guardrail
}

enum PolicyAction {
  block
  require_approval
  warn
  log_only
}

enum ApprovalStatus {
  pending
  approved
  denied
  expired
}
```

## Key Indexes & Constraints

| Table | Index | Purpose |
|-------|-------|---------|
| `pricing_adjustments` | `(workspace_id, source)` | Analytics: discount by source type |
| `pricing_adjustments` | `(workspace_id, reason_code)` | Analytics: discount by reason |
| `pricing_adjustments` | `(workspace_id, applied_by)` | Analytics: discount by staff |
| `pricing_adjustments` | `(workspace_id, created_at)` | Time-range queries |
| `coupons` | `(workspace_id, code) UNIQUE` | Code lookup |
| `pricing_events` | `(workspace_id, occurred_at)` | Audit trail queries |
| `approval_requests` | `(approval_token) UNIQUE` | Token-based approval validation |

---

# SECTION 19 — Security

## Authorization

| Action | Required Permission |
|--------|-------------------|
| Apply manual discount | `pricing.discount.apply` |
| Apply coupon | `pricing.coupon.apply` |
| Override price | `pricing.price.override` |
| Comp a service | `pricing.comp.apply` |
| Create coupon | `pricing.coupon.manage` |
| Create promotion | `pricing.promotion.manage` |
| Configure policies | `pricing.policy.manage` |
| Approve discounts | `pricing.approval.decide` |
| View discount analytics | `pricing.analytics.view` |
| Configure AI pricing | `pricing.ai.manage` |

## Audit Requirements

Every pricing-related action is logged with:
- **Who:** Actor identity (staff ID or system)
- **What:** The exact action (discount applied, coupon redeemed, price overridden)
- **When:** Timestamp
- **Why:** Reason code + optional note
- **How Much:** The monetary impact
- **Authorization:** Approval token if applicable

## Financial Integrity

1. **Immutable records:** Applied adjustments on locked invoices cannot be modified. Only compensating records (reversals, credit notes) are allowed.
2. **Decimal precision:** All monetary calculations use `Decimal(12,2)` — never floating point.
3. **Double-entry alignment:** Every pricing outcome maps to balanced journal entries.
4. **Audit completeness:** The `PricingEvent` log is append-only. No deletes. No updates.

---

# SECTION 20 — UX Principles

## Intent-First Pricing UX

| Principle | Implementation |
|-----------|---------------|
| **Express intent, not calculation** | User says "₹500 off" or "15%". Toggle between modes. Never force percentage math. |
| **Never expose computation mechanics** | Cart-level discounts appear as a single summary line. Items retain original prices. No distributed percentages. |
| **Always explain outcomes** | Every adjustment shows: what it is, why it was applied, and how much it saves. |
| **Always preserve user intent** | Price overrides are never reverted. Bill-level discounts never modify item prices. |
| **Always show savings** | "You saved ₹3,150!" prominently displayed. Receipt reinforces savings. |
| **Always show original amount** | Billing summary shows: Original → Adjustments → Net → Tax → Total. |
| **Always explain tax** | Tax breakdown is visible. "GST 18% on ₹2,350 = ₹423" |
| **Confirm before irreversible actions** | Bill-level discounts show preview: "Total after discount: ₹X" before Apply. |
| **Visual state indicators** | Badge: "🏷️ 3 adjustments applied" when discounts are active. |
| **Clear removal path** | Every adjustment has a visible "Remove" action. "Clear all discounts" available. |

## Billing Summary Structure (North Star)

```
┌─────────────────────────────────────────────┐
│              BILLING SUMMARY                 │
├─────────────────────────────────────────────┤
│  Haircut & Blowout          ₹2,500          │
│    ↳ Package Session ✓          (covered)   │
│  Facial Treatment           ₹3,000          │
│  Retail: Oribe Spray          ₹400          │
├─────────────────────────────────────────────┤
│  Subtotal                   ₹5,900          │
│                                              │
│  📦 Package Redemption     -₹2,500          │
│  💎 Gold Membership (15%)    -₹450          │
│  🏷️ VIP Discount            -₹200          │
├─────────────────────────────────────────────┤
│  Net Amount                 ₹2,750          │
│  GST (18%)                    ₹495          │
├─────────────────────────────────────────────┤
│  TOTAL                      ₹3,245          │
│                                              │
│  💰 You saved ₹3,150!                       │
└─────────────────────────────────────────────┘
```

---

# SECTION 21 — Competitive Analysis

## Architecture Comparison

| Dimension | AdoreU (This Architecture) | Square | Toast | Shopify POS | Zenoti | Fresha | MioSalon |
|-----------|---------------------------|--------|-------|-------------|--------|--------|----------|
| **Discount as entity** | ✅ First-class with full identity, lifecycle, audit | ✅ Named discounts | ✅ Typed discounts | ✅ Discount codes | ✅ Campaign-linked | Partial (cart-level only) | ❌ Property on item |
| **Intent preservation** | ✅ Original intent stored verbatim | Partial | Partial | Partial | ✅ | ✅ (cart scope) | ❌ Converted to % |
| **Cart-level discount (no distribution)** | ✅ Never distributed to items | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ Distributed |
| **Universal adjustment model** | ✅ All types use same entity | ❌ Separate systems | ❌ Separate systems | ❌ Separate systems | Partial | ❌ | ❌ |
| **Policy engine** | ✅ Configurable, role-based | ✅ | ✅ | ✅ (Shopify Flow) | ✅ | Basic | ❌ |
| **Approval workflow** | ✅ Real-time + async | ✅ | ✅ | ❌ | ✅ | ❌ | ❌ |
| **Stacking rules** | ✅ Priority-based, configurable | ✅ Defined order | ✅ | ✅ | ✅ | Basic | ❌ |
| **Tax-aware adjustments** | ✅ Pre-tax/post-tax per jurisdiction | ✅ | ✅ | ✅ | ✅ | Partial | ❌ Broken |
| **Discount reporting** | ✅ By type, source, staff, reason, ROI | ✅ | ✅ | ✅ | ✅ | Partial | ❌ |
| **AI-native pricing** | ✅ Built into model from day 1 | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **Multi-currency** | ✅ Designed in | ✅ | ❌ (USD) | ✅ | ✅ | ✅ | ❌ |
| **Event-sourced audit** | ✅ Complete event log | Partial | Partial | ❌ | Partial | ❌ | ❌ |
| **Deterministic pipeline** | ✅ 11-stage ordered pipeline | ✅ (4-stage) | ✅ | ✅ | Partial | ❌ | ❌ |

## Why AdoreU's Architecture Is Superior

1. **Universal Adjustment Model:** Competitors have separate systems for discounts, promotions, coupons, and loyalty. AdoreU has ONE model (`PricingAdjustment`) that handles ALL pricing modifications. This eliminates the category of bugs where different systems produce different results.

2. **Intent Preservation:** No competitor we studied preserves the original business intent AND the computed result as separate, queryable fields. AdoreU stores both — the user typed "₹500 VIP discount" AND the engine computed "₹500 off ₹3,350 billable amount."

3. **AI-Native:** Every competitor's pricing engine would require architectural changes to support AI-driven pricing. AdoreU has `source: 'ai'` and `priority: 90` built into the adjustment model from day one. AI pricing recommendations are first-class citizens.

4. **Policy Engine:** Competitors embed business rules in code. AdoreU externalizes them as configurable `PricingPolicy` entities. A business can change "max discount for staff" without a code deployment.

5. **Composable Pipeline:** The 11-stage pipeline is the most granular in the industry. Each stage is independently testable, cacheable, and replaceable. New pricing capabilities are added as new stages, not modifications to existing ones.

---

# SECTION 22 — Future Roadmap

## Extensibility Guarantees

The following capabilities can be added WITHOUT architectural redesign:

| Future Capability | How It Fits |
|------------------|-------------|
| **Subscriptions** | Subscription = Entitlement (type: `subscription`). Benefits flow through the same adjustment pipeline. Billing uses the existing payment infrastructure. |
| **Marketplace** | Marketplace items have catalog prices from external vendors. The pricing hierarchy (Section 3) supports vendor pricing at Level 3 (location equivalent). Commission is a post-settlement concern. |
| **Dynamic AI Pricing** | Already designed in. `source: 'ai'`, `priority: 90`. AI agent generates suggested adjustments. Business opts in per service category. |
| **Insurance Billing** | Insurance = Contract Pricing (Level 7). The contract defines covered services and rates. Co-pay is a cart-level adjustment. |
| **Split Invoices** | A PricingSession can produce multiple invoices. Each invoice references a subset of session items. Adjustments are proportionally allocated. |
| **Marketplace Commissions** | Post-settlement: Commission Engine reads finalized invoices and computes marketplace take. Not a pricing concern — it's a settlement concern. |
| **Affiliate Payouts** | Referral `source: 'referral'` links to an affiliate entity. Payout computation uses the `sourceEntityId` to attribute. |
| **Franchises** | Franchise = Multi-location with location-level pricing (Level 3) and franchise-level policies. The existing multi-tenant architecture supports this. |
| **Enterprise Pricing** | Contract Pricing (Level 7) + Corporate adjustments (`source: 'corporate'`). Enterprise-level policies override workspace policies. |
| **Multi-Brand Pricing** | Each brand = separate workspace with shared enterprise policies. Cross-brand promotions use shared `Promotion` entities with multi-workspace targeting. |
| **Usage/Metered Pricing** | Base price becomes `price_per_unit × actual_units`. The Pricing Engine resolves this at Stage 1 (base price resolution) with a `priceType: 'metered'` variant. |
| **Wallet** | Wallet balance = Payment method + Adjustment source. Loading wallet creates a payment. Spending wallet creates an adjustment (`source: 'wallet'`, `type: 'redemption'`). |
| **Loyalty Points** | Points accumulation is a post-settlement event. Points redemption is an adjustment (`source: 'loyalty'`, `type: 'reward'`). |
| **Gift Cards** | Already supported via `GiftVoucher` + `source: 'voucher'` adjustment. |
| **BOGO (Buy One Get One)** | Promotion with `conditions: { minQuantity: 2 }` and `mode: 'free'` targeting the cheapest item. The promotion engine evaluates this at Stage 5. |
| **Tiered Pricing (Volume)** | "Buy 5+ get 10% off" = Automatic promotion with quantity condition. No new model needed. |
| **Multi-Currency** | `currency_code` on every monetary field. Exchange rate service consulted at Stage 1. Tax Engine handles currency-specific rules. |

---

## Verification Plan

### Automated Tests

1. **Unit tests** for each pipeline stage (11 stages × multiple scenarios)
2. **Integration tests** for the full pipeline with realistic cart scenarios
3. **Stacking tests** for all adjustment priority and exclusion combinations
4. **Policy tests** for each policy type with boundary conditions
5. **Tax interaction tests** for inclusive/exclusive modes with discounts
6. **Concurrency tests** for race conditions on coupon redemption and package redemption
7. **Precision tests** for rounding behavior at every decimal boundary
8. **Regression tests** for every MioSalon bug (BUG-1, BUG-2, BUG-3)

### Manual Verification

- Billing summary displays adjustments as separate, labeled lines (never distributed)
- Price overrides survive bill-level discount application
- Tax-inclusive toggle correctly affects discount computation
- Approval flow works end-to-end (PIN-based and push notification)
- Reporting correctly segments discounts by type, source, staff, and reason
