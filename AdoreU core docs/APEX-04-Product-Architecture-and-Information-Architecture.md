# APEX-04: Product Architecture & Information Architecture

**Classification:** Canonical Source of Truth — Structural Foundation  
**Target Audience:** Product Managers, Engineers, Architects, AI Engineers  
**Scope:** How AdoreU is organized as a product — domains, capabilities, entities, information hierarchy, product states  
**Prerequisites:** APEX-01, APEX-02, APEX-03

---

## Executive Summary

AdoreU is not a collection of features. It is not a set of screens. It is a Business Operating System — a complete operational platform that enables every person who runs, works in, or visits a hospitality business to do their best work with minimal friction.

This document defines the structural architecture of that operating system. Not the backend. Not the database schema. The product architecture — the complete map of how every capability, entity, workflow, and experience is organized, named, related, and governed.

This is the document that prevents capability duplication, navigation confusion, product incoherence, and architectural drift. Every product decision, every new feature, every navigation change, and every AI capability must be evaluated against the architecture defined here.

---

## Chapter 1: What a Business Operating System Is

### Beyond Software

Traditional salon software is a booking system with accounting bolted on. It captures appointments and processes payments. It does not understand the business. It does not learn. It does not advise. It does not anticipate.

A Business Operating System is different in five fundamental ways:

**1. It understands the business as a system, not a collection of transactions.**
An OS understands that an appointment connects a guest, a professional, a service, a room, a time slot, an inventory deduction, a payment, and a relationship event. It does not store these as disconnected records — it understands them as a unified event in the business's life.

**2. It observes continuously.**
A traditional system captures data when prompted. An OS observes continuously — tracking patterns, detecting anomalies, building models. It knows when the business is trending up or down before the owner does.

**3. It advises.**
An OS does not just store and retrieve — it synthesizes and recommends. It tells the owner which clients are at risk, which staff member needs coaching, which service is growing, and which marketing action will have the highest impact.

**4. It acts (within boundaries).**
With appropriate human approval, an OS can execute. Send a retention campaign. Rebook a cancelled appointment. Order inventory when stock is low. The boundary between advise and execute is governed by the trust system (defined in APEX-12).

**5. It learns.**
Every interaction, every outcome, every correction improves the OS's understanding. It becomes more accurate over time, more aligned with the specific business's preferences and patterns.

### The Operating System Metaphor

Apple's iOS is not a collection of apps. It is an environment that enables apps to run, devices to connect, users to navigate, and experiences to be delivered. The operating system is invisible — users interact with apps, not the OS itself.

AdoreU's product operating system must be similarly invisible. Users do not interact with "the platform." They serve guests, manage schedules, process payments, and run their business. The OS enables and enhances every action without being the thing they are aware of.

---

## Chapter 2: Product Philosophy

### Business-First Architecture

Every capability in AdoreU exists because a real business need requires it. Not because a competitor has it. Not because a user requested it without context. Not because it is technically interesting.

The architecture question is always: "What business problem does this solve, and for whom?"

### Capability-First, Not Feature-First

Traditional software is built feature by feature, resulting in a collection of loosely connected tools. AdoreU is built capability by capability — each capability is a complete, self-contained business competency that delivers measurable value.

A capability is not a button. It is not a screen. It is the complete system that enables a specific business outcome.

**Example — Retention Intelligence Capability:**
- Tracks every guest's visit cadence
- Detects deviation from expected cadence
- Scores risk using behavioral and historical signals
- Surfaces at-risk guests to the appropriate person at the appropriate time
- Prepares recovery actions (message templates, offer recommendations)
- Measures the outcome of recovery actions
- Learns and improves continuously

This is a capability. It spans data, AI, UX, and automation. It delivers one business outcome: clients stay longer.

### AI-Native Architecture

AdoreU is not software with AI added. It is an AI-native system where intelligence is embedded in every capability layer. The AI layer observes every business event, builds models across all data, and delivers intelligence through every user-facing surface.

---

## Chapter 3: The Complete Product Map

### Primary Navigation Domains

