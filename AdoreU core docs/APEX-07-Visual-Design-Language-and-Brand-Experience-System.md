# APEX-07: Visual Design Language & Brand Experience System

**Classification:** Canonical Source of Truth — Visual Foundation  
**Target Audience:** UI Designers, Frontend Engineers, Brand Teams  
**Scope:** Complete visual design language — color, typography, spacing, layout, components, motion, brand  
**Prerequisites:** APEX-01 through APEX-06

---

## Executive Summary

Visual design is not decoration. It is the physical expression of every principle, decision, and value established in the preceding documents. When AdoreU's visual design is executed correctly, a user does not notice it — they simply feel confident, clear, and in control. When visual design fails, every other layer fails with it.

This document defines the complete visual language of AdoreU: every color, every type size, every spacing unit, every shadow, every radius, every motion. This is not a style guide — it is a design system. The distinction matters: a style guide describes what things look like. A design system defines how to compose anything that has not yet been imagined from a set of immutable primitives.

---

## Chapter 1: Visual Philosophy

### The Premium Restraint Principle

AdoreU serves businesses at the intersection of craft and commerce — businesses that take pride in premium quality, attention to detail, and elevated experience. The visual design must reflect this without becoming ostentatious.

Premium restraint means: the design communicates quality through what it does not do as much as what it does. No unnecessary decoration. No gratuitous animation. No visual noise competing with content. The interface steps aside for the work.

Compare:  
**Ordinary:** Every section has a different background color, border, shadow, and radius. The page feels busy and fragmented.  
**Premium restraint:** Consistent surface hierarchy, one carefully chosen accent, generous whitespace. The page breathes and content stands out.

### The Hospitality Warmth Principle

While the visual design is restrained, it must not be cold. Hospitality businesses exist to make people feel welcomed and cared for. The software must carry that warmth through its visual language — in the color palette (warm, not clinical), in the typography (humanist, not geometric), in the illustration style (organic, not rigid).

The visual design should feel like a beautiful, well-designed hotel lobby — understated premium quality that makes you feel immediately at ease.

### One Source of Truth

Every visual decision in AdoreU derives from a design token. Colors are not hardcoded — they reference semantic tokens that reference primitive tokens. Typography sizes are not ad hoc — they reference a predefined scale. Spacing is never arbitrary — it is always a multiple of the base unit.

This single-source architecture ensures that:
- Global changes (dark mode, theme update, accessibility adjustment) propagate automatically
- New designers and engineers onboard to a consistent system, not a collection of historical decisions
- Every future feature inherits the visual language without additional design decisions

---

## Chapter 2: Color System

### Primitive Color Palette

Primitive colors are the raw values. They are never used directly in components — they are only referenced by semantic tokens.

**Neutral Scale (warm-leaning grays):**
```
neutral-0:    #FFFFFF
neutral-50:   #FAFAF9
neutral-100:  #F5F4F2
neutral-200:  #EDECEA
neutral-300:  #D9D8D4
neutral-400:  #BCBBB7
neutral-500:  #9A9996
neutral-600:  #737270
neutral-700:  #525150
neutral-800:  #363534
neutral-900:  #1C1B1A
neutral-950:  #0D0C0C
```

**Brand Primary (warm rose-gold — premium, feminine-forward, confident):**
```
brand-50:     #FFF5F2
brand-100:    #FFE9E3
brand-200:    #FFD0C4
brand-300:    #FFAD99
brand-400:    #FF7D62
brand-500:    #F25535
brand-600:    #D43E21
brand-700:    #AE2F16
brand-800:    #8C2614
brand-900:    #74221A
brand-950:    #400D09
```

**Accent (deep plum — luxury, depth):**
```
accent-50:    #F7F4FF
accent-100:   #EEE9FF
accent-200:   #DDD6FF
accent-300:   #C2B5FF
accent-400:   #9E86FF
accent-500:   #7B56FF
accent-600:   #6333F5
accent-700:   #5220E0
accent-800:   #451BBB
accent-900:   #3A1A98
accent-950:   #230D68
```

