# APEX-06: Experience Design System & UX Architecture

**Classification:** Canonical Source of Truth — UX Foundation  
**Target Audience:** UX Designers, Product Managers, Frontend Engineers  
**Scope:** Complete UX architecture — principles, patterns, navigation, page structures, information hierarchy  
**Prerequisites:** APEX-01, APEX-02, APEX-03, APEX-04, APEX-05

---

## Executive Summary

The experience design system is the bridge between the mental models in APEX-03 and the visual/interaction design in APEX-07 and APEX-08. It defines the structural and behavioral architecture of every AdoreU experience — not what things look like, but how they are organized, how they behave, and how they connect.

Every page, pattern, navigation structure, modal, sheet, table, form, card, and empty state must be designed from this system. Nothing should be designed from scratch. Everything should be composed from these building blocks.

---

## Chapter 1: Experience Principles

### Principle 1: Clarity Over Completeness

Never show everything available. Show what is needed for the current context. The temptation to surface every feature, every metric, every option in every view must be resisted. Clarity over completeness, every time.

### Principle 2: Actions Before Information

Information exists to enable decisions. Decisions enable actions. Lead with the action. Support it with the information needed to make it confidently. Never lead with information and leave the user to figure out what to do with it.

### Principle 3: Fast Before Feature-Rich

A slow experience is a bad experience, regardless of feature depth. Every interaction must feel instantaneous. Perceived performance matters as much as actual performance. Skeleton states, optimistic updates, and streaming results must be designed into every data-heavy interaction.

### Principle 4: Hospitality Tone in Every String

Every label, error message, empty state, tooltip, confirmation dialog, and notification must be written in the voice of a warm, competent hospitality professional — not a software error log.

**Wrong:** "Error: No appointments found for selected date range."  
**Right:** "No appointments yet for this period. You can add one from the schedule."

### Principle 5: Mobile-First Operational Views

Professional and reception views are operated on tablets and mobile devices in active environments. Desktop is for owners and managers doing analytical work. Every design must be evaluated first for touch usability, then enhanced for keyboard+mouse.

### Principle 6: Consistency as a Feature

The most underrated feature in enterprise software is consistency. When every table works the same way, every modal dismisses the same way, every form validates the same way — users spend cognitive energy on their business, not on learning the software. Consistency is a feature.

---

## Chapter 2: Page Architecture

### The Five Page Types

Every page in AdoreU is one of five types:

**Type 1: Dashboard Pages**  
Present synthesized business state. Not a collection of widgets — a curated answer to a specific question.  
Examples: Today (Owner), Today (Reception), Business Overview  
Characteristics: High information density, KPI focus, action shortcuts, AI signal integration

**Type 2: List Pages**  
Present collections of entities with search, filter, sort, and bulk actions.  
Examples: Guest List, Appointments, Invoice List  
Characteristics: Efficient scanning, filter panels, sortable columns, inline actions, bulk selection

**Type 3: Detail Pages**  
Present a single entity with full context, history, and actions.  
Examples: Guest Profile, Appointment Detail, Staff Profile  
Characteristics: Entity header, tab navigation for sub-sections, action panel, history timeline

**Type 4: Workflow Pages**  
Guide users through a multi-step process.  
Examples: New Booking, Checkout, Membership Setup  
Characteristics: Step indicator, progress persistence, back/forward navigation, review step, confirmation

**Type 5: Settings Pages**  
Configure business parameters.  
Examples: Business Settings, Service Catalog, Staff Management  
Characteristics: Section navigation, form-based editing, change preview, save confirmation

### Page Anatomy

Every page shares the same structural anatomy:

