# Greedy Adventures Chatbot — Three-Day Delivery Plan

## Goal

Deliver a mobile-friendly, grounded Greedy Adventures chat widget on a homepage copy. Visitors can view real package and media cards, request a booking date, and explicitly confirm a signed booking proposal.

## Guardrails

- Only content in local `data/` may reach the assistant or cards.
- Never save a booking unless the visitor presses the explicit Confirm control.
- No invented prices, availability, medical, weather, weight, legal, or safety claims.
- Keep secrets in `.env.local`; commit placeholders only.
- Use theme tokens only; no gradients, orange, purple, or generated/stock imagery.
- Each task ends with the listed verification and one small commit.

## Day 1 — Content, design foundation, and a grounded chat shell

- [ ] **1. Capture site content into local data**
  - Create package, FAQ, policy, media, and contact JSON records with `sourceUrl`; use `null` for missing fields.
  - Verify every data record has a source URL and no invented values.
  - Commit: `feat: add grounded site content snapshot`

- [x] **2. Add native theme foundation and homepage copy**
  - Add `styles/tokens.css`, load Fraunces and Source Sans 3 with `next/font`, and replace the starter screen with a responsive homepage copy.
  - Verify with `npm run lint` and responsive keyboard/manual review.
  - Commit: `feat: add Greedy Adventures page foundation`

- [x] **3. Build an accessible static chat widget**
  - Add a launcher, open/close control, message area, composer, typing state, human-handoff control, and friendly local error state.
  - Verify `npm run lint`, `npm run build`, and keyboard focus behavior.
  - Commit: `feat: add accessible chat widget shell`

- [x] **4. Add typed data access and grounding prompt**
  - Introduce zod-validated read tools for packages, FAQs, policies, media, and human handoff plus a strict system prompt.
  - Verify unit tests cover unknown records and malformed inputs; run `npm run lint` and `npm run build`.
  - Commit: `feat: add grounded content tools`

- [x] **5. Add a streaming chat route with model resilience**
  - Add the Vercel AI SDK/OpenRouter integration after dependency approval, including timeout, retry, fallback model, and friendly failures.
  - Verify request validation, streaming, free-model fallback configuration, timeout/retry settings, and friendly failures. Live provider streaming remains to be checked with credentials.
  - Commit: `feat: add resilient grounded chat route`

## Day 2 — Rich content and safe booking flow

- [ ] **6. Render package and media tool-result cards**
  - Add package cards with real photo, exact price, inclusions, and one select action; add in-chat site media cards.
  - Verify only local data values render and controls are accessible on mobile.
  - Commit: `feat: render package and media cards`

- [ ] **7. Implement signed booking proposals**
  - Add zod validation, server-side date rules, HMAC signing, and 15-minute expiry to a non-writing `proposeBooking` flow.
  - Verify invalid package, past date, malformed input, and expired-proposal tests.
  - Commit: `feat: add signed booking proposals`

- [ ] **8. Add booking card and date selection**
  - Add a mobile-friendly date picker and a summary card with Change and Confirm controls; no model message may write a booking.
  - Verify the confirmation control is the sole path that can request a save.
  - Commit: `feat: add booking selection and confirmation card`

- [ ] **9. Save confirmed bookings safely**
  - Configure the approved database choice, add `POST /api/bookings`, re-verify proposal/package/date/price, and make writes replay-safe.
  - Verify integration tests for valid confirmation, tampered payload, expiry, duplicate confirmation, and past date.
  - Commit: `feat: save confirmed bookings safely`

## Day 3 — Quality, resilience, deployment, and handoff

- [ ] **10. Test grounding and adversarial chat cases**
  - Add tests for unknown destinations, unsupported safety/medical questions, prompt injection, and requests to bypass booking confirmation.
  - Verify the assistant replies with uncertainty and a human option when data is absent.
  - Commit: `test: cover grounding and booking safety cases`

- [ ] **11. Finish accessibility and mobile quality**
  - Audit focus order, labels, contrast, touch targets, screen-reader announcements, and narrow-screen layouts.
  - Verify lint, production build, and manual keyboard/mobile checks.
  - Commit: `fix: improve chat accessibility and mobile layout`

- [ ] **12. Prepare deployment and environment documentation**
  - Add `.env.example`, document Vercel configuration, deploy a preview after credentials are supplied, and exercise the preview.
  - Verify `npm run build` and the deployed preview route.
  - Commit: `docs: add deployment configuration guide`

- [ ] **13. Complete handoff documentation and rehearsal checklist**
  - Update README with setup, architecture, model/SDK comparison, known gaps, and a 30-minute walkthrough; complete `ai-log/` and update `context.md`.
  - Verify a clean clone can follow the README through lint/build with placeholder configuration.
  - Commit: `docs: complete project handoff`

## Open approvals needed

1. ~~Adding Zod for Task 4.~~ Approved and added.
2. ~~Adding Vercel AI SDK (`ai`, `@ai-sdk/react`) and OpenRouter provider for Task 5.~~ Approved and installed.
3. Selecting and provisioning the database (Task 9).
4. Any deployment that needs paid services or account access (Task 12).
