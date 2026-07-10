# APEX-09: Design System Component Library & UI Foundation

**Classification:** Canonical Source of Truth — Component Library  
**Target Audience:** Frontend Engineers, UI Designers  
**Scope:** Complete component specification — anatomy, variants, states, behavior, accessibility, usage rules  
**Prerequisites:** APEX-01 through APEX-08

---

## Executive Summary

The component library is the physical implementation of every principle in APEX-07 (visual) and APEX-08 (interaction). Every button, card, table, form, modal, calendar component, and AI widget is defined here with complete specifications: anatomy, variants, states, accessibility, responsive behavior, usage rules, and anti-patterns.

No component should ever be designed or built outside this library. If a new need arises that cannot be served by an existing component or a composition of components, a new component must be formally defined in this document before it is built.

---

## Chapter 1: Design System Philosophy

### The Component Contract

Every component in AdoreU makes three promises:

1. **Visual consistency:** The component looks the same in every context where it appears.
2. **Behavioral consistency:** The component behaves the same in every context.
3. **Semantic clarity:** The component communicates the same meaning in every context.

Breaking any of these promises creates UX debt that compounds over time.

### Composition Over Creation

Before creating a new component, ask: can this need be served by composing existing components? A custom display card is a Stack (layout) + Heading + Body Text + Button. It is not a new component — it is a composition.

Reserve true component creation for capabilities that cannot be served by composition.

### Component Versioning

Every component has a version. Breaking changes increment the major version. New variants increment the minor version. Bug fixes increment the patch version. Deprecated components are marked and maintained for two release cycles before removal.

---

## Chapter 2: Foundation Tokens (Component Level)

All component specifications reference semantic tokens from APEX-07. No component hardcodes color, spacing, or typography values.

**Component-level tokens:**
```
component-height-sm:    32px
component-height-md:    40px
component-height-lg:    48px
component-radius:       8px  (matches radius-md)
component-transition:   150ms ease-standard
component-focus-ring:   2px solid border-focus, 2px offset
```

---

## Chapter 3: Button Components

### Button Component v1.0

**Anatomy:**
```
[Leading Icon (optional)] [Label] [Trailing Icon (optional)]
└─────── Padding: 16px H, (height - font-size) / 2 V ───────┘
```

**Variants:**

| Variant | Background | Text | Border |
|---------|-----------|------|--------|
| Primary | bg-brand | text-inverse | none |
| Secondary | transparent | text-primary | border-default |
| Ghost | transparent | text-brand | none |
| Danger | bg-danger | text-inverse | none |
| AI | gradient(ai→accent) | text-inverse | none |
| Link | transparent | text-brand | none, underline on hover |

**Sizes:**

| Size | Height | Font | Padding H | Icon Size |
|------|--------|------|-----------|-----------|
| sm | 32px | text-sm | 12px | 16px |
| md | 40px | text-base | 16px | 20px |
| lg | 48px | text-md | 20px | 20px |

**States:**
- Default: as specified
- Hover: background darkens 8-10%
- Active/Press: background darkens 15%, scale 0.98
- Focus: focus ring applied
- Disabled: opacity 0.5, cursor not-allowed
- Loading: spinner (16px, same color as text) replaces leading icon; text unchanged
- Success (transient): brief green flash + checkmark (800ms auto-reset)

**Accessibility:**
- `role="button"` or native `<button>`
- `aria-disabled="true"` when disabled (not `disabled` attribute, to maintain focusability for screen readers to announce state)
- `aria-busy="true"` when loading
- Minimum 44×44px touch target (padding may extend beyond visible area)

**Usage rules:**
- One primary button per section/modal/page
- Never use danger button without confirmation step
- Icon-only buttons require `aria-label`
- Loading state must not change button dimensions (prevent layout shift)

---

## Chapter 4: Input Components

### Text Input v1.0

**Anatomy:**
```
Label
[Leading Icon] [Input Text] [Trailing Icon / Clear / Password Toggle]
Helper Text
Error Text (conditional, replaces helper)
```

**States:**
- Default: border-default
- Hover: border-strong
- Focus: border-focus (2px), label color → text-brand
- Filled: border-default, floating label
- Error: border-danger, error text visible
- Success: border-success (transient), success icon visible
- Disabled: opacity 0.6, cursor not-allowed, background bg-sunken
- Read-only: no border, no cursor change, bg-sunken