```
┌─────────────────────────────────────────────────────────┐
│ GLOBAL NAV (Sidebar — always present, collapsible)      │
├─────────────────────────────────────────────────────────┤
│ PAGE HEADER                                             │
│ Title | Breadcrumbs | Primary Action | Secondary Actions │
├─────────────────────────────────────────────────────────┤
│ CONTEXT BAR (optional)                                  │
│ Filters | Search | View toggles | Period selectors       │
├─────────────────────────────────────────────────────────┤
│                                                         │
│ PAGE CONTENT                                            │
│ (Type-specific: dashboard cards / list / detail / form) │
│                                                         │
├─────────────────────────────────────────────────────────┤
│ NOTIFICATION / ALERT BAR (conditional)                  │
│ Active signals, action prompts                          │
└─────────────────────────────────────────────────────────┘
```

---

## Chapter 3: Navigation Architecture

### Primary Navigation (Sidebar)

The sidebar is the spine of AdoreU. It is always present (collapsed or expanded), always consistent, and always reflects the complete domain structure.

**Structure:**
```
[Workspace Switcher]
[Location Selector]
────────────────────
TODAY              ●  (live indicator if active alerts)
SCHEDULE
RELATIONSHIPS
BUSINESS
────────────────────
AI                 ✦  (AI badge)
MARKETING
INVENTORY
REPORTS
────────────────────
WORKSPACE
SETTINGS
────────────────────
[Search]           ⌘K
[Notifications]    🔔
[User Menu]        👤
```

**Sidebar behavior:**
- Default state: expanded with icons + labels
- Collapsed state: icons only (hover reveals label tooltip)
- Mobile: collapsed by default, swipe or tap to expand
- Active state: highlighted with colored left indicator
- Notification indicators: badge count on domains with active alerts

**Role-based sidebar visibility:**

| Domain | Owner | Manager | Reception | Professional | Cashier |
|--------|-------|---------|-----------|--------------|---------|
| Today | ✓ | ✓ | ✓ | ✓ | ✓ |
| Schedule | ✓ | ✓ | ✓ | ✓ (own) | — |
| Relationships | ✓ | ✓ | ✓ | ✓ (limited) | — |
| Business | ✓ | ✓ | ✓ | — | ✓ |
| AI | ✓ | ✓ | — | — | — |
| Marketing | ✓ | ✓ | — | — | — |
| Inventory | ✓ | ✓ | — | — | — |
| Reports | ✓ | ✓ | — | — | — |
| Workspace | ✓ | ✓ | — | — | — |
| Settings | ✓ | limited | limited | limited | — |

### Secondary Navigation

Within each domain, secondary navigation appears as:

**Horizontal tabs** (for domains with distinct sub-sections):
- Schedule: Calendar | Staff View | Waitlist | Availability
- Relationships: Guests | Journeys | Consultations | Care Plans
- Business: Invoices | Payments | Memberships | Packages | Gift Vouchers

**Vertical sub-nav** (for settings-style domains with many categories):
- Settings: Business | Locations | Services | Staff | Payments | Notifications | AI | Integrations | Security | Billing

### Context Navigation

Context navigation appears within detail pages to navigate between sub-sections of an entity:

**Guest Profile context nav:**
- Overview | Appointments | Invoices | Memberships | Packages | Consultations | Photos | Notes

**Appointment Detail context nav:**
- Details | Services | Timeline | Payments | Communications

### Global Navigation Elements

**Command Palette (⌘K):**  
Available from any screen. Types: navigation ("go to schedule"), action ("create booking"), search ("find Emma Williams"), AI query ("who hasn't been in 3 months?").

**Global Search:**  
Full-text search across guests, appointments, invoices, staff, services. Results grouped by entity type. Recent searches persisted.

**Notification Center:**  
Sliding panel (not a separate page). Grouped by: Urgent / Today / This Week / Resolved. Each notification links directly to the relevant entity.

---

## Chapter 4: Information Hierarchy Design

### The Scanning Pattern

Users scan before they read. Information must be designed for scanning with clear visual hierarchy:

**Level 1 (Headline):** The most important thing on this screen — what demands attention.  
**Level 2 (Supporting):** Context that helps interpret or act on the headline.  
**Level 3 (Detail):** Information available on demand.

### Card Information Hierarchy

