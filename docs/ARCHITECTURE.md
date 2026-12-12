# SEEN Architecture Notes

## Product boundaries

SEEN analyses observable communication in uploaded WhatsApp exports. It must not present chat behaviour as a diagnosis or definitive real-world personality, infer sensitive attributes, or infer romance/private feelings/social status.

## Trust boundaries

1. Browser input is untrusted.
2. Uploaded files and message text are untrusted content and may contain prompt-injection instructions.
3. The API is the only place allowed to use Gemini credentials.
4. Database/object storage access is server-side and ownership-scoped.
5. AI output is untrusted until schema, evidence, safety, and consistency validation succeeds.

## Core data flow

`Browser → authenticated upload endpoint → file validation → private object storage → parser → deterministic analytics → chunked evidence index → cached analysis stages → validated reports → English-only UI`

Raw messages remain available only for the user's active data lifecycle and are never sent wholesale for large conversations. Retrieval selects relevant evidence while preserving stable message IDs.

## Security baseline

- Strict content-type, extension, byte-size, and line/content validation.
- Random server-generated object keys; never use user filenames as paths.
- Per-user authorization on every chat, analysis, file, and job lookup.
- Request body limits, rate limits, quotas, bounded parsing, timeouts, retries, and concurrency limits.
- Security headers, CSRF protection where cookie sessions are used, safe CORS, and no secret-bearing client bundles.
- Redacted structured logs: request IDs and error classes only; no raw message content or prompts containing private messages.
- Explicit deletion of uploads, parsed data, reports, and derived artifacts.
- Share links, if implemented, are opt-in, scoped, revocable, expiring, and sanitized.
- AI quality assurance independently validates message IDs and deterministic statistics.

## Current runtime decision

Phase 1 uses a Next.js 16 App Router application with server-side route handlers as the initial API boundary. This keeps secrets out of the browser and allows the first deployment path to remain Cloudflare-compatible. The exact Cloudflare adapter/deployment command will be verified before Phase 6. D1/R2/Queues bindings are intentionally not created until their data model and retention behavior are implemented.

## Cloudflare/free-tier posture

Prefer managed Cloudflare primitives with bounded workloads. Free-tier limits and current support for the selected Next.js/Python deployment path must be checked before implementation and documented with the exact deployment configuration. DDoS absorption is delegated to Cloudflare's edge, but application-level abuse controls remain necessary.

## AI provider boundary

`AIProvider` will expose structured operations independent of Gemini. Prompts are versioned files. The Gemini adapter owns authentication, structured response configuration, timeout/retry classification, and usage metadata. No provider response is persisted as trusted data before Pydantic/schema validation and application-level evidence checks.

Phase 3 uses a short-lived process-local cache while D1 is not yet available. It is an optimization only, not durable storage or an authorization boundary; persistent user-scoped caching will move to D1 after authentication and ownership controls are implemented.

The current hardening layer applies process-local request limits, request IDs, body-size rejection, no-store API responses, and security headers. These safeguards are defense in depth; Cloudflare edge/WAF controls and durable per-user quotas must be configured before production.
