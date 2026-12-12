# SEEN — Development Plan

SEEN means **Summarising Everything Everyone Neglected**. It turns exported WhatsApp text conversations into evidence-backed, English-only conversation intelligence and entertaining fictional-universe reports.

## Current phase: Phase 6 — Hardening, UX, and deployment

### Phase 0 objectives (completed)

- Establish the repository baseline and preserve existing work.
- Choose a maintainable free-tier deployment shape for Cloudflare.
- Document security, privacy, data lifecycle, and external dependencies.
- Define incremental delivery phases and acceptance criteria.
- Avoid implementing product features before the architecture is agreed.

### Phase 1 progress

- Next.js 16/React/TypeScript app shell created.
- Server-side health endpoint created.
- Security headers and server configuration boundary created.
- Upload UI validation enforces `.txt` and 25 MB client-side limits; server ingestion is intentionally deferred.
- Environment example, README, MIT license, and automated checks created.
- Dependency audit is clean after upgrading to Next.js 16.5.1.

### Phase 2 progress

- Robust parser supports common bracketed/unbracketed WhatsApp date formats, multiline messages, attachments, deleted-message notices, and system events.
- Stable participant and message IDs are generated from normalized source data.
- Deterministic analytics calculate participant counts, calendar activity, hours, emojis, attachments, and deleted messages.
- Guarded `/api/ingest` requires permission confirmation, validates `.txt` input and size, and returns summaries without returning raw messages.
- Parser and analytics tests cover valid, multiline, system-event, deterministic-ID, emoji, attachment, and malformed input cases.

### Phase 3 progress

- Added a server-only Gemini REST provider using the `x-goog-api-key` header and structured JSON response configuration.
- Added versioned conversation-intelligence prompt with explicit prompt-injection boundaries and English-only output rules.
- Added Zod schemas for structured AI output and independent evidence-ID validation.
- Added bounded chunking with context overlap, retry/backoff, timeout handling, rate-limit/upstream error classification, and usage tracking.
- Added guarded `/api/analyze` endpoint; it returns explicit configuration/upstream/schema errors and never fabricates results.
- Added short-lived process-local analysis caching keyed by prompt version, model, and message content; durable user-scoped caching remains a later D1 task.

### Phase 4 progress

- Updated the verified default model to `gemini-3.5-flash-lite`; the configured key also verified successfully with `gemini-3.1-flash-lite` and its preview alias.
- Added a real report surface for measured Chat Wrapped metrics, group conversation intelligence, evidence-backed observations, and Lore seeds.
- The report surface is driven by the parsed upload and validated Gemini response; it does not use static demo data.
- Added deterministic Lore seed generation from validated intelligence and measured analytics.
- Added grounded Ask AI with keyword retrieval, bounded context, validated citations, and explicit uncertainty.
- Added Ask AI UI and profile/report controls; all visible actions call real endpoints.

### Phase 5 progress

- Added universe and tone selection for anime, superhero, sitcom, fantasy kingdom, horror movie, school drama, and custom adaptations.
- Added structured cast assignments, group identity, storyline, episodes, finale, post-credit scene, and compatibility combinations.
- Added exact participant coverage validation so fictional casts cannot silently omit or duplicate participants.
- Added Fictional Universe UI and server endpoint with explicit separation between creative fiction and real chat evidence.

### Phase 6 progress

- Added process-local API rate limiting with stricter limits for AI-heavy endpoints.
- Added request-size rejection before multipart parsing, request IDs, no-store API responses, and additional security headers.
- Ran `vinext check`: 94% compatibility, no blocking issues.
- Added Cloudflare Workers deployment documentation and an explicit unverified checklist.
- Completed `vinext init` for Cloudflare Workers with caching disabled, image optimization disabled, and dynamic routes retained.
- Verified `npm run build:vinext` and restored the dependency audit to zero vulnerabilities with patched dependency overrides.
- Added GitHub Actions CI for typecheck, lint, tests, production build, and audit.
- Verified Cloudflare OAuth authentication and completed a Workers dry run without deploying.
- Added signed guest-session cookies, production `SESSION_SECRET` validation, and same-origin POST enforcement as the first ownership/security boundary.
- Added a D1 schema, R2 object-key boundary, and documented data lifecycle; live bindings remain intentionally unconfigured until the Cloudflare resources are created and verified.