```
AdoreU Business Operating System
│
├── TODAY
│   The current state of the business — what is happening right now
│   and what requires attention.
│
├── SCHEDULE
│   All appointment management — booking, calendar, staff schedule,
│   availability, waitlist, walk-ins.
│
├── RELATIONSHIPS
│   All guest and client management — profiles, history, journeys,
│   consultations, care plans, memberships, packages.
│
├── BUSINESS
│   All financial and revenue management — invoices, payments,
│   discounts, refunds, memberships, packages, gift vouchers.
│
├── WORKSPACE
│   All operational management — staff, locations, rooms/resources,
│   services, products, teams.
│
├── REPORTS
│   All analytics, reporting, and business intelligence — metrics,
│   trends, performance, forecasts.
│
├── AI
│   All AI-native capabilities — daily brief, signals, opportunities,
│   prepared actions, AI chat, learning management.
│
├── MARKETING
│   All marketing capabilities — campaigns, audiences, automation,
│   templates, referrals, loyalty.
│
├── INVENTORY
│   All inventory management — products, stock levels, purchase orders,
│   usage tracking, waste management.
│
├── NOTIFICATIONS
│   All alert and notification management — inbox, preferences,
│   escalation history, communication log.
│
├── SEARCH
│   Global search across all entities — guests, appointments, invoices,
│   staff, services, formulas.
│
├── COMMAND PALETTE
│   Universal command interface — quick actions, navigation shortcuts,
│   AI queries.
│
└── SETTINGS
    All configuration — workspace, business, personal, integrations,
    billing, security, AI.
```

### Why This Domain Structure

**TODAY** exists because the most important question in any hospitality business is "what is happening right now?" Having a dedicated home for the present state ensures that the operational moment is never mixed with strategic information.

**SCHEDULE** exists as a separate domain from TODAY because scheduling is both a real-time operational view (today's calendar) and a strategic planning tool (next month's capacity). The same underlying data serves two different mental models.

**RELATIONSHIPS** exists separately from BUSINESS because the nature of the guest relationship is fundamentally different from financial transactions. A guest's journey, memories, and care plans are relationship objects. Their invoices and payments are business objects. Mixing them creates confusion about what kind of information you are looking at.

**BUSINESS** holds financial objects because financial data requires specific access controls, audit trails, and mental models separate from the operational and relational domains.

**WORKSPACE** holds configuration objects about the business's structure — how it is organized, who works there, what services are offered, what rooms are available.

**AI** has its own top-level domain because AI intelligence is a distinct mode of engagement with the system — not a feature within scheduling or relationships, but a parallel intelligence layer that observes all domains.

---

## Chapter 4: Domain Architecture

### The 13 Business Domains

#### Domain 1: Relationship Domain

**Responsibility:** Managing every aspect of the guest relationship across their entire lifetime with the business.

**Core entities:** Guest, Journey, Consultation, Formula, Outcome, CareP lan, Memory, Photo, Preference.

**Capabilities:**
- Guest profile management (creation, enrichment, history)
- Visit history and timeline
- Consultation recording and formula documentation
- Care plan creation and tracking
- Before/after photo management
- Guest preference management
- Relationship intelligence (relationship score, health, lifetime value)
- Guest communication history

**Boundaries:** The Relationship Domain owns guest relationship data. Financial data about a guest (invoices, payments) lives in the Revenue Domain but references the Relationship Domain. Appointment data lives in the Scheduling Domain.

**Does not own:** Appointments (Scheduling Domain), Invoices (Revenue Domain), Campaigns (Marketing Domain).

---

#### Domain 2: Scheduling Domain

**Responsibility:** Managing all appointment creation, modification, and execution.

**Core entities:** Appointment, AppointmentService, Slot, Availability, Waitlist, WalkIn, Block.

**Capabilities:**
- Appointment booking (by reception, online, by guest)
- Schedule management (staff calendar, room calendar, resource calendar)
- Availability management (real-time slot availability calculation)
- Walk-in management (real-time slot identification and booking)
- Waitlist management (demand capturing, slot release notification)
- Schedule optimization (gap filling, sequence optimization)
- Multi-service and multi-professional appointment coordination

**Boundaries:** The Scheduling Domain owns appointment lifecycle. Guest data references the Relationship Domain. Payment data references the Revenue Domain.

---

#### Domain 3: Revenue Domain

**Responsibility:** Managing all financial transactions — from invoice creation to payment settlement.

**Core entities:** Invoice, Payment, Discount, Tip, Refund, Settlement, Receipt, Cashier Session.

