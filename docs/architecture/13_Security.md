# AdoreU Technical Architecture: Security & Authorization

## 1. Authentication
- **Provider**: Supabase Auth handles user sessions.
- **Implementation**: Managed via `@supabase/ssr` cookies in the Next.js middleware and Server Actions.

## 2. Multi-tenancy & Workspace Isolation
- **Structure**: The system is highly multi-tenant. Every major database model includes a `workspaceId` foreign key.
- **Row-Level Security (RLS)**: Because the database is hosted on Supabase, it is highly likely that RLS policies are employed at the database level to restrict rows to `auth.uid()` and their associated workspaces.
- **Prisma Layer**: Every repository enforces data isolation by requiring `workspaceId` as a mandatory parameter for reads/writes.

## 3. Authorization (Roles & Permissions)
- **Role Model**: The `Role` and `Capability` models define granular permissions.
- **Checking Permissions**: Capabilities are verified before critical mutations (e.g., `checkout.service.ts`, `inventory.service.ts`). Staff members have specific roles (e.g., Owner, Manager, Stylist) that restrict UI elements and API access.

## 4. Security Risks & Branch Isolation
- **Risk**: Missing RLS policies. If Prisma is bypassing RLS (using a direct DB connection rather than a user-scoped one), isolation relies entirely on application-level filtering (`where: { workspaceId }`). A missing filter could cause massive data leaks.
- **Risk**: Server Actions must robustly verify the session and authorization capabilities. Bypassing UI-level checks via direct API POSTs must be blocked by the `next-safe-action` middleware.