### Repository findings

- The workspace `D:\Coding\VS Code\SEEN 2.0` is empty.
- It is not currently a Git repository.
- No existing application, dependency manifest, environment file, or documentation was found.
- No external service configuration was available to verify.

## Proposed architecture

### Recommended deployment shape

- **Frontend:** Next.js/React/TypeScript, deployed to Cloudflare Pages or the Cloudflare Workers Next.js adapter, depending on the final supported Next.js mode.
- **API:** Python FastAPI as a separately deployed service only if the chosen Cloudflare-compatible Python runtime and hosting path can support the required workload; otherwise keep the API as TypeScript Cloudflare Workers and move parsing/analytics to portable modules. This decision will be validated before Phase 1 implementation.
- **Database:** Cloudflare D1 for metadata, parsed-message indexes, analytics, analysis cache, and job state.
- **Object storage:** Cloudflare R2 for encrypted/private uploads and generated artifacts, with lifecycle deletion.
- **Long jobs:** Cloudflare Queues plus a Worker consumer, or a bounded request flow for small files. Avoid Cloudflare Durable Objects unless coordination requirements justify them.
- **Abuse protection:** Cloudflare WAF/rate limiting where available on the free plan, application-level quotas, strict upload limits, authenticated ownership checks, and safe parsing.
- **AI:** Gemini called only from a server-side execution context through a provider abstraction; no key in browser code.

The final runtime choice must be confirmed against current Cloudflare free-tier limits and Python/Next.js compatibility before implementation. The design will keep parser, analytics, schemas, prompts, and provider code portable so this choice does not force a rewrite.

## Delivery phases

### Phase 1 — Secure foundation

Create the repository, app shell, typed configuration, environment validation, database schema/migrations, authentication/session boundary, security headers, upload policy, CI checks, and local development workflow.

**Acceptance:** the app builds locally, secrets are excluded, health checks work, and unauthenticated users cannot access private resources.

### Phase 2 — WhatsApp ingestion and deterministic analytics

Implement robust `.txt` parsing, stable message/participant IDs, system-event filtering, multilingual-safe text handling, size limits, analytics, evidence retrieval, and parser tests.

**Acceptance:** supported export variants and malformed/large inputs are handled deterministically with no raw-message logging.

### Phase 3 — Gemini provider and analysis pipeline

Implement provider abstraction, versioned prompts, structured schemas, retries/timeouts, chunking, caching, token/cost tracking, prompt-injection resistance, and independent evidence validation.

**Acceptance:** real Gemini calls produce validated outputs when a user-configured key is available; failures are explicit and never replaced with fake results.

### Phase 4 — People, Group, Wrapped, Lore, and Ask AI

Build the six product modules incrementally on shared analysis and retrieval primitives, with regeneration and cache rules.

**Acceptance:** each visible action is backed by real data or clearly marked unavailable; deterministic numbers match the source messages.

### Phase 5 — Fictional Universe and visual system

Add universe selection, consistent character specifications, cast/story/compatibility generation, report layouts, and optional modular image generation.

**Acceptance:** assignments are group-consistent, evidence-backed where applicable, and creative content is clearly distinguished from real events.

### Phase 6 — Hardening, UX, and deployment

Complete responsive accessible UI, deletion flows, privacy UX, abuse controls, observability without raw-chat logging, end-to-end tests, production builds, Cloudflare deployment documentation, and GitHub readiness.

**Acceptance:** the real upload-to-report workflow is verified, deployment steps are reproducible, and known limitations are documented.

## Phase 0 acceptance criteria

- Architecture and deployment assumptions are documented.
- Security and privacy requirements are explicit.
- External dependencies have owners, setup steps, verification methods, and status.
- Major implementation phases and acceptance criteria are defined.
- No application feature implementation has started.
- User-side setup is identified without requesting secrets in chat.

## Immediate user-side actions

No action is required before Phase 1. Later, the user will need a Google AI Studio/Gemini API key configured locally and a Cloudflare account for deployment verification. Secrets must be entered into local/deployment secret stores, never pasted into chat or committed to Git.
