# AdoreU Technical Architecture: Repositories

This document maps out the Data Access Layer of AdoreU. The application uses the Repository Pattern to abstract Prisma queries, ensuring that Services do not directly depend on the ORM structure.

## Active Repositories

### `scheduling`
- `appointment.repository.ts`: Complex querying for calendar views, joining appointments, services, and staff.

### `today`
- `today-event.repository.ts`, `snoozed-action.repository.ts`, `dismissed-action.repository.ts`: Manages the state of the daily mission items.
- `today-workspace.repository.ts`, `today-invoice.repository.ts`, `today-appointment.repository.ts`: Highly optimized read-only queries for the fast-loading Today dashboard.

### `intelligence`
- `intelligence.repository.ts`: Manages AI decision logs and prepared actions.

### `catalog`
- `product.repository.ts`, `service.repository.ts`
- `membership.repository.ts`, `package.repository.ts`, `gift-card.repository.ts`

### `team`
- `team.repository.ts`: Fetches staff rosters, schedules, and permissions.

### `guest`
- `customer.repository.ts`: Handles customer lookup, history, and search.

### `revenue`
- `checkout.repository.ts`: Creates invoices, payments, and allocates tips.
- `expense.repository.ts`: Manages daily petty cash/expenses.

## Architecture & Performance Assessment
- **Read/Write Spread**: Repositories in `today` are predominantly Read-Only and heavily optimized for speed (fetching today's slice of data). Repositories like `checkout.repository.ts` are heavy Write/Transaction domains.
- **N+1 Risks**: Prisma generally avoids N+1 with `include` statements, but complex nested includes in `appointment.repository.ts` and `checkout.repository.ts` could cause query latency as the database grows.
- **Multi-tenancy**: Every repository method *must* enforce the `workspaceId` to prevent cross-tenant data leaks.
