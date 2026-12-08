# Repository Rules & Agent Guidelines (`AGENTS.md`)

This document defines the mandatory workflow and engineering rules for AI agents working in the **UITS Poets Society** repository (`index.html`, `style.css`, `app.js`, `env-config.js`, `schema.sql`, `README.md`).

---

## 1. Mandatory Prompt, Plan & Walkthrough Archiving (Core Rule)

Every AI-assisted session in this repository **must** archive its full conversation, reasoning, plans, and walkthroughs so all prompt history remains traceable and reproducible.

### Target Location & Serial Session Folders
- Store all conversation, prompt, plan, and walkthrough records inside [`doc/prompts/`](doc/prompts) in dedicated serial folders prefixed with an incrementing major integer:
  `doc/prompts/<N>. <Session Title>/` (e.g., `doc/prompts/1. Bulletin Reader Modal/`).
- **Determining `<N>`**: Inspect `doc/prompts/` (create it if it does not yet exist) to find the highest existing major integer prefix across existing session folders and any legacy `<N>. ...md` files. Assign `N = N_max + 1` for a new, distinct conversation session (starting at `1` if `doc/prompts/` is empty).
- **Session Continuity**: When continuing, resuming, or revisiting an existing conversation thread, locate and update **that same session folder** (`doc/prompts/<N>. <Session Title>/`). Do **not** create a new major folder `<N+1>` per turn.

### Required Files Inside `doc/prompts/<N>. <Session Title>/`
1. **`transcript_full.jsonl`**:
   - An exact UTF-8 copy of `<appDataDir>/brain/<conversation-id>/.system_generated/logs/transcript_full.jsonl` (when available in the agent runtime).
   - Never truncate or reformat lines, except to redact raw secrets before committing.
2. **`conversation.md` (Full Authentic Chat Archive)**:
   - A complete Markdown rendering that mirrors the chat interface verbatim: user prompts alongside the AI's thinking and full assistant responses.
   - Structure turns sequentially using `## Turn <N>` with:
     - `### 👤 User` — verbatim user prompt (with secrets redacted).
     - `### 🧠 AI Thinking` — collapsible reasoning block (`<details><summary>Click to expand internal reasoning</summary>...</details>`).
     - `### 🤖 Assistant Response` — exact full response with all markdown headings, code blocks, links, and explanations preserved verbatim.
   - Do **not** replace or truncate turns with high-level synthetic summaries.
3. **Companion Plans & Walkthroughs (Fractional Suffixes Only)**:
   - Store plans and walkthroughs inside the same `doc/prompts/<N>. <Session Title>/` folder:
     - Implementation plan: `<N>.1 Implementation Plan - <Plan Title>.md` (dual-write whenever creating or updating an implementation plan before user review).
     - Walkthrough: `<N>.2 Walkthrough - <Title>.md` (dual-write whenever creating or updating a walkthrough upon completion).
     - Subsequent plans/walkthroughs in the same session: `<N>.3 Implementation Plan - ...`, `<N>.4 Walkthrough - ...`, etc.

### Update Cadence (Keeping the Archive Current)
Because the runtime finalizes a turn's `PLANNER_RESPONSE` (`thinking` and `content`) in `transcript_full.jsonl` after the turn finishes:
1. **At the start of each turn (or when continuing from a prior `<conversation-id>`):** Copy `<appDataDir>/brain/<conversation-id>/.system_generated/logs/transcript_full.jsonl` to `doc/prompts/<N>. <Session Title>/transcript_full.jsonl` and regenerate `conversation.md` (with secrets redacted) so the previous turn's finalized `thinking` and `content` are captured verbatim (and sync the prior conversation's folder if continuing).
2. **Before sending each new final response:** Re-copy `transcript_full.jsonl`, regenerate `conversation.md` (with secrets redacted) to capture all completed steps of the current turn, and append the exact final response under `### 🤖 Assistant Response (Pre-Commit)` (noting it will be replaced verbatim from `transcript_full.jsonl` on the next sync).

### Mandatory Secret Redaction & Placeholder Replacement
- **Zero Secrets in Archives & Docs**: Whenever API keys, database passwords, JWT tokens (e.g., Supabase `anon` or `service_role` keys), OAuth secrets, or personal access tokens appear in user requests, internal reasoning, code diffs, `env-config.js` snippets, or responses, you **must** sanitize them with descriptive placeholders (e.g., `<YOUR_SUPABASE_URL>`, `<YOUR_SUPABASE_ANON_KEY>`, `[REDACTED_SECRET]`).
- Never store or commit raw secrets, keys, or sensitive credentials in `doc/prompts/`, documentation, or any markdown files.

---

## 2. Documentation Maintenance
- Keep [`README.md`](README.md) synchronized with setup instructions, architecture, database schema (`schema.sql`), and current features whenever adding features, fixing bugs, or altering workflows.
- If [`documentation.md`](documentation.md) or [`learning.md`](learning.md) are added to the repository, keep them synchronized with feature/release states, Changelog entries, and UX impact mappings—especially when landing major architectural changes (database schemas, auth workflows, CMS capabilities, or PDF export updates).

---

## 3. Code Quality & Styling Standards
- Follow established vanilla HTML, JavaScript, and CSS conventions across [`index.html`](index.html), [`style.css`](style.css), [`app.js`](app.js), and [`env-config.js`](env-config.js).
- Avoid introducing unnecessary third-party runtime frameworks or heavy dependencies unless explicitly requested.
- Maintain responsive design, glassmorphism, smooth animations, and dark/light theme consistency across all interactive modules, bulletin cards, reader views, and modal components.
- Never commit live credentials in [`env-config.js`](env-config.js).

---

## 4. Commit Message & Chat Summary Generation
- At the end of responses completing substantial work, summarize the work completed across the chat session and reference the active session folder in `doc/prompts/<N>. <Session Title>/`.
- Suggest a ready-to-use Git commit message with a structured commit description at the end of the response.
