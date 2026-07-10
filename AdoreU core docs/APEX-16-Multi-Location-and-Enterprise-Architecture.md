# APEX-16: Multi-Location & Enterprise Architecture

**Classification:** Canonical Source of Truth — Multi-Location & Enterprise  
**Target Audience:** Principal Architects, Engineering Leads, Enterprise Product Managers  
**Scope:** Multi-location operations, enterprise hierarchy, data isolation, consolidated reporting, franchise architecture  
**Prerequisites:** APEX-01 through APEX-15

---

## Executive Summary

AdoreU is built for businesses at every stage of growth — from a single-chair studio to a 50-location enterprise. But the way a 10-location business thinks about their operations is categorically different from how a 1-location business does. They need consolidated visibility, location-level autonomy, cross-location guest intelligence, and enterprise-grade access control — while still being immediately usable at the individual location level.

This document defines the complete architecture that makes AdoreU scale from solo to enterprise without requiring different software, different logic, or a different mental model. The same system serves both — it simply reveals different capabilities at different scales.

---

## Chapter 1: The Scale Architecture

### The Workspace Hierarchy

```
ORGANISATION (Enterprise/Franchise level)
│
├── WORKSPACE (Brand / Business entity)
│   ├── LOCATION A
│   │   ├── Departments / Floors
│   │   ├── Rooms / Resources
│   │   └── Staff
│   │
│   ├── LOCATION B
│   │   └── ...
│   │
│   └── LOCATION C
│       └── ...
│
└── WORKSPACE B (Second brand in same org)
    └── ...
```

**Organisation level:** The highest level. Used by franchise operators, multi-brand groups, or private equity portfolios of hospitality businesses. Sees consolidated performance across all workspaces.

**Workspace level:** A single brand or business entity. Owns all brand-level configuration (service catalog, pricing, staff policies, AI settings). May have multiple locations.

**Location level:** A specific physical premise. Has its own schedule, staff roster, room configuration, and inventory. Guests may be shared across locations (with consent).

### Single Location (Most Common)

For a single-location business, Organisation and Workspace are collapsed into one. The user never sees or needs the hierarchy. The system behaves as a simple, flat business operating system.

### Multi-Location Operations

When a second location is added, the workspace hierarchy activates:
- Location selector appears in the UI
- Cross-location reporting becomes available
- Guest records are shareable across locations
- Staff can be assigned to multiple locations
- Inventory is managed per location with workspace-level visibility

---

## Chapter 2: Multi-Location Data Architecture

### Guest Identity Across Locations

A guest is a guest of the **workspace**, not a specific location. If Sarah Mitchell visits Location A and later visits Location B, she is the same guest in the same profile.

**Cross-location guest benefits:**
- Complete visit history visible regardless of location visited
- Formula history (for chemical services) available at any location
- Preferences and notes travel with the guest
- Loyalty points and membership benefits are workspace-wide

**Privacy controls:**
- Guest can opt out of cross-location data sharing
- Location staff only see the guest's visits to locations they have access to
- Management tier sees cross-location complete history

### Staff Across Locations

Staff may work across multiple locations. Their availability is managed per location per day:
```
Emma Williams
  Tuesday:   Location A (9 AM – 6 PM)
  Wednesday: Location B (10 AM – 7 PM)
  Thursday:  Location A (9 AM – 6 PM)
  Friday:    Location A (9 AM – 6 PM)
  Saturday:  Location B (8 AM – 5 PM)
```

Guest-facing booking shows availability at the location they are booking at. If Emma is visiting Location B on Wednesday, she is available for Location B bookings on Wednesday.

### Inventory Across Locations

Inventory is managed per location by default, with optional workspace-level pooling for products shared across locations.

**Location inventory:** Each location maintains its own stock levels. Low stock alerts are location-specific.

**Workspace-level inventory view:** Management can see total stock across all locations. Transfer between locations can be recorded.

---

## Chapter 3: Enterprise Access Control

### Role Hierarchy at Enterprise Scale

At enterprise scale, additional roles exist above the location level:

**Organisation Admin:** Full access across all workspaces and locations. Manages workspace configuration, billing, and organisation-level settings.

**Brand Manager:** Manages a specific workspace (brand). Sees all locations within the brand. Can set brand-level configuration.

**Regional Manager:** Manages a subset of locations within a workspace. Sees consolidated reporting for their region.

**Location Manager:** Manages a specific location. Sees all data for their location only.

**Location Staff:** Works at one or more specific locations. Sees only their own data and the guest context they need for service.

### Permission Matrix at Scale

```
                     Org    Brand   Region  Location  Staff
───────────────────────────────────────────────────────────
Cross-workspace view  ✓      ✗       ✗        ✗        ✗
Brand configuration   ✓      ✓       ✗        ✗        ✗
Location config       ✓      ✓       ✓        ✓        ✗
Staff management      ✓      ✓       ✓        ✓        ✗
Guest full access     ✓      ✓       ✓        ✓       limited
Revenue reports       ✓      ✓       ✓        ✓        ✗
Own performance       ✓      ✓       ✓        ✓        ✓
Guest context         ✓      ✓       ✓        ✓        ✓
```

---

## Chapter 4: Consolidated Reporting

### The Organisation Dashboard

At the organisation level, the dashboard provides consolidated views across all locations:

