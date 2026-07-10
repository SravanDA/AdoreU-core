# APEX-08: Interaction Design, Microinteractions & Motion Experience System

**Classification:** Canonical Source of Truth — Interaction Foundation  
**Target Audience:** UI/UX Designers, Frontend Engineers, Motion Designers  
**Scope:** Every interaction pattern, microinteraction, gesture, keyboard behavior, and animation in AdoreU  
**Prerequisites:** APEX-01 through APEX-07

---

## Executive Summary

Interaction design is the layer between intent and outcome. A user wants to check in a guest — the interaction design determines whether that feels like a single natural motion or a series of cognitive obstacles. The best interaction design is the one users never think about; they simply accomplish their intention and move on.

This document defines every interaction in AdoreU — from the macro level (how workflows flow) to the micro level (how a toggle animates). It defines what happens when users tap, click, swipe, hover, drag, type, and wait. It defines every state a component can be in and how it transitions between states.

---

## Chapter 1: Interaction Philosophy

### The Invisible Interface

The highest achievement of interaction design is invisibility. When an interaction is perfectly designed, users are not aware of the interface — they are aware only of the outcome. The interface does not draw attention to itself.

### Feedback for Every Action

Every user action must produce immediate feedback. Feedback communicates: "I received your input. Here is what is happening." The minimum acceptable feedback latency is immediate (< 16ms, within the same animation frame). The maximum acceptable delay before showing loading state is 200ms.

**Action → Feedback mapping:**
- Button click → Visual press state (scale 0.98), immediate
- Form submit → Loading state begins, button state changes, < 16ms
- Toggle → State change animation, < 100ms
- Navigation → Page begin loading, active state changes, < 16ms
- Drag begin → Element lifts (shadow + slight scale), cursor changes, < 16ms

### Reversibility

Wherever possible, every action must be reversible. This reduces user anxiety and decision fatigue. Users who know they can undo are more willing to take actions quickly, which improves operational speed.

**Reversibility by action type:**
- Soft deletes: Always reversible within session
- Payment processing: Not reversible (but refund workflow available)
- Status changes: Reversible with audit trail
- Communication sends: Reversible within a short time window (queue + cancel)
- AI-approved actions: Reversible with rollback

---

## Chapter 2: Core Interaction Patterns

### 2.1 Click / Tap

**Single tap:** Activates the primary action of an element.  
**Double tap:** Not used as a primary interaction pattern (accessibility and mobile UX reasons).  
**Long press (mobile):** Reveals contextual actions (same as right-click on desktop).  
**Right-click:** Opens context menu with relevant actions for the target element.

**Interactive element states:**
```
Default    → Hover (desktop) → Active/Press → Release → Result
           → Focus (keyboard)
           → Disabled (non-interactive)
           → Loading (action in progress)
           → Error (action failed)
           → Success (action completed)
```

### 2.2 Hover States (Desktop Only)

Hover states must:
- Respond in < 50ms
- Not trigger state changes that displace content (avoid layout shift)
- Reveal additional actions without obscuring primary content
- Dismiss cleanly when cursor leaves

**Hover patterns:**
- **Card hover:** Slight elevation increase (elevation-1 → elevation-2), background darkens minimally
- **Button hover:** Background darkens 10%, subtle cursor change to pointer
- **Table row hover:** Row background changes to bg-elevated
- **Icon hover:** Background pill appears, color transitions to text-primary
- **Link hover:** Underline appears

### 2.3 Focus States

Focus states are non-negotiable. They are the primary accessibility mechanism for keyboard and assistive technology users. They must never be removed or hidden.

**Focus ring specification:**
```
Offset:     2px from element edge
Width:      2px
Color:      border-focus (brand-500)
Radius:     element radius + 2px
Style:      solid
Contrast:   3:1 minimum against all backgrounds
```

**Focus management rules:**
- When a modal opens: focus moves to first focusable element inside modal
- When a modal closes: focus returns to the element that triggered it
- When a page navigates: focus moves to the main heading (h1)
- When a toast appears: focus is not moved (toasts are non-blocking)

---

## Chapter 3: Navigation Interactions

### Sidebar Navigation

**Expand/Collapse:**
- Trigger: Click chevron or double-click sidebar border
- Animation: Width transition 240px → 64px (200ms ease-standard)
- Icons resize in place
- Labels fade out (opacity 1→0, 150ms ease-accelerate)
- State persisted in user preferences

**Active State Transition:**
- When navigating to a section: active indicator slides to new position (not jump)
- Duration: 200ms ease-spring
- Color transition: 100ms

**Sub-navigation Expansion:**
- Trigger: Click parent nav item
- Animation: Sub-items slide down (height 0 → content height, 200ms ease-decelerate)
- Parent item arrow rotates 0→90° (200ms ease-standard)

