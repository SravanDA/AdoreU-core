# Smart Booking — Real-Time Availability Booking

## Problem

AdoreU's current public booking page (`/booking/[workspaceSlug]`) uses plain HTML date/time inputs with zero awareness of actual staff availability. Customers can book at 3 AM when nobody's working, two customers can book the same slot, and there's no visual feedback about what's actually open. This makes the booking page unusable for real salons.

## Solution

Replace the current booking page with a 4-step, staff-first booking flow that computes real-time availability from staff schedules and existing appointments, supports multi-service stacking, and uses the existing AdoreU dark theme.

## Flow

### Step 1: Pick Your Stylist

- Horizontal scroll of staff cards
- Each card shows: staff photo (or initials avatar), name
- Tapping a card highlights it and reveals Step 2
- Data source: `teamMembers` where `status = "active"` (already fetched by `getPublicWorkspaceDetailsAction`)

### Step 2: Pick Your Services

- Service list grouped by category (existing `categories` data structure)
- Each service row shows: name, duration (e.g., "45 min"), price
- Tapping a service toggles it (add/remove from cart)
- Floating cart bar at page bottom shows: number of services selected, total duration, total price, "Continue" button
- Cart bar is sticky and only appears once ≥1 service is selected
- "Continue" button advances to Step 3

### Step 3: Pick a Time

- **Day strip**: Horizontal scroll of date pills showing the next 14 days. Today is pre-selected. Each pill shows day name + date number (e.g., "Tue 15"). Past days are not shown.
- **Time slot grid**: Below the day strip. Shows available time slots for the selected stylist on the selected date. Each slot is a pill/chip showing the time (e.g., "10:00 AM", "10:15 AM").
- Slots are computed by calling `availabilityEngine.getAvailableSlots()` with `durationMinutes` = sum of all selected service durations. Only slots where the entire stacked duration fits within the stylist's shift are shown.
- For today, past times are hidden.
- If no slots are available for a date, show "No availability" message.
- Tapping a slot highlights it and enables the "Continue" button.

### Step 4: Your Details & Confirm

- **Left side**: Form fields — Name (required), Phone (required), Notes (optional, placeholder: "Any special requests?")
- **Right side / below on mobile**: Summary card showing:
  - Stylist name + photo
  - List of selected services with individual prices
  - Date + time
  - Total duration
  - Total price
- "Confirm Booking" button
- On submit: calls `createPublicAppointmentAction` with multi-service data

### Success State

- Full-screen success view with animated checkmark
- "You're all set" heading
- Appointment details summary (date, time, stylist, services)
- Salon name

## Architecture

### No schema changes required

All data already exists:
- `StaffSchedule` — staff shift times per date
- `Appointment` + `AppointmentService` — existing bookings
- `Service` + `ServiceCategory` — service catalog
- `TeamMember` — staff profiles
- `Customer` — customer records (created on first booking)

### Server Actions (public, no auth)

#### `getAvailableSlotsAction(workspaceId, staffId, date, totalDurationMinutes)` [NEW]

Thin wrapper around the existing `availabilityEngine.getAvailableSlots()`. Filters to the specific staff member and returns an array of available time strings (e.g., `["09:00", "09:15", "09:30", ...]`).

#### `getPublicWorkspaceDetailsAction(slug)` [MODIFY]

Already exists. Add staff `avatarUrl` to the returned data if available (currently only returns `id` and `name`).

#### `createPublicAppointmentAction(input)` [MODIFY]

Currently accepts a single `serviceId`. Modify to accept `serviceIds: string[]` (array). Create one `AppointmentService` row per service. Calculate total duration as the sum of all service durations.

### Client Component

#### `BookingClient.tsx` [REWRITE]

Complete rewrite of the existing component. Single file, 4-step state machine driven by `useState`. No additional dependencies beyond what's already installed.

State: `step: "stylist" | "services" | "time" | "details" | "success"`

Fetches slots via `getAvailableSlotsAction` when the user selects a date in Step 3 (client-side fetch with `useTransition`).

### Styling

- Uses existing AdoreU design tokens: `bg-adu-background`, `bg-adu-surface`, `text-adu-text`, `border-adu-border`, etc.
- Rounded corners matching existing components (`rounded-[20px]` for cards, `rounded-full` for pills)
- No new CSS. No Tailwind changes. No new dependencies.

## Error Handling

- Network errors during slot fetch: show "Couldn't load availability. Please try again." with a retry button.
- Booking submission failure: toast error via `sonner` (already installed).
- Empty states: "No availability on this date" when no slots exist.

## Scope Boundaries

**In scope:**
- Real-time slot computation from existing availability engine
- Multi-service stacking (total duration calculation)
- Staff-first selection flow
- Customer info collection (name, phone, notes)
- Creating appointment with multi-service support

**Out of scope (future work):**
- Payment/deposit collection
- Automated SMS confirmation
- Waitlist for fully booked slots
- Embeddable widget for external websites
- Staff photos (uses initials avatar if no `avatarUrl`)
