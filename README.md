# Grolyx

Grolyx is a multi-business daily reporting workspace for business owners and their appointed business heads.

## Features

- Owner registration and credential sign-in with Auth.js JWT sessions.
- Business creation, KPI configuration, editing, archiving, and head invitations.
- 48-hour invitation tokens stored as SHA-256 hashes.
- Business-head access scoped to assigned businesses.
- Daily KPI submissions with date backfill, validation, notes, and upsert protection.
- Owner overview, per-business charts, submission status, and searchable report history.
- Dark charcoal and golden-yellow responsive interface using the supplied Grolyx brand logo.

## Local setup

1. Install Node.js 20.9 or later.
2. Copy .env.example to .env.local and set MONGODB_URI and AUTH_SECRET.
3. Set RESEND_API_KEY and a verified RESEND_FROM address to send invitation emails. In development, invitations show a local acceptance link when email credentials are not configured.
4. Run npm install, then npm run dev.

## Environment variables

| Variable | Purpose |
| --- | --- |
| MONGODB_URI | MongoDB connection string |
| AUTH_SECRET | Secret used to sign Auth.js sessions |
| AUTH_URL | Application base URL |
| RESEND_API_KEY | Resend API key for invitation email |
| RESEND_FROM | Verified sender address |

All protected API routes resolve the session and query ownership or business-head membership from MongoDB. Client-provided business IDs are never sufficient for access.

## Admin dashboard

Register an account, then add its email to ADMIN_EMAILS in Vercel (and redeploy) to allow Admin sign-in at /login. The server checks this allowlist on sign-in and on /admin. Subscription, activity, and account suspension fields are placeholders until those backend features are added.

## Project structure

- `src/app` contains Next.js pages, layouts, and API route handlers.
- `src/features` groups interface and domain code by product area, such as auth, businesses, reports, and landing pages.
- `src/components/ui` contains reusable UI primitives.
- `src/server` contains database connections, authentication helpers, security utilities, and data models.
- `src/lib` contains cross-feature helpers.
- `src/types` contains shared TypeScript declarations.
- `public` contains static assets.