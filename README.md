# Greedy Adventures Chat Assistant

An AI chat assistant for [greedyadventures.com](https://greedyadventures.com) that helps a
first-time skydiver choose a package and book a jump. It lives as a chat widget on a copy of
the homepage.

| | |
|---|---|
| **Live link** | _Add the Vercel URL here once the Preview/Production deploy is verified_ (see [What's missing](#whats-missing)) |
| **Chat SDK** | [Vercel AI SDK](https://ai-sdk.dev) (`ai`, `@ai-sdk/react`), open source |
| **AI model** | OpenRouter free models, set by environment variable, with a fallback model |
| **Database** | Neon Postgres, used only for confirmed bookings |
| **Built with** | OpenAI Codex (AI coding agent), guided by `AGENTS.md` |
| **Stack** | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4 |

## What it does

- **Package cards** in the chat: photo, exact price, and what's included. They render from
  `data/`, never from model-written text.
- **Photos and videos** from the site's own media, shown inside the chat. If none are recorded,
  nothing is shown instead of inventing something.
- **Booking card with a date picker.** The assistant can only *propose* a booking. Nothing is
  saved until the user presses Confirm.
- **Grounded answers.** The assistant answers only from the local site snapshot. When it can't,
  it says "I'm not sure about that" and offers the team's contact options. It never claims a
  human was contacted.
- **Always-visible "Talk to a human"** and friendly error messages when the model fails.

## Run it locally

Requires Node.js 22 or later.

```bash
npm ci
cp .env.example .env.local      # PowerShell: Copy-Item .env.example .env.local
# edit .env.local and fill in the values below
npm run dev
```

Open <http://localhost:3000>.

| Variable | Needed for | Notes |
|---|---|---|
| `OPENROUTER_API_KEY` | chat | Server-side only. Never prefix with `NEXT_PUBLIC_`. |
| `OPENROUTER_MODEL` | chat | Primary free model, e.g. `provider/model:free`. |
| `OPENROUTER_FALLBACK_MODEL` | chat | A different free model, used if the primary fails. |
| `BOOKING_PROPOSAL_SECRET` | booking | Random string, at least 32 characters. |
| `DATABASE_URL` | booking | Neon Postgres connection string. |

The chat route only accepts model IDs ending in `:free` (or `openrouter/free`), so a typo can't
accidentally spend money. Never commit `.env.local`. Full setup, including Vercel and Neon, is in
[DEPLOYMENT.md](DEPLOYMENT.md).

## Checks

```bash
node --test app/api/chat/route.test.ts app/api/bookings/route.test.ts lib/tools/tools.test.ts
npm run lint
npm run build
```

- **Chat tests:** request validation, model configuration, prompt-injection grounding, response
  streaming, and friendly provider failures.
- **Booking tests:** proposal validation, explicit confirmation, expiry, replay protection, and
  safe failure.
- **Tool tests:** results come only from `data/`.

Passing tests and a clean build do not prove that live OpenRouter or Neon credentials work. That
needs a deployed Preview (see below).

## Why these choices

### Chat SDK: Vercel AI SDK

I compared three popular options:

- **Vercel AI SDK** (chosen): open source, native to Next.js, and gives streaming (`streamText`),
  the `useChat` hook, and tool calling in one package. Tool results can render as UI parts, which
  is exactly how the package, media, and booking cards work.
- **assistant-ui:** a good conversation UI layer, but this project already has a purpose-built
  widget that has to match the site's theme exactly. A second UI layer would mean fighting its
  defaults.
- **CopilotKit:** a broader copilot/agent platform than a small, locally grounded chat needs.

### AI model: OpenRouter free models

OpenRouter gives access to many free models behind one API, so the model is a config change and
not a code change. The brief allows a free model or free tier. Free models can be slow,
rate-limited, or removed, so the route sets a **fallback model**, a retry, a timeout, and a
friendly error message.

### Safety by design

The model never touches the booking write path:

1. The model calls `proposeBooking`, which returns a **signed proposal that expires in 15 minutes**.
   It does not check availability and does not save anything.
2. The UI shows a booking card with a date picker.
3. Only the user's **Confirm** click calls the separate `/api/bookings` endpoint. It re-verifies the
   signature and expiry, then stores the booking once (the proposal ID is the primary key, so
   replays are rejected).

Other guardrails: the chat route accepts only plain user text from the client and **drops
client-supplied assistant history**, so a user can't forge "assistant" messages to inject
instructions. Request size, message count, and turn count are capped.

## How the code is organised

```
data/            Sourced site content: packages, FAQs, policies, media, contact (the only truth)
lib/tools/       Zod-validated tools the model can call (listPackages, getPackage, getFaq,
                 getPolicy, getMedia, proposeBooking, requestHuman)
lib/prompts/     Strict grounding system prompt
lib/db/          Confirmed-booking storage (Neon)
app/api/chat/    Streaming chat route (cannot save bookings)
app/api/bookings/ Signature-verified, confirm-only booking endpoint
components/      Chat widget, package/media cards, booking date and confirmation cards
styles/          Design tokens (colours, fonts, radius)
ai-log/          Process record for the reviewers (see below)
```

## How I built it

I built this with **OpenAI Codex** as the coding agent, working task by task:

1. **Brief first.** I wrote `AGENTS.md` before any code: the stack, the design tokens, a Do and
   Don't list, booking-safety rules, and which actions the agent must ask me about first
   (new dependencies, deleting files or rewriting history, changing the SDK, model or database,
   spending money or deploying).
2. **Plan, then build.** `plan.md` splits the work into three days of small tasks, each with a
   commit message. `context.md` records what is done and what is left, so a fresh agent session
   can pick up where the last one stopped.
3. **One task, one commit.** The agent worked in small steps and I checked each one (tests, lint,
   build) before moving on.
4. **Skills.** Codex reads `AGENTS.md` at the start of every session, and that file is the main
   guidance system here. I also tried a "superpowers" skill but told the agent to ignore it, and
   that is visible in `ai-log/prompts.md`. 

## AI log

The `ai-log/` folder is the process record requested in the brief:

- `prompts.md`: the prompts sent, in order.
- `system/AGENTS.md`: a snapshot of the instructions that guided the AI agent.
- `NOTES.md`: how the work started, how it was planned, and why the code is structured this way.

Day-by-day planning lives in [plan.md](plan.md), and current status in [context.md](context.md).
Work was done as small, separately verified commits, one task each.

## What's missing

- **No verified live deployment yet.** A Vercel Preview with real environment variables and a Neon
  connection still needs to be deployed and checked end to end: homepage, chat reply,
  cards, date validation, and a test booking.
- **Free models are unreliable.** They can be rate-limited or unavailable. The fallback helps, but
  responses can still fail or be slow.
- **The content is a snapshot.** `data/` was copied from the website and will go stale. Some
  parts, such as the homepage gallery, are empty because no source was found, and are left empty
  on purpose. Media currently covers Pattaya only.
- **No payment and no live availability.** Booking saves a request only. It does not check real
  jump slots or take money.
- **Theme match should be re-checked** against the live site before sharing, and the tokens in
  `styles/tokens.css` updated if anything differs.