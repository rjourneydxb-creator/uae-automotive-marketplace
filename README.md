# UAE Automotive Marketplace

A marketplace for new and used cars across the UAE: buyers search and contact
sellers, private sellers and dealers list cars, and admins moderate listings.

Built with Next.js (App Router, TypeScript, Tailwind CSS), Supabase (Postgres,
Auth, Storage) and Vercel. The full build plan follows the project blueprint.

## Getting started

```bash
npm install
cp .env.example .env.local   # fill in the Supabase URL and anon key
npm run dev                  # http://localhost:3000
```

### Useful scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Local dev server |
| `npm run lint` | ESLint |
| `npm run typecheck` | Generate route types and run `tsc` |
| `npm test` | Unit tests (Vitest) |
| `npm run build` | Production build |

### Database

Migrations live in `supabase/migrations` and are the only way the schema
changes. With Docker running you can start a local database with
`npx supabase db start`, which applies every migration, then run the RLS tests:

```bash
psql "postgresql://postgres:postgres@127.0.0.1:54322/postgres" -v ON_ERROR_STOP=1 -f tests/rls/rls_test.sql
```

Security model:

- Row Level Security is on for every table.
- Sellers and dealer teams can only read and change their own listings and leads.
- Status changes are enforced in the database: sellers can submit for review,
  pause or mark sold, but only moderators (via server code) can publish.
- Admin actions run on the server with the service-role key, which never
  reaches the browser.

## Project layout

```
app/              routes: (public), (auth), dashboard, api, sitemap, robots
components/       ui kit, layout, auth forms
lib/              supabase clients, auth (data access layer), validation, site config
supabase/         migrations, seed, local config
tests/            unit tests (Vitest) and RLS tests (SQL)
```

## Deployment

- Every pull request gets a Vercel preview deployment.
- Merging to `main` deploys production.
- Environment variables are set in Vercel, never committed.