**Anatomy specs:**
```
Height:           40px (standard)
Border-radius:    radius-md (8px)
Border:           1px solid border-default
Padding:          12px horizontal
Font:             text-base Inter
Label:            text-sm Inter weight 500, text-secondary
Helper:           text-sm text-tertiary, 4px below input
Error:            text-sm text-danger, 4px below input
```

### Select / Dropdown v1.0

**Behavior:**
- Opens on click (not hover)
- Searchable when list > 7 items
- Keyboard: type to filter, ↑↓ to navigate, Enter to select, Esc to close
- Selected value shown in field, unselected options in dropdown
- Dropdown max height: 280px, scrollable beyond
- Groups: visually separated with label, not selectable

### Date Picker v1.0

**Types:**
- Single date
- Date range
- Date + time

**Behavior:**
- Calendar appears below field (or above if insufficient space below)
- Month/year navigation
- Date range: click start date, click end date; range highlighted between
- Time picker: hour + minute selectors, 15-minute increments default
- "Today" shortcut always visible
- Keyboard navigable (arrows for days, Enter to select)

### Phone Input v1.0

- Country flag + code selector (left of field)
- Auto-formats as user types per country format
- Validates format on blur
- Common countries pinned to top of country list

---

## Chapter 5: Card Components

### Dashboard Card v1.0

**Anatomy:**
```
┌─────────────────────────────────────────┐
│ LABEL                        TREND ↑12% │
│                                          │
│ $4,280                                   │
│ Primary Value                            │
│                                          │
│ vs. $3,820 last week                     │
│ Secondary context                        │
└─────────────────────────────────────────┘
```

**Variants:**
- Standard (revenue, bookings, retention)
- Highlighted (AI signal, opportunity)
- Alert (warning, critical metric)
- Trend positive / Trend negative / Neutral

### Guest Card v1.0

**Anatomy (List view):**
```
[Avatar] Name                      LTV $2,840
         Last visit: 3 weeks ago   Status: Regular
         Next appt: Jul 15         [Actions ...]
```

**Anatomy (Detail header):**
```
[Avatar 56px] Name, [Relationship badge]
              Last visit: June 30 · 12 visits total
              Preferred: Emma Williams
              [Edit] [Message] [New Appointment] [More ▼]
```

### Appointment Card (Calendar) v1.0

**Mini (time-slot view):**
```
[Color dot - service type] Guest Name
                           Service, Prof.
```

**Standard (card view):**
```
[STATUS BADGE]  Guest Name              [Actions]
                Service · Professional
                10:00 – 11:30 · Rm 2
```

**Status color mapping:**
```
Booked:     neutral-400
Confirmed:  info-500
Checked In: brand-500
In Service: success-500
Overdue:    warning-500
Completed:  neutral-600
```

### KPI Card v1.0

```
┌────────────────────────────────────────┐
│ Revenue Today         ● Live           │
│                                        │
│ $3,240                ↑ 8.4%          │
│                       vs yesterday     │
│ ██████████░░░░░░░░░ 72% of target     │
└────────────────────────────────────────┘
```

### Intelligence Card (AI) v1.0

```
┌─ ✦ AI INSIGHT ────────────────────────┐
│                                        │
│ 3 clients haven't rebooked after      │
│ their last colour service.            │
│                                        │
│ This is 18% higher than usual.        │
│                                        │
│ Confidence: ●●●●○  82%                │
│                                        │
│ [Review Prepared Action] [Dismiss]    │
└────────────────────────────────────────┘
```

---

## Chapter 6: Table Components

### Standard Table v1.0

**Anatomy:**
```
[Search] [Filters] [View Options]            [Actions] [Export]
┌────────────────────────────────────────────────────────────┐
│ ☐  NAME ↑         STATUS    LAST VISIT  VALUE    ACTIONS  │
├────────────────────────────────────────────────────────────┤
│ ☐  Sarah Mitchell  Regular   3 wks ago  $4.2K  ···        │
│ ☐  James Wong      VIP       Last week  $12K   ···        │
│ ☐  Priya Sharma    At Risk   8 wks ago  $2.8K  ···        │
└────────────────────────────────────────────────────────────┘
[1–20 of 247]                        [← Previous] [Next →]
```