**Capabilities:**
- Invoice generation (from completed appointments)
- Discount application (manual, membership-based, package-based)
- Payment processing (cash, card, digital, split)
- Tip management (distribution and reporting)
- Refund processing (with approval workflow where required)
- Membership billing and redemption
- Package redemption and balance management
- Gift voucher management
- Daily settlement and reconciliation
- Revenue reporting

---

#### Domain 4: Workspace Domain

**Responsibility:** Managing the business's structure — staff, locations, departments, services, rooms, resources.

**Core entities:** Workspace, Location, Department, Team, Staff, Role, Room, Resource, Service, ServiceCategory.

**Capabilities:**
- Multi-location management
- Staff management (profiles, schedules, roles, permissions)
- Service catalog management (services, categories, durations, pricing)
- Room and resource management
- Department and team organization
- Schedule and availability configuration

---

#### Domain 5: Operations Domain

**Responsibility:** Managing the day-to-day operational execution — check-ins, service tracking, handoffs.

**Core entities:** CheckIn, ServiceExecution, Handoff, OperationalAlert, ShiftSummary.

**Capabilities:**
- Guest check-in processing
- Service execution tracking (start, pause, complete)
- Multi-professional handoffs
- Operational alert management
- Shift open/close procedures
- Real-time operational state management

---

#### Domain 6: Inventory Domain

**Responsibility:** Managing all product inventory — professional products and retail.

**Core entities:** Product, Brand, Supplier, PurchaseOrder, StockLevel, Usage, Adjustment, Waste.

**Capabilities:**
- Product catalog management
- Stock level tracking
- Service consumption tracking (automatic deduction from appointment)
- Retail sales tracking
- Purchase order management
- Supplier management
- Inventory adjustment and write-off
- Low stock alerts and reorder management
- Inventory valuation and reporting

---

#### Domain 7: Marketing Domain

**Responsibility:** Managing all client communication, campaigns, and growth activities.

**Core entities:** Campaign, Audience, Template, AutomationRule, Referral, LoyaltyEvent.

**Capabilities:**
- Audience segmentation (rule-based and AI-powered)
- Campaign creation and scheduling
- Marketing automation (birthday, lapsed, win-back)
- Template management (WhatsApp, SMS, Email, Push)
- Referral program management
- Loyalty program management
- Campaign performance tracking

---

#### Domain 8: AI Domain

**Responsibility:** The intelligence layer that observes all domains and delivers intelligence.

**Core entities:** Signal, Opportunity, PreparedAction, Brief, Prediction, Recommendation, LearningEvent.

**Capabilities:**
- Business signal detection
- Opportunity identification
- Prepared action generation and lifecycle management
- Daily brief generation by role
- Prediction engine (demand, churn, revenue, no-show)
- Recommendation engine (upsell, cross-sell, retention)
- AI conversation interface
- Learning and feedback management

---

#### Domain 9: Communication Domain

**Responsibility:** Managing all outbound and inbound communication channels.

**Core entities:** Message, Conversation, Channel, Template, DeliveryEvent, Preference.

**Capabilities:**
- WhatsApp Business integration
- SMS messaging
- Email communication
- Push notifications
- In-app messaging
- Communication preference management
- Delivery tracking and retry management
- Communication audit log

---

#### Domain 10: Finance Domain

**Responsibility:** Managing financial intelligence and reporting above the transaction level.

**Core entities:** FinancialPeriod, PLStatement, CashFlow, TaxPeriod, PayrollSummary.

**Capabilities:**
- Revenue analytics and reporting
- Cost tracking (product costs, staff costs, overhead allocation)
- Cash flow visibility
- Tax-ready reporting
- Payroll calculation support
- Financial trend analysis

---

#### Domain 11: Knowledge Domain

**Responsibility:** Managing institutional knowledge — SOPs, protocols, training materials, formulas.

**Core entities:** SOP, Protocol, Formula, TrainingMaterial, KnowledgeArticle.

**Capabilities:**
- SOP library management
- Protocol documentation
- Formula library (searchable, linked to guests)
- Training material management
- Knowledge search and retrieval
- AI-powered knowledge retrieval

---

#### Domain 12: Platform Domain

**Responsibility:** Managing the technical platform — authentication, multi-tenancy, integrations, API.

**Core entities:** Workspace, User, Session, Integration, APIKey, Webhook, AuditLog.

**Capabilities:**
- Multi-workspace tenancy management
- Authentication and session management
- Role-based access control
- Integration management (third-party connections)
- API key management
- Webhook management
- Audit log

---

