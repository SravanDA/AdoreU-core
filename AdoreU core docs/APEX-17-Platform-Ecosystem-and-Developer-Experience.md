# APEX-17: Platform Ecosystem & Developer Experience

**Classification:** Canonical Source of Truth — Platform & Ecosystem  
**Target Audience:** Platform Engineers, Developer Relations, Product Managers, Architects  
**Scope:** The AdoreU platform ecosystem — marketplace, partner APIs, developer experience, SDK, webhooks, and ecosystem strategy  
**Prerequisites:** APEX-01 through APEX-16

---

## Executive Summary

A platform that only does what its core team builds will always be limited. A platform that enables a rich ecosystem of partners, integrations, and extensions becomes a category-defining standard.

AdoreU's ecosystem strategy is not an afterthought — it is a designed competitive moat. The more integrations AdoreU supports, the more switching cost every business incurs. The more partner applications built on AdoreU, the more use cases AdoreU solves. The more developers building for AdoreU, the faster the platform evolves.

This document defines the complete platform ecosystem architecture — from the API surface to the developer experience to the marketplace to the partner programme.

---

## Chapter 1: Ecosystem Philosophy

### Why Platforms Win

The most successful software platforms in history — Salesforce, Shopify, Stripe — are not successful primarily because of their core product. They are successful because they became the foundation on which entire business ecosystems were built.

Salesforce's AppExchange has 7,000+ applications. Shopify's App Store has 10,000+. Each application adds value for merchants and increases Shopify's switching cost simultaneously.

AdoreU's ecosystem ambition: become the operating system for the global hospitality industry such that building a hospitality business application means building on AdoreU.

### The Platform-Product Balance

The danger of ecosystem thinking is neglecting the core product. Platforms that grow their ecosystem at the expense of core product quality end up with a fragmented, unreliable ecosystem that erodes trust.

AdoreU's principle: **Core product quality always precedes ecosystem breadth.** Every API surface exposed must first be excellent within the core product. We do not expose APIs for features we are not confident in.

---

## Chapter 2: API Architecture

### API Design Standards

AdoreU's API is built on REST principles with a GraphQL option for complex data requirements.

**REST API:**
- Base URL: `https://api.adoreu.io/v2`
- JSON request/response
- Consistent error format
- Idempotency keys for mutation operations
- Cursor-based pagination

**GraphQL API:**
- Endpoint: `https://api.adoreu.io/graphql`
- For partners building complex data integrations
- Supports subscriptions (real-time events)
- Rate-limited by query complexity, not just request count

**API versioning:**
- Major versions in URL: `/v1`, `/v2`
- Breaking changes only in major versions
- 12-month support period for deprecated major versions
- Deprecation notices 6 months before end of support

### Authentication

**OAuth 2.0:** For applications acting on behalf of workspace owners.
- Authorization code flow (web apps)
- PKCE extension (mobile apps)
- Client credentials (server-to-server)

**API Keys:** For server-side integrations where OAuth is overkill.
- Scoped by capability (read-only, write, admin)
- Rotatable without downtime
- Last-used tracking for security monitoring

**Webhook signatures:** All webhook payloads are signed with HMAC-SHA256. Partners must verify signatures before processing.

### Core API Surfaces

**Appointments API:**
```
GET    /v2/appointments                    List appointments
GET    /v2/appointments/{id}               Get appointment
POST   /v2/appointments                    Create appointment
PATCH  /v2/appointments/{id}               Update appointment
DELETE /v2/appointments/{id}               Cancel appointment
GET    /v2/appointments/availability       Get available slots
POST   /v2/appointments/{id}/checkin      Check in guest
POST   /v2/appointments/{id}/complete     Complete service
```

**Guests API:**
```
GET    /v2/guests                          List guests
GET    /v2/guests/{id}                     Get guest
POST   /v2/guests                          Create guest
PATCH  /v2/guests/{id}                     Update guest
GET    /v2/guests/{id}/appointments        Guest appointments
GET    /v2/guests/{id}/invoices            Guest invoices
GET    /v2/guests/{id}/formulas            Guest formula history
```

