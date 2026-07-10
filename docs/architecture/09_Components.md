# AdoreU Technical Architecture: Component Library

This document reviews the reusable UI components located in `src/components/ui`. AdoreU utilizes a highly customized version of `shadcn/ui` infused with premium aesthetics, micro-animations, and luxury styling.

## Component Inventory (43 Components)

### Base UI Elements
- `button.tsx`, `action-button.tsx`, `close-button.tsx`
- `input.tsx`, `textarea.tsx`, `label.tsx`, `input-group.tsx`
- `checkbox.tsx`, `switch.tsx`, `select.tsx`, `command.tsx`
- `badge.tsx`, `status-badge.tsx`
- `avatar.tsx`, `separator.tsx`
- `scroll-area.tsx`, `tabs.tsx`

### Layout & Containers
- `card.tsx`, `glow-card.tsx`
- `dialog.tsx`, `sheet.tsx`, `popover.tsx`
- `dropdown-menu.tsx`
- `table.tsx`, `data-table.tsx` (Complex data grid)

### Specialized / Luxury Elements
- `hospitality-loading.tsx`: A bespoke, premium loading state.
- `luxury-skeleton.tsx`: Shimmering luxury loaders.
- `adu-shimmer.tsx`, `skeleton.tsx`
- `transaction-success-overlay.tsx`, `success-sheet.tsx`: Delightful success states with animations.
- `conversational-empty-state.tsx`, `empty-state.tsx`: Rich empty states guiding the user.
- `progress-metric-card.tsx`, `metric-chart.tsx`, `metric-controls.tsx`: Advanced charting and BI visualizations.
- `stagger-list.tsx`, `page-transition.tsx`: Framer-motion driven layout animations.

### Media
- `image-upload.tsx`, `image-crop-upload.tsx`: Advanced media handling with cropping built-in.

## Assessment
- **Design System Alignment**: Components heavily use standard Tailwind classes but are augmented with specific animation libraries (`tw-animate-css`, `framer-motion`).
- **Reusability**: Highly reusable. The separation of `card.tsx` vs `glow-card.tsx` allows developers to opt-in to luxury aesthetics only where necessary.
- **Technical Debt**: Ensure that complex animated components (e.g. `transaction-success-overlay.tsx`) do not cause layout thrashing on lower-end devices.
