# APEX-23: Accessibility, Inclusive Design & Universal Standards

**Classification:** Canonical Source of Truth — Accessibility & Inclusion  
**Target Audience:** UX Designers, Frontend Engineers, Product Managers, QA Teams  
**Scope:** Complete accessibility architecture — WCAG compliance, inclusive design principles, assistive technology support, accessibility testing  
**Prerequisites:** APEX-01 through APEX-22

---

## Executive Summary

Accessibility is not a compliance checkbox. It is the expression of a fundamental belief: that excellent software should be available to every person who needs it, regardless of their physical capabilities, cognitive differences, language, or technology access.

In hospitality, this extends beyond the software user. The businesses that use AdoreU serve diverse communities — guests with disabilities, guests with limited digital literacy, guests who speak different languages. How AdoreU is built affects the quality of service those guests receive.

This document defines the complete accessibility and inclusive design standards for AdoreU — covering the technical requirements, design principles, testing standards, and the ongoing commitment to inclusive excellence.

---

## Chapter 1: The Accessibility Foundation

### WCAG 2.2 Compliance

AdoreU targets **WCAG 2.2 Level AA** compliance across all product surfaces. Level AAA is targeted where achievable without compromising design quality.

The four WCAG principles (POUR):

**Perceivable:** Information must be presentable in ways all users can perceive.
- All images have descriptive alt text (or marked decorative)
- All video content has captions and transcripts
- Color is never the sole means of conveying information
- Text meets minimum contrast ratios (4.5:1 for normal text, 3:1 for large text)
- Content can be resized to 200% without loss of functionality

**Operable:** Users must be able to operate the interface.
- All functionality is keyboard accessible
- No keyboard traps (focus cannot be trapped in a component)
- Skip navigation links for keyboard users
- No time limits (or user-adjustable time limits) on critical tasks
- No flashing content that could trigger seizures (< 3 Hz)
- Focus is always visible (WCAG 2.2: focus appearance has minimum size and contrast)

**Understandable:** Information and operation must be understandable.
- Language of page declared in HTML (lang attribute)
- Language changes within page marked up (lang attribute on element)
- Consistent navigation (same nav in same order throughout)
- Error identification and description (not just "error" — "Please enter a valid email address")
- Labels for all form inputs
- Instructions provided for complex interactions

**Robust:** Content must be robust enough to be interpreted by assistive technologies.
- Valid HTML (passes W3C validation)
- ARIA used correctly (supplement native HTML semantics, never override)
- Status messages communicated to assistive tech without receiving focus (ARIA live regions)
- Name, Role, Value for all custom UI components

---

## Chapter 2: Design System Accessibility

### Color & Contrast

AdoreU's design system (APEX-06) defines all color tokens. Every token pairing used for text must be tested and documented for contrast compliance:

```
Color Contrast Documentation

Primary Text (#1A1A2E) on Background (#FFFFFF)
Contrast ratio: 17.9:1 ✓ (Passes AA and AAA)

Interactive Primary (#F25535) on White (#FFFFFF)
Contrast ratio: 3.9:1 ✓ (Passes AA for large text, fails for small text)
→ RULE: #F25535 buttons must use white text ≥ 18px bold or 24px normal

Signal Warning Amber (#F59E0B) on White (#FFFFFF)
Contrast ratio: 2.9:1 ✗ (Fails AA)
→ RULE: Warning amber used for icons only (with text label), never for text on white
→ Alternative: Use text #92400E on white for warning text content
```

**No color-only information:** Every use of color to convey state must have a secondary indicator:
- Error states: Red border + error icon + error message text
- Success states: Green indicator + checkmark icon + success message text
- Status indicators: Color + icon + text label

### Focus Management

Focus is carefully managed throughout the application:

**Visible focus indicator:**  
All interactive elements have a visible focus indicator that meets WCAG 2.2 focus appearance requirements:
- Minimum focus indicator area: 3px solid border on all sides
- Contrast of focus indicator against adjacent colors: ≥ 3:1
- Focus indicator must be visible in both light and dark modes

**Focus trap management (modals and overlays):**  
When a modal opens, focus is programmatically moved to the first interactive element. Focus is trapped within the modal (Tab cycles through modal elements only). When the modal closes, focus returns to the element that triggered it.

