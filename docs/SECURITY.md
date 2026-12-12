# SEEN Security and Privacy Baseline

SEEN processes private conversations involving people who may not be the uploader. The product must require confirmation that the uploader has permission to process the export and must provide clear deletion controls.

## Threats addressed

- DDoS and volumetric abuse: Cloudflare edge protection, bounded request bodies, rate limits, quotas, caching of safe public assets, and no expensive work in unauthenticated requests.
- Upload abuse: extension/content validation, hard byte/line/message limits, safe decoding, random storage keys, malware/content policy review, and bounded parsing.
- Broken access control: authenticated ownership checks at every resource boundary and non-guessable identifiers.
- Injection: parameterized database access, escaped rendering, prompt-injection isolation, and treating model/message text as data.
- Secret exposure: environment/deployment secrets only, redacted logs, no client-side Gemini calls, and repository scanning.
- Data leakage: minimal retention, private storage, explicit deletion, no raw-chat analytics logs, and safe error messages.
- AI hallucination: structured schemas, evidence IDs, deterministic analytics, QA validation, and visible uncertainty.
- Abuse of sharing: opt-in, revocable, expiring links with redacted/sanitized content.

The current hardening layer also issues a signed, HttpOnly, SameSite guest-session cookie and rejects cross-origin POST requests. This is a session boundary for future ownership checks, not a substitute for a full account system.

## Pre-production gate

The current build must not process real private conversations in a public deployment until authentication, per-user ownership checks, durable deletion, and private storage are implemented. The current process-local rate limiter is defense in depth, not a replacement for Cloudflare edge controls or durable quotas.

## Required security tests

Parser fuzz/edge tests, authorization tests, upload limit tests, prompt-injection fixtures, schema/evidence validation tests, secret scanning, dependency auditing, rate-limit tests, and production build/deployment checks will be added in the relevant phases.
