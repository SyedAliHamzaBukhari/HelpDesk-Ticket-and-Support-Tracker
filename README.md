# HelpDesk Ticket Support Tracker

Next.js App Router project using TypeScript, Tailwind CSS, and shadcn/ui. The project is also set up with Prisma, Supabase, Zod, React Hook Form, Recharts, Vitest, React Testing Library, and Playwright.

## Getting started

Use Node.js 20.9 or newer. Install dependencies with `npm install`, then copy `.env.example` to `.env` and fill in the PostgreSQL and Supabase values before using those services.

Start the development server with:

```bash
npm run dev
```

## Useful commands

| Command | Purpose |
| --- | --- |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Check TypeScript |
| `npm test` | Run Vitest and React Testing Library tests |
| `npm run test:watch` | Run Vitest in watch mode |
| `npm run test:e2e` | Run Playwright end-to-end tests |
| `npm run prisma:generate` | Generate the Prisma client |
| `npm run prisma:migrate` | Create/apply a Prisma migration |
| `npm run build` | Build the Next.js app |

Install the Playwright browser once before running end-to-end tests:

```bash
npx playwright install chromium
```

Keep Supabase service-role keys and database credentials server-side; never expose them through `NEXT_PUBLIC_*` variables.
