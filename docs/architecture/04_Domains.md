# AdoreU Technical Architecture: Domains

This document catalogs every business domain mapped out in `src/domains`, their purpose, and their general responsibilities. AdoreU employs a Vertical Slice Architecture where each of these folders contains its own UI components, services, and queries.

## 1. `today`
- **Purpose**: Drives the daily operational dashboard ("Today Page").
- **Folder**: `src/domains/today`
- **Business Logic**: Aggregates data from scheduling, sales, and intelligence to give a unified view of what needs attention right now (e.g., upcoming appointments, tasks, metrics).
- **Sub-domains**: Owner today view, staff today view, mission zones.

## 2. `scheduling`
- **Purpose**: Core appointment booking and calendar management.
- **Folder**: `src/domains/scheduling`
- **Business Logic**: Handles time slots, resource allocation (staff/rooms), drag-and-drop rescheduling, and waitlist management.

## 3. `sales`
- **Purpose**: Point of Sale, checkouts, and transactional logic.
- **Folder**: `src/domains/sales`
- **Business Logic**: Invoice generation, payment processing, tips, refunds, and cart management.

## 4. `customers`
- **Purpose**: CRM (Customer Relationship Management).
- **Folder**: `src/domains/customers`
- **Business Logic**: Customer profiles, history, notes, retention metrics, and segments.

## 5. `catalog`
- **Purpose**: Management of what the business sells (Services & Products).
- **Folder**: `src/domains/catalog`
- **Business Logic**: Service categories, pricing formulas, modifiers, and retail products.

## 6. `inventory`
- **Purpose**: Stock control and supplier management.
- **Folder**: `src/domains/inventory`
- **Business Logic**: Stock movements, purchase orders, audits, and internal consumption.

## 7. `team` (Operations)
- **Purpose**: Staff management and human resources.
- **Folder**: `src/domains/team`
- **Business Logic**: Working hours, shifts, time-off, commissions, and staff performance metrics.

## 8. `intelligence`
- **Purpose**: AI and Business Intelligence.
- **Folder**: `src/domains/intelligence`
- **Business Logic**: Owner intelligence services, automated recommendations, and generative insights using AI.

## 9. `revenue`
- **Purpose**: Financial tracking beyond single sales.
- **Folder**: `src/domains/revenue`
- **Business Logic**: Till shifts, cash reconciliation, daily settlements, and ledgers.

## 10. `marketing`
- **Purpose**: Growth and customer outreach.
- **Folder**: `src/domains/marketing`
- **Business Logic**: Campaigns, promotions, audiences, and customer retention workflows.

## 11. `automation`
- **Purpose**: System triggers and background workflows.
- **Folder**: `src/domains/automation`
- **Business Logic**: Rule-based actions, background policies, and event-driven reactions.

## 12. `communication`
- **Purpose**: Omnichannel messaging.
- **Folder**: `src/domains/communication`
- **Business Logic**: Inbox, SMS/Email notifications, and automated reminders.

## 13. `guest`
- **Purpose**: Public-facing or external client interfaces.
- **Folder**: `src/domains/guest`
- **Business Logic**: Online booking flows, customer feedback forms, and kiosk experiences.

---
*Note: This structure successfully segregates business rules and UI, meaning any API or page can import precisely the slice of the business it needs to operate.*
