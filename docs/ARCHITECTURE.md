# Architecture and evidence boundaries

## Request flow

```text
Judge → TanStack Start interface → server function
                                 ├→ Sprites GitHub connector → public GitHub data
                                 └→ Groq → structured draft
                                      ↓
                         Validate criteria and source quotations
                                      ↓
                      Report → explicit human scores → Results
```

Public event-page reading and showcase discovery have separate bounded server helpers. CSV/JSON/TXT parsing happens in the browser. Private connector and Groq settings belong to the server only.

## Main responsibilities

| Module | Responsibility |
| --- | --- |
| `src/lib/api.ts` | In-memory event folders, queues, reports, judge scores, change log, and finalization. |
| `src/lib/analysis.server.ts` | Retrieve public GitHub evidence through the connector, compact input, request Groq output. |
| `src/lib/analysis.ts` | Validate structured analysis and quote references, construct report material. |
| `src/lib/groq.server.ts` | Groq configuration, bounded requests, backup-key handling on 401/429. |
| `src/lib/event-rules.server.ts` | Public event-page retrieval and AI preparation of page-backed drafts. |
| `src/lib/sprite-connectors.server.ts` | Validated owner-configured Sprites gateways and Firecrawl Markdown. No provider credentials or error bodies reach the client. |
| `src/lib/event-criteria.ts` | Criterion extraction and confirmation support. |
| `src/lib/rule-evidence.ts` | Evidence-backed rule checks; unknown external compliance stays unknown. |
| `src/lib/project-import.ts` / `showcase.server.ts` | File parsing and bounded public-page discovery with source-backed selectable links. |
| `src/routes/` | Landing page and workspace flow: Event → Entries → Judging → Results. |

## What “real data” means

Retrieved metadata and documents are real input, but AI wording is an interpretation of a limited sample—not independently verified truth. Quotation validation establishes that text is present in a source, not that a source's claims are true. Missing README/demo evidence is reported rather than fabricated.

Repository reading currently retrieves a README and at most six eligible files. File text and Groq input are truncated. One page of up to 100 commit dates is fetched, with up to 30 sent to Groq; older saved reports may reflect different sample sizes. The stored report is a snapshot, not continuous live synchronization.

No participant repository is cloned or executed. External eligibility is not determined from repository claims. Human judges retain control of all final scores and winners.

## Storage and runtime

Workspace state is held in memory. There is no implemented durable workspace save/load flow, even though cloud integration files exist. Export is essential before refresh. Report evidence refresh preserves existing judge decisions; it is not a persistence feature.

The current hosting configuration is not a verified standalone Sprite production target. Development works with Vite; production server deployment requires a separately tested compatible target. Keep SSR and server-function boundaries intact when changing hosting.
## Optional demo evidence

Judge-triggered actions use provider credits, return source/timestamp or transcript job evidence, and merge only into the current folder report through api.ts. They do not regenerate AI recommendations, modify judge scores, or certify eligibility. Pending jobs survive tab changes in the current session, not reloads. Screenshot URLs are public hosted resources; do not capture confidential pages. Public demo RPCs can consume the owner's quota: restrict access for private deployments.