**Staff API:**
```
GET    /v2/staff                           List staff
GET    /v2/staff/{id}                      Get staff member
GET    /v2/staff/{id}/availability         Get availability
GET    /v2/staff/{id}/schedule             Get schedule
```

**Invoices API:**
```
GET    /v2/invoices                        List invoices
GET    /v2/invoices/{id}                   Get invoice
POST   /v2/invoices                        Create invoice
PATCH  /v2/invoices/{id}                   Update invoice
POST   /v2/invoices/{id}/payments          Add payment
POST   /v2/invoices/{id}/refunds           Issue refund
```

**Reports API:**
```
GET    /v2/reports/revenue                 Revenue summary
GET    /v2/reports/staff                   Staff performance
GET    /v2/reports/guests                  Guest metrics
GET    /v2/reports/services                Service analytics
```

**AI API:**
```
GET    /v2/ai/signals                      Active signals
GET    /v2/ai/opportunities                Active opportunities
GET    /v2/ai/guests/{id}/predictions      Guest predictions
POST   /v2/ai/query                        Natural language query
```

---

## Chapter 3: Webhooks

### Webhook Architecture

Webhooks enable partners to receive real-time notifications about business events without polling.

**Event categories available for subscription:**
- `appointment.*` — All appointment lifecycle events
- `guest.*` — Guest create, update, status changes
- `invoice.*` — Invoice create, payment, refund
- `staff.*` — Staff schedule changes
- `inventory.*` — Stock level changes, low stock alerts
- `ai.signal.*` — New signals, signal resolution

**Webhook payload structure:**
```json
{
  "webhook_id":    "wh_01J3KVWZ4NR7M8PQ",
  "workspace_id":  "ws_...",
  "event_type":    "appointment.completed",
  "event_id":      "evt_...",
  "occurred_at":   "2026-07-14T14:30:00Z",
  "signature":     "sha256=abc123...",
  
  "data": {
    "appointment_id": "apt_...",
    "guest_id":       "gst_...",
    "staff_id":       "stf_...",
    "services":       [...],
    "completed_at":   "2026-07-14T14:28:00Z"
  }
}
```

**Reliability:**
- At-least-once delivery guarantee
- Exponential backoff retry (1m, 5m, 30m, 2h, 24h)
- Dead letter queue after 5 failed attempts
- Delivery status visible in partner dashboard

---

## Chapter 4: SDK & Developer Tooling

### Official SDKs

AdoreU provides maintained official SDKs for the most common integration platforms:

**JavaScript/TypeScript SDK:**
```typescript
import { AdoreU } from '@adoreu/sdk';

const client = new AdoreU({
  apiKey: process.env.ADOREU_API_KEY,
  workspace: 'ws_...'
});

// Get availability
const slots = await client.appointments.availability({
  serviceId: 'svc_...',
  staffId: 'stf_...',
  date: '2026-07-15'
});

// Create appointment
const appointment = await client.appointments.create({
  guestId: 'gst_...',
  services: [{ id: 'svc_...', staffId: 'stf_...' }],
  startAt: '2026-07-15T10:00:00Z'
});
```

**Python SDK:**
```python
from adoreu import AdoreU

client = AdoreU(api_key=os.environ['ADOREU_API_KEY'])

# List at-risk guests
at_risk = client.guests.list(
    churn_risk_min=70,
    journey_stage=['established', 'at_risk']
)

for guest in at_risk:
    print(f"{guest.name}: {guest.churn_risk_score}")
```

**PHP SDK** (for WordPress/WooCommerce integrations)  
**Ruby SDK** (for Shopify/Liquid integrations)  
**Swift SDK** (for native iOS)  
**Kotlin SDK** (for native Android)

### Booking Widget

The AdoreU Booking Widget is a drop-in JavaScript component that any business can embed on their website or partner application.

