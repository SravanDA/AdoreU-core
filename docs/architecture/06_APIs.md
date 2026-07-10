# AdoreU Technical Architecture: APIs

This document catalogs the API and Server Action layers of AdoreU. Since AdoreU uses Next.js App Router, traditional REST API endpoints are minimally used in favor of typed Server Actions.

## Traditional APIs (`src/app/api`)
There are minimal traditional endpoints. Typically, these are used for:
- Webhooks (Stripe, external integrations)
- Third-party OAuth callbacks
- Background job processing endpoints (if not running via `worker.ts`)

## Server Actions (`actions/` directories)
Data fetching and mutations are heavily driven by Server Actions, usually wrapped with `next-safe-action` for input validation via `zod`. 

These are grouped by domain:

### `scheduling/actions`
- **Purpose**: Booking appointments, rescheduling, waitlist management.
- **Consumers**: Calendar UI, Guest Booking flow.

### `today/actions`
- **Purpose**: Dismissing/Snoozing tasks, marking missions as complete.
- **Consumers**: Owner/Staff Today Page.

### `intelligence/actions`
- **Purpose**: Interacting with the AI Concierge, approving AI recommendations.
- **Consumers**: Intelligence Page, Smart query bar.

### `catalog/actions` & `catalog/inventory/actions`
- **Purpose**: Creating services, adjusting inventory levels, managing POs.
- **Consumers**: Catalog Settings UI.

### `team/actions`
- **Purpose**: Managing staff hours, shifts, inviting members.
- **Consumers**: Operations/Team UI.

### `guest/actions`
- **Purpose**: CRM updates, updating guest notes.
- **Consumers**: Customer Profile UI.

### `communication/actions`
- **Purpose**: Sending emails, SMS, initiating marketing campaigns.
- **Consumers**: Marketing / Inbox UI.

### `revenue/actions` & `revenue/entitlements/actions`
- **Purpose**: Closing tills, managing tax configurations, processing checkout.
- **Consumers**: POS UI, Close Till UI.

### `platform/workspace/actions` & `platform/identity/actions`
- **Purpose**: Workspace settings, user preferences, PIN verification.
- **Consumers**: Settings Page, Kiosk.

## Validation & Security
- **Authentication**: Checked via `next-safe-action` middleware verifying Supabase session.
- **Validation**: All inputs strictly validated using Zod schemas.
- **Rate Limiting**: Generally handled at the Edge / Vercel layer.

## Missing/Duplicate Endpoints
- *Finding*: Because server actions are collocated with features, some data-fetching logic might be duplicated across different UI components if not properly abstracted into domain services.