**AI Signature (electric blue — intelligence, precision):**
```
ai-50:        #EFF8FF
ai-100:       #DAEEFF
ai-200:       #BEE4FF
ai-300:       #91D3FF
ai-400:       #5CBCFF
ai-500:       #36A5FF
ai-600:       #1A86F5
ai-700:       #1270E1
ai-800:       #155BB7
ai-900:       #174F90
ai-950:       #11325E
```

**Semantic Colors (situational):**
```
success-500:  #16A34A
warning-500:  #D97706
danger-500:   #DC2626
info-500:     #0284C7
```

### Semantic Token System

Semantic tokens give meaning to primitives. They are the layer that components reference.

**Background tokens:**
```
bg-base:          neutral-0       (primary page background)
bg-elevated:      neutral-50      (cards, panels above bg-base)
bg-overlay:       neutral-100     (modals, sheets, drawers)
bg-sunken:        neutral-100     (inset areas, code blocks)
bg-brand:         brand-600       (primary button, active states)
bg-brand-subtle:  brand-50        (brand-tinted backgrounds)
bg-ai:            ai-600          (AI surfaces)
bg-ai-subtle:     ai-50           (AI-tinted backgrounds)
bg-success:       success-500     (success states)
bg-warning:       warning-500     (warning states)
bg-danger:        danger-500      (danger/error states)
```

**Text tokens:**
```
text-primary:     neutral-900     (headlines, primary content)
text-secondary:   neutral-600     (supporting text)
text-tertiary:    neutral-400     (captions, disabled)
text-inverse:     neutral-0       (text on dark backgrounds)
text-brand:       brand-600       (brand-colored text, links)
text-ai:          ai-600          (AI-attributed text)
text-success:     success-500     (success messages)
text-warning:     warning-500     (warning messages)
text-danger:      danger-500      (error messages)
```

**Border tokens:**
```
border-default:   neutral-200     (standard borders)
border-strong:    neutral-300     (emphasized borders)
border-focus:     brand-500       (focus ring)
border-brand:     brand-600       (brand accent borders)
```

### Dark Mode

AdoreU supports dark mode. Dark mode is not simply an inverted light mode — it has its own carefully designed token mapping:

**Key dark mode principles:**
- Dark backgrounds are warm, not pure black (avoids harsh contrast)
- Elevation is expressed through lighter surfaces (not shadow)
- Color saturation is reduced to prevent vibration against dark backgrounds
- AI surfaces maintain distinct visual identity in dark mode

---

## Chapter 3: Typography System

### Type Foundation

AdoreU uses two typefaces:

**Primary: Inter** (body, UI, data)  
Humanist sans-serif. Exceptional legibility at small sizes. Extensive OpenType features (tabular numbers, contextual alternates). Variable font for smooth weight transitions.

**Accent: Fraunces** (display, luxury moments, AI voice)  
High-contrast serif. Used sparingly for maximum impact: dashboard headlines, AI-generated content (to distinguish from system UI), premium display moments.

### Type Scale

All font sizes use a modular scale (1.25 ratio from 13px base):

```
text-xs:    11px / Line height: 16px / Tracking: 0.02em
text-sm:    13px / Line height: 20px / Tracking: 0.01em
text-base:  15px / Line height: 24px / Tracking: 0
text-md:    17px / Line height: 26px / Tracking: -0.01em
text-lg:    20px / Line height: 30px / Tracking: -0.01em
text-xl:    24px / Line height: 34px / Tracking: -0.02em
text-2xl:   30px / Line height: 40px / Tracking: -0.02em
text-3xl:   36px / Line height: 46px / Tracking: -0.03em
text-4xl:   48px / Line height: 58px / Tracking: -0.03em
text-5xl:   60px / Line height: 72px / Tracking: -0.04em
```

