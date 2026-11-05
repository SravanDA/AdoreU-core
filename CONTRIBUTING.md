# Contributing to AdoreU

Thank you for your interest in contributing to AdoreU! AdoreU is a next-generation luxury operating system for salons, spas, and wellness businesses.

We welcome contributions from developers of all backgrounds. Please take a moment to review this guide before getting started.

---

## Code of Conduct

By participating in this project, you agree to abide by our [Code of Conduct](CODE_OF_CONDUCT.md).

---

## Development Setup

### Prerequisites

- **Node.js**: v20 or higher
- **Docker & Docker Compose**: For local PostgreSQL and Redis
- **npm**: v10+

### 1. Fork & Clone

```bash
git clone https://github.com/<your-username>/adoreu.git
cd adoreu
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Start Local Services

Spin up local PostgreSQL and Redis using Docker Compose:

```bash
docker compose up -d
```

### 4. Configure Environment Variables

Copy the example environment configuration:

```bash
cp .env.example .env
```

The default values in `.env.example` connect directly to the local Docker containers:
- `DATABASE_URL="postgresql://postgres:postgres@localhost:5432/adoreu?sslmode=disable"`
- `REDIS_URL="redis://localhost:6379"`
- `AUTH_SECRET="dev-secret-change-in-production"`

### 5. Setup the Database

Push the Prisma schema and seed test data:

```bash
npm run db:push
npm run db:seed
```

### 6. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) (or the port shown in your terminal) to view the application.

---

## Quality Standards & Verification

Before submitting a Pull Request, verify that all local checks pass:

```bash
# 1. Type check
npx tsc --noEmit

# 2. Lint check
npm run lint

# 3. Unit and integration tests
npm test

# 4. Production build check
npm run build
```

---

## Pull Request Guidelines

1. **Branch Naming**: Use descriptive prefixes:
   - `feat/<feature-name>`
   - `fix/<bug-name>`
   - `docs/<doc-update>`
   - `refactor/<cleanup>`
2. **Commit Messages**: Follow [Conventional Commits](https://www.conventionalcommits.org/):
   - `feat(scheduling): add calendar recurrence picker`
   - `fix(pos): calculate correct tax on multi-tender split`
3. **Keep PRs Focused**: One logical change per PR is easier to review and merge quickly.

---

## Architecture Overview

- **Framework**: Next.js 16 (App Router with Turbopack)
- **Database & ORM**: PostgreSQL with Prisma ORM (`@prisma/client`)
- **Queue & Async**: BullMQ with Redis
- **UI & Styling**: Tailwind CSS, Radix / Base UI, HeroUI, Framer Motion
- **Testing**: Vitest (Unit/Integration) & Playwright (E2E)

Thank you for helping make AdoreU exceptional!

