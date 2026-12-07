# ChatBot

A Next.js App Router project for a Greedy Adventures first-jump assistant.

The current page includes a responsive homepage and an accessible chat widget
shell. The widget shows messages, typing and error states, and a human handoff
link, but AI replies are not connected yet.

## Getting started

Install dependencies and start the development server:

```bash
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Run the available checks:

```bash
node --test lib\tools\tools.test.ts
npm run lint
npm run build
```

## Project data

`data/` contains the local Greedy Adventures content snapshot. Package names,
prices, descriptions, and inclusions on the homepage are read from this data.
Missing photos are not replaced with stock or generated images.

## What's missing

- The widget does not yet call a model or return AI-generated answers.
- Zod-validated tools in `lib/tools/` expose local package, FAQ, policy, media,
  and contact data; `lib/prompts/system.ts` defines the grounding rules.
- Streaming chat, model integration, and model resilience are planned next.
- Booking proposals, explicit booking confirmation, and database storage are
  not implemented.

The chosen chat stack is the Vercel AI SDK with OpenRouter free models. The
model ID will be configured through environment variables; the integration
has not been added yet.

## Learn more

- [Next.js Documentation](https://nextjs.org/docs)
- [Next.js Learn](https://nextjs.org/learn)
- [Deploying Next.js on Vercel](https://nextjs.org/docs/app/building-your-application/deploying)
