# ChatBot

A Next.js App Router chatbot for Greedy Adventures. It helps first-time
skydivers compare jump packages and start a booking using information copied
from the site's local data snapshot.

The chat streams through the Vercel AI SDK and Groq. Package, media, FAQ,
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

Create a Groq API key at [console.groq.com/keys](https://console.groq.com/keys),
then set the placeholder values in `.env.local`:

```
GROQ_API_KEY=your-groq-api-key
GROQ_MODEL=a-model-id-that-supports-tool-use
```

`GROQ_MODEL` must be a model your key can access that supports tool calling.
List the models available to your key with:

```powershell
(Invoke-RestMethod "https://api.groq.com/openai/v1/models" -Headers @{ Authorization = "Bearer PASTE_KEY" }).data | Select-Object id
```

Then start the app (restart it whenever `.env.local` changes):

```powershell
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). `GROQ_API_KEY` and
`GROQ_MODEL` are needed for chat. `BOOKING_PROPOSAL_SECRET` and `DATABASE_URL`
are needed to confirm and save bookings. See
[Deployment and environment setup](DEPLOYMENT.md) for variable details and
Vercel/Neon setup. Never commit `.env.local`.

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

## Troubleshooting

Provider failures are logged on the server as `Chat model request failed` with
the error name, status code, and provider message. The user only sees a generic
friendly message. Common causes:

- `401` — `GROQ_API_KEY` is wrong, or the dev server was not restarted after
  editing `.env.local`.
- `404` / `model_not_found` — `GROQ_MODEL` is not available to your key. Pick an
  ID from the models list above.
- `400` mentioning a tool or schema — the model does not support tool calling,
  or sent arguments that do not match a tool schema.
- `429` — the free tier rate limit was reached. Wait and retry.

## Design and architecture

The Vercel AI SDK (`ai`, `@ai-sdk/react`) was chosen for native Next.js
streaming, tool calling, and its chat hook. `assistant-ui` would add a
conversation UI layer, but this project already has a purpose-built widget and
structured cards. CopilotKit offers a broader copilot/agent platform than this
focused, locally grounded chat needs. Groq, through `@ai-sdk/groq`, keeps the
model configurable through environment variables and offers a free tier with
fast responses and tool calling.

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

The chat route sends only validated user messages to the model and drops any
client-supplied assistant history, which blocks forged assistant turns. As a
result the model cannot see its own earlier replies; the system prompt treats a
short "yes" after a handoff offer as acceptance and calls the contact tool.

## What's missing

- Deploy a Vercel Preview and verify its environment variables and Neon
  connection before treating it as release-ready; deployment is not performed
  by the local setup instructions.
- The Groq free tier can be rate-limited, and Groq's available models change
  over time, so `GROQ_MODEL` may need updating.
- There is no fallback model; a failed model call shows the friendly error.
- The local site-content snapshot can become stale and needs a sourced refresh.
- `data/contact.json` has no phone number, email, or URL, so human handoff only
  names the contact options without a way to reach them.
- Payment processing and live jump availability are out of scope.

See [DEPLOYMENT.md](DEPLOYMENT.md) for deployment steps and
[context.md](context.md) and [plan.md](plan.md) for project status and handoff.