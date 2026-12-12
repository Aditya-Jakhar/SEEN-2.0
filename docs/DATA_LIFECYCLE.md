# SEEN Data Lifecycle

## Collection

The user selects a WhatsApp `.txt` export and confirms they have permission to process it. The browser sends it only to the SEEN server endpoint. The current pre-storage build parses it in memory and does not persist it.

## Planned production storage

- D1 stores session-scoped conversation metadata, parsed message records, analysis metadata, and validated report JSON.
- R2 stores the original private export and large derived artifacts under random session/conversation keys.
- No user filename is used as a storage path.
- Every query must include the signed session identity or authenticated user identity.

## Retention and deletion

Deletion will remove the conversation row, cascading parsed messages and analysis metadata, then delete its R2 object prefix. Failed cleanup must be visible as an error and retried; deletion must not be reported as complete until both stores confirm success.

## Privacy boundaries

Raw message text must not appear in logs, analytics events, error responses, share URLs, or client bundles. Creative fictional output must remain labeled as fiction. Sensitive disclosures must not be used in entertainment reports.

## Current status

The schema and storage-key boundaries are prepared. The Cloudflare D1 database exists and the initial migration is applied. Live D1/R2 bindings, authenticated ownership, and deletion endpoints are not yet configured or verified. R2 enablement is the current Cloudflare-side prerequisite.