### Semantic Type Tokens

```
display-lg:    Fraunces · 60px · weight 700 · tracking -0.04em
display-md:    Fraunces · 48px · weight 600 · tracking -0.03em
display-sm:    Fraunces · 36px · weight 600 · tracking -0.03em
heading-xl:    Inter · 30px · weight 700 · tracking -0.02em
heading-lg:    Inter · 24px · weight 700 · tracking -0.02em
heading-md:    Inter · 20px · weight 600 · tracking -0.01em
heading-sm:    Inter · 17px · weight 600 · tracking -0.01em
heading-xs:    Inter · 15px · weight 600 · tracking 0
body-lg:       Inter · 17px · weight 400 · tracking -0.01em
body-md:       Inter · 15px · weight 400 · tracking 0
body-sm:       Inter · 13px · weight 400 · tracking 0.01em
label-lg:      Inter · 13px · weight 500 · tracking 0.03em · uppercase
label-md:      Inter · 11px · weight 600 · tracking 0.05em · uppercase
caption:       Inter · 11px · weight 400 · tracking 0.01em
code:          Mono · 13px · weight 400 · tracking 0.02em
```

---

## Chapter 4: Spacing System

### The 4pt Base Grid

All spacing in AdoreU is a multiple of 4px. This creates visual harmony across all components and layouts.

```
space-0:    0px
space-1:    4px
space-2:    8px
space-3:    12px
space-4:    16px
space-5:    20px
space-6:    24px
space-8:    32px
space-10:   40px
space-12:   48px
space-16:   64px
space-20:   80px
space-24:   96px
space-32:   128px
```

### Semantic Spacing Tokens

```
Component internal padding: space-3 (12px) to space-4 (16px)
Section gaps: space-6 (24px) to space-8 (32px)
Page padding: space-6 (24px) desktop / space-4 (16px) mobile
Content max-width: 1280px
Content comfortable width: 960px
```

---

## Chapter 5: Elevation System

Elevation communicates hierarchy and layering. AdoreU expresses elevation through a combination of shadow and background lightness — not just shadow alone.

```
elevation-0:  No shadow. bg-base. (Page surface)
elevation-1:  0 1px 2px rgba(0,0,0,0.06), 0 1px 3px rgba(0,0,0,0.1). bg-elevated. (Cards)
elevation-2:  0 4px 6px rgba(0,0,0,0.07), 0 2px 4px rgba(0,0,0,0.06). bg-elevated. (Panels)
elevation-3:  0 10px 15px rgba(0,0,0,0.10), 0 4px 6px rgba(0,0,0,0.05). bg-overlay. (Sheets, dropdowns)
elevation-4:  0 20px 25px rgba(0,0,0,0.10), 0 10px 10px rgba(0,0,0,0.04). bg-overlay. (Modals)
elevation-5:  0 25px 50px rgba(0,0,0,0.15). bg-overlay. (Command palette, spotlight)
```

---

## Chapter 6: Border Radius System

```
radius-sm:    4px    (badges, tags, small chips)
radius-md:    8px    (inputs, buttons, small cards)
radius-lg:    12px   (standard cards)
radius-xl:    16px   (large cards, panels)
radius-2xl:   24px   (modals, sheets)
radius-full:  9999px (pills, avatars)
```

---

## Chapter 7: Iconography

### Icon Library

AdoreU uses a custom icon set built on the Phosphor icon foundation with custom additions for hospitality-specific concepts. All icons are 24×24px with 1.5px stroke weight.

**Icon sizes:**
```
icon-xs:  12px (badges, inline text)
icon-sm:  16px (button icons, list items)
icon-md:  20px (standard navigation, cards)
icon-lg:  24px (primary actions, empty states)
icon-xl:  32px (feature illustrations, onboarding)
icon-2xl: 48px (hero moments, large empty states)
```

