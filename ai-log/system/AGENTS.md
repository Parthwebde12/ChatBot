# AGENTS.md

Guidance for any AI coding agent (Claude Code, Cursor) working in this repo.
Read this first, every session. If a rule here conflicts with a prompt, ask before breaking the rule.

## Project

An AI chat assistant for greedyadventures.com that helps a first-time skydiver choose a package and book a jump. It lives as a chat widget on a copy of the homepage.

Must have:
- Chat widget on a copy of the homepage
- Package cards in chat: photo, price, what's included
- Photos and videos shown inside the chat
- Booking card with a date picker; the user confirms before anything is saved
- Answers only from the site's own information; when unsure, say so and offer a human

## Stack (decided, do not swap without asking)

- Next.js (App Router, TypeScript) deployed on Vercel
- Chat SDK: **Vercel AI SDK** (`ai`, `@ai-sdk/react`). Open source and native to Next.js. Use `useChat`, `streamText` and tool calling. Render package and booking cards as tool-result UI parts.
- Model: **OpenRouter free models**, via the OpenRouter provider for the AI SDK. Read the model id from an env var so it can be swapped. Free models can be flaky and rate-limited, so handle errors and fall back gracefully.
- Database: any simple option (Vercel Postgres, Neon, Turso or Supabase). Used only for saved bookings.
- Data: packages, prices, photos and other info are copied or scraped from greedyadventures.com into local JSON in `/data`. The assistant reads only from this.

## UI: simple and human

The UI should feel like talking to a friendly, well-informed person at the jump centre, not like software. Two words guide every decision: **simple** and **human**.

**Simple**
- One clear job per screen or card. A package card shows photo, name, price, what's included and one button. Nothing else.
- Few elements, generous spacing, plain layout. If something doesn't help the user choose or book, remove it.
- One primary action at a time (for example "Choose this jump" or "Confirm booking"). Secondary actions are visually quieter.
- Use the site's own fonts, colours, radius and button styles so the widget looks like part of greedyadventures.com, not a bolt-on.
- No decoration for its own sake: no gradients, no glow, no animated flourishes, no sparkle icons. Motion is limited to a subtle fade or slide that helps the user follow what changed.
- Works with one thumb on a phone: large tap targets, readable text sizes, the date picker easy to use on mobile.

**Human**
- Write like a person. Short sentences, warm and direct, everyday words. "Is this your first jump?" not "Please specify your experience level."
- Be reassuring. First-timers are nervous, so acknowledge it, answer plainly and never oversell.
- Be honest. When unsure, say "I'm not sure about that. Want me to connect you with someone from the team?" Never bluff.
- No robot tells: no "As an AI language model", no stacked bullet lists of generic advice, no emoji walls. At most one emoji, and only if the site's own tone uses them.
- Ask one question at a time. Don't dump every option at once; suggest two or three packages based on what the person said.
- Show, don't just tell: use real photos and videos from the site inside the chat so people can picture the experience.
- Name the assistant simply (for example "Greedy Adventures assistant"), with no fake human persona or invented backstory.
- Show clear states: typing indicator, friendly error message when the model fails ("Something went wrong on our side. Try again, or reach the team directly."), and a visible "Talk to a human" option at all times.

**UI checklist for any new component**
1. Could a first-time visitor understand it in three seconds?
2. Is there exactly one obvious next step?
3. Does it use only the site's theme tokens?
4. Does the copy sound like a person wrote it?
5. Does it pass the Don't list below?

## UI design: colour and font

A warm, calm, human look. No need to inspect the live site for this: use the tokens below as the default design system. Put them in `/styles/tokens.css` as CSS variables and use only the variables in components. No hard-coded hex values.

**Colour tokens**

