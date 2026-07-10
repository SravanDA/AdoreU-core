# AdoreU Technical Architecture: Feature Inventory

This is a high-level assessment of the implemented feature set based on the domain analysis.

## Core Operations
- [x] **Appointment Scheduling**: Complex calendar, drag-and-drop, conflict resolution. (Completed)
- [x] **Point of Sale (POS)**: Invoicing, tax calculation, checkout workflows. (Completed)
- [x] **Inventory Management**: Stock movements, purchase orders, internal consumption. (Completed)
- [x] **Customer Profiles (CRM)**: Guest timeline, health scoring. (Completed)

## Advanced / Specialized
- [x] **AI Intelligence**: Owner concierge, prepared actions, forecasting. (Completed)
- [x] **Automated Marketing**: Campaign sending, templates. (Completed)
- [x] **Staff Management**: Rosters, shifts, time tracking. (Completed)
- [x] **Analytics & BI**: Metric charts, health snapshots. (Completed)

## Guest Experience
- [x] **Online Booking**: External facing booking pages. (Completed)
- [x] **Kiosk / Check-in**: In-store tablet mode. (Completed)
- [x] **Feedback Collection**: Post-appointment reviews. (Completed)

## Missing / Planned / Unknown
- [ ] **Payroll Processing**: Basic commission is tracked, but full external payroll API integrations (e.g., Gusto) are not heavily evident.
- [ ] **Multi-location (Enterprise) Rollup**: While `workspaceId` isolates data, enterprise-level cross-workspace reporting logic appears limited or in early stages.
