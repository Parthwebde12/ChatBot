# Notes

Work began from the default Next.js scaffold and was shaped by the project brief in `AGENTS.md`. The goal is a simple, human chat experience for first-time skydivers, grounded only in the local Greedy Adventures content snapshot. Package and media cards render structured values from that data; missing facts are handed off rather than guessed.

The app is organized by responsibility: `data/` holds sourced content, `lib/tools/` validates and retrieves it, `lib/prompts/` sets grounding rules, and `app/api/chat/` streams model responses. Booking writes are deliberately separate: the model can propose a signed, short-lived booking, but only the explicit UI confirmation reaches the endpoint that verifies and saves it. This keeps model-generated text away from the write path.

Work was split into small, independently checked commits. `plan.md` tracks the three-day delivery plan and commit messages; `context.md` captures implementation status and known release gaps. `prompts.md` preserves the project prompts in order, and `system/AGENTS.md` is the project-instruction snapshot used for this handoff. The Vercel AI SDK was kept because it provides the required Next.js streaming and tool calling without adding a separate chat UI or copilot framework.
