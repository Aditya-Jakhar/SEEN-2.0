# SEEN — Summarising Everything Everyone Neglected

SEEN is a conversation-intelligence product for exported WhatsApp text chats. It will surface evidence-backed patterns, people profiles, group lore, fictional universes, and grounded conversation Q&A.

## Development status

Phase 6 is in progress. The current build includes the secure app shell, real WhatsApp `.txt` parsing, deterministic analytics, guarded ingestion, a server-only Gemini REST provider, structured output validation, People and Group profiles, Chat Wrapped metrics, Lore seeds, grounded Ask AI, Fictional Universe generation, request hardening, and Cloudflare Workers deployment documentation. Persistent storage, authentication, and image generation are not yet implemented.

Cloudflare Workers configuration has been initialized with `vinext`. Use `npm run build:vinext` to verify the Workers build locally. Production deployment remains blocked until authentication, private storage, deletion controls, and Cloudflare secrets are configured.

## Stack

- Next.js 16, React, TypeScript
- Cloudflare-compatible deployment target
- Planned: D1, R2, Queues, and server-side Gemini provider

## Local development

Prerequisites: Node.js 20.9+ and npm.

```bash
npm install
npm run dev
```

Checks:

```bash
npm run typecheck
npm run lint
npm test
npm run build
npm audit --omit=dev --audit-level=high
```

Copy `.env.example` to `.env.local` only when local server-side configuration is needed. Never commit secrets or private conversation exports.

## Privacy

Uploaded conversations can contain private information about multiple people. SEEN will require permission confirmation, ownership checks, bounded uploads, safe deletion, minimal retention, and server-only AI credentials before ingestion is enabled.

## License

MIT. See [LICENSE](LICENSE).
