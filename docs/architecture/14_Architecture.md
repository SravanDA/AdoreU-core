# AdoreU Technical Architecture: Architecture & Event System

## 1. Overall Architectural Pattern
AdoreU uses a **Modular Monolith** pattern.
- The codebase is structured using **Vertical Slice / Domain-Driven Design (DDD)** inside `src/domains`.
- **Presentation Layer**: Next.js App Router (React Components, Server Components).
- **Application/Service Layer**: Domain Services containing business logic.
- **Data Access Layer**: Repositories abstracting Prisma.

## 2. Event System
The application relies heavily on an asynchronous, event-driven backbone to decouple domains.

### Implementation
- **Outbox Pattern**: Events are likely written to a transactional outbox table or immediately pushed to a message queue (`bullmq`) to ensure consistency.
- **Domain Events**: Services emit domain events (e.g., `AppointmentCreated`, `CheckoutCompleted`).
- **Listeners**: Other domains listen to these events asynchronously. For example:
  - When `CheckoutCompleted` is fired, the `intelligence` domain updates the customer's LTV metrics.
  - The `automation` domain evaluates trigger rules to send a thank-you SMS.

### Infrastructure
- **Redis (`ioredis`)**: Acts as the message broker and cache layer.
- **Worker (`worker.ts`)**: A dedicated Node.js process (likely running in a separate container or dyno) that pulls jobs from BullMQ to process background tasks (e.g., sending emails, running AI batch jobs).

## 3. Realtime & WebSockets
- Realtime capabilities (e.g., live calendar updates across multiple devices in the salon) are powered by **Supabase Realtime** capabilities (detectable via the `@supabase/supabase-js` usage).
- **Polling**: Fallback mechanism if WebSockets fail, managed via React Query's `refetchInterval` where appropriate.

## 4. Circular Dependencies Mitigation
By using an Event System, the `scheduling` domain does not need to directly import the `marketing` domain. This prevents circular dependency issues and keeps the dependency graph acyclic.
