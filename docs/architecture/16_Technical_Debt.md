# AdoreU Technical Architecture: Technical Debt

Based on a static analysis of the codebase, the following technical debt and architectural risks were identified:

## 1. Massive Prisma Schema
- **Issue**: The `schema.prisma` file is roughly 168KB and contains 141 models.
- **Risk**: As the team grows, merge conflicts in this single file will become a massive bottleneck. Prisma generation times and TS compilation times will also degrade.
- **Recommendation**: Split the Prisma schema into multiple files (supported in recent Prisma versions) aligned with the `src/domains` boundaries.

## 2. Server Action Bloat
- **Issue**: Relying purely on Next.js Server Actions for all mutations can lead to logic bleeding into the UI layer if not strictly routed through Domain Services.
- **Risk**: Difficult to expose a public REST or GraphQL API later, as the logic is tightly bound to Next.js specific paradigms.

## 3. UI Component Complexity
- **Issue**: Certain UI components are becoming very large (e.g., `transaction-success-overlay.tsx` is 11KB, `hospitality-loading.tsx` is 10KB).
- **Risk**: Harder to maintain, higher risk of performance degradation.
- **Recommendation**: Break down complex, animated overlays into smaller, composable sub-components.

## 4. "Intelligence" Domain Entanglement
- **Issue**: The `intelligence` domain inherently needs to know about every other domain (sales, appointments, inventory) to make decisions.
- **Risk**: This risks turning the `intelligence` domain into a "God module" that creates circular dependencies. 
- **Recommendation**: Strictly enforce the Event/Outbox pattern. The intelligence domain should only consume events, never directly query operational repositories if it can be avoided, or rely on read-only projection tables.
