# Security and responsible deployment

- Keep Groq keys and the private connector gateway in server-only runtime settings. Never prefix them with `VITE_`, expose them in browser code, or include them in recordings.
- `.env.example` contains no working credentials. Put private local values in ignored `.env.local`. Existing generated public app configuration is not a place for private keys.
- Rotate previously exposed credentials. Removing a secret from the latest file does not remove it from Git history; use GitHub's secret-reporting workflow if an exposure occurred.
- Groq backup keys from one organization share quotas. Respect rate limits and provider terms.
- Public repositories, event pages, showcase pages, and AI responses are untrusted input. Keep URL bounds, quote validation, and no-execution behavior intact.
- A quoted repository statement is not proof of execution, deployment, eligibility, or submission.
- Private-key-backed analysis has cost and quota implications. Add appropriate access controls before exposing it broadly; a public development server is not a production security boundary.
- Workspace state is temporary. CSV exports may include project/judging information; share them only with intended recipients.

For a vulnerability, use GitHub private vulnerability reporting if enabled for this repository. Otherwise request a private contact channel from the maintainer without posting exploit details or credentials publicly. Do not open public issues containing secrets.