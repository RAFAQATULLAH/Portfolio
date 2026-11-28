# Portfolio Web

Standalone Next.js App Router frontend for the portfolio. The Express API is maintained in a separate repository.

## Requirements

- Node.js 20 or later and npm
- Google Chrome for `npm run test:e2e` (the Playwright config uses the installed Chrome channel)
- The backend for real portfolio content and admin operations. Public pages show their empty/error-safe states if it is offline.

## Environment

Copy `.env.example` to `.env.local` and set:

| Variable | Exposure | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | Browser and server | API base URL. Locally use `http://localhost:4000/api`; in Vercel use `https://<deployed-backend-domain>/api`. |
| `NEXT_PUBLIC_SITE_URL` | Browser and server | Canonical frontend origin, e.g. `https://portfolio.example.com`. |
| `NEXT_PUBLIC_SUPABASE_URL` | Browser and server | Supabase project URL, used by Supabase SSR Auth. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Browser and server | Supabase publishable/anon key. Never put the service role key in this repository. |
| `REVALIDATE_SECRET` | Server only | Shared secret used by the backend when calling `/api/revalidate`. Never prefix it with `NEXT_PUBLIC_`. |

The Supabase anon key is intentionally browser-visible; Supabase RLS and the backend admin authorization enforce access. Service-role, Resend, and other backend secrets belong only in the backend deployment.

## Local development

```sh
npm install
cp .env.example .env.local
# Edit .env.local with your local API and Supabase values.
npm run gen:api-types
npm run dev
```

The API contract source is `openapi/openapi.json`. After the backend contract changes, update that file and run `npm run gen:api-types`; generated TypeScript lives in `src/types/api.d.ts`.

Useful checks:

```sh
npx tsc --noEmit
npm run lint
npm run build
npm run test:e2e
```

Playwright smoke tests start the Next.js dev server automatically. The contact test stubs the API response, so it does not create a real message. For Lighthouse, start the production server in one terminal (`npm run build && npm start`) and run `npm run lighthouse` in another; the HTML report is written to `lighthouse-report.html`.

## Vercel deployment

Import this repository as a Next.js project. Set the following Vercel environment variables for Production and Preview as appropriate, then redeploy:

```text
NEXT_PUBLIC_API_URL=https://<deployed-backend-domain>/api
NEXT_PUBLIC_SITE_URL=https://<frontend-domain>
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<Supabase publishable-or-anon-key>
REVALIDATE_SECRET=<same-random-secret-configured-in-the-backend>
```

`NEXT_PUBLIC_API_URL` must target the deployed Express backend's `/api` base. Configure the backend CORS allowlist to include the deployed frontend origin, and configure Supabase Auth's site/redirect URLs for that frontend domain. `REVALIDATE_SECRET` is a server-only Vercel variable; it is not exposed to browser code.

The application adds Content Security Policy, frame denial, MIME sniffing protection, referrer policy, and a restricted permissions policy through `next.config.ts`.
