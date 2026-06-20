# **AdoreU API & Application Service Architecture v1**

Status: Draft

Depends On:

* Product Constitution v1  
* Domain Model v1  
* Technical Architecture v1  
* Database Architecture v1

Purpose:

Define how business capabilities are exposed through application services and APIs.

This document governs:

* Service Boundaries  
* Application Services  
* Domain Services  
* Commands  
* Queries  
* API Philosophy  
* Internal Contracts

This document does not define:

* Database Tables  
* UI Components  
* HTTP Endpoints  
* API Payloads

Those belong to implementation documents.

---

# **Service Philosophy**

Traditional software builds APIs around tables.

---

Example

Customer API

Appointment API

Invoice API

---

This creates CRUD systems.

---

AdoreU builds services around business actions.

---

Example

Book Appointment

Check-In Customer

Redeem Package

Renew Membership

Complete Checkout

---

Business workflows come first.

Data structures come second.

---

# **Architecture Layers**

UI Layer

↓

Application Services

↓

Domain Services

↓

Repositories

↓

Database

---

Responsibilities must remain separated.

---

# **UI Layer**

Responsible For

Displaying Data

Collecting Input

User Interaction

Navigation

---

Must Never Contain

Business Rules

Financial Logic

Membership Logic

Checkout Logic

---

UI requests actions.

Services perform actions.

---

# **Application Services**

Purpose

Orchestrate business workflows.

---

Application Services coordinate:

Multiple Domain Services

Multiple Aggregates

External Systems

Events

---

Application Services answer:

What is happening?

---

Examples

AppointmentApplicationService

CheckoutApplicationService

MembershipApplicationService

RelationshipApplicationService

BusinessHealthApplicationService

---

# **Domain Services**

Purpose

Enforce business rules.

---

Domain Services answer:

How should this business process work?

---

Examples

AppointmentDomainService

PackageDomainService

MembershipDomainService

ResourceDomainService

RelationshipHealthService

---

Domain Services should remain pure.

---

No UI

No HTTP

No Infrastructure

---

Only business rules.

---

# **Repository Layer**

Purpose

Persist and retrieve data.

---

Repositories should hide:

SQL

Queries

Database Structure

---

Application Services should never know:

Table Names

Indexes

Database Internals

---

Example

CustomerRepository

AppointmentRepository

InvoiceRepository

MembershipRepository

---

# **Command & Query Philosophy**

AdoreU should separate:

Commands

Queries

---

Commands

Change State

---

Queries

Read State

---

Examples

Book Appointment

Check-In Customer

Renew Membership

Redeem Package

Generate Invoice

---

These are commands.

---

Examples

Get Customer Profile

Get Today's Appointments

Get Business Health

Get Relationship Health

---

These are queries.

---

# **Appointment Service Boundary**

Purpose

Manage operational appointments.

---

Owned Capabilities

Create Appointment

Reschedule Appointment

Cancel Appointment

Check-In

Start Service

Complete Service

Mark No Show

Assign Resource

Assign Staff

---

Appointment Service owns:

Appointment Lifecycle

---

No other service may change appointment status directly.

---

# **Checkout Service Boundary**

Purpose

Manage revenue collection.

---

Owned Capabilities

Generate Invoice

Apply Discount

Redeem Package

Apply Membership

Accept Payment

Finalize Checkout

---

Checkout owns:

Financial Completion

---

# **Customer Service Boundary**

Purpose

Manage customer information.

---

Owned Capabilities

Create Customer

Update Customer

Manage Preferences

Manage Profile

Manage Contact Information

---

Customer Service does not own:

Relationship Health

Business Health

---

# **Relationship Service Boundary**

Purpose

Manage relationship intelligence.

---

Owned Capabilities

Add Memory

Update Memory

Calculate Relationship Health

Generate Relationship Signals

Identify VIPs

Generate Opportunities

---

Relationship Service owns:

Relationship Intelligence

---

# **Membership Service Boundary**

Purpose

Manage memberships.

---

Owned Capabilities

Issue Membership

Renew Membership

Upgrade Membership

Downgrade Membership

Expire Membership

Validate Benefits

Apply Benefits

---

# **Package Service Boundary**

Purpose

Manage package lifecycle.

---

Owned Capabilities

Create Package

Issue Package

Redeem Session

Track Balance

Expire Package

Renew Package

---

# **Inventory Service Boundary**

Purpose

Manage stock lifecycle.

---

Owned Capabilities

Stock Adjustment

Stock Purchase

Stock Consumption

Stock Transfer

Low Stock Detection

---

# **Resource Service Boundary**

Purpose

Manage operational resources.

---

Owned Capabilities

Reserve Resource

Release Resource

Validate Availability

Handle Resource Conflicts

---

# **Team Service Boundary**

Purpose

Manage staff.

---

Owned Capabilities

Create Staff

Assign Role

Assign Availability

Assign Services

Deactivate Staff

---

# **Business Intelligence Service Boundary**

Purpose

Generate business understanding.

---

Owned Capabilities

Business Health

Signals

Revenue Opportunities

Insights

Recommendations

---

Business Intelligence must never modify operational records.

---

It observes.

Interprets.

Recommends.

---

# **Today Service Boundary**

Purpose

Generate Today experiences.

---

Owned Capabilities

Owner Today

Manager Today

Daily Brief

Today's Priority

Signals

Opportunities

---

Today consumes intelligence.

It does not generate intelligence.

---

# **Event Philosophy**

Every meaningful action emits events.

---

Examples

AppointmentCreated

AppointmentCheckedIn

AppointmentCompleted

InvoiceGenerated

PaymentCollected

MembershipRenewed

PackageRedeemed

MemoryAdded

FeedbackSubmitted

---

Events become platform currency.

---

# **Service Communication**

Services communicate through:

Domain Calls

Events

---

Avoid direct coupling.

---

Example

Appointment Completed

↓

Event Created

↓

Checkout Service reacts

↓

Relationship Service reacts

↓

Business Intelligence reacts

---

This enables future scalability.

---

# **API Philosophy**

Internal APIs First.

---

Consumers

Web Application

Mobile Application

Future Integrations

---

APIs expose capabilities.

Not tables.

---

Bad

POST /customer

---

Better

POST /customers/create

---

Ideal

POST /appointments/book

POST /appointments/check-in

POST /checkout/finalize

POST /memberships/renew

---

APIs should represent business language.

---

# **Validation Philosophy**

Validation exists in:

Application Services

Domain Services

---

Never trust UI validation.

---

Every command must validate:

Workspace

Role

Permissions

Business Rules

Ownership

---

# **Error Philosophy**

Errors should be:

Business Meaningful

---

Bad

Database Error

---

Good

Selected staff is unavailable.

---

Good

Package has no remaining sessions.

---

Good

Membership expired 12 days ago.

---

# **Future External API**

Not part of v1.

---

When introduced:

External APIs should expose capabilities.

Not database structures.

---

# **Explicitly Prohibited**

Business Logic In Controllers

---

Business Logic In Components

---

Direct Database Access From UI

---

Cross-Service Database Access

---

CRUD-Only APIs

---

Services Modifying Each Other's Aggregates

---

# **Architecture Test**

Can a developer understand where business rules live?

---

Can new features be added without breaking existing services?

---

Can intelligence evolve independently from operations?

---

Can the application speak business language instead of technical language?

---

If yes,

the application service architecture has succeeded.

