# AdoreU

AdoreU is a next-generation luxury operating system for salons and spas. Built to replace traditional, cluttered admin dashboards, AdoreU provides a calm, intentional, and effortless interface for managing staff, appointments, and daily business operations.

## Architecture

*   **Framework**: Next.js (App Router)
*   **Language**: TypeScript
*   **Database**: PostgreSQL
*   **ORM**: Prisma
*   **Auth & Storage**: Supabase
*   **Testing**: Vitest (Unit) + Playwright (E2E)
*   **UI Components**: shadcn/ui & Base UI (Headless)
*   **Styling**: Tailwind CSS

## Getting Started

### Prerequisites

*   Node.js (v18+)
*   Docker (Optional, for local PostgreSQL)

### Installation

1.  Clone the repository.
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Set up environment variables in a `.env` file (see `.env.example` if available).

### Database Setup

1.  Push the Prisma schema to your database:
    ```bash
    npm run db:push
    ```
2.  Seed the database:
    ```bash
    npm run db:seed
    ```

### Running the Application

Start the development server (runs on port 8008 by default):
```bash
npm run dev
```

Open [http://localhost:8008](http://localhost:8008) in your browser.

## Testing

Run unit and integration tests:
```bash
npm run test
```

Run End-to-End tests (UI mode):
```bash
npx playwright test --ui
```
