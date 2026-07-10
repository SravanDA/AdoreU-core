# AdoreU Technical Architecture: Workflows

This document outlines the core end-to-end workflows of the AdoreU platform.

## 1. The Customer Journey
1. **Start**: Customer interacts with the online booking widget (`guest` domain) or calls the salon.
2. **Middle**: Appointment is created in `scheduling` domain. 
   - **Events Fired**: `AppointmentCreated` event.
   - **Automation**: Triggers an SMS confirmation via `communication`.
3. **End**: Customer arrives, completes service, pays, and leaves. 
   - **Post-event**: Timeline (`guest` domain) is updated.

## 2. Appointment Booking & Check-in
1. **Start**: Staff selects a time slot on the Calendar (`/(platform)/calendar`).
2. **Middle**: `appointment.service.ts` verifies staff capacity and resource availability.
3. **End**: Staff marks the customer as "Arrived" or "Checked In". The status updates via Server Action and optimistically updates via React Query. The `today-pulse` service detects the change and updates the Owner's live dashboard.

## 3. Service Checkout & Payment
1. **Start**: Staff initiates checkout from the Calendar or POS (`/(platform)/sales`).
2. **Middle**: The POS cart loads services from the appointment. Products can be added. 
   - **Inventory**: Deducts physical product stock (`inventory.service.ts`).
   - **Validation**: Checks for active memberships/packages.
3. **End**: Payment is taken (e.g., Stripe integration or cash). `checkout.repository.ts` generates an `Invoice` and `Payment` record.

## 4. Today / Intelligence Brief
1. **Start**: Owner logs in and views `/(platform)/owner/today`.
2. **Middle**: `today-orchestrator.service.ts` pulls live sales data, upcoming shifts, and queries the `intelligence-pipeline.service.ts` for AI insights.
3. **End**: The UI renders a prioritized list of actionable items (e.g., "Guest X is a churn risk", "Inventory Y is low"). The owner can approve AI-generated actions directly from this feed.

## Missing/Incomplete Workflows
- The exact implementation of payment gateway webhooks (e.g., handling asynchronous Stripe failures) is not strictly visible in the high-level domain sweep and requires deeper inspection.
