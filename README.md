# Grolyx

Grolyx is a multi-business daily reporting workspace for business owners and their appointed business heads.

## Features

- Owner registration and credential sign-in with Auth.js JWT sessions.
- Business creation, KPI configuration, editing, archiving, and head invitations.
- 48-hour invitation tokens stored as SHA-256 hashes.
- Business-head access scoped to assigned businesses.
- Daily KPI submissions with date backfill, validation, notes, and upsert protection.
- Owner overview, per-business charts, submission status, and searchable report history.
- Resend-powered business-head invitations with expiring, one-time acceptance links.
- Razorpay monthly subscriptions, server-side payment verification, signed webhook updates, and plan-based business limits.
- Vercel Web Analytics page views through the shared Next.js root layout.
- Cream, evergreen, and muted-gold responsive interface using the supplied Grolyx brand assets.

## Local setup

1. Install Node.js 20.9 or later.
2. Copy .env.example to .env.local and set MONGODB_URI and AUTH_SECRET.
3. Set RESEND_API_KEY and RESEND_FROM to send invitation emails. RESEND_FROM must use a domain verified in Resend; RESEND_REPLY_TO can be a Gmail address.
4. For billing, create Razorpay subscription plans and configure the Razorpay variables below. Start with Razorpay Test Mode keys.
5. Run npm install, then npm run dev.

## Environment variables

| Variable | Purpose |
| --- | --- |
| MONGODB_URI | MongoDB connection string |
| AUTH_SECRET | Secret used to sign Auth.js sessions |
| AUTH_URL | Application base URL |
| RESEND_API_KEY | Resend API key for invitation email |
| RESEND_FROM | Sender address on a domain verified in Resend, e.g. `Grolyx <invites@your-domain>` |
| RESEND_REPLY_TO | Reply address for invitation emails; can be `info.grolyx@gmail.com` |
| RAZORPAY_KEY_ID | Razorpay API key ID (safe to return to the checkout browser) |
| RAZORPAY_KEY_SECRET | Razorpay API secret; server only |
| RAZORPAY_WEBHOOK_SECRET | Secret created for the Razorpay webhook endpoint |
| RAZORPAY_PLAN_GROWTH | Razorpay monthly plan ID for Growth (₹999, 3 businesses) |
| RAZORPAY_PLAN_PORTFOLIO | Razorpay monthly plan ID for Portfolio (₹1,499, 5 businesses) |

## Payment setup

1. In Razorpay Test Mode, create two subscription plans: Growth at ₹999 per month and Portfolio at ₹1,499 per month. Copy each plan ID into the matching `RAZORPAY_PLAN_*` variable.
2. Generate Test Mode API keys and set `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` in Vercel. Keep the secret server-side; do not add a `NEXT_PUBLIC_` prefix.
3. Add a Test Mode webhook pointing to `https://grolyx.vercel.app/api/billing/webhook`. Set a webhook secret and subscribe to `subscription.activated`, `subscription.charged`, `subscription.pending`, `subscription.halted`, `subscription.paused`, `subscription.cancelled`, `subscription.completed`, `subscription.resumed`, and `subscription.authenticated`. Set that secret as `RAZORPAY_WEBHOOK_SECRET` in Vercel.
4. Add all values to the relevant Vercel environment, then redeploy. Test a successful checkout, a cancelled checkout, subscription activation, and cancellation before switching to Live Mode keys, plan IDs, and webhook secret.

The app checks Razorpay signatures on the server before enabling a paid plan. It grants 1 active business on Free, 3 on Growth, and 5 on Portfolio. Owners can cancel renewal from Plan & billing; access continues through the current paid period.

## Invitation email setup

Create a Resend API key and set `RESEND_API_KEY` in Vercel. Resend requires a verified sending domain, so `info.grolyx@gmail.com` can be used as `RESEND_REPLY_TO` but cannot be the sender domain. Use a sender such as `Grolyx <invites@your-verified-domain>` for `RESEND_FROM`.

All protected API routes resolve the session and query ownership or business-head membership from MongoDB. Client-provided business IDs are never sufficient for access.

## Admin dashboard

To create the first admin, register or use an existing account with the email you want for the admin login. Add that email to `ADMIN_EMAILS` in Vercel and redeploy. Sign in with the same email and password on the normal login form; the server grants the admin role automatically and saves it to MongoDB. Remove the bootstrap email from `ADMIN_EMAILS` after the first successful admin sign-in. Admins can update their login email or password from `/admin/settings`; the server checks the current password and stores the new password as a hash. Plan counts reflect verified Razorpay subscriptions. Last-active tracking and account suspension are not connected yet.

## Web Analytics

The app renders the official `@vercel/analytics` component from the root layout. Web Analytics is enabled for the Grolyx Vercel project. After deployment and real visits, page-view data appears in the Vercel project’s Analytics section.

## Project structure

- `src/app` contains Next.js pages, layouts, and API route handlers.
- `src/features` groups interface and domain code by product area, such as auth, businesses, reports, and landing pages.
- `src/components/ui` contains reusable UI primitives.
- `src/server` contains database connections, authentication helpers, security utilities, and data models.
- `src/lib` contains cross-feature helpers.
- `src/types` contains shared TypeScript declarations.
- `public` contains static assets.
