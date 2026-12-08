# Sakamoto — Documentation changelog

## 2026-12-07 — V1.1 baseline / Markdown pack
- V1.1 specifications synchronize pending orders, verified test payments, cart merge/retry, separate payment and fulfilment states, email events, soft deletion and immutable snapshots.
- Converted the three V1.1 PDFs into editable Markdown, retaining numbered sections and converting diagrams into text flows; included the existing logo reconstruction.
- Restated the existing 40-decision register with corrected status counts. Added Codex instructions, prompts, implementation plan and progress tracker.
- No application code, remote repository, provider account or deployment changed by this pack.

Append significant approved product/design/technical changes with date, decision IDs, affected sections and verification evidence.


## 2026-12-07 — 00B repository restructuring / DEC-041

- Recorded the owner-approved `frontend/` + `backend/` layout in the existing repository, superseding the original TDD root-frontend/future server-directory assumption. Preserved the already uncommitted move of all 24 frontend files; shared files and docs remain at the root.
- Reserved the future backend with `.gitkeep` only; no backend functionality, root workspace tooling, package upgrades or dependency/lockfile changes. Removed 19 unused imports as approved minimal lint cleanup; application behavior and visual styling remain unchanged.
- Added frontend Vercel SPA fallback and documented Root Directory `frontend`, Vite, `npm ci`, `npm run build` and output `dist`. Shared exclusions now cover nested env secrets and Vercel metadata while allowing env examples.
- Synchronized TDD §03, PLAN, AGENTS, CODEX_PROMPTS, VDB source paths, README and PROGRESS; added the 00B milestone and approval gate before scaffold work.
- Verification: locked install and production build passed. Dev and production-preview browser smoke checks passed for all six routes, search/filter, cart persistence/quantities, fake checkout, empty states and mobile navigation; desktop/mobile screenshots inspected; no runtime errors or local asset failures. Lint improved from 21 errors to two pre-existing Navbar/CartContext errors, deferred for separate review; milestone remains blocked at its lint gate. `git diff --check` and ignore-rule checks passed. Detailed evidence and external media limitations are in PROGRESS.
- No staging, commit, push, deployment, provider provisioning, remote Vercel change or backend scaffolding performed. Deployed SPA routing remains unverified.


## 2026-12-07 — 01 backend scaffold

- Added the owner-confirmed `backend/` Express scaffold, independent npm manifest/lockfile, Node 22 selection, PORT-only env example, health route/controller, importable app and separate local listener. Retained placeholders for future models/middleware/services.
- `GET /api/health` returns HTTP 200 JSON `{"status":"ok"}` for liveness only. Express 5.3.0 is the only direct dependency; Mongoose, Atlas and feature integrations remain deferred. Existing shared ignore rules cover backend secrets/dependencies; no frontend files changed.
- Used Node's built-in watch/env/test facilities; fixed missing-env-file watch startup by loading the optional env file in local config rather than via the CLI flag.
- Verified locked installation, one passing HTTP test, default/custom-port start/dev smoke checks, unmatched-route 404, invalid-port rejection, app import without a listener, frontend file hashes, syntax, whitespace and ignore rules. Evidence and the externally created commit observation are in PROGRESS.
- Updated README, AGENTS and TDD. No agent staging, commit, push, deployment or foundation work performed.


## 2026-12-07 — 02 backend foundation / DEC-042–045

- Added validated environment configuration, Atlas connection reuse/error handling, Helmet security headers, bounded JSON parsing/raw webhook-byte preparation, safe structured errors and health/readiness. Only infrastructure routes are mounted.
- Added seven initial Mongoose models with integer kobo, immutable snapshot fields, state validation, soft deletion, cart revision/merge fields and unique/TTL/lookup index declarations. Automatic database collection/index creation is disabled; no Atlas changes or connectivity claim.
- Recorded owner-approved opaque hashed sessions, verified email before checkout and existing slugs as menu MongoDB `_id` values. No auth/verification/seed/payment business logic added.
- Added API_CONTRACTS for current/planned interfaces and ownership/security obligations, local `/api` dev proxy and documented production same-origin forwarding plan. Updated PRD/TDD/DECISIONS/PLAN/AGENTS/README/PROGRESS.
- Verification: 13 isolated backend tests passed, locked reinstall passed, frontend production build passed, real local dev proxy smoke checks passed; exact evidence and remaining database/index limitations are in PROGRESS. No commit, push or deployment by the agent; stopped before catalogue work.


