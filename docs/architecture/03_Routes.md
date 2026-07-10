# AdoreU Technical Architecture: Routes

This document outlines all currently implemented Next.js routes within the AdoreU application, along with their general purpose and expected workflow.

## Public / Guest Routes

### `/` (Root)
- **Purpose**: Landing page / Home.
- **Status**: Finished/Active.

### `/login`
- **Purpose**: Authentication entry point.
- **Status**: Finished.
- **Expected Workflow**: User provides credentials -> Supabase Auth -> Redirected to Platform/Workspace.

### `/signup`
- **Purpose**: New user registration.
- **Status**: Active.
- **Expected Workflow**: User enters details -> Workspace/Profile created -> Redirected to Onboarding.

### `/booking/[workspaceSlug]`
- **Purpose**: Public-facing booking page for customers to book appointments at a specific salon/workspace.
- **Status**: Active.

### `/kiosk`
- **Purpose**: In-store kiosk mode for self-check-in.
- **Status**: Active.

### `/feedback/[id]`
- **Purpose**: Link for customers to leave feedback on past appointments.
- **Status**: Active.

## Onboarding Routes

### `/onboarding/magic`
- **Purpose**: Automated "magic" setup for new workspaces.
- **Status**: Active.

### `/onboarding/discovery`
- **Purpose**: Questionnaire/discovery flow for setting up workspace preferences.
- **Status**: Active.

## Auth Routes

### `/(auth)/invite/[token]`
- **Purpose**: Handles accepting team invitations to a workspace.
- **Status**: Active.

## Platform / Internal Routes (Requires Auth)

### `/(platform)/today`
- **Purpose**: The main dashboard/overview for the current day's operations (appointments, tasks).
- **Status**: Active.

### `/(platform)/owner/today`
- **Purpose**: An owner-specific view of the day's metrics and high-level operations.
- **Status**: Active.

### `/(platform)/calendar`
- **Purpose**: Core scheduling interface (drag-and-drop calendar).
- **Status**: Finished/Active.
- **Components**: Heavy use of `@dnd-kit`, full calendar grids.

### `/(platform)/customers` & `/(platform)/customers/[id]`
- **Purpose**: CRM listing and detailed customer profiles.
- **Status**: Active.

### `/(platform)/sales`
- **Purpose**: Point of Sale (POS) and sales transactions.
- **Status**: Active.

### `/(platform)/catalog`
- **Purpose**: Management of services, products, and inventory.
- **Status**: Active.

### `/(platform)/intelligence`
- **Purpose**: AI-driven insights and AI companion interaction.
- **Status**: Active.
- **Expected Workflow**: Gemini integration for conversational insights.

### `/(platform)/operations` & `/(platform)/operations/team/[id]`
- **Purpose**: Staff management, shifts, performance.
- **Status**: Active.

### `/(platform)/workspace` & `/(platform)/workspace/revenue/close`
- **Purpose**: Workspace administration, till closure, cash reconciliation.
- **Status**: Active.

### `/(platform)/insights`
- **Purpose**: Analytics, reports, and BI dashboards.
- **Status**: Active.

### `/(platform)/growth`
- **Purpose**: Marketing campaigns, audience management.
- **Status**: Active.

### `/(platform)/settings`
- **Purpose**: General workspace and user settings.
- **Status**: Active.

## Admin / Debug Routes

### `/workspace/admin/simulation`
- **Purpose**: Internal tool for simulating scenarios or testing features.
- **Status**: Prototype/Internal.

---
*Note: Due to the read-only constraint of this audit, detailed tracking of every single component inside these routes was mapped at a high level. Component trees vary by domain.*