**Icon color:** Always inherits from the surrounding text context unless explicitly overridden for emphasis.

**Hospitality-specific icons:** Scissor (haircut), Brush (colour), Hands (treatment), Leaf (wellness), Crown (VIP), Sparkle (AI), Schedule (calendar with clock), Journey (path with milestones).

---

## Chapter 8: Component Visual Language

### Buttons

**Primary Button:**
- Background: bg-brand (brand-600)
- Text: text-inverse
- Height: 40px (standard), 36px (compact), 48px (large)
- Padding: 16px horizontal
- Radius: radius-md (8px)
- Hover: bg brand-700 (-10% lightness)
- Active: bg brand-800
- Disabled: opacity 0.5, not-allowed cursor
- Loading: spinner replaces icon, text remains

**Secondary Button:**
- Background: transparent
- Border: border-default
- Text: text-primary
- Hover: bg-elevated

**Ghost Button:**
- Background: transparent
- No border
- Text: text-brand
- Hover: bg-brand-subtle

**Danger Button:**
- Background: danger-500
- Text: text-inverse

**AI Button (unique):**
- Background: gradient (ai-500 → accent-500)
- Text: text-inverse
- Subtle animated shimmer on hover
- Glyph: sparkle icon

### Input Fields

```
Height:         40px (standard), 36px (compact)
Background:     bg-elevated
Border:         1px border-default
Border-radius:  radius-md (8px)
Padding:        12px horizontal, 10px vertical
Placeholder:    text-tertiary
Focus border:   border-focus (brand-500), 2px
Error border:   danger-500
Helper text:    text-sm text-secondary, 4px below input
Error text:     text-sm text-danger, 4px below input
```

### Cards

**Standard Card:**
```
Background:     bg-elevated
Border:         1px border-default
Border-radius:  radius-lg (12px)
Padding:        space-4 (16px) standard / space-6 (24px) large
Shadow:         elevation-1
```

**Highlighted Card (KPI, AI insight):**
```
Background:     bg-brand-subtle or bg-ai-subtle
Border:         1px border-brand or border-ai
Left accent:    4px solid brand-500 or ai-500
```

**Interactive Card (selectable, hoverable):**
```
Cursor:         pointer
Hover:          elevation-2, slight scale (1.005)
Active:         elevation-1, scale (0.998)
Selected:       border-brand, bg-brand-subtle
```

---

## Chapter 9: Motion System

### Motion Philosophy

Motion in AdoreU serves comprehension. Every transition, animation, and micro-interaction must help the user understand what happened, what is happening, or what will happen. Motion that exists only for visual interest is removed.

### Duration Scale

```
duration-fast:      100ms  (micro-interactions: button press, toggle)
duration-normal:    200ms  (standard transitions: dropdown, hover)
duration-moderate:  300ms  (page elements: card entrance, panel slide)
duration-slow:      400ms  (complex transitions: modal entrance, page change)
duration-deliberate: 600ms (AI typing effect, intentional moments)
```

### Easing Scale

```
ease-standard:    cubic-bezier(0.4, 0, 0.2, 1)  (most transitions)
ease-decelerate:  cubic-bezier(0, 0, 0.2, 1)    (elements entering viewport)
ease-accelerate:  cubic-bezier(0.4, 0, 1, 1)    (elements leaving viewport)
ease-spring:      cubic-bezier(0.34, 1.56, 0.64, 1) (bouncy confirmations)
```

### Core Animations

**Fade In:** opacity 0→1, duration-normal, ease-decelerate. Used for: tooltips, dropdowns, badges.

**Slide Up:** translateY(8px)→0 + opacity 0→1, duration-moderate, ease-decelerate. Used for: card entrances, panel reveals.

**Slide In Right:** translateX(100%)→0, duration-moderate, ease-decelerate. Used for: side sheets.