```
ORGANISATION OVERVIEW — July 14, 2026

NETWORK PERFORMANCE
Total Locations:         8    Active: 8
Total Active Guests:  4,840
Total Revenue Today: $18,240

BY LOCATION
                     Revenue    Utiliz.   Clients
Location A (Sydney)  $4,520     94%         156
Location B (Sydney)  $3,840     88%         132
Location C (Melb)    $3,280     82%         119
Location D (Melb)    $2,920     74%         108   ← below avg
Location E (Bris)    $1,420     71%          54   ← coaching needed
...

AI SIGNAL
Location D has been below network average
utilization for 3 consecutive weeks.
[View Analysis] [Compare to similar locations]
```

### Cross-Location Benchmarking

At enterprise scale, AdoreU provides inter-location benchmarking — comparing locations on standardized metrics to identify performance patterns.

**Benchmarking metrics:**
- Revenue per available hour
- Client retention rate
- New client acquisition rate
- Staff utilization by professional tier
- Average ticket value
- Retail attachment rate

**AI benchmarking intelligence:**
"Location D's retail attachment rate (8%) is significantly below the network average (24%) and similar-size locations (22%). This gap represents an estimated $340/week in unrealized retail revenue."

---

## Chapter 5: Franchise Architecture

### What Makes Franchise Different

A franchise has specific requirements that go beyond multi-location:
- **Brand standards compliance:** Each franchisee must operate within defined brand parameters
- **Franchisee autonomy:** Within brand standards, franchisees manage their own business
- **Royalty and fee tracking:** Franchisor captures a percentage of franchisee revenue
- **Performance monitoring:** Franchisor can see performance but franchisee owns the relationship

### Franchise Configuration

**Brand standard controls (set by franchisor, not overrideable by franchisee):**
- Service catalog (services that must be offered, with approved price ranges)
- Brand communication templates
- Customer care protocols
- Required reporting

**Franchisee autonomy (within brand standards):**
- Staff management
- Local scheduling
- Local pricing (within approved range)
- Local marketing (within approved templates)
- Inventory management

**Franchisor visibility:**
- All-location performance dashboard
- Compliance monitoring (are brand standards being followed?)
- Revenue reporting for royalty calculation
- Guest satisfaction benchmarking

---

## Chapter 6: API & Integration Architecture

### The AdoreU API

AdoreU exposes a comprehensive API that enables:
- Third-party integrations (accounting, payroll, point-of-sale)
- Partner marketplace applications
- Custom enterprise workflows
- Data export for business intelligence tools

**API design principles:**
- RESTful with JSON responses
- Event-driven webhooks for real-time integrations
- Rate limiting per workspace tier
- Full authentication via OAuth 2.0 + API keys
- Versioned endpoints (v1, v2) with deprecation notices

**Core API surfaces:**
- Appointments API (create, read, update, cancel)
- Guests API (create, read, update)
- Staff API (read, availability)
- Invoices API (read, create, update)
- Inventory API (read, update)
- Reports API (read aggregated metrics)
- Events API (webhook subscriptions)

### Key Integrations

**Accounting:**
- Xero: Daily revenue export, invoice sync, payment reconciliation
- QuickBooks: Revenue and expense sync
- MYOB: Australian market accounting integration

**Payments:**
- Stripe: Primary payment processor
- Square: Secondary (specific markets)
- Tyro: Australian EFTPOS integration

**Communication:**
- WhatsApp Business API (Meta)
- Twilio: SMS
- SendGrid: Email
- Firebase: Push notifications

**Booking channels:**
- Google Business Profile: "Book Now" integration
- Instagram: "Book Now" button integration
- Facebook: Booking tab integration

**Payroll:**
- Employment Hero (AU/NZ)
- Xero Payroll
- Generic CSV export

---

## Chapter 7: White-Label Architecture

### AdoreU for Platform Partners

For booking platform aggregators, enterprise groups, and technology partners who want to embed AdoreU's capabilities within their own products, AdoreU provides white-label capabilities:

**Embedding options:**
- Full white-label (complete product, custom branding)
- Component embedding (booking widget, guest profile, checkout)
- Data layer only (API-first, partner builds their own UI)

**White-label configuration:**
- Custom domain (salon.partnerapp.com)
- Brand color tokens (overrides AdoreU's default tokens)
- Custom typography (partner's font choice)
- Custom logo and favicon
- Email domain (notifications sent from partner's email domain)
- Custom notification templates

**What cannot be white-labeled:**
- AI model weights and training data (stays in AdoreU's infrastructure)
- Core data models (consistent for cross-partner learning)
- Security and compliance architecture

---

## Multi-Location & Enterprise Deliverables

✅ Three-tier workspace hierarchy (Organisation → Workspace → Location)  
✅ Single-location behavior (hierarchy hidden until needed)  
✅ Cross-location guest identity architecture  
✅ Staff multi-location scheduling model  
✅ Location inventory management with workspace-level pooling  
✅ Enterprise role hierarchy (5 levels: Org Admin, Brand Manager, Regional, Location, Staff)  
✅ Permission matrix at enterprise scale  
✅ Organisation dashboard (consolidated cross-location view)  
✅ Cross-location benchmarking with AI intelligence  
✅ Franchise architecture (brand standards vs. franchisee autonomy)  
✅ Franchisor visibility and compliance monitoring  
✅ AdoreU API design (RESTful, webhooks, OAuth 2.0)  
✅ 15+ key integrations (accounting, payments, communication, booking channels, payroll)  
✅ White-label architecture  

---

*This document is the multi-location and enterprise architecture of AdoreU. Every feature that touches workspace hierarchy, cross-location data, enterprise roles, or external integrations must be designed according to the architecture defined here.*
