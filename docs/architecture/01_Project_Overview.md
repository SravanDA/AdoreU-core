# AdoreU Technical Architecture: Project Overview

## 1. Project Structure

AdoreU is built as a modern, monolithic web application using the Next.js App Router paradigm, strictly typed with TypeScript. It embraces a Domain-Driven Design (DDD) approach to organize business logic inside `src/domains`, decoupling it from the Next.js routing layer in `src/app`. 

### Folder Structure
- `src/app/`: Next.js App Router file-system routing (Pages, Layouts).
- `src/domains/`: Business logic organized by domain. Each domain typically contains its own components, services, and state.
- `src/components/`: Shared, reusable UI components.
- `src/lib/`: Global utilities, configuration, and helpers.
- `src/platform/`: Core platform infrastructure code.
- `src/shared/`: Shared interfaces, types, and cross-domain utilities.
- `src/e2e/`: Playwright end-to-end tests.
- `src/test/`: Vitest configuration and utilities.
- `prisma/`: Database schema, migrations, and seeding scripts.
- `public/`: Static assets.

## 2. Technology Stack

### Core Frameworks & Languages
- **Framework:** Next.js (v16.2.9) - App Router
- **Runtime:** Node.js (v20+)
- **Language:** TypeScript (v5)
- **Library:** React (v19.2.4)
- **Package Manager:** npm

### Design System & UI
- **Styling:** Tailwind CSS (v4)
- **Component Library:** shadcn/ui, `@base-ui/react`
- **Icons:** `lucide-react`
- **Animations:** `framer-motion`, `tw-animate-css`
- **Interactions:** `@dnd-kit/core` (Drag and Drop), `lenis` (Smooth scrolling)
- **Typography:** `@fontsource-variable/mona-sans`

### Data & State Management
- **Database:** PostgreSQL
- **ORM:** Prisma (v7.8.0) with `@prisma/adapter-pg`
- **State Management:** `@tanstack/react-query` (Server state & caching), Local React State.
- **Data Fetching/Mutations:** `next-safe-action` for type-safe Server Actions.
- **Validation:** `zod`

### Authentication & Authorization
- **Provider:** Supabase Auth (`@supabase/ssr`)
- **Security:** bcrypt, row-level security (RLS) via workspace isolation.

### Infrastructure & Background Jobs
- **Caching & Queues:** Redis (`ioredis`), `bullmq` for worker jobs.
- **AI/ML:** `openai` SDK for intelligence features.
- **Environment Variables:** `dotenv`, `.env` configurations.

### Quality Assurance & Tooling
- **Unit/Integration Testing:** Vitest, React Testing Library.
- **E2E Testing:** Playwright.
- **Linting & Formatting:** ESLint.

## 3. Architecture Pattern
The repository uses a **Vertical Slice Architecture** within the `src/domains/` directory, while relying on Next.js purely as the delivery mechanism. Background processing is handled out-of-band via a worker process (`src/worker.ts` using BullMQ).
