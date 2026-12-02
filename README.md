# Dearday

A minimal, mobile-responsive daily calendar journal built with **TanStack Start**, **TanStack Router**, **TanStack Query**, **shadcn/ui**, **Drizzle ORM**, and **Neon Postgres**.

## Features

- **Monthly Calendar View (`/`)**: Browse any month/year with quick-jump selectors, `Prev` / `Today` / `Next` controls, and keyboard navigation (`←` / `→`).
- **Create & Edit Entries (`/new`)**: Click any empty date to write a journal entry with local multi-image previews.
- **View, Edit & Delete**: Click any populated date cell to open its full entry and image carousel in a dialog, with **Edit** and **Delete** (confirmation prompt) actions.
- **Neon Postgres + Drizzle ORM**: Persistent storage for daily entries (`entries` table).

## Tech Stack

- **Framework:** [TanStack Start](https://tanstack.com/start) + [TanStack Router](https://tanstack.com/router) + [TanStack Query](https://tanstack.com/query)
- **UI:** [shadcn/ui](https://ui.shadcn.com) (`radix` base, Tailwind CSS v4)
- **Database:** [Neon](https://neon.tech) Postgres + [Drizzle ORM](https://orm.drizzle.team)
- **Agent Guidance:** [TanStack Intent](https://tanstack.com/intent)

## Getting Started

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Create `.env` (or `.env.local`) in the project root:
   ```env
   DATABASE_URL="postgresql://neondb_owner:YOUR_PASSWORD@YOUR_HOST/neondb?sslmode=require&channel_binding=require"
   ```

3. **Push the database schema:**
   ```bash
   npx drizzle-kit push
   ```

4. **Start the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

## Scripts

- `npm run dev` — Start Vite dev server on port 3000
- `npm run build` — Build client and SSR bundles
- `npm run db:push` — Push Drizzle schema to Postgres
- `npm run db:studio` — Open Drizzle Studio
- `npm run deploy` — Build and deploy with Wrangler
