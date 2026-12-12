# External Dependencies and Setup Checklist

| Dependency | Purpose | Owner | Required phase | Status | Verification |
|---|---|---|---|---|---|
| Node.js and package manager | Frontend/build tooling | AGENT/USER | 1 | NOT STARTED | Version command and production build |
| Python and package manager | Parser/analytics/API modules if retained | AGENT/USER | 1–3 | NOT STARTED | Version command and test suite |
| Cloudflare account | Workers, D1, R2, Queues, edge protection | USER | 6 | DRY RUN VERIFIED | OAuth authentication and Workers dry run verified |
| Gemini API key | Real AI analysis | USER | 3 | VERIFIED LOCALLY | Server-side structured-output request succeeded without revealing the key |
| GitHub repository | Public source hosting and CI | USER | 1/6 | NOT STARTED | Remote/CI configuration inspection |

## User setup protocol

### Gemini API key

**Why it is needed:** Phase 3 cannot make real analysis requests without a Gemini credential.

**How to complete it:**

1. Create or sign in to Google AI Studio.
2. Create a Gemini API key for the intended project.
3. Store it locally in the project environment file or deployment secret store using the documented variable name.
4. Do not paste the key into chat, commit it, or expose it in browser configuration.

**What to provide:** Confirmation that it has been configured locally; never provide the secret itself.

**Verification:** SEEN will perform a server-side configuration check and a minimal real request when the relevant phase is reached.

### Cloudflare account

**Why it is needed:** Deployment and production edge/security verification require access to the user's Cloudflare account.

**How to complete it:** Create/sign in to Cloudflare, then connect the repository or provide the deployment method when Phase 6 is reached.

**What to provide:** Confirmation of access and the non-secret account/project identifiers if needed. Never provide passwords or tokens in chat.

**Verification:** A deployment preview and production health check will be inspected; deployment will not be claimed before that succeeds.

## Cost and free-tier note

Free-tier suitability depends on current provider limits, account eligibility, AI usage, storage, request duration, and queue/database quotas. Before deployment, the exact current limits will be checked and conservative application quotas will be configured. No paid-only dependency is assumed.
