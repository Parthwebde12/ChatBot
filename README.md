# Greedy Adventures ChatBot

A chat assistant for [Greedy Adventures](https://greedyadventures.com) that helps
first-time skydivers compare jump packages and start a booking. Answers come
only from a local snapshot of the site's content, and the assistant hands off to
a human when it does not know.

## Features

- **Grounded answers.** Packages, prices, inclusions, FAQs, policies, media, and
  contact details come from `data/`. The model cannot invent facts; if a tool
  has no answer, the assistant offers to connect the user with the team.
- **Streaming chat** built on the Vercel AI SDK, with Groq as the model provider.
- **Package and media cards** rendered from data, so prices never depend on
  model text.
- **Safe booking flow.** The assistant can only *propose* a booking. A proposal
  is signed, expires after 15 minutes, and is saved only when the user presses
  Confirm.
- **Prompt-injection protection.** Only validated user messages reach the model;
  client-supplied assistant history is dropped.

## Tech stack

| Area | Choice |
|---|---|
| Framework | Next.js (App Router), React, TypeScript |
| AI | Vercel AI SDK (`ai`, `@ai-sdk/react`) with `@ai-sdk/groq` |
| Validation | Zod |
| Database | Neon Postgres (confirmed bookings only) |
| Tests | Node's built-in test runner |

## Quick start

Requires Node.js 22 or later.

```powershell
npm ci
Copy-Item .env.example .env.local
```

Create a Groq API key at [console.groq.com/keys](https://console.groq.com/keys),
fill in `.env.local`, then start the app:

```powershell
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Restart the dev server any
time you edit `.env.local`. Never commit `.env.local`.

### Environment variables

| Variable | Needed for | Notes |
|---|---|---|
| `GROQ_API_KEY` | Chat | Groq API key. Server-side only. |
| `GROQ_MODEL` | Chat | A Groq model ID your key can use that **supports tool calling**. |
| `BOOKING_PROPOSAL_SECRET` | Bookings | Random secret, at least 32 characters. |
| `DATABASE_URL` | Bookings | Neon Postgres connection string. |

Chat works with only the two Groq variables. To list the models your key can
use:

```powershell
(Invoke-RestMethod "https://api.groq.com/openai/v1/models" -Headers @{ Authorization = "Bearer PASTE_KEY" }).data | Select-Object id
```

Generate a booking secret with:

```powershell
node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"
```

## Checks

```powershell
node --test app\api\chat\route.test.ts app\api\bookings\route.test.ts lib\tools\tools.test.ts
npm run lint
npm run build
```

- **Chat tests:** request validation, model configuration, prompt-injection
  grounding, streaming, and friendly failures.
- **Booking tests:** proposal validation, explicit confirmation, expiry, replay
  protection, and safe failure.
- **Tool tests:** results are sourced from local data.

A passing build does not prove your Groq or Neon credentials work. Send a real
chat message and a test booking to confirm.

## Project structure

```
app/api/chat/       Streaming chat route (cannot save bookings)
app/api/bookings/   Verifies signed proposals and stores confirmed bookings
components/         Chat widget, package/media cards, booking UI
data/               Packages, FAQs, policies, media, contact details
lib/tools/          Validated data tools the model can call
lib/prompts/        System prompt (grounding and handoff rules)
ai-log/             Prompt history, notes, system instructions snapshot
```

## How it works

1. The chat route validates the request and keeps only user messages.
2. `streamText` calls the Groq model with the system prompt and data tools.
3. The model calls tools (`listPackages`, `getPackage`, `getFaq`, `getPolicy`,
   `getMedia`, `requestHuman`, `proposeBooking`) and answers only from results.
4. If a tool finds nothing, the assistant says it is unsure and offers the
   team's contact options.
5. `proposeBooking` returns a signed, expiring summary. Nothing is saved until
   the user confirms through the bookings endpoint.

Because assistant history is not sent back to the model, the system prompt
treats a short "yes" after a handoff offer as acceptance and calls
`requestHuman`.

## Troubleshooting

Provider failures are logged on the server as `Chat model request failed` with
the error name, status code, and provider message. Users only see a generic
friendly message.

| Status | Likely cause | Fix |
|---|---|---|
| `401` | Wrong `GROQ_API_KEY`, or dev server not restarted | Check the key and restart |
| `404` `model_not_found` | `GROQ_MODEL` is not available to your key | Pick an ID from the models list |
| `400` mentioning tools or schema | Model lacks tool calling, or sent arguments that fail a tool schema | Use a tool-capable model |
| `429` | Free-tier rate limit | Wait and retry |

## Deployment

The app is a standard Next.js server and deploys to Vercel, AWS, or any host
that runs Node.js 22. Chat streaming needs a host that does not buffer
responses. See [DEPLOYMENT.md](DEPLOYMENT.md) for environment variables and the
Vercel and Neon setup.

## Known limitations

- Groq's free tier can be rate-limited, and its model lineup changes, so
  `GROQ_MODEL` may need updating.
- There is no fallback model; a failed model call shows the friendly error.
- The site-content snapshot in `data/` can go stale and needs a sourced refresh.
- `data/contact.json` has no phone number, email, or URL, so a handoff names the
  contact options without a way to reach them.
- Payments and live jump availability are out of scope.

See [context.md](context.md) and [plan.md](plan.md) for project status and
handoff notes.