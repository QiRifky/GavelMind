# Hacksgiving 2026: evidence and submission guide

Source: [Fly.io Hacksgiving official page](https://fly.io/hacksgiving/), checked November 29, 2026. Recheck the official page before submitting; organizers determine eligibility.

**Current demo blocker:** the provided Sprite URL returned “Authentication Required” to a signed-out request on November 29. This proves the address responds, not that judges can access the application. Arrange reviewer access using Sprites' supported settings, consider analysis-key access controls, and retest without your own signed-in session.

## Official requirements and evidence to provide

| Requirement | GavelMind submission evidence | Status |
| --- | --- | --- |
| Personal agent running on Fly.io Sprites | Public Sprite demo and a recording showing the judging-assistant workflow running there. | Needs owner-provided demo URL and runtime proof. |
| Uses at least one Sprites connector | Show a real repository analysis through the configured Sprites GitHub connector; include redacted connector/runtime evidence. | Implemented integration path; deployed connector use needs independent verification. |
| Built during November 23–29, 2026 | Link relevant commits and explain what was built during the event. Preserve genuine dates/history. | Needs development-history review; existing code does not by itself establish eligibility. |
| Fly.io account | Submit through the entrant's own account. | Owner must confirm. |
| Code link, demo, short description | [Code](https://github.com/QiRifky/GavelMind) · [Owner-provided Sprite demo](https://gavelmind-b6t4q.sprites.app/); use the description below. | Links provided; full deployed workflow still needs verification. |
| Share on X, Bluesky, LinkedIn, or Reddit and tag `@flydotio` | Public post with a short demo and the requested tag. | Owner must post and retain the link. |
| One entry per developer; follow Fly.io terms | Review the [official rules](https://fly.io/hacksgiving/) and [terms](https://fly.io/legal/terms-of-service/). | Owner confirmation required. |
| Submit before midnight PST on Sunday, November 29 | Use the submission link on the official page before the deadline. | Owner must submit; documentation does not submit anything. |

**Deadline:** midnight ending November 29 PST corresponds to **November 30, 2026 at 08:00 UTC / 15:00 WIB**. Submit before that cutoff, with a margin. Winners are scheduled to be announced December 1, 2026.

The page says a video demo is welcome but does not affect scores. It does not publish a scoring rubric or criterion weights; GavelMind's suggested criteria must not be presented as the organizers' official rubric.

## Suggested submission description

> GavelMind is a personal AI assistant for hackathon judges. It reads public event pages and GitHub repositories, organizes quoted evidence and provisional score recommendations, and leaves final scores and winner selection to the human judge.

After verifying the deployment, add a factual sentence stating that it runs on your Sprite and uses the Sprites GitHub connector. Do not include that as a verified claim before testing.

## Suggested short demo

1. Show the app at its real Sprite URL.
2. Create an event folder; retrieve and confirm page-backed drafts.
3. Analyze a public GitHub repo using the connector; open a retrieved source quote.
4. Explain an unknown runtime/submission requirement in Rules check.
5. Enter a judge score, show judge-only ranking, select a winner, export, and finalize.
6. State the limits: sampled source, no code execution, temporary workspace storage.

Keep API keys, gateway credentials, terminal environment files, personal account information, and unrelated projects out of recordings. Use real input, not fabricated success states.

## Before submission

- [x] Add the owner-provided Sprite demo link to README and this guide.
- [ ] Include the demo link in the actual submission and verify public access.
- [ ] Verify the full workflow on that deployment with real connector and Groq calls.
- [ ] Supply redacted evidence of Sprite runtime and connector use.
- [ ] Check development-week eligibility against actual commit history.
- [ ] Add a short description and demo recording or other demo.
- [ ] Publish the social post, tag `@flydotio`, and save its link.
- [ ] Check source access, credentials hygiene, terms, and the one-entry rule.
- [ ] Submit through the official page before the deadline; save confirmation.

Improved documentation helps reviewers inspect the project. It cannot substitute for deployment evidence, a demo, development-week eligibility, or submission.
## Additional connector evidence

Integration paths exist for GitHub and optional Firecrawl event Markdown. Record each real result on the Sprite before claiming working connectors. Additional connector count does not guarantee a higher competition score.