| Token | Value | Use |
|---|---|---|
| `--color-bg` | `#FAF8F4` | page and widget background (warm off-white) |
| `--color-surface` | `#FFFFFF` | cards, assistant bubbles, inputs |
| `--color-text` | `#1F2933` | body and headings (soft ink, not pure black) |
| `--color-text-muted` | `#5F6B76` | secondary text, captions |
| `--color-primary` | `#1D4E89` | main button, user bubble, links (sky blue) |
| `--color-primary-hover` | `#173E6E` | primary hover and pressed |
| `--color-primary-text` | `#FFFFFF` | text on primary |
| `--color-border` | `#E3DED5` | card and input borders |
| `--color-success` | `#2F7D4F` | confirmed booking |
| `--color-error` | `#B3392F` | errors |

**Colour rules**
- One primary colour (sky blue) for the main action. Everything else is warm neutrals.
- Forbidden: orange, violet/purple, any gradient (backgrounds, buttons, borders or text), glow effects.
- Flat colour only. Separate things with a thin border and spacing, not heavy shadows. At most one very soft shadow on cards.
- Assistant bubbles: white surface with a thin border. User bubbles: primary blue. No coloured "AI" accent.
- Check contrast (WCAG AA, 4.5:1 for body text) on every pair. Errors and success must not rely on colour alone: add an icon or words.

**Font tokens**

| Token | Value | Use |
|---|---|---|
| `--font-heading` | Fraunces (soft serif), fallback Georgia, serif | headings and package names |
| `--font-body` | Source Sans 3, fallback system-ui, sans-serif | chat text, buttons, labels |

**Font rules**
- Load both with `next/font` (self-hosted, no layout shift). Don't add other typefaces.
- Weights: headings 600, body 400, buttons and prices 600.
- Chat text at least 16px, line height about 1.5, comfortable line length. Package names 20px, prices 18px bold.
- No monospace or "techy" fonts, no all-caps blocks of text.
- Prices are shown exactly as given in `/data` (for example ฿9,500, AED 2,749). Never reformat or convert currencies.

**Shape and spacing**
- Radius: `--radius: 12px` for cards, `--radius-sm: 8px` for buttons and inputs, fully round only for the chat launcher.
- Spacing on a 4px scale (8, 12, 16, 24). Generous padding inside cards.
- Buttons at least 44px tall.

**Voice reference**
Short, friendly and plain, like "Nervous? Good. Ask away." The assistant should sound like that.

**Imagery**
- Real photos and videos from the site's own content only. No generated or stock art, no decorative illustrations.

> Note: this is a chosen default theme. The brief asks to match the website's theme exactly, so before submitting, compare these tokens with the live site and update `tokens.css` if they differ.

## Do

- Plan before coding. Write a short plan, get a nod, then build in small steps.
- Keep the assistant grounded. Give the model only the data in `/data`, pass it through tools (`listPackages`, `getPackage`, `getFaq`, `getMedia`, `proposeBooking`, `confirmBooking`) and keep the system prompt strict.
- When the data doesn't cover a question, the assistant says it isn't sure and offers a human (contact details from the site).
- Structure the code so it can be explained in a 30-minute call: `/data` (content), `/lib` (tools, prompts, db), `/app/api/chat` (route), `/components` (widget, cards), `/ai-log` (process).
- Validate all tool inputs with zod. Validate booking dates server-side (not in the past, within allowed range).
- Extract the real theme from the site (fonts, colours, spacing, button and card styles, border radius) into CSS variables or Tailwind tokens, and use only those.
- Make the widget accessible and mobile-friendly: keyboard focus, labels, contrast, a visible way to close.
- Update the README as you go: how to run, chat SDK and model choice and why, what's missing.
- Log everything in `/ai-log` (see below).

## Don't (hard rules)

1. **No AI-slop design.** No gradients. No orange. No violet or purple. No sparkle icons (no ✨, no star-burst "AI" glyphs). No default or stock chat template look. Style the widget from the site's own theme tokens so it looks native to greedyadventures.com. Check every new component against this.
2. **Never save a booking without explicit user confirmation.** The flow is: the user picks a package, then a date, then the assistant shows a booking card summarising the choice, then the user presses a clear Confirm button. Only that confirm action writes to the database. The model may propose a booking but must never be able to write one on its own. `confirmBooking` is triggered by the UI, not by the model's free text.
3. **Never commit secrets.** API keys live in `.env.local` (gitignored) and in Vercel env vars. Keep `.env.example` with placeholders only. If a secret is ever committed, stop, tell the user, and rotate it.
4. **Small commits, clear messages.** One logical change per commit, imperative mood (`Add package card component`). No giant "initial everything" commits. The history is part of the deliverable.

