# GMBSPYS v3.0 — integration review and test results

## Findings from source
Recovered integrated-upgrade archive from Library, inspected active Next routes, manifest, script load order, auth wrapper, content scripts, worker, database migrations, GrowReview files and the prior notes. Not a line-by-line audit of all legacy third-party/vendor/PHP code.

- Original Maps script hooks XMLHttpRequest at document_start, intercepts only a private /search response and assumes a fixed nested shape. The latest screenshot shows visible results but zero captured; the precise live failure was not reproduced, but the architecture is brittle.
- One original message-handler appended to the in-memory leads array without persisting that path. It also performed external email-enrichment requests. The separate openPage path wrote a different storage key, and dashboard preferred the older cached key. This can explain missing/stale export rows.
- Previous local export depended on remote auth validation, and previously missing refreshSession broke the flow with expired access tokens.
- Website landing, secondary pages and metadata used GrowReview branding; dashboard mock stats predated the integrated upgrade.
- Supabase has overlapping legacy and workspace migrations; live GMBSPYS project ref jpuaxsnfhnhkqjojcoyi is not accessible through the connected account. Only Monkeymind is visible. No live SQL or account data was touched.

## Implemented
- Redesigned GMBSPYS public landing, features, setup, login and account workspace. Preserved GrowReview standalone folder and archived older web content.
- Authenticated overview, directory search by business name/city/category, pagination, sort, selected-to-leads, selected/filtered export, save filters, history, manual business entry, import preview, lead status/contact/priority/follow-up/notes editing and password update.
- Active extension v3.0 has a local-first authorized dataset workspace, CSV/JSON import, manual add, filter, page controls, local export, download history, sign-in/register and retry-limited batch cloud sync. Local export no longer needs cloud login; the storage is shared within one local Chrome profile, not a cloud tenant vault. Cloud sync requires a confirmed account and user confirmation.
- Removed undocumented Maps interception and broad webRequest/host permissions from active manifest. Google Maps opens for manual research. No unauthorized Maps extraction, Google listing export, automated email harvesting, or Google Places API integration. Licensed provider integration requires the user's provider access and terms.
- Batch export worker: chunks of 250, up to 20,000 records per file, CSV escaping and genuine XLSX with string values and progress. Download status uses Chrome downloads state; web downloads report request only. Vendor SheetJS is used for write only; no XLSX parsing/import.
- Supabase reviewed SQL: apply existing 0004 owner RLS first, then supabase/review/authorized-crm.sql. Adds lead fields and invoker RPCs, explicit grants/revokes, owner-derived identities, bounded batches and duplicate checks. No destructive data changes. Null-owner rows are preserved but not accessible. It is not a migration applied to production.
- Patched Next.js 16.5.3; pinned packages; root setup/dev/build scripts. npm audit after update reported 0 vulnerabilities in npm dependencies (bundled legacy assets not included in npm audit).

## Tests
- npm ci and npm run typecheck: PASS.
- Next.js production build: PASS (22 generated pages plus dynamic route).
- Node tests: 7 PASS — auth missing/expired/valid, concurrent refresh/logout, CSV handling, dedup, formula escaping, XLSX and CSV 1,001 records.
- Independent openpyxl workbook readback: PASS (1,001 records, leading-zero phone preserved, last row present).
- PGlite isolated PostgreSQL: initial schema + owner RLS + reviewed RPC SQL applied; insert/dedup, lead create/edit, cross-account denial and anonymous denial PASS. This is NOT a hosted Supabase test.
- Chromium smoke test: real rendered homepage, navigation, mobile no horizontal overflow, unconfigured login feedback, extension import/filter and actual browser Worker-generated XLSX download with mocked chrome.storage and chrome.downloads. Workbook independently read back. Chrome extension installation, live session, and real download API status remain untested on user's PC.
- Preview screenshots in docs are test renders, extension screenshot contains synthetic records only.

## Pending
Production database inspection, live account/confirmation/reset/sync, full Chrome installation/regression, licensed data provider discovery, actual server-enforced organization roles and admin, billing/usage, team assignment, activity logs, GrowReview live integration, web CRM export history. Admin route intentionally does not expose administrative actions. No live deployment, Git push or production DB edits.

## Reproduce
Root: npm run setup; npm run typecheck; npm run build; npm test.
Optional: database-test.mjs needs @electric-sql/pglite; install only in a separate test environment or temporary node_modules. UI smoke uses Playwright + Chromium and both local servers (web port 3131, extension served at 3132); Chrome APIs mocked.