## 2026-12-08 — 03 public catalogue

- Added development-only explicit-target, insert-only seed for the 16 existing dishes; stable slug IDs and original source content retained, original naira converted to integer kobo once, derived display ordering preserves presentation. No live seed/Atlas writes without selected development target.
- Implemented public menu list/detail with soft-delete filtering, availability, literal search/category filters and structured errors. Integrated Home/Menu/Food Detail with loading, empty/missing, retry and unavailable states.
- Added explicit kobo-to-legacy-naira adapter and guest-cart revalidation; preserved storage key/IDs/quantities/units, blocked unavailable or unverifiable simulated purchases. No auth/admin/payment integrations.
- Preserved owner-moved root build files, fixed root HTML/public asset paths and duplicate-React resolution without relocating existing work. This remains a documented discrepancy with approved DEC-041; reconcile before deployment.
- Verification: 20 backend/fixture tests, frontend production build and browser navigation/state journeys passed; unchanged CSS and inspected visual baseline. Two existing lint errors remain; live seed/repeat/database integration awaits explicit target. Details in PROGRESS. No commit/push/deployment.


## 2026-12-08 — Restore frontend package layout

- Moved misplaced frontend manifests, Vite/ESLint config and HTML into frontend/ under existing DEC-041 approval; corrected HTML/public asset paths and terminal instructions.
- Preserved source, styling, dependencies and backend functionality. Archived generated root dependency/build folders under /tmp; root now holds shared repository files only alongside application/docs directories.
- Verified locked install, frontend build, all 20 backend tests and browser home/menu/assets/API-health proxy. Two pre-existing frontend lint errors remain. Both local servers left running.
- Synchronized current layout documentation; no commit/push/deployment or feature work.


## 2026-12-08 — 04 accounts/auth/profile / DEC-046–047

- Added bcrypt authentication, hashed expiring sessions/cookies, logout, profile allowlists, verified-identity guards, CSRF/Origin validation, shared MongoDB auth rate limits and fail-closed index checks. Added official Google ID-token verification with subject-based identity and explicit collision rejection; no account linking.
- Added one-use expiring verification-link handling with mocked delivery; all real email sending remains disabled by owner choice. Added private admin promotion/index setup tools, safe env examples and configuration instructions.
- Added branded login/register/profile/verification screens, account navigation and checkout sign-in/resume/verification gates. Guest cart preserved, no account cart persistence or fabricated order history.
- Verified Atlas connection, seeded approved sakamoto_dev twice and confirmed 16 menu dishes; live readiness/menu return 200, unauthenticated me returns 401. Installed auth unique/TTL indexes without dropping data. No live auth identities or admins provisioned.
- Verification: 31 isolated backend tests, frontend build and mocked-auth browser journeys pass. Existing two frontend lint errors remain. Real Google OAuth, email delivery and deployed HTTPS/proxy behavior remain manual/pending. No commit/push/deployment; stopped before persistent cart.


## 2026-12-08 — 05 account cart persistence/synchronization / DEC-035/036

- Added owned authenticated GET/PUT /api/cart and POST /api/cart/merge, strict quantities/revisions, CSRF/account binding and current integer-kobo catalogue reconciliation with unavailable/removed/price notices.
- Cart quantities, revision and merge receipt commit atomically in one document; duplicate retries never add again, reused IDs with changed payload fail, stale full replacements require review. Added explicit development-only cart index setup with no drops.
- Kept guest localStorage/legacy naira records and current cart styling; durable account-bound transfer IDs survive unknown outcomes, only acknowledged snapshots are consumed, later additions survive, and account data stays out of guest storage. Account switches discard late responses; focus/reload refreshes across devices. Added saving/failure/retry states while preserving add/remove feedback.
- Synchronized API contracts, TDD, DECISIONS implementation notes, PLAN, AGENTS, README and PROGRESS. No dependency/lockfile, checkout/payment/admin implementation, provider, deployment or commit changes.
- Verification: 44 isolated tests pass, frontend build passes, existing two lint errors remain. Real development MongoDB concurrency fixtures passed and were removed; browser fixture checks cover retry/network/two-device conflicts/logout/switch/two-tab transfer and retained public search, price/unavailability adjustment notices. Desktop/mobile screenshots inspected; CSS unchanged. Detailed limitations/evidence in PROGRESS.