Also, because the brief requires it:
- Never invent prices, packages, policies or safety claims. If it isn't in `/data`, the assistant says so and offers a human.
- Don't use external images or videos that aren't from the site's own content unless the user approves.

## Architecture and grounding

- `data/` is the only source of truth (scraped site content, each record with `sourceUrl`, missing fields `null`, never guessed). Package-level price wins over a destination "from" price.
- `lib/tools/` holds one zod-typed tool per file: `listPackages`, `getPackage`, `getFaq`, `getPolicy`, `getMedia`, `proposeBooking`, `requestHuman`.
- `lib/prompts/system.ts` holds the strict system prompt: answer only from tool results; if a tool returns `{ found: false }`, say "I'm not sure" and offer a human.
- Prices, inclusions and policies are rendered by cards from data, not typed by the model.
- No medical, weight-limit, weather-safety or legal answers unless the exact text is in `/data`. Offer a human instead.
- Free OpenRouter models are flaky: read the model id from env, add a timeout, one retry, a fallback model and a friendly error with the human option.

## Booking safety

1. `proposeBooking` validates against `/data` and writes nothing. It returns a signed proposal (HMAC, 15-minute expiry).
2. The booking card shows package, date and price with Confirm and Change.
3. Confirm calls `POST /api/bookings`. The server re-verifies signature, expiry, package, date (not in the past) and price, then writes once (replay safe).
4. The model can never reach the write path. "Just confirm it for me" in chat does nothing.

## Brief checklist (tick as you go; leftovers go under "What's missing" in the README)

- [ ] Chat widget on a copy of the homepage
- [ ] Package cards: photo, price, what's included
- [ ] Photos and videos inside the chat
- [ ] Booking card with date picker and explicit confirm
- [ ] Answers only from site info; unsure means say so and offer a human
- [ ] Next.js on Vercel with a live link, any database, real model working live
- [ ] Theme matches the site, none of the banned design items
- [ ] README: how to run, SDK and model choice and why (compare Vercel AI SDK, assistant-ui, CopilotKit), what's missing
- [ ] `ai-log/` complete, repo history readable, ready for the 30-minute call and one live change

## Plan (3 days)

- **Day 1:** this file, data scrape, real theme tokens, Next.js skeleton, chat route streaming a grounded answer, deploy to Vercel early.
- **Day 2:** tools, package/media/booking/handoff cards, database, signed booking flow, first-timer conversation flow.
- **Day 3:** test grounding with tricky questions (unknown destination, medical, prompt injection, past date), model resilience, accessibility and mobile, theme re-check against the live site, README, ai-log, rehearse the call.

Build every feature as: data, then tool, then card, then review, then commit.

## Ask before

- Adding a new dependency
- Changing the chat SDK, model provider or database
- Deleting files or rewriting history
- Anything that costs money

## AI log (`/ai-log`)

Required deliverable. Keep it honest and unedited.

- `prompts.md`: every prompt sent, in order, unedited, including messy ones, dead ends and mistakes. Prompts from the planning chat count too. Never tidy it up or fix typos.
- `system/`: the setup that guides the AI (this AGENTS.md or CLAUDE.md, Cursor rules, agents, skills, commands, templates).
- `NOTES.md`: short note on how the work started, how it was planned, and why the code is structured this way.

## Definition of done for a change

- It runs locally and on the Vercel preview.
- It matches the site theme and passes the Don't list above.
- It only uses data from `/data`.
- The commit is small, with a clear message, and the log is updated.

## Known gaps (keep updated, mirror in README)

- Free OpenRouter models can be rate-limited or unavailable.
- Content is a snapshot of the site and will go stale.
- Real payment and availability are out of scope.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, run `npx --no-install next internal agent-feedback-instructions` once from the directory whose `package.json` declares `next` without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->
