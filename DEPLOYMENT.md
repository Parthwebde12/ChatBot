# Deployment and environment setup

The app runs on Next.js App Router and can be deployed to Vercel. Chat requests
use Groq; confirmed bookings are stored in Neon Postgres.

## Environment variables

Copy `.env.example` to `.env.local` for local work. Add the same values in
Vercel under **Project Settings → Environment Variables**. Set values for
Development, Preview, and Production as needed; Preview and Production should
use separate Neon branches or databases.

| Variable | Required | Purpose |
|---|---|---|
| `GROQ_API_KEY` | Yes, for chat | Groq API key. Keep it server-side; never prefix it with `NEXT_PUBLIC_`. |
| `GROQ_MODEL` | Yes, for chat | Groq model ID your key can access and that supports tool calling. |
| `BOOKING_PROPOSAL_SECRET` | Yes, for booking | Random secret with at least 32 characters. Keep it identical across app instances in the same environment so proposals verify. |
| `DATABASE_URL` | Yes, for booking | Neon Postgres connection string for the matching environment. |

The values in `.env.example` are placeholders. Create a strong signing secret
locally with `node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"`.
Do not commit `.env.local` or paste secrets into source control.

## Configure Neon

Create a Neon project and copy its pooled or direct connection string into
`DATABASE_URL`. The app creates the small `bookings` table on the first
confirmation request. Use a separate Neon branch for Preview so test bookings
do not land in production data. The table uses the signed proposal ID as its
primary key to reject duplicate confirmations.

## Local verification

```powershell
npm ci
Copy-Item .env.example .env.local
# Replace placeholders in .env.local, then:
npm run dev
```

Before sharing a deployment, run:

```powershell
node --test app\api\chat\route.test.ts app\api\bookings\route.test.ts lib\tools\tools.test.ts
npm run lint
npm run build
```

The prompt-injection regression test captures the provider request after the
response stream is consumed and verifies untrusted assistant history is not
sent. A passing test suite or build alone does not verify live Groq or Neon
credentials, so send a real chat message and a test booking after deploying.

## Vercel release steps

1. Import the repository into Vercel and keep the detected Next.js build
   settings (`npm run build`).
2. Add the environment variables above to Preview and Production. Use separate
   Groq keys if desired and separate Neon branches for isolation.
3. Deploy a Preview and check the homepage, chat response, package/media cards,
   proposal date validation, and a confirmed test booking in the Preview
   database.
4. Confirm all required Production variables are present before promoting or
   deploying to Production. Confirm the production Neon branch is selected.
5. Keep the prior Vercel deployment available for rollback. If a release fails,
   redeploy the last healthy build; do not point the app at a different database
   as part of rollback.

If chat fails after deploying, check the Vercel function logs for
`Chat model request failed`. It includes the status code and provider message
(for example `401` for a bad key, `404` for an unavailable model, `429` for a
rate limit).

No deployment or paid service is started by these instructions. The Groq free
tier may be rate-limited, available models change over time, and the local site
snapshot can become stale. Payment and live jump availability remain out of
scope.