```html
<!-- Embed the booking widget -->
<div id="adoreu-booking"></div>
<script src="https://widget.adoreu.io/v2/booking.js"></script>
<script>
  AdoreU.Booking.init({
    workspaceId: 'ws_...',
    container: '#adoreu-booking',
    theme: {
      primaryColor: '#F25535',
      fontFamily: 'Inter'
    },
    options: {
      showStaffProfiles: true,
      allowAnyStaff: true,
      requireDeposit: false
    }
  });
</script>
```

**Widget features:**
- Full booking flow (service → staff → time → guest details → confirmation)
- Staff profile display with photos and bio
- Real-time availability (no stale slots)
- Mobile-responsive out of the box
- Customizable theming
- Conversion tracking

---

## Chapter 5: The Marketplace

### Partner Application Categories

The AdoreU Marketplace hosts third-party applications built on the AdoreU API:

**Category: Booking Channels**
- Google Business Profile integration
- Instagram booking integration
- Facebook booking tab
- Booking aggregators (StyleSeat, Fresha competitors)

**Category: Marketing**
- Email marketing platforms (Klaviyo, Mailchimp)
- Social media management
- Review management platforms
- SMS marketing tools

**Category: Accounting & Finance**
- Xero (official integration)
- QuickBooks (official integration)
- MYOB
- Sage

**Category: Payments**
- Additional payment gateways
- Buy-now-pay-later (Afterpay, Klarna)
- Currency conversion for international businesses

**Category: Operations**
- Staff rostering (Deputy, Tanda)
- HR management (Employment Hero)
- Customer feedback (Medallia, Qualtrics)
- Digital forms and intake

**Category: Analytics**
- Advanced business intelligence (Looker, Power BI)
- Competitive intelligence
- Market data

**Category: AI Extensions**
- Vertical-specific AI models (skincare analysis, scalp assessment)
- Advanced formula management
- Consultation AI assistants

---

## Chapter 6: Partner Programme

### Partner Tiers

**Certified Integration Partner:**
- Built a verified, working integration with AdoreU
- Listed in the marketplace directory
- Access to partner API sandbox
- Partner support SLA

**Premier Partner:**
- Significant user adoption (100+ joint customers)
- Co-marketing opportunities
- Joint product roadmap input
- Dedicated partner success manager
- Priority API access

**Strategic Partner:**
- Deep product integration
- Joint product development
- Revenue sharing arrangements
- Executive business reviews

### Developer Experience Commitments

AdoreU commits to the following for all developers:

1. **API stability:** No breaking changes without 6-month advance notice
2. **Documentation quality:** Every endpoint documented with examples
3. **Sandbox environment:** Full-featured sandbox for development and testing
4. **Support:** Developer support forum with AdoreU staff participation
5. **Status page:** Real-time API status and incident communication
6. **Rate limits:** Clearly communicated, with upgrade paths for higher-volume partners

---

## Chapter 7: Platform Monetisation

### API Revenue Model

**Included API access:** All AdoreU plans include API access for their own workspace operations.

**Partner API tier:** Partners building applications pay per API call above base volume.

**Marketplace revenue share:** Applications sold through the AdoreU Marketplace share revenue with AdoreU (30% platform fee on paid applications, 0% on free applications).

**Certified integration fees:** Enterprise integrations may include professional services fees for implementation support.

---

## Platform Ecosystem Deliverables

✅ Ecosystem strategy philosophy (platform-product balance)  
✅ REST API architecture with 30+ endpoints across 8 API surfaces  
✅ GraphQL API option for complex integrations  
✅ API versioning and deprecation policy  
✅ Authentication (OAuth 2.0, API Keys, webhook signatures)  
✅ Webhook architecture (event categories, payload structure, reliability guarantees)  
✅ Official SDKs (6 languages/platforms)  
✅ Booking Widget (drop-in with theming and customization)  
✅ Marketplace categories (8 categories, representative applications)  
✅ Partner programme (3 tiers with defined benefits)  
✅ Developer experience commitments  
✅ Platform monetisation model  

---

*This document is the platform ecosystem specification of AdoreU. Every API decision, SDK design, and partner programme element must be designed according to the architecture defined here.*