### Page Transitions

**Standard navigation:**
- Previous page fades out (opacity 1→0, 100ms)
- New page fades in (opacity 0→1, 200ms ease-decelerate)
- Scroll position resets to top

**Within-section navigation (tabs):**
- Content cross-fades (100ms out, 150ms in)
- Tab indicator slides to new position (200ms ease-spring)

**Back navigation:**
- Slide-from-left transition (implies going backward)
- Previous page slides in from left (300ms ease-decelerate)

---

## Chapter 4: Schedule Interactions

The schedule/calendar is one of AdoreU's most interaction-intensive surfaces. Every interaction must feel precise, responsive, and forgiving.

### Calendar View Interactions

**Appointment card interactions:**

*Hover:* Card elevates slightly. Action bar appears beneath card (Edit, Move, More).

*Click:* Appointment detail drawer opens from right. Calendar remains visible behind.

*Drag (reschedule):*
1. User begins drag on appointment card
2. Card lifts to elevation-4 with slight scale up (1.02) — immediate
3. Card follows cursor with 10ms lag (feels natural, not sluggish)
4. Valid drop zones highlight: available slots turn soft brand-tinted
5. Invalid zones (staff unavailable, room occupied): visual suppression (opacity 0.4)
6. Drop: card animates to final position (spring animation, 200ms)
7. Conflict detected: confirmation modal before finalizing
8. Undo available for 30 seconds (toast with undo button)

*Resize (extend appointment):*
1. Drag handle visible on hover at bottom edge of appointment card
2. Dragging extends/shrinks appointment duration
3. Minimum size respected (service minimum duration)
4. Time indicator updates in real-time as dragging
5. Adjacent appointments highlight if impacted
6. Release: resize finalized, confirmation if other appointments affected

### Time Slot Interactions

**Empty slot click:** New appointment creation sheet appears for that time slot, pre-filled with date/time.

**Empty slot drag:** Drag across multiple slots to define a custom duration before booking.

**Walking between time slots (keyboard):** Arrow keys navigate between time slots. Enter creates a new appointment at selected slot.

---

## Chapter 5: Form Interactions

### 5.1 Input Focus Interactions

**Field enter animation:**
- Label slides up from placeholder position → label position (150ms ease-decelerate)
- Border color transitions to border-focus (100ms)
- Input background lightens slightly

**Validation feedback:**
- Success: Green checkmark icon fades in at right of field (150ms)
- Error: Red X icon + shake animation (200ms, 3 cycles at 4px amplitude) + error message slides down

**Auto-complete:**
- Dropdown appears below field (slide down 150ms ease-decelerate)
- Items highlighted with cursor/keyboard
- Selection collapses dropdown (100ms fade out) and fills field

### 5.2 Multi-Step Form Interactions

**Step forward:**
- Current step content slides left and fades (200ms)
- Next step content slides in from right (200ms ease-decelerate)
- Progress bar fills to new position (300ms ease-standard)
- Step indicator updates

**Step back:**
- Current step content slides right and fades (200ms)
- Previous step slides in from left (200ms ease-decelerate)
- Progress bar retracts (300ms)

**Form submission:**
- Submit button enters loading state (spinner replaces icon, text remains)
- Fields become read-only (visual dimming)
- Success: form transitions to success state (scale in 1.0, green checkmark, 300ms ease-spring)
- Error: fields restore to editable, error highlights appear, first error focused

---

## Chapter 6: Guest Check-In Interaction

This workflow requires the highest interaction quality because it happens in front of guests.

**Flow:**
1. Reception taps arrival notification or searches guest
2. Guest card appears (slide up from bottom, 200ms ease-spring)
3. Card shows: guest photo (if available), name, appointment details, key flags
4. "Check In" button prominent and large (minimum 48px touch target)
5. Tap "Check In":
   - Button transitions to loading (150ms)
   - Success: button transforms into green checkmark with "Checked In" (spring animation 300ms)
   - Professional receives notification
   - Guest status updates on arrival board (slide to "Here" column)
6. Any additional actions (note guest is waiting, notify of delay) are one tap away

**Design constraint:** From guest arrival notification to confirmed check-in must be achievable in ≤ 3 taps, ≤ 5 seconds.

---

## Chapter 7: Payment & Checkout Interactions

Checkout is a high-stakes, often time-pressured interaction. Anxiety about payment is real. The interaction must project confidence.

**Invoice presentation:**
- Items listed clearly, one per row
- Running total visible at all times (sticky total bar at bottom)
- Adding/removing items: row animates in/out (150ms ease-decelerate)
- Total updates with number count-up animation (150ms)

**Discount application:**
- Discount field with clear placeholder ("Promo code or member discount")
- Valid code: row slides in below services showing discount amount in green
- Invalid code: field shakes + error message