#### Domain 13: Resource Domain

**Responsibility:** Managing non-staff resources — rooms, equipment, consumables.

**Core entities:** Room, Equipment, Consumable, ResourceAvailability, ResourceUsage.

**Capabilities:**
- Room management and scheduling
- Equipment tracking and maintenance
- Consumable inventory
- Resource availability management

---

## Chapter 5: Capability Architecture

### Capability vs Feature vs Screen

A **capability** is a complete business competency: Retention Intelligence, Appointment Booking, Revenue Reporting.

A **feature** is a specific implementation within a capability: At-Risk Guest Alert, Multi-Service Booking, Revenue by Service.

A **screen** is a user interface surface that one or more features appear on.

**Rule:** Never talk about screens or features without first naming the capability they serve. "Where should this button go?" is the wrong question. "Which capability does this action belong to, and how does it surface within that capability?" is the right question.

### The Capability Hierarchy

```
Business Outcome
    ↑
Capability
    ↑ owns
Features
    ↑ surface on
Screens
    ↑ contain
Components
    ↑ composed of
Design Tokens
```

---

## Chapter 6: Entity Architecture

### Core Business Entities

Every entity in AdoreU has:
- A canonical definition
- An owning domain
- A set of relationships to other entities
- A lifecycle with defined states
- An audit history
- AI observability (events that feed the intelligence layer)

#### Guest
**Definition:** A person who has or may have a hospitality relationship with the business.  
**Owner:** Relationship Domain  
**Lifecycle:** Lead → Prospect → First Visit → Returning → VIP → Dormant → Recovered → Churned → Advocate  
**Key relationships:** Appointments (Scheduling), Invoices (Revenue), Journey (Relationship), Memberships (Revenue), Campaigns (Marketing)

#### Appointment
**Definition:** A scheduled service interaction between one or more guests and one or more professionals.  
**Owner:** Scheduling Domain  
**Lifecycle:** Draft → Booked → Confirmed → Arrived → Checked In → In Service → Paused → Completed → Paid → Closed | Cancelled → No Show | Expired  
**Key relationships:** Guest (Relationship), Staff (Workspace), Services (Workspace), Room (Resource), Invoice (Revenue)

#### Invoice
**Definition:** The financial record of services rendered and products sold at a checkout event.  
**Owner:** Revenue Domain  
**Lifecycle:** Draft → Open → Partially Paid → Paid → Refunded | Voided  
**Key relationships:** Appointment (Scheduling), Guest (Relationship), Payments (Revenue), Discounts (Revenue)

#### Staff
**Definition:** A professional or operational employee of the business.  
**Owner:** Workspace Domain  
**Lifecycle:** Candidate → Onboarding → Active → Inactive | Departed  
**Key relationships:** Appointments (Scheduling), Services (Workspace), Location (Workspace), Commission (Revenue)

#### Membership
**Definition:** A recurring contract between a guest and the business providing defined benefits.  
**Owner:** Revenue Domain  
**Lifecycle:** Draft → Active → Frozen → Cancelled → Expired | Renewed  
**Key relationships:** Guest (Relationship), Invoices (Revenue), Benefits (Workspace)

#### Service
**Definition:** A specific treatment or service offering in the business's catalog.  
**Owner:** Workspace Domain  
**Key relationships:** Category (Workspace), Staff Capabilities (Workspace), Duration (Workspace), Pricing (Revenue), Inventory Usage (Inventory)

#### Signal
**Definition:** An AI-detected observation about the business state that may require attention.  
**Owner:** AI Domain  
**Lifecycle:** Detected → Active → Acknowledged → Resolved | Expired  
**Key relationships:** All observed domains

---

## Chapter 7: Product States

### Why States Matter

Every entity in AdoreU has states. Understanding and designing for every state — not just the happy path — is the difference between software that works in a demo and software that works in a real salon.

### Appointment State Machine

```
DRAFT (created but not confirmed)
    ↓ (guest/reception confirms)
BOOKED
    ↓ (reminder sent, guest confirms)
CONFIRMED
    ↓ (guest arrives)
ARRIVED
    ↓ (reception checks in)
CHECKED_IN
    ↓ (professional begins service)
IN_SERVICE
    ↓ (service paused - processing time, etc.)
PAUSED
    ↓ (service resumes)
IN_SERVICE
    ↓ (professional marks complete)
COMPLETED
    ↓ (checkout initiated)
CHECKOUT
    ↓ (payment processed)
PAID
    ↓ (day-end close)
CLOSED

Exception paths:
BOOKED → CANCELLED (by guest or business)
CONFIRMED → NO_SHOW (guest didn't arrive within window)
IN_SERVICE → WALKOUT (guest left before service completion)
BOOKED → EXPIRED (booking window passed without action)
```

