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
the provider is unavailable. Live provider streaming still needs to be checked
with a configured key.

## Project data

`data/` contains the local Greedy Adventures content snapshot. Package names,
prices, descriptions, and inclusions on the homepage are read from this data.
Missing photos are not replaced with stock or generated images.

## What's missing

- Package and media tool results are not yet rendered as cards.
- Booking proposals, explicit booking confirmation, and database storage are
  not implemented.

The Vercel AI SDK was chosen for its native Next.js streaming and tool-calling
support, with `@ai-sdk/react` powering the chat widget. OpenRouter provides
swappable free models configured through environment variables.

## Learn more

- [Next.js Documentation](https://nextjs.org/docs)
- [Next.js Learn](https://nextjs.org/learn)
- [Deploying Next.js on Vercel](https://nextjs.org/docs/app/building-your-application/deploying)
