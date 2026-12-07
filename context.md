# Project Context

## Purpose

This project is a Next.js chat widget for Greedy Adventures. It helps first-time skydivers choose a package and begin a booking with clear, grounded information from greedyadventures.com.

## Current state

- The app uses Next.js 16 App Router, React 19, and TypeScript.
- Day 1 Task 1: sourced package, FAQ, policy, media, and contact JSON records are in `data/`. Missing media remains empty rather than being invented.
- Day 1 Tasks 2–4: the responsive homepage, accessible chat shell, Zod-validated local data tools, and strict grounding prompt are in place.
- Day 1 Task 5 implementation: the chat widget streams through the Vercel AI SDK and OpenRouter. The route validates user messages, exposes only local data tools, limits model IDs to free models, and configures a fallback, retry, timeout, and friendly failures.
- Day 2 Task 6: package results render cards with exact local prices, inclusions, and first-party Pattaya imagery; media results render first-party photos and video. Empty media is still omitted rather than replaced.
- UI redesign: the chatbot opens as a full-height ChatGPT-inspired workspace with a collapsible, searchable in-session history sidebar, New chat, Guest profile, theme toggle, centered transcript, Markdown/code rendering, and bottom composer. The page navigation and footer are compact; mobile uses a full-screen layout. Package/media cards, booking confirmation, streaming, and human handoff remain in place.
- Booking route tests cover invalid signatures, expiry and replay protection. The prompt-injection regression test captures the provider `Request` body and verifies assistant-supplied history is excluded while the validated user request and grounding instructions are sent. Live OpenRouter streaming was verified with the configured provider.
- Signed, 15-minute booking proposals validate local package data and booking dates. The Confirm action now calls a separate UI-only endpoint, which re-verifies the signature and saves a proposal exactly once to Neon; free-text chat cannot reach the write path.
- `.env.example` contains placeholders only and is tracked despite the environment-file ignore rule.
- `AGENTS.md` is the governing project brief: local site data is the only source of truth, bookings require explicit confirmation, the UI must be accessible and native-looking, and changes need small commits and an honest `ai-log/`.

## Decisions already made

- Next.js App Router and TypeScript, deployed to Vercel.
- Vercel AI SDK with OpenRouter free models, configured through environment variables.
- Neon Postgres stores only confirmed bookings, using a unique proposal ID for replay safety.
- Local JSON under `data/` is the only information the assistant may use.
- The booking write endpoint is separate from the model: a signed 15-minute proposal must be confirmed by a user action before saving.

## Working agreement

- Work is divided into small, independently verifiable commits. Each task and its proposed commit message are listed in `plan.md`.
- Do not add dependencies, change the selected SDK/model/database, delete files, or incur costs without approval.
- Update this file as milestones are completed, decisions change, or new blockers appear.

## Remaining work

Day 3 Tasks 10 and 11 are complete: adversarial chat input coverage verifies untrusted assistant history is dropped, and chat usability includes focus management, message auto-scroll, safe-area-aware mobile sizing, and scroll containment.

Day 3 Tasks 12 and 13 are complete: `DEPLOYMENT.md` documents environment variables and Vercel/Neon setup; `README.md` documents local setup, architecture, checks, SDK choice, and known gaps. `ai-log/` contains the chronological prompt record, project notes, and `AGENTS.md` system-instruction snapshot.

Chat history is held only for the current page session; no conversation persistence or authentication was added. Remaining release work is environment-specific: configure credentials and Neon, deploy a Vercel Preview, and verify the live integrations. Free-model availability and content freshness remain known gaps; payment and live jump availability are out of scope.
