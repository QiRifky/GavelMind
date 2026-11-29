# Contributing to GavelMind

## Local workflow

1. Follow [the setup guide](docs/SPRITE.md) and configure private runtime settings locally.
2. Make focused changes using the existing TanStack Start routes and design system.
3. Add behavior tests for changes to scores, permissions, evidence validation, limits, or finalization.
4. Run the relevant tests with `bunx vitest run --maxWorkers=2`, then review your diff for secrets and unintended files.
5. Describe what changed, how it was verified, and any unverified live integrations in your pull request.

## Invariants

- Groq prepares advisory material. Only explicit judge actions set judge scores; rankings use judge scores only.
- AI never selects a winner or silently confirms event drafts.
- Source quotes must be verifiable in retrieved material. Missing input produces uncertainty or a clear error, never fabricated reports.
- Never execute submitted repository code as part of analysis.
- Private settings stay server-side. Never edit generated integration files or commit working credentials.
- Preserve event-folder isolation and the temporary-storage disclosure until durable storage is actually implemented.

See [architecture](docs/ARCHITECTURE.md) and root `AGENTS.md` for boundaries. The brief in `docs/archive/` is historical context, not the current specification.