**Features:**
- Sticky header on scroll
- Column sort (click header, toggle direction)
- Column resize (drag divider)
- Column reorder (drag header)
- Row selection (checkbox)
- Bulk action bar appears when rows selected
- Inline row actions (hover to reveal ···)
- Row click → entity detail

**Density modes:**
- Compact: row height 36px
- Standard: row height 52px  
- Comfortable: row height 64px

**Frozen columns:** First column (name/title) frozen by default. Additional columns can be pinned. Frozen columns show subtle right shadow when content scrolls behind them.

---

## Chapter 7: Navigation Components

### Sidebar v1.0

Full specification in APEX-06 Chapter 3. Component implementation:

```tsx
<Sidebar>
  <WorkspaceSwitcher />
  <LocationSelector />
  <Divider />
  <NavGroup>
    <NavItem icon="today" label="Today" href="/today" badge={alertCount} />
    <NavItem icon="calendar" label="Schedule" href="/schedule" />
    <NavItem icon="users" label="Relationships" href="/relationships" />
    <NavItem icon="building" label="Business" href="/business" />
  </NavGroup>
  <Divider />
  <NavGroup>
    <NavItem icon="sparkle" label="AI" href="/ai" variant="ai" />
    <NavItem icon="megaphone" label="Marketing" href="/marketing" />
    <NavItem icon="box" label="Inventory" href="/inventory" />
    <NavItem icon="chart" label="Reports" href="/reports" />
  </NavGroup>
  <Divider />
  <NavGroup>
    <NavItem icon="workspace" label="Workspace" href="/workspace" />
    <NavItem icon="settings" label="Settings" href="/settings" />
  </NavGroup>
  <NavFooter>
    <SearchButton />
    <NotificationButton badge={notificationCount} />
    <UserMenu />
  </NavFooter>
</Sidebar>
```

### Tab Navigation v1.0

**Anatomy:** Tab labels in a horizontal row. Active tab has indicator (2px bottom border, brand-500). Hover shows background pill.

**Variants:**
- Line tabs (default): border-bottom indicator
- Filled tabs: pill background on active
- Pill tabs: rounded pill background on active

**Behavior:**
- Keyboard: left/right arrows navigate, Enter selects
- Overflow: additional tabs collapse into "More" dropdown
- Scroll: horizontal scroll on mobile

### Breadcrumb v1.0

```
Relationships > Sarah Mitchell > Appointments > Jul 14
```

- Max 4 levels; deeper paths collapse middle items into "..."
- Each ancestor is a link (except current, which is plain text)
- Separator: "/" or ">" (configurable)
- Mobile: shows only current + parent

---

## Chapter 8: Modal & Sheet Components

### Modal v1.0

**Sizes:**

| Size | Width | Use |
|------|-------|-----|
| sm | 400px | Confirmations, simple prompts |
| md | 560px | Standard forms, brief details |
| lg | 720px | Complex forms, rich content |
| xl | 960px | Large editors, detailed views |

**Anatomy:**
```
┌────────────────────────────────────────┐
│ Title                             [✕]  │
├────────────────────────────────────────┤
│                                        │
│ Modal Content                          │
│                                        │
├────────────────────────────────────────┤
│                  [Cancel] [Primary]    │
└────────────────────────────────────────┘
```

**Behavior:**
- Overlay: bg rgba(0,0,0,0.5) backdrop
- Open: scale-in + fade (300ms ease-spring)
- Close: fade out (200ms ease-accelerate)
- Dismiss: Escape, ✕ button, backdrop click (configurable — some modals must be closed explicitly)
- Focus trap: active while modal is open
- Scroll: page scroll locks; modal content scrolls independently

### Side Sheet v1.0

- Width: 480px (standard) / 640px (wide)
- Slides in from right: translateX(100%) → 0 (300ms ease-decelerate)
- Backdrop: same as modal but lighter (0.35 opacity)
- Close: Escape, ✕, backdrop click
- Multiple sheets: previous sheet slides left 40px (perspective depth effect)

### Bottom Sheet (Mobile) v1.0

- Height: auto (content) up to 90vh
- Slides up from bottom (300ms ease-decelerate)
- Handle bar at top (40px grab zone)
- Swipe down to dismiss
- Snap points: 25%, 50%, 90% height (content-dependent)

---