**Payment method selection:**
- Payment type cards/icons
- Selected: border-brand, scale-up (1.01), checkmark overlay
- Unselected: border-default, opacity 0.7

**Payment processing:**
- Processing state: animated receipt illustration + "Processing payment..." text
- Success state: receipt slides up, checkmark animates in (spring, 400ms)
- Failure state: error icon, clear message, try again action

---

## Chapter 8: AI Interaction Patterns

### 8.1 AI Daily Brief — Reading Experience

The Daily Brief is an AI-generated narrative. Its display must communicate the difference between static system content and living intelligence.

**Brief loading:**
- Skeleton state matches the expected paragraph structure
- Content streams in word-by-word (simulated streaming, 60ms per word cluster)
- Fraunces typeface reinforces AI authorship
- Slight background pulse (ai-50 tint) while streaming

**Brief interaction:**
- Hovering a signal or opportunity reveals: "Why did AI flag this?" → Explanation card appears
- Click/tap on a prepared action → Action detail sheet opens
- "Tell me more" → Conversation thread opens pre-populated with context

### 8.2 Prepared Actions — Approval Flow

When an AI-prepared action is presented for approval:

1. Action card slides in with AI shimmer border (brand-gradient animated border, 1.5s cycle)
2. Action content reads clearly: what will happen, why AI recommends it, expected outcome
3. Confidence indicator animates in (arc fills from 0 to confidence %, 600ms)
4. Three responses available:
   - **Approve:** Button turns green with checkmark, action executes
   - **Modify:** Action enters edit mode, editable fields highlight
   - **Dismiss:** Card slides out to the right (300ms ease-accelerate)
5. After approve: "Action in progress" state, then success confirmation

### 8.3 AI Chat Interface

**Message input:**
- Expandable textarea (1 line to 4 lines maximum, smooth resize)
- Send button: disabled when empty, enabled when typing begins
- Typing: suggestion chips appear for common queries

**AI response:**
- User message slides in from right (speech bubble, brand-subtle background)
- AI response: typing indicator (3-dot pulse) → text streams in word by word
- AI messages: left-aligned, bg-ai-subtle, sparkle icon prefix
- Formatted responses: markdown rendered (bold, lists, code blocks)

### 8.4 Confidence Communication

**High confidence (>85%):**
- Full arc confidence indicator
- Green tint
- No hedging language

**Medium confidence (60-85%):**
- Partial arc
- Amber tint
- Language: "Based on available data, this appears..."

**Low confidence (<60%):**
- Small arc with question mark
- Neutral tint
- Language: "I'm less certain about this, but..."
- Additional context offered

---

## Chapter 9: Micro-Interaction Library

Microinteractions are the small, specific moments of feedback that make an interface feel alive. Each is defined precisely.

### Toggle Switch
- Duration: 200ms ease-spring
- Thumb slides from left to right (or right to left)
- Track color transitions simultaneously (neutral → brand-500)
- Thumb scale: 1.0 → 1.1 at midpoint → 1.0 (subtle bounce)

### Checkbox
- Duration: 150ms ease-spring
- Check mark draws from left to right (stroke-dashoffset animation)
- Background fades from transparent → brand-500
- Subtle scale (1.0 → 1.08 → 1.0) on check

### Radio Button
- Duration: 150ms ease-spring
- Inner dot scales from 0 → 1 (center out)
- Ring changes from border-default → border-brand

### Notification Badge
- New badge appears: scale from 0 → 1.3 → 1.0 (spring, 300ms)
- Count increment: number flips (vertical translate out → new number translates in, 150ms)
- Badge clears: scale to 0 (150ms ease-accelerate)

### Status Indicator (Live Pulse)
- Used for "live" real-time indicators (e.g., reception board "Live")
- Outer ring pulses: scale 1.0 → 2.0, opacity 1 → 0, 1.5s infinite
- Inner dot remains solid
- Color: success-500 for active/live

### Star Rating
- Stars fill left to right as cursor moves
- Each star: fill animates in 50ms
- Selected: spring bounce (1.0 → 1.2 → 1.0, 200ms)

### Avatar Upload
- Drop zone activates on hover (border pulses brand-500)
- Image drops: cross-fade preview (200ms)
- Processing: circular progress ring
- Complete: ring completes, checkmark appears

---

## Chapter 10: Error Recovery Interactions

Error states are interaction moments too. How errors are presented and recovered from determines user trust.

### Form Validation Error

**On submit with errors:**
1. Page scrolls to first error (smooth, 300ms)
2. First error field gets focus
3. Error fields: red border, shake animation (200ms, 3 oscillations)
4. Error messages slide down beneath each error field (150ms ease-decelerate)
5. Error count badge appears in submit button area: "3 errors to fix"

