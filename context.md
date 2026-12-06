# Project Context

## Purpose

This project is a Next.js chat widget for Greedy Adventures. It helps first-time skydivers choose a package and begin a booking with clear, grounded information from greedyadventures.com.

## Current state

- The repository is a fresh Next.js 16 / React 19 / TypeScript scaffold.
- No Greedy Adventures content snapshot exists yet, so no package, price, safety, or policy information can be shown or answered.
- No chat SDK, model provider, database, booking API, or deployment is configured.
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

See `plan.md` for the three-day delivery sequence. The immediate next task is to collect and normalize site-owned content before building the chat experience.