## Chapter 9: Calendar Components

### Calendar Week View v1.0

**Grid layout:**
```
Time  | Mon 14 | Tue 15 | Wed 16 | Thu 17 | Fri 18 | Sat 19
──────┼────────┼────────┼────────┼────────┼────────┼───────
08:00 │        │ ████   │        │ ████   │        │
      │        │ Sarah  │        │ James  │        │
──────┼────────┼────────┼────────┼────────┼────────┼───────
09:00 │ ████   │        │        │        │ ████   │
      │ Priya  │        │        │        │ Mei    │
...
```

**Appointment card in week view:**
- Minimum height: 24px (even for very short appointments)
- Height proportional to duration (60px = 30 minutes at standard zoom)
- Overflow: text truncates, full detail on hover/tap
- Overlapping appointments: shown side by side, each at reduced width

### Staff View v1.0

Columns represent staff members. Rows represent time slots.

```
Time  | Emma W. | Marco R. | Kiona T. | Available
──────┼─────────┼──────────┼──────────┼──────────
10:00 │ ████    │          │ ████     │  1 slot
      │ Sarah   │          │ Priya    │
10:30 │ ████    │ ████     │ ████     │  0 slots
```

**Staff column header:**
- Avatar + name
- Today's appointment count
- Utilization bar (% booked of available)

### Day View v1.0

Single-day view with all staff columns visible simultaneously. Optimal for reception management.

- Time granularity: 15-minute slots (default), configurable to 10 or 30
- Scroll: vertical (time), horizontal (more staff columns)
- Current time indicator: red horizontal line with clock icon

---

## Chapter 10: Checkout Components

### Invoice Panel v1.0

```
┌──────────────────────────────────────────┐
│ CHECKOUT                     Sarah M.    │
├──────────────────────────────────────────┤
│ Services                                 │
│ Haircut & Blowout · Emma W.      $85.00  │
│ + Add service                            │
├──────────────────────────────────────────┤
│ Retail                                   │
│ Oribe Shampoo (recommended)      $38.00  │
│ + Add product                            │
├──────────────────────────────────────────┤
│ Subtotal                         $123.00 │
│ Membership discount (10%)        -$12.30 │
│ ──────────────────────────────────────── │
│ Total                            $110.70 │
├──────────────────────────────────────────┤
│ TIP (suggested: 18% $20 · 20% $22)       │
│ [15%] [18%] [20%] [Custom]               │
├──────────────────────────────────────────┤
│ PAYMENT                                  │
│ [Card] [Cash] [Split] [Membership]       │
│                                          │
│            [Process Payment]             │
└──────────────────────────────────────────┘
```

### Payment Method Selector v1.0

- Card icons: visual representation of card types (Visa, Mastercard, Amex)
- Selected state: border-brand, scale 1.01, checkmark
- Split payment: multiple methods, amount allocation per method
- Running total shows remaining balance as splits are added

---

## Chapter 11: Relationship Components

### Guest Profile Header v1.0

```
┌──────────────────────────────────────────────────────────┐
│                                                          │
│  [Avatar 64px]  Sarah Mitchell                  [★ VIP] │
│                 Client for 4 years · 23 visits           │
│                 Preferred: Emma Williams                 │
│                                                          │
│  [New Appointment] [Message] [Edit] [···]               │
│                                                          │
├──────────────────────────────────────────────────────────┤
│ Overview  Appointments  Invoices  Memberships  Journey   │
└──────────────────────────────────────────────────────────┘
```

### Visit Timeline v1.0

```
● Jul 14, 2026 — Haircut & Colour Refresh
│   Emma Williams · $185 · ⭐⭐⭐⭐⭐
│   Formula: Wella 7/43 + 5/74 roots
│
● Jun 2, 2026 — Colour Refresh
│   Emma Williams · $145 · ⭐⭐⭐⭐⭐
│
● Apr 18, 2026 — Haircut
│   Emma Williams · $85 · ⭐⭐⭐⭐
```

### Care Plan Component v1.0

```
┌──────────────────────────────────────────┐
│ CARE PLAN                    Active ●    │
│ Brazilian Straightening Recovery         │
├──────────────────────────────────────────┤
│ Phase 1 ✓  Day 1–3: No washing          │
│ Phase 2 ✓  Day 4–7: Sulfate-free only   │
│ Phase 3 ●  Day 8+:  Return for review   │
│            Due: July 18                  │
├──────────────────────────────────────────┤
│ [View Full Plan] [Message Client]        │
└──────────────────────────────────────────┘
```