**On field correction:**
1. Error message fades out (150ms) as user types valid input
2. Field border transitions: red → default → green (on valid completion)
3. Green checkmark fades in (150ms)

### Network Error

1. Toast notification: "Connection issue. Your work is saved locally." (warning amber)
2. Save indicator in header: "Saving..." → "Saved locally" → auto-retry
3. On reconnection: "Back online. Changes synced." (success green toast)
4. If unrecoverable: clear modal with options (retry, save to clipboard, contact support)

### Destructive Action Confirmation

Any action that cannot be undone (hard delete, permanent cancellation) requires a friction gate:

1. User taps destructive action button
2. Confirmation dialog appears (slide up or scale in, 200ms ease-spring)
3. Dialog clearly states what will happen and that it cannot be undone
4. Destructive button in dialog is disabled initially
5. Either: type "DELETE" to enable button, OR wait 2 seconds (progressive reveal)
6. Confirm: action executes, success feedback

---

## Chapter 11: Keyboard Shortcuts

### Global Shortcuts

```
⌘K        Command palette
⌘N        New (context-aware: new booking, new guest, new invoice)
⌘F        Global search
⌘/        Show keyboard shortcuts cheatsheet
Escape    Close active modal/sheet/dialog
⌘Z        Undo last action (where supported)
⌘⇧Z       Redo (where supported)
```

### Navigation Shortcuts

```
G T       Go to Today
G S       Go to Schedule  
G R       Go to Relationships
G B       Go to Business
G I       Go to Inventory
G M       Go to Marketing
G A       Go to AI (Daily Brief)
G P       Go to Reports
G W       Go to Workspace
G ,       Go to Settings
```

### Schedule Shortcuts

```
T         Jump to today (in calendar)
← →       Previous/next period (day/week/month)
1         Day view
7         Week view
M         Month view
C         Create new appointment at selected time
```

### Table/List Shortcuts

```
↑ ↓       Navigate rows
Enter     Open selected row
Space     Select/deselect row (checkbox)
⌘A        Select all
Backspace Delete selected (with confirmation)
```

---

## Chapter 12: Touch Gestures (Mobile/Tablet)

### Standard Gestures

**Swipe right:** Back navigation (throughout app)  
**Swipe down:** Dismiss bottom sheet or refresh (at top of scrollable content)  
**Pull to refresh:** Refresh current data (50px pull threshold, haptic at threshold)  
**Long press:** Context menu / multi-select mode  
**Pinch:** Zoom in/out on calendar (changes time slot granularity)

### Calendar Gestures

**Swipe left/right:** Navigate to next/previous period  
**Swipe up/down:** Scroll time slots  
**Tap empty slot:** Create appointment  
**Tap appointment:** Open detail  
**Long press appointment:** Drag to reschedule  

### List Gestures

**Swipe left on row:** Reveal quick actions (delete, archive, duplicate — right-to-left)  
**Swipe right on row:** Primary action (mark complete, check in — left-to-right)  
**Long press:** Multi-select mode activates; tap items to select

---

## Chapter 13: Loading & Performance Interaction

### Perceived Performance

Perceived performance ≠ actual performance. An interface that responds immediately and shows loading state is perceived as faster than one that freezes and then shows complete content.

**Rules for perceived performance:**
1. Respond to every input within 16ms (one frame)
2. Show skeleton states within 100ms of navigation
3. Stream content as it loads (never wait for all content)
4. Use optimistic updates for common operations
5. Cache last-known state to show while fresh data loads

### Skeleton Interaction

Skeleton states are not inert placeholders — they should feel alive:
- Shimmer animation (left to right, gradient sweep, 1.5s infinite)
- Exact shape/size of expected content
- Multiple skeletons stagger their animation start (150ms between each)
- When content arrives: cross-fade from skeleton to content (150ms)

---

## Interaction Design Deliverables

✅ Core interaction philosophy (invisible interface, feedback-first, reversibility)  
✅ Click/tap/hover/focus interaction specifications  
✅ Navigation interaction (sidebar expand/collapse, page transitions, tab transitions)  
✅ Schedule calendar interactions (appointment drag, resize, slot creation)  
✅ Form interactions (focus, validation, multi-step, submission)  
✅ Guest check-in interaction (≤3 taps specification)  
✅ Payment/checkout interaction design  
✅ AI interaction patterns (brief streaming, prepared action approval, chat, confidence)  
✅ Microinteraction library (toggle, checkbox, radio, badge, pulse, star, avatar)  
✅ Error recovery interactions (validation, network, destructive confirmation)  
✅ Complete keyboard shortcut system  
✅ Touch gesture system (mobile/tablet)  
✅ Perceived performance rules and skeleton interaction  

---

*This document is the interaction bible of AdoreU. Every interactive moment, transition, animation, and feedback pattern must be executed according to the specifications defined here.*
