# ChatBot

A Next.js App Router chatbot for Greedy Adventures. It helps first-time
skydivers compare jump packages and start a booking using information copied
from the site's local data snapshot.

The chat streams through the Vercel AI SDK and OpenRouter. Package, media, FAQ,
policy, and contact information comes only from `data/`; when information is
missing, the assistant offers a human instead of guessing. A booking proposal
does not save anything. Only the user's explicit Confirm action can save a
booking.

## Run locally

Use Node.js 22 or later. Install dependencies and create your local environment
file:

```powershell
npm ci
Copy-Item .env.example .env.local
```

Set the placeholder values in `.env.local`, then start the app:

```powershell
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). OpenRouter variables are
needed for chat. `BOOKING_PROPOSAL_SECRET` and `DATABASE_URL` are needed to
confirm and save bookings. See [Deployment and environment setup](DEPLOYMENT.md)
for variable details and Vercel/Neon setup. Never commit `.env.local`.

## Checks

Run the API and data-tool tests, lint, and production build:

```powershell
node --test app\api\chat\route.test.ts app\api\bookings\route.test.ts lib\tools\tools.test.ts
npm run lint
npm run build
```

The chat tests cover request validation, model configuration, grounding against
prompt injection, response streaming, and friendly provider failures. Booking
tests cover proposal validation, explicit confirmation, expiry, replay
protection, and safe failure. Data-tool tests check locally sourced results.

## Design and architecture

The Vercel AI SDK (`ai`, `@ai-sdk/react`) was chosen for native Next.js
streaming, tool calling, and its chat hook. `assistant-ui` would add a
conversation UI layer, but this project already has a purpose-built widget and
structured cards. CopilotKit offers a broader copilot/agent platform than this
focused, locally grounded chat needs. OpenRouter keeps the model configurable
through environment variables and supports the project's free-model constraint.

Key locations:

- `data/` — locally sourced packages, FAQs, policies, media, and contact details.
- `lib/tools/` and `lib/prompts/` — validated data tools and grounding prompt.
- `app/api/chat/` — validated, streaming chat route; it cannot save bookings.
- `app/api/bookings/` and `lib/` — signed proposal verification and confirmed
  booking storage.
- `components/` — chat widget, package/media cards, and booking UI.
- `ai-log/` — prompt history, project notes, and the system instructions snapshot.

Package cards render prices and inclusions from the data rather than model text.
Booking proposals are signed and expire after 15 minutes. The separate booking
endpoint rechecks the proposal and stores it once, after the user confirms.

## What's missing

- Deploy a Vercel Preview and verify its environment variables and Neon
  connection before treating it as release-ready; deployment is not performed
  by the local setup instructions.
- Free OpenRouter models can be rate-limited or unavailable.
- The local site-content snapshot can become stale and needs a sourced refresh.
- Payment processing and live jump availability are out of scope.

See [DEPLOYMENT.md](DEPLOYMENT.md) for deployment steps and
[context.md](context.md) and [plan.md](plan.md) for project status and handoff.
