# ChatBot

A Next.js App Router project for a Greedy Adventures first-jump assistant.

The current page includes a responsive homepage and an accessible chat widget.
It streams grounded responses through the Vercel AI SDK and OpenRouter, using
only the local content in `data/`.

## Getting started

Install dependencies and start the development server:

```bash
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Run the available checks:

```bash
node --test app\api\chat\route.test.ts lib\tools\tools.test.ts
npm run lint
npm run build
```

Copy `.env.example` to `.env.local` and set an OpenRouter API key plus two free
model IDs ending in `:free` (or use `openrouter/free`). The route validates
configuration, allows one free-model fallback, and returns a friendly error if
the provider is unavailable. Set `BOOKING_PROPOSAL_SECRET` and `DATABASE_URL`
to enable confirmed booking storage. See [Deployment and environment setup](DEPLOYMENT.md)
for local, Vercel, and Neon configuration.

## Project data

`data/` contains the local Greedy Adventures content snapshot. Package names,
prices, descriptions, and inclusions on the homepage are read from this data.
Package photos and videos point to assets on the official Greedy Adventures
site; missing imagery is never replaced with stock or generated content.
Choosing a package opens a mobile-friendly date picker, then creates a signed,
15-minute booking proposal using only the package and price in local data. The
review card is clear that it has not saved a booking. Set
`BOOKING_PROPOSAL_SECRET` to a random value of at least 32 characters and
`DATABASE_URL` to the Neon connection string before enabling confirmations.

## What's missing

- Neon must be configured with `DATABASE_URL`; without it, confirmation safely
  fails without saving a booking.
- The prompt-injection regression test needs its mock request-body capture fixed
  before the test suite can serve as a release gate.
- Free OpenRouter models can be rate-limited, and the local content snapshot
  can become stale. Payment and live availability are out of scope.

The Vercel AI SDK was chosen for its native Next.js streaming and tool-calling
support, with `@ai-sdk/react` powering the chat widget. OpenRouter provides
swappable free models configured through environment variables.

## Learn more

- [Next.js Documentation](https://nextjs.org/docs)
- [Next.js Learn](https://nextjs.org/learn)
- [Deploying Next.js on Vercel](https://nextjs.org/docs/app/building-your-application/deploying)
