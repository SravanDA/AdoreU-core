# AdoreU

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Next.js](https://img.shields.io/badge/Next.js-16-black)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4.x-38bdf8)](https://tailwindcss.com/)
[![Vitest](https://img.shields.io/badge/Tests-Vitest-green)](https://vitest.dev/)

**AdoreU** is a next-generation luxury operating system designed for modern salons, spas, and wellness establishments. Engineered with an intentional, low-cognitive-load design philosophy, AdoreU replaces cluttered, overwhelming dashboards with a fluid, high-velocity operating experience.

---

## Highlights & Capabilities

- 📅 **Intelligent Scheduling & Calendar**: Real-time appointment timeline, double-booking prevention, walk-in express check-in, and smart gap recovery.
- 💳 **High-Velocity POS & Checkout**: Multi-tender split settlements, tips allocation, digital receipts, refund processing, and automated cash drawer float reconciliations.
- 👥 **Guest Intelligence & Profiles**: 360° guest history, appointment formulas/notes, patch test compliance sentinel, VIP tracking, and predictive rebooking alerts.
- 🏢 **Multi-Tenant Architecture**: Deep workspace tenant isolation with custom business hours, holidays, and multi-location capability.
- ⚡ **Event-Driven Resilience**: Reliable background job execution and asynchronous processing backed by BullMQ and Redis.
- 📈 **Real-Time Analytics & Intelligence**: Dynamic yield forecasts, staff utilization matrix, and automated end-of-day debriefs.

---

## Tech Stack

| Domain | Technology |
|---|---|
| **Framework** | [Next.js 16](https://nextjs.org/) (App Router & Turbopack) |
| **Language** | [TypeScript](https://www.typescriptlang.org/) (Strict type-checking) |
| **Database** | [PostgreSQL](https://www.postgresql.org/) (Compatible with Neon & Supabase) |
| **ORM** | [Prisma 7](https://www.prisma.io/) (`@prisma/client`) |
| **Caching & Queues** | [Redis](https://redis.io/) / [BullMQ](https://docs.bullmq.io/) |
| **Authentication** | [Supabase SSR](https://supabase.com/docs/guides/auth/server-side/nextjs) + WebAuthn/Passkeys |
| **UI Components** | [shadcn/ui](https://ui.shadcn.com/), [Base UI](https://base-ui.com/), [HeroUI](https://heroui.com/) |
| **Styling & Motion** | [Tailwind CSS 4](https://tailwindcss.com/), [Framer Motion](https://www.framer.com/motion/) |
| **Testing** | [Vitest](https://vitest.dev/) (Unit/Integration) & [Playwright](https://playwright.dev/) (E2E) |

---

## Quickstart (Local Development)

### 1. Prerequisites

- [Node.js](https://nodejs.org/) (v20 or higher)
- [Docker & Docker Compose](https://www.docker.com/)
- [npm](https://www.npmjs.com/) (v10+)

### 2. Clone and Install

```bash
git clone https://github.com/your-username/adoreu.git
cd adoreu
npm install
```

### 3. Start Local Database & Redis

Use the included Docker Compose configuration to start local PostgreSQL and Redis:

```bash
docker compose up -d
```

### 4. Configure Environment Variables

Copy the example environment configuration:

```bash
cp .env.example .env
```

The default values in `.env.example` are pre-configured to connect directly to the local Docker containers:
- `DATABASE_URL="postgresql://adoreu:adoreu@localhost:5432/adoreu"`
- `REDIS_URL="redis://localhost:6379"`

### 5. Initialize Database & Seed Demo Data

```bash
# Push Prisma schema to local database
npm run db:push

# Seed initial workspace, staff, services, and demo appointments
npm run db:seed
```

### 6. Run the Application

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Scripts & Commands

| Script | Command | Purpose |
|---|---|---|
| **Development** | `npm run dev` | Starts Next.js with Turbopack |
| **Build** | `npm run build` | Builds optimized production bundle |
| **Typecheck** | `npx tsc --noEmit` | Runs full TypeScript validation |
| **Lint** | `npm run lint` | Runs ESLint 9 across source files |
| **Unit Tests** | `npm test` | Runs Vitest unit & integration suites |
| **Database Sync** | `npm run db:push` | Pushes Prisma schema to database |
| **Database Seed** | `npm run db:seed` | Seeds foundational data and demo salon |
| **Worker** | `npm run worker` | Runs background BullMQ worker process |

---

## Contributing

We welcome community contributions! Please read our [Contributing Guide](CONTRIBUTING.md) and [Code of Conduct](CODE_OF_CONDUCT.md) before submitting pull requests.

---

## Security

If you discover a security vulnerability, please review our [Security Policy](SECURITY.md) for reporting guidelines. Please do not open public issues for security vulnerabilities.

---

## License

AdoreU is licensed under the [MIT License](LICENSE).

### Third-Party License Notice

This project uses [GSAP](https://gsap.com/) (GreenSock Animation Platform) for calendar drag-and-drop and page entrance animations. GSAP is free to use in projects like this under its ["No Charge" license](https://gsap.com/licensing/), but it is **not** MIT-licensed. If you fork this project for a product that charges users for GSAP-powered features, review GSAP's licensing terms. All other dependencies are MIT/Apache-2.0/ISC compatible.
