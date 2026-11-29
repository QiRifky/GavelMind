# GavelMind

**An evidence-first personal AI assistant for hackathon judges.**

GavelMind reads public event pages and GitHub repositories, prepares summaries and quoted evidence, and suggests draft scores. You review the material, give the final scores, and select the winners. **AI prepares. You decide.**

[Live Sprite demo](https://gavelmind-b6t4q.sprites.app/) · [Source code](https://github.com/QiRifky/GavelMind) · [Run on a Sprite](docs/SPRITE.md) · [Hacksgiving submission guide](docs/HACKSGIVING.md) · [Architecture](docs/ARCHITECTURE.md)

**Demo access:** checked November 29, 2026, the Sprite URL displays an authentication-required page to signed-out visitors. Public reviewer access and the full deployed workflow still need verification.

![GavelMind landing page — AI prepares. You decide.](docs/images/gavelmind-preview.png)

## What it does

| Step | Your workflow |
| --- | --- |
| Event | Create an event folder. Import a public event page to prepare a summary, eligibility rules, and judging criteria with source quotes. Review and confirm drafts. |
| Entries | Preview a single repository, paste multiple GitHub URLs, upload CSV/JSON/TXT, or scan a public showcase page. Select entries explicitly before adding them to the queue. |
| Judging | Read Summary, Rules check, and Evidence. Review a quoted AI score recommendation for each criterion, then enter your score or explicitly accept a suggestion. |
| Results | Compare rankings based only on judge scores, mark winners, export CSV, copy a summary, and finalize or reopen results. Return to the folder gallery anytime. |

Changes are recorded in the workspace change log. Neutral, Concise, and Detailed summary styles change wording, not numbers. The interface supports phone and desktop use.

> AI notes are suggestions to help you decide. The final decision is yours.

## Real inputs, bounded analysis

- GitHub metadata, language statistics, README content, sampled source files, and commit dates come through a configured **Sprites GitHub connector**.
- Groq generates summaries and criterion recommendations from the supplied material. Evidence quotes are checked against retrieved documents; failures do not produce sample reports.
- Optional **Sprites Firecrawl** supplies event-page Markdown; without configuration, the existing public-page reader is used. Configured connector failures are shown, not silently bypassed.
- Public event pages supply rule and criterion drafts. Missing official weights are labeled suggestions, not invented official rules.
- Rules check distinguishes repository evidence from external facts. Documentation mentioning Sprites is **not proof** of a running Sprite, connector use, or a submitted entry.
- Discovery shows source-present GitHub links for selection; it never silently adds projects.

**Limits:** this is not a complete repository audit. The reader samples a README and up to six source files, retrieves one page of up to 100 commit dates, and sends a smaller excerpt to Groq. It does not execute participant code or perform full runtime testing. AI conclusions can be incomplete or wrong even when their quotations are genuine.

**Workspace storage is temporary.** Folders, reports, scores, and winner selections live in browser memory and reset on reload. “Saved automatically” means the current workspace session, not durable storage. Export CSV and copy results before refreshing or closing the app.

## Quick start

Requirements: Git, Bun, a working Sprites GitHub connector, and a private Groq key.

```bash
git clone https://github.com/QiRifky/GavelMind.git
cd GavelMind
bun install
cp .env.example .env.local
nano .env.local
bun run dev -- --host 0.0.0.0 --port 8080 --strictPort
```

Set `GH_GATEWAY` and `GROQ_API_KEY` privately in `.env.local`. Choose a model available to your Groq account with `GROQ_MODEL`; the example uses `openai/gpt-oss-120b`, which has previously worked for this deployment but is not an availability guarantee. The current code default is `llama-3.3-70b-versatile`; explicitly override it if unavailable. Preserve existing generated public app configuration.

On your computer, open `http://localhost:8080`. On a Sprite, open the **actual public URL shown by Sprites**, not your computer's localhost or a guessed hostname. See [the Sprite guide](docs/SPRITE.md) for restart, dependency, and port troubleshooting.

### Private runtime settings

| Variable | Purpose |
| --- | --- |
| `GH_GATEWAY` | Verified HTTPS GitHub gateway from your Sprites connector; the app appends `/repos/owner/repo/...`. |
| `GROQ_API_KEY` | One Groq key, or comma-separated backup keys. Never use a browser-visible `VITE_` prefix. |
| `FIRECRAWL_GATEWAY` | Optional Sprites Firecrawl base URL; app appends `/v2/scrape`. |
| `GROQ_MODEL` | Optional model override; use a model currently available for your account. |

Backup keys are tried on HTTP 401/429. Keys from the same Groq organization share rate limits; adding keys does not increase that organization's quota. Respect provider limits rather than treating rotation as a quota bypass.

Never commit private credentials or screenshots showing them. Rotate previously exposed keys. See [security guidance](SECURITY.md).

## Development

```bash
bun run dev                         # Development server
bunx vitest run --maxWorkers=2       # Automated tests
bun run lint                        # Lint checks
bun run build                       # Compile the configured deployment output
```

The current deployment configuration does **not** provide a verified standalone Sprite production start command. `vite preview` can fail looking for `dist/server/server.js`; it is not a production hosting solution. Use the documented development server for the current Sprite demo. Production self-hosting needs a compatible server target and end-to-end verification of GitHub and Groq calls; do not assume a successful compilation proves this works.

## Repository map

```text
src/routes/             TanStack Start pages and route metadata
src/components/         Shared interface and judging controls
src/lib/api.ts          Event workspace, judge scores, finalization
src/lib/*.server.ts     Private GitHub, Groq, and public-page helpers
src/lib/*.functions.ts  Server-function entry points
src/test/               Behavior and regression tests
public/images/          Local artwork (no Lovable asset proxy required)
docs/                   Setup, architecture, and submission guidance
docs/archive/           Historical implementation brief (not current instructions)
```

Built with React 19, TypeScript, TanStack Start, Vite, Tailwind CSS, and Groq; developed with [Lovable](https://lovable.dev). See [contributing](CONTRIBUTING.md) before changing scoring or evidence handling.

## Hacksgiving 2026

GavelMind is intended as a personal judging assistant running on a Sprite and using a Sprites GitHub connector. Repository documentation alone does **not** certify eligibility. The official event also requires development during November 23–29, a code link, demo, short description, and timely submission. Follow the [evidence and submission checklist](docs/HACKSGIVING.md) and [official rules](https://fly.io/hacksgiving/).

Maintained by [QiRifky](https://github.com/QiRifky).