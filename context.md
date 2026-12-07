# Project Context

## Purpose

This project is a Next.js chat widget for Greedy Adventures. It helps first-time skydivers choose a package and begin a booking with clear, grounded information from greedyadventures.com.

## Current state

- The repository is a fresh Next.js 16 / React 19 / TypeScript scaffold.
- The first content research pass has identified official pages for Pattaya packages, the homepage, pricing, and other destinations. Source URLs are being curated into the initial local snapshot.
- No chat SDK, model provider, database, booking API, or deployment is configured.
- Day 1 Task 1 complete: added sourced Pattaya package, FAQ, policy, media, and contact JSON records. All five files parse and all 12 records include a source URL. Package/media image URLs are `null`/empty because the page did not expose stable direct image URLs in the reviewed text.
- Day 1 Tasks 2–4 complete: replaced the starter page with a responsive Greedy Adventures landing page, added an accessible static chat widget shell, and added Zod-validated read tools plus a strict grounding prompt.
- The widget does not generate replies yet; Vercel AI SDK and OpenRouter dependencies are approved for Task 5 but are not installed.
- Validation completed: six built-in Node tool tests, `npm run lint`, and `npm run build` pass.
- `AGENTS.md` is the governing project brief. It requires local site data as the only source of truth, explicit booking confirmation, a native-looking accessible UI, small commits, and an honest `ai-log/`.

## Decisions already made

- Next.js App Router and TypeScript, deployed to Vercel.
- Vercel AI SDK with OpenRouter free models, configured through environment variables.
- A simple database only for confirmed bookings.
- Local JSON under `data/` is the only information the assistant may use.
- The booking write endpoint is separate from the model: a signed 15-minute proposal must be confirmed by a user action before saving.

## Working agreement

- Work is divided into small, independently verifiable commits. Each task and its proposed commit message are listed in `plan.md`.
- Do not add dependencies, change the selected SDK/model/database, delete files, or incur costs without approval.
- Update this file as milestones are completed, decisions change, or new blockers appear.

## Remaining work

See `plan.md` for the three-day delivery sequence. Next: Day 1 Task 5 (streaming chat route and model resilience). The README add/add conflict was resolved by preserving its setup guidance and the project-specific ChatBot heading.
