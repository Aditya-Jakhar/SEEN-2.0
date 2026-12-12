# SEEN Cloudflare Deployment

## Target

SEEN is a full-stack Next.js application with server-side route handlers, so the target is **Cloudflare Workers**, not a static Pages export. Cloudflare currently recommends Workers and `vinext` for new full-stack Next.js applications. A local compatibility check completed with 94% compatibility and no blocking issues.

## Current status

The Cloudflare Workers configuration has been initialized locally, `npm run build:vinext` succeeds, Cloudflare OAuth authentication is verified, and `npx vinext-cloudflare deploy --dry-run` completed successfully. The `seen-db` D1 database exists and migration `0001_initial.sql` has been applied. Production deployment is still **not verified**.

## Before deployment

1. Install/authenticate Cloudflare Wrangler or the current Cloudflare `vinext` tooling according to the official Workers Next.js guide.
   The currently installed `cf` CLI declares Node.js `24.22+` support; upgrade Node before running its deployment command if your local version is older.
2. Run the compatibility check from the repository:

   ```powershell
   npx vinext check
   ```

3. Configure `GEMINI_API_KEY` as a server-side Cloudflare secret. Never add it to `NEXT_PUBLIC_*`, source code, GitHub, or chat.
4. Configure `SESSION_SECRET` as a separate server-side secret containing a long random value. Never reuse the Gemini key.
5. Configure `GEMINI_MODEL=gemini-3.5-flash-lite` as a non-secret deployment variable.
6. Configure production quotas and review Cloudflare dashboard rate-limiting/WAF settings.

## Local commands

```powershell
npm run cf:check
npm run build:vinext
npm run start:vinext
```

The first two commands are verified locally. `start:vinext` is a local preview command and does not deploy anything.

## Recommended deployment sequence

Cloudflare’s current guide recommends initializing the existing Next.js project with `vinext`, reviewing the compatibility report, running a dry run, and only then deploying. The exact command may change with the installed `vinext` release, so use the generated commands rather than an undocumented hardcoded command.

Do not run a production deployment until authentication, ownership controls, private storage, deletion, and secret configuration are complete.

## Data services still required

- [x] D1 for user/chat metadata and durable analysis cache; the initial schema is applied.
- [ ] R2 for private upload artifacts with lifecycle deletion; R2 must first be enabled in the Cloudflare dashboard.
- Queues for long-running analysis jobs.
- An authentication/ownership solution before private chat data is stored.

## Production checklist

- [ ] Cloudflare Workers project created and verified.
- [x] Cloudflare CLI authentication verified.
- [x] Cloudflare Workers dry run completed without deployment.
- [ ] Gemini secret configured server-side.
- [ ] Session secret configured server-side.
- [ ] D1/R2/Queues bindings configured in the Worker.
- [ ] Authentication and per-user authorization verified.
- [ ] Upload deletion verified.
- [ ] Rate limits and quotas configured.
- [ ] Production build and smoke tests passed.
- [ ] No `.env`, chat exports, or private artifacts in Git history.