---

## Chapter 12: AI Components

### Daily Brief Card v1.0

```
┌─ ✦ GOOD MORNING, PRIYA ────────────────┐
│ Friday, July 14 · Fraunces typeface     │
│                                         │
│ Today looks strong. You have 18         │
│ appointments across 5 staff, with       │
│ $2,840 in confirmed revenue so far.     │
│                                         │
│ One thing to watch: Kiona has a gap     │
│ at 2 PM that could accommodate a        │
│ walk-in or a shorter service.           │
│                                         │
│ 3 prepared actions ready for you ›      │
└─────────────────────────────────────────┘
```

### Signal Card v1.0

```
┌────────────────────────────────────────┐
│ ⚠ RETENTION SIGNAL                    │
│                                        │
│ 4 guests are overdue for their next    │
│ appointment — including 2 VIPs.        │
│                                        │
│ ●●●●○  Confidence: 88%               │
│                                        │
│ [See Affected Guests] [Prepare Outreach]│
└────────────────────────────────────────┘
```

### Prepared Action Card v1.0

```
┌─ ✦ PREPARED ACTION ────────────────────┐
│                                         │
│ Send rebooking message to              │
│ Sarah Mitchell                          │
│                                         │
│ Her last visit was 9 weeks ago          │
│ (3 weeks past her usual cadence).      │
│                                         │
│ PROPOSED MESSAGE:                       │
│ "Hi Sarah! It's been a while... [edit]"│
│                                         │
│ Expected outcome: 68% rebooking rate   │
│ on similar messages                     │
│                                         │
│ [✓ Approve] [✎ Modify] [✕ Dismiss]    │
└─────────────────────────────────────────┘
```

---

## Chapter 13: Feedback Components

### Toast Notification v1.0

Position: bottom-right, 16px from edge  
Width: 380px (max)  
Stack: up to 3 toasts, older toasts push up  
Auto-dismiss: Success 4s, Info 6s, Warning 8s (persistent until dismissed), Error (persistent)

```
┌────────────────────────────────────────┐
│ ✓  Payment of $285 processed          [✕]
│    Receipt sent to Sarah              │
└────────────────────────────────────────┘
```

### Banner Alert v1.0

Full-width, below page header.

```
⚠ Your card payment terminal is disconnected. Guests cannot pay by card.
  [Check Connection] [Dismiss]
```

### Skeleton Loading v1.0

Skeleton components mirror content shape exactly:

```
Guest list skeleton:
[○____] [██████████████] [████] [██]
[○____] [████████]       [████] [██]
[○____] [████████████]   [████] [██]

shimmer: gradient sweep left-to-right, 1.5s infinite
color: neutral-100 → neutral-200 → neutral-100
```

---

## Component Governance

### Adding a New Component

1. Check if existing components can serve the need through composition
2. Document the component specification in this document
3. Review with design system team
4. Build and publish to component library
5. Update usage documentation
6. Deprecate any component it replaces

### Modifying an Existing Component

1. Minor variant additions (new size, new color): minor version increment
2. Breaking changes (API change, behavior change): major version increment + migration guide
3. Bug fixes: patch version increment
4. All changes logged in component changelog

---

## Component Library Deliverables

✅ Design system philosophy (component contract, composition over creation)  
✅ Button component (6 variants, 3 sizes, all states, accessibility)  
✅ Input components (text, select, date picker, phone)  
✅ Card components (dashboard, guest, appointment, KPI, AI intelligence)  
✅ Table component (sort, filter, bulk select, density modes, frozen columns)  
✅ Navigation (sidebar, tabs, breadcrumbs)  
✅ Modal/sheet/bottom sheet components  
✅ Calendar components (week view, staff view, day view)  
✅ Checkout components (invoice panel, payment selector)  
✅ Relationship components (guest profile, timeline, care plan)  
✅ AI components (daily brief, signal card, prepared action card)  
✅ Feedback components (toast, banner, skeleton)  
✅ Component governance process  

---

*This document is the component specification of AdoreU. Every implemented component must match these specifications exactly. Deviations require a design system review and this document update.*