**Scale In:** scale(0.97)→1 + opacity 0→1, duration-moderate, ease-spring. Used for: modals, command palette.

**AI Pulse:** Subtle gradient animation on AI surfaces indicating active processing. Never disruptive.

**Skeleton Shimmer:** Left-to-right gradient sweep on skeleton loading states, duration-deliberate, infinite.

---

## Chapter 10: Data Visualization

### Chart Design Principles

1. **Charts answer one question.** A chart with three Y-axes and five data series answers no question clearly.
2. **Color encodes meaning, not decoration.** Brand colors for positive metrics. Neutral for reference data. Semantic colors (success/warning/danger) for threshold-based charts.
3. **Labels over legends.** Direct labels on data points are easier to read than a separate legend.
4. **Zero-baseline for bar charts, always.** Truncating a bar chart's Y-axis is a lie.

### Chart Types by Use Case

| Use Case | Chart Type |
|----------|-----------|
| Revenue over time | Line chart (with area fill) |
| Performance comparison | Bar chart (horizontal for many items) |
| Part-to-whole (services, payment types) | Donut chart |
| Distribution (appointment times) | Histogram |
| Correlation (visit frequency vs. LTV) | Scatter plot |
| Real-time operational state | Gauge / Status indicator |
| Geographic distribution | Map chart |

---

## Chapter 11: The AI Visual Language

### How AI Surfaces Are Distinguished

AI-generated content and AI-powered surfaces have a distinct but subtle visual identity that communicates "this came from the intelligence layer":

**AI Color Identity:** ai-500 to ai-600 gradient, applied to borders, icons, and select surfaces.

**AI Typography:** When AI-generated text is displayed in narrative form (Daily Brief, explanations, recommendations), it uses Fraunces — the accent typeface — to distinguish it from system UI text.

**AI Shimmer:** AI surfaces that are actively generating content show a subtle horizontal shimmer animation.

**AI Icon:** The sparkle (✦) icon consistently marks AI-sourced content.

**AI Confidence Indicator:** A small filled arc (like a partial circle) whose fill level represents confidence percentage. High confidence = nearly full arc. Low confidence = small arc with question mark.

---

## Chapter 12: Brand Identity Principles

### What AdoreU Looks Like

AdoreU is:
- **Warm but not casual** — Not clinical enterprise software, not playful consumer app
- **Premium but not intimidating** — Beautiful and high-quality without creating distance
- **Confident but not aggressive** — The design makes statements without demanding attention
- **Modern but timeless** — No trends that will feel dated in 2 years

### What AdoreU Does Not Look Like

- Pastel/baby-pink generic beauty app aesthetic
- Dark, heavy enterprise dashboard aesthetic
- Neon tech startup aesthetic
- Cluttered feature-showcase aesthetic

### Photography Direction

When photography is used (onboarding, marketing materials):
- Real salon environments, not stock photography studios
- Diverse professionals and guests (genuine diversity, not tokenism)
- Candid moments of craft and connection, not posed product shots
- Warm natural lighting, not harsh flash
- Focus on hands, texture, transformation — the craft

---

## Visual Design Deliverables

✅ Visual philosophy (premium restraint, hospitality warmth, single source of truth)  
✅ Primitive and semantic color token system (full dark mode support)  
✅ Two-typeface system with full semantic type tokens  
✅ 4pt spacing system with semantic tokens  
✅ 5-level elevation system  
✅ Border radius system  
✅ Iconography standards and hospitality-specific icons  
✅ Complete component visual language (buttons, inputs, cards)  
✅ Motion system (duration scale, easing scale, core animations)  
✅ Data visualization principles and chart type guidance  
✅ AI visual language (color identity, typography, confidence indicators)  
✅ Brand identity principles (what AdoreU is and is not)  

---

*This document is the visual DNA of AdoreU. Every pixel, every color application, every type choice, and every motion must trace back to the system defined here.*