### Guest Lifecycle State Machine

```
LEAD (discovered the business, no booking)
    ↓ (books first appointment)
PROSPECT
    ↓ (completes first appointment)
FIRST_VISIT
    ↓ (returns within expected window)
RETURNING
    ↓ (consistent return pattern established, high value)
REGULAR
    ↓ (high spend, high frequency, referrals)
VIP
    → (visit gap exceeds expected cadence)
AT_RISK
    → (gap significantly exceeds cadence, no response)
DORMANT
    → (recovery campaign succeeds)
RECOVERED
    → (no response to recovery attempts)
CHURNED
    → (refers consistently)
ADVOCATE
```

---

## Chapter 8: Product Intelligence Layer

### How Intelligence Threads Through the Product

The intelligence layer is not a separate module — it is embedded in every domain:

**Scheduling Intelligence:**
- Optimal booking sequence to maximize utilization
- No-show probability for each appointment
- Wait time prediction
- Gap identification and fill suggestions

**Relationship Intelligence:**
- Guest risk score
- Lifetime value prediction
- Next visit prediction
- Formula and preference recommendations

**Revenue Intelligence:**
- Daily revenue forecast
- Service performance trend
- Discount impact analysis
- Membership renewal probability

**Inventory Intelligence:**
- Depletion rate by product
- Reorder recommendation timing
- Usage anomaly detection

**Operational Intelligence:**
- Staff performance trend
- Utilization by professional
- Guest satisfaction signals
- Capacity optimization

---

## Chapter 9: Product Constraints

### What AdoreU Does Not Build

Every product has constraints — things it deliberately does not do, not because they are impossible, but because doing them would compromise focus and quality.

**AdoreU does not build:**

**A general accounting system.** AdoreU provides revenue intelligence and financial summaries that sync with accounting software (Xero, QuickBooks). It does not replace accounting software.

**A general HR system.** AdoreU manages staff scheduling, performance, and operational roles. It does not manage employment contracts, leave entitlements, or payroll calculation (it provides payroll data for export).

**A website builder.** AdoreU provides a booking widget that embeds in any website. It does not build websites.

**A generic CRM.** AdoreU manages hospitality relationships. It does not manage sales pipelines, enterprise contracts, or B2B relationships.

**A general inventory management system.** AdoreU manages professional and retail products used in and by the salon. It does not manage general business inventory unrelated to hospitality.

### What AdoreU Exposes for Others to Build

AdoreU will eventually provide APIs and an ecosystem platform (APEX-17) that allows partners to build:
- Vertical extensions (specific industry customizations)
- Integrations (accounting, payroll, payment gateways, booking channels)
- Industry-specific AI models
- Custom reporting and business intelligence

---

## Chapter 10: The Product Governance Framework

### How the Architecture Evolves

The product architecture defined in this document is not frozen — it evolves as the business grows. But evolution must follow governance to prevent architectural drift.

**Before adding a new capability:** Ask — does this belong to an existing domain? If yes, it is a feature within that capability. If no, is a new domain warranted, or should a domain boundary be adjusted?

**Before creating a new entity:** Ask — does this entity already exist under a different name? Duplicate entities create data integrity problems and UX confusion.

**Before adding a navigation item:** Ask — does this belong in an existing domain? Navigation proliferation is one of the most common forms of architectural debt.

**Before introducing a new state:** Ask — is this state genuinely distinct from existing states? State proliferation creates state machine complexity that multiplies testing burden.

---

## Deliverables Achieved

✅ Business Operating System definition and principles  
✅ Complete product map with 13 primary navigation domains  
✅ 13 business domains with responsibilities, entities, capabilities, and boundaries  
✅ Capability vs feature vs screen distinction  
✅ Core entity architecture with lifecycle state machines  
✅ Product intelligence layer threading  
✅ Product constraints (what AdoreU does not build)  
✅ Product governance framework  

---

*This document is the structural architecture of AdoreU. Every new capability, entity, navigation item, and product decision must be evaluated against this architecture before implementation.*
