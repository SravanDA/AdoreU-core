# AdoreU Technical Architecture: Technology Stack & State Management

## Core Technology Stack
*(Expanded from 01_Project_Overview)*

- **Frontend**: Next.js 16.2.9, React 19.2.4
- **Backend**: Next.js Server Actions (Node.js runtime)
- **Database**: PostgreSQL (Supabase) + Prisma 7.8.0 ORM
- **Cache / Background**: Redis (ioredis), BullMQ (worker.ts)
- **Styling**: Tailwind CSS v4, base-ui, framer-motion

## State Management

### 1. Server State (React Query)
- **Library**: `@tanstack/react-query`
- **Usage**: Used extensively for data fetching on the client side (e.g., in the Calendar, Today page, and POS).
- **Caching**: Queries are cached using standard React Query defaults.
- **Optimistic Updates**: Used in drag-and-drop calendar operations (e.g., dragging an appointment optimistically updates the UI while the server mutation runs).

### 2. Local State
- **Library**: React `useState`, `useReducer`, and Context.
- **Usage**: Used for complex localized UI state, such as cart management in POS or multi-step checkout forms.
- **Note**: No global state management library like Redux or Zustand was detected in `package.json`. The architecture heavily leans on React Query for shared server state and standard Context for UI state.

### 3. Hydration & Server Components
- **Usage**: Next.js Server Components are used for initial fast paints and SEO, passing serialized data down to Client Components that hydrate React Query boundaries.

### 4. Duplicate State & Race Conditions
- **Risk**: Since Redux/Zustand is absent, deep prop drilling or excessive Context usage might be happening in complex trees (like the POS or Calendar). Relying strictly on React Query for server state mitigates most race conditions, provided query invalidation keys are strictly managed.
