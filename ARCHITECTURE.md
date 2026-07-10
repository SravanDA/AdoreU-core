# AdoreU Architecture

AdoreU is built using an **AI-Native Outcome OS Architecture**. We have moved away from traditional horizontal slices (frontend/backend) and fragmented micro-services, organizing instead by **Core Business Outcomes**.

## High-Level Domains

The system is organized into the following core domains, living under `src/domains/`:

1. **`guest`**: Replaces the old `customer` domain. The Guest is the center of the AdoreU universe. Includes profiles, journeys, and lifetime value tracking.
2. **`scheduling`**: Manages time, capacity, and availability. Includes appointments, resource intelligence, and exceptions.
3. **`revenue`**: Manages all value exchange. Includes checkout, invoicing, packages, and recurring memberships.
4. **`catalog`**: Replaces old `services` and `inventory`. The static definition of what the business sells (services, retail items, back-bar stock).
5. **`team`**: The internal staff, their roles, and their performance.
6. **`intelligence`**: The "Brain" of AdoreU. Unifies forecasting, projections, daily-briefs, business health, automations, and AI agents into a single cohesive domain.
7. **`communication`**: Manages all outbound interactions (SMS, WhatsApp, Email).

## Platform Infrastructure

Underlying these domains is the `src/platform/` layer, containing:

- **`identity`**: Auth and session management.
- **`workspace`**: Multi-tenant workspace configuration and isolation.
- **`search`**: Cross-domain semantic search and command palettes.
- **`compliance`**: Audit logs, GDPR, and privacy controls.

## Application Layer

The `src/app/` directory handles routing and Next.js specific concerns. It remains as thin as possible, delegating business logic to the domain services.

## Technical Stack

- **Framework**: Next.js 16 (App Router)
- **Database**: Prisma ORM
- **Styling**: TailwindCSS
- **State**: React Server Components + Client Actions
