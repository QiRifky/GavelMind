# Running GavelMind on a Sprite

This guide documents the working development-server approach. It does not claim that the current production output can run as a standalone Node/Bun server.

## 1. Prepare the application

Inside the Sprite terminal:

```bash
git clone https://github.com/QiRifky/GavelMind.git
cd GavelMind
bun install
cp .env.example .env.local
nano .env.local
```

If the repository is already present, skip cloning. After syncing updated source, run `bun install` again to install newly added packages such as `chrono-node` and `papaparse`.

## 2. Configure the real connector and AI

Use Sprites to configure a GitHub connector and obtain its verified HTTPS gateway. The application expects the gateway to handle GitHub authorization; it requests repository paths below that base URL. An arbitrary GitHub URL or a placeholder connection ID does not satisfy this setup.

Set these privately in `.env.local`:

- `GH_GATEWAY`: actual connector gateway.
- `GROQ_API_KEY`: actual private Groq key; optional backup keys are separated by commas.
- `GROQ_MODEL`: a model available to your account.

Keep the existing generated public configuration unchanged. Groq is the only AI provider in this application. Never display the file or paste its contents into chat, a demo recording, or an issue.

## 3. Start on the intended port

```bash
bun run dev -- --host 0.0.0.0 --port 8080 --strictPort
```

`--strictPort` fails clearly when 8080 is occupied instead of silently moving to 8081 or 8082. Open the public URL provided by Sprites and confirm its service forwards to the intended port. `localhost` in the Sprite terminal refers to the Sprite, not your computer.

The provided GavelMind URL is https://gavelmind-b6t4q.sprites.app/. A signed-out check on November 29, 2026 returned an authentication-required page. Verify reviewer access independently; your own logged-in browser opening the app does not prove the demo is public.

Keep the terminal open. Press **Ctrl+C**, not Ctrl+Z, to stop the server before restarting.

For a temporary unattended development demo:

```bash
nohup bun run dev -- --host 0.0.0.0 --port 8080 --strictPort > /tmp/gavelmind-dev.log 2>&1 &
echo $!
```

Record that process ID. Stop it with `kill PID` (replace `PID` with the actual number). This is not a hardened production service; restrict access before exposing private-key-backed analysis.

## 4. Verify the actual workflow

1. Open the public Sprite URL and create an event folder.
2. Enter `https://fly.io/hacksgiving/`; retrieve drafts and inspect their source quotations before confirming.
3. Analyze a public GitHub repository. Confirm retrieved file links, missing-data messages, and a draft recommendation for each criterion.
4. Review Rules check. Sprite runtime, connector use, submission, and social sharing still need independent proof.
5. Give judge scores; confirm that unreviewed entries do not rank from AI recommendations.
6. Open Results, select winners, export CSV, and finalize. Export before reloading: workspace state is not persistent.

Successful service startup is not enough: run this flow to test your connector and Groq credentials.

## Troubleshooting

| Symptom | Next action |
| --- | --- |
| `Cannot find module 'chrono-node'` or `papaparse` | Stop with Ctrl+C, run `bun install`, restart. |
| Port 8080 occupied | Run `ps aux \| grep '[v]ite'` and inspect the processes. Stop only the old GavelMind server by its PID. A stopped process may need `kill -CONT PID` followed by `kill PID`; use `kill -9 PID` only as a last resort. |
| GitHub 401/403 | Check connector authorization and upstream quota; do not replace it with a guessed gateway. |
| Groq 404 | Choose an available model with `GROQ_MODEL`, then restart. |
| Groq 429 | Wait for quota reset or reduce workload; backup keys in one organization share quotas. |
| Buttons activate late | Development modules still need loading and hydration. Canvas stars are procedural code, not a separately downloaded video; animation and interaction appearing together does not establish causation. |
| `vite preview` cannot find `dist/server/server.js` | Stop preview and return to the development command above. A compatible production server target must be configured and tested separately. |

Neither `--force` nor removing the starfield guarantees faster interaction. Production hosting can improve delivery, but requires measured testing and correct runtime configuration; no sub-second guarantee is made.
## Optional Firecrawl connector

Grant only the intended Sprite access (prefer the `gavelmind` name prefix). Copy the exact base gateway from the connector's API Usage into private server settings as `FIRECRAWL_GATEWAY`. Do not commit the value. Restart your existing GavelMind process after changing settings.

- Event import uses Firecrawl when configured, with source-quote validation and judge confirmation; without it the built-in page reader is used.