**Skip navigation:**  
At the top of every page:
```html
<a href="#main-content" class="skip-link">Skip to main content</a>
```
Visible only on keyboard focus. Bypasses navigation for keyboard users.

### Typography Accessibility

From the design system (APEX-06), with accessibility requirements:
- Minimum body text size: 16px (1rem) — never smaller for paragraph text
- Line height: minimum 1.5 for body text
- Letter spacing: no reduction below default
- Paragraph width: maximum 75 characters per line (optimal readability)
- Text must be real text (not images of text) for all content except logos

---

## Chapter 3: Interaction Accessibility

### Keyboard Navigation

Every interaction that can be performed with a mouse must be performable with a keyboard:

**Tab order:** Logical, follows visual reading order (top-left to bottom-right for LTR)

**Common keyboard patterns:**

| Component | Keyboard Pattern |
|-----------|----------------|
| Buttons | Enter or Space to activate |
| Links | Enter to activate |
| Dropdown/Select | Arrow keys to navigate, Enter to select, Esc to close |
| Date picker | Arrow keys for navigation, Enter to select, Esc to close |
| Dialog/Modal | Esc to close, Tab/Shift+Tab to navigate |
| Tab component | Arrow keys to switch tabs |
| Combobox (search) | Type to filter, Arrow keys to navigate, Enter to select |
| Drag and drop | Keyboard alternative provided (move up/down with arrow keys) |

**Custom components:** Any component that is not a native HTML element must implement full keyboard support via ARIA patterns (WAI-ARIA Authoring Practices Guide).

### Touch Accessibility

**Touch target sizes:**  
Minimum touch target size: 44×44 CSS pixels for all interactive elements (WCAG 2.5.5 Target Size).  
For small targets where layout requires less: minimum 24×24 CSS pixels with 24px spacing between targets.

**Gesture alternatives:**  
All swipe gestures have button alternatives. No functionality is accessible only via complex gestures.

**Pointer cancellation:**  
Click/tap actions fire on the up-event (mouse up, touch end), not down-event. This allows users to cancel an accidental click by moving away before releasing.

---

## Chapter 4: Content Accessibility

### Form Accessibility

Forms in AdoreU follow strict accessible form patterns:

**Every input has an associated label:**
```html
<!-- Correct: explicit label association -->
<label for="guest-name">Guest name</label>
<input id="guest-name" type="text" name="guestName" />

<!-- Incorrect: placeholder only, no label -->
<input type="text" placeholder="Guest name" />
```

**Error handling:**
- Error messages identify the field with the error ("Email: Please enter a valid email address")
- Error messages are associated with the field (aria-describedby)
- Error summary at top of form for multi-field errors
- Error state visually indicated (red border + icon) AND textually (error message)
- Success state communicated ("Changes saved successfully" via ARIA live region)

**Required fields:**
- Clearly marked (asterisk + legend explaining the asterisk at top of form)
- aria-required="true" on the input element
- Never rely solely on color to indicate required state

### Images and Media

**Alt text standards:**
- Decorative images: `alt=""` (empty — screen reader ignores)
- Informative images: Alt text describes the image content
- Functional images (buttons): Alt text describes the function ("Close dialog")
- Complex images (charts): Alt text summarizes the key insight; link to full data table

**Data visualizations:**
Charts and graphs must not rely solely on visual representation. Every chart must have:
- A text summary of the key insight ("Revenue increased 12% this month")
- An accessible data table equivalent (expandable, not always visible)
- Color combinations that work for the three most common types of color blindness (protanopia, deuteranopia, tritanopia)

---

## Chapter 5: Assistive Technology Support

### Screen Readers

AdoreU is tested and verified with:
- **NVDA** (Windows — most common screen reader)
- **JAWS** (Windows — enterprise standard)
- **VoiceOver** (macOS and iOS — Apple's built-in screen reader)
- **TalkBack** (Android — most common mobile screen reader)

**ARIA landmarks:** Every page has defined ARIA landmarks so screen reader users can navigate efficiently:
```html
<header role="banner">...</header>
<nav role="navigation" aria-label="Main navigation">...</nav>
<main role="main" id="main-content">...</main>
<aside role="complementary" aria-label="AI insights panel">...</aside>
<footer role="contentinfo">...</footer>
```

**ARIA live regions:** Dynamic content changes (new notifications, AI signals appearing, toast messages) are announced to screen readers via ARIA live regions:
```html
<div aria-live="polite" aria-atomic="true" class="sr-only">
  <!-- Dynamically updated content here is announced -->
</div>
```

### Voice Control

Voice control users (Dragon NaturallySpeaking, Voice Control on iOS/macOS) navigate by speaking visible labels. Requirements:
- All interactive elements have accessible names that match visible label text
- No action buttons labeled only with icons (must have visible text label or aria-label matching what a user would speak)
- Interactive elements with icons have tooltip text matching the accessible name

### Cognitive Accessibility

Cognitive accessibility is the most overlooked dimension. AdoreU must be usable by people with:
- Memory difficulties (ADHD, traumatic brain injury, aging)
- Reading difficulties (dyslexia, low literacy)
- Processing differences (autism, anxiety)
- Limited digital experience

**Design choices for cognitive accessibility:**
- Consistent navigation: Same items, same order, same location on every page
- Plain language: Short sentences, active voice, no jargon without explanation
- Clear error messages: State what happened and what to do (not just "Error 422")
- Progress indicators: Always show where in a multi-step process the user is
- Undo capability: Destructive actions always have an undo or confirmation step
- Timeout warnings: Warn before sessions expire with option to extend
- No time pressure: Core tasks have no time limits
- Reduced cognitive load: One primary action per screen; secondary actions clearly de-prioritized

---

## Chapter 6: Accessibility Testing

### Testing Methodology

**Automated testing (every pull request):**
- axe-core integration in CI/CD pipeline
- Catches approximately 30–40% of WCAG issues automatically
- Zero tolerance for automated accessibility failures blocking deployment

**Manual testing (every feature release):**
- Keyboard-only navigation test (no mouse)
- Screen reader test (NVDA + VoiceOver minimum)
- Color contrast verification for any new color usage
- Resize to 200% and 400% test
- Mobile touch target size verification

**User testing (quarterly):**
- Testing sessions with users who have disabilities
- Screen reader users
- Motor impairment users (keyboard-only, switch access)
- Users with cognitive differences
- Users over 60 (age-related accessibility considerations)

### Accessibility Defect Classification

| Severity | Criteria | Response |
|---------|---------|---------|
| Critical | Prevents access to core function for users with disabilities | Block deployment; fix immediately |
| High | Significant barrier to core functions | Fix within current sprint |
| Medium | Barrier to secondary functions | Fix within 30 days |
| Low | Minor inconvenience | Fix within 90 days |

---

## Chapter 7: Accessible Hospitality

### How AdoreU's Accessibility Helps Guest-Facing Operations

AdoreU's accessibility extends to how hospitality businesses serve their own guests:

**Guest accessibility records:**
Businesses can record guest accessibility needs in their profile:
- Mobility requirements (wheelchair access needed, level access, parking)
- Sensory needs (quiet room preference, scent sensitivity)
- Communication preferences (email only, text only, specific language)
- Service adjustments (cannot lie flat, cannot have arms elevated, etc.)

These records ensure that every time a guest visits, the business is prepared to serve them appropriately — without the guest needing to re-explain their needs every time.

**Accessible communication options:**
- Large text option for appointment confirmations
- Audio/voice messages as alternative to written communication
- Language-specific communication for guests who prefer a language different from the default

---

## Accessibility Deliverables

✅ WCAG 2.2 Level AA compliance target with Level AAA where achievable  
✅ POUR principles implementation detail  
✅ Color contrast documentation standard (with specific AdoreU token pairs)  
✅ Focus management (visible indicator, trap management, skip navigation)  
✅ Typography accessibility requirements  
✅ Keyboard navigation patterns (10+ component patterns)  
✅ Touch accessibility (44×44px minimum, gesture alternatives, pointer cancellation)  
✅ Form accessibility (labels, error handling, required fields)  
✅ Image and data visualization accessibility  
✅ Screen reader support (4 screen readers, ARIA landmarks, live regions)  
✅ Voice control compatibility  
✅ Cognitive accessibility design choices (7 principles)  
✅ Testing methodology (automated + manual + user testing)  
✅ Accessibility defect classification (4 severity levels with response times)  
✅ Guest-facing accessibility records in AdoreU  

---

*This document is the accessibility and inclusive design standard of AdoreU. Every UI component, every interaction, every piece of content, and every AI output must meet the standards defined here.*