Every card in AdoreU follows the same hierarchy:
```
[STATUS INDICATOR]  [PRIMARY LABEL]     [PRIMARY VALUE/ACTION]
                    [SECONDARY LABEL]   [SECONDARY VALUE]
                    [TERTIARY INFO]     [CONTEXTUAL ACTION]
```

**Example — Appointment Card:**
```
● IN SERVICE    Sarah Mitchell         [View Details]
                Cut + Colour — Emma
                Started 10:15 · Est. 12:00
```

### Table Information Hierarchy

Tables in AdoreU follow the principle: the most important column is the leftmost one, and importance decreases rightward.

**Guest List table column order:**
1. Name (most important — what you're looking at)
2. Status (what is their current state)
3. Last Visit (when did they last come)
4. Lifetime Value (how valuable are they)
5. Next Appointment (is there future booked?)
6. Actions (what can you do)

---

## Chapter 5: Interaction Patterns

### 5.1 Optimistic UI

For any action that is nearly guaranteed to succeed (creating an appointment, marking a service complete, applying a discount), the UI should update immediately without waiting for server confirmation. If the server responds with an error, gracefully roll back with a clear message.

Optimistic UI removes perceived latency. An action that feels instant is an action users are more likely to take.

### 5.2 Inline Editing

Wherever possible, edit data inline without navigating to a dedicated edit view. This is particularly important for frequently modified fields:
- Guest notes
- Appointment service adjustments
- Formula quick-edits
- Staff schedule blocks

Inline edit pattern:
1. Hover/tap shows edit affordance
2. Click/tap activates edit mode
3. Esc or click outside cancels
4. Enter or explicit save confirms
5. Optimistic update shown immediately

### 5.3 Keyboard Navigation

AdoreU is designed to be fully navigable without a mouse. Every interactive element must be reachable and operable via keyboard. Tab order must follow visual reading order. Focus must be clearly visible.

Critical keyboard shortcuts:
- `⌘K` — Command palette
- `⌘N` — New booking (context-aware)
- `⌘F` — Search
- `Escape` — Close modal/sheet/panel
- `↑↓` — List navigation
- `Enter` — Select/confirm

### 5.4 Drag and Drop

Drag and drop is supported in the schedule calendar for appointment rescheduling. Rules:
- Only available appointments can be dragged (not completed or paid)
- Valid drop targets are highlighted in real-time
- Invalid drop targets are visually suppressed
- Dropping triggers a confirmation if the move will affect other appointments
- Undo available for 30 seconds after drop

---

## Chapter 6: Forms

### Form Design Principles

1. **One question at a time in workflows.** In multi-step workflows, each step should ask for only the information needed for that step. Do not front-load forms with every possible field.

2. **Smart defaults always.** Pre-fill every field where a reasonable default exists. The guest's preferred professional. The most commonly booked service duration. The standard pricing.

3. **Inline validation.** Validate as the user types/selects, not on submission. Show success states (green checkmark) as well as error states.

4. **Clear error messages.** Error messages explain what went wrong and how to fix it. Never "Invalid input." Always "This phone number is already linked to another guest. [View guest]."

5. **Progress for long forms.** Any form with more than 4 steps shows a progress indicator. Any form that takes more than 2 minutes shows auto-save state.

### Standard Field Types

**Text Input:** Label above field, placeholder text (not used as label replacement), helper text below, error text below helper.

**Select/Dropdown:** Searchable for lists > 7 items. Grouped for complex taxonomies (service categories). Never more than 3 levels of nesting.

**Date/Time Picker:** Calendar picker for dates. Time picker with 15-minute increments by default (configurable). Always shows selected value in human-readable format.

**Phone Number:** Auto-formatted as user types. Country code selection. Validation for format (not just presence).

**Currency:** Right-aligned numbers. Correct decimal handling. Business currency symbol pre-populated.

**Toggle/Switch:** Binary choices. Immediate effect (not requiring save). Clear label describing the active state.

---

## Chapter 7: Modals & Sheets

### When to Use Each

**Modal Dialogs:**  
Use for: confirmations, simple data entry (< 3 fields), decisions with clear binary options.  
Do not use for: complex workflows, full entity views, nested modals.  
Size: Small (400px) for confirmations, Medium (560px) for simple forms.  
Dismiss: Background click, Escape key, explicit close button.

**Side Sheets (Right Panel):**  
Use for: viewing/editing an entity without leaving the current page, contextual detail views, quick actions.  
Width: 480px (standard), 640px (wide for complex entities).  
Dismiss: Escape key, explicit close button, clicking outside.  
Note: Multiple side sheets should not stack. A new side sheet replaces the current one.

**Bottom Sheets (Mobile):**  
Use on mobile for: any action that would be a side sheet on desktop.  
Behavior: Swipe down to dismiss. Handle visible at top.

**Full-Screen Overlays:**  
Use for: complex multi-step workflows that require full attention (checkout, consultation recording, bulk operations).  
Dismiss: Only via explicit close or workflow completion. Background click does not dismiss.

### Modal Stack Rules

Maximum modal depth: 2 levels. A modal may open a confirmation dialog. A confirmation dialog may not open another modal. If a workflow requires depth > 2, it should be refactored as a full-screen overlay.

---

## Chapter 8: Tables

### Table Design Standards

Every table in AdoreU follows these standards:

**Column headers:** Bold, sortable by click. Sort direction indicated by arrow. Default sort specified per entity type.

**Row density:** Three modes available (compact / standard / comfortable). Standard is default. User preference persisted.

**Row actions:** Hover to reveal inline actions (View, Edit, Delete). Primary action on row click = View detail.

**Bulk actions:** Checkbox column appears on hover when bulk actions are available. Selection count shown in top bar when selected. Bulk action buttons appear in top bar when items are selected.

**Empty state:** Never show an empty table without explanation and next action. "No guests found" is wrong. "You haven't added any guests yet. Start by creating a guest profile." is right.

**Loading state:** Skeleton rows shown during data load. Never a spinning loader over a blank table.

**Pagination vs. Infinite Scroll:**  
- Use pagination for: reports, invoice lists, transactional data where position matters
- Use infinite scroll for: guest lists, appointment histories where discovery is the goal

---

## Chapter 9: Empty States

### Empty States as Onboarding

Empty states are the most undervalued touchpoint in enterprise software. A user who arrives at an empty page and sees nothing learns nothing and receives no help. A user who arrives at an empty state with clear context, visual support, and an obvious next action is guided forward.

**Every empty state must include:**
1. A clear, concise explanation of why this is empty
2. What the user can do to populate it
3. A primary action (if applicable)
4. Optional: an illustration that reinforces the context

**Empty state writing rules:**
- Write in second person: "You haven't..."
- Explain what this section does before explaining how to populate it
- Never use error language for an empty state that is not an error

**Example — Empty Guest List:**  
Not: "No guests found."  
Yes: "Your guest list is ready for your first client. Add a guest manually or import from your existing system to get started. [Add Guest] [Import Guests]"

**Example — Empty AI Signals:**  
Not: "No signals detected."  
Yes: "AdoreU is still learning your business patterns. Signals will appear here as your team builds history — usually within the first 2-3 weeks of consistent use."

---

## Chapter 10: Loading States

### Principles of Loading Design

1. **Never show a blank screen.** There is always something to show: skeleton state, previous data, partial data.

2. **Skeleton states, not spinners.** Skeleton states communicate the shape of what is coming, reducing perceived wait time.

3. **Stream content as it arrives.** Where data can be loaded incrementally, show it incrementally. Don't wait for everything before showing anything.

4. **Loading is not an excuse for slowness.** Loading states exist for genuinely necessary waits. They are not a cover for unnecessary latency.

### Skeleton State Design

Skeleton states mirror the exact layout of the content they represent. A 3-card dashboard shows 3 skeleton cards. A 10-row table shows 10 skeleton rows. The geometry is correct even if the content is unknown.

---

## Chapter 11: Notification & Alert Design

### Alert Types

**Critical (Red):** Requires immediate action. Cannot be dismissed without resolving. Example: "Payment terminal offline. Guests cannot complete payment."

**Warning (Amber):** Requires attention soon. Dismissible but will reappear. Example: "3 appointments have no confirmation from guests."

**Informational (Blue):** Useful context. Dismissible. Example: "Your busiest day next week is Saturday — you're at 95% capacity."

**Success (Green):** Confirmation of completed action. Auto-dismisses after 4 seconds. Example: "Payment of $245 processed successfully."

### Notification Placement

**Page-level alerts:** Appear below the page header. Full-width. Remain visible until dismissed or resolved.

**Toast notifications:** Bottom-right corner. Stack if multiple. Auto-dismiss (success: 4s, info: 6s). Warnings and errors persist until dismissed.

**Inline validation:** Appear directly below the relevant field. Do not use toasts for form validation errors.

**Badge indicators:** On sidebar nav items when there are active alerts in that domain.

---

## Chapter 12: Responsive Design

### Breakpoints

```
Mobile:       320px — 767px    (Phone)
Tablet:       768px — 1023px   (Tablet portrait/landscape)
Desktop:      1024px — 1439px  (Standard desktop)
Wide:         1440px+          (Large monitor / external display)
```

### Layout Rules by Breakpoint

**Mobile (Reception, Professional primary):**
- Sidebar collapses to bottom navigation bar (Today, Schedule, Guests, More)
- Content fills full width
- Modals become full-screen sheets
- Side sheets become bottom sheets
- Tables become card lists
- Actions become floating action buttons

**Tablet (Primary operational device):**
- Sidebar collapses to icon-only (expand on tap)
- Two-column layouts where appropriate
- Side sheets slide over content (not push)
- Calendar view shows day or week (not month by default)

**Desktop (Owner, manager, analytical work):**
- Full sidebar visible
- Three-column layouts for entities with rich context
- Side sheets push content or overlay (user preference)
- Full calendar month/week view
- Data-dense tables

**Wide (Power user view):**
- Content max-width respected (no infinite stretching)
- Multi-panel layouts available
- Dashboard shows more cards simultaneously

---

## Chapter 13: Accessibility Standards

### WCAG 2.1 AA Compliance (Minimum)

**Color contrast:** All text must meet 4.5:1 contrast ratio. Large text (18px+ bold, 24px+ normal) must meet 3:1. Interactive elements must meet 3:1 for non-text contrast.

**Focus management:** Focus must be visible at all times. Focus ring must meet 3:1 contrast against background. Focus must be trapped within modals when open.

**Touch targets:** Minimum 44×44px touch target. No touch targets within 8px of another touch target.

**Screen readers:** All interactive elements have descriptive aria labels. Dynamic content changes are announced. Loading states are communicated.

**Keyboard navigation:** Tab order follows visual order. All interactive elements reachable. Keyboard shortcuts documented and consistent.

**Motion:** All animations can be disabled via `prefers-reduced-motion` media query. Parallax effects, background animations, and transitions disable gracefully.

---

## UX Architecture Deliverables

✅ Six core experience principles  
✅ Five page type architecture (Dashboard, List, Detail, Workflow, Settings)  
✅ Standard page anatomy applicable to all pages  
✅ Complete navigation architecture (primary, secondary, context, global)  
✅ Role-based sidebar visibility matrix  
✅ Information hierarchy design (scanning patterns, card hierarchy, table column ordering)  
✅ Core interaction patterns (optimistic UI, inline editing, keyboard navigation, drag-and-drop)  
✅ Form design standards and field type specifications  
✅ Modal/sheet/overlay usage rules and stack depth limits  
✅ Table design standards (density, bulk actions, empty states, pagination rules)  
✅ Empty state design philosophy and writing rules  
✅ Loading state design (skeleton states, streaming)  
✅ Alert and notification system (4 types, placement rules)  
✅ Responsive design (breakpoints, layout rules per device class)  
✅ WCAG 2.1 AA accessibility standards  

---

*This document is the UX architecture of AdoreU. Every screen, pattern, and interaction must be derived from the principles and systems defined here.*
