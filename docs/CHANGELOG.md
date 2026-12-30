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

## 2026-12-08 — 06 admin menu / DEC-048

- Added server-role-protected menu CRUD with soft removal, typed/whitelisted fields, immutable slugs and integer-kobo validation; branded /admin list/add/edit views and admin-only navigation. Owner confirmed dish category editing, separate category CRUD deferred; public filters include new categories.
- Added public Vercel Blob integration through authorized bounded raw uploads and Sharp image decode/normalization. Server-only token; no persistent disk/image bytes in MongoDB. Live Blob configuration/access still pending private owner setup; no remote upload/provisioning or admin promotion performed.
- Verified 47 isolated tests, frontend build, mocked-account browser create/edit/remove and mobile screenshots. Two existing lint findings remain. Updated contracts/setup/teaching docs and progress. No orders administration, checkout/payment, commit or deployment.


## 2026-12-08 — Live Blob configuration check

- Owner authorized a live access test. Token/store read-only listing passed; synthetic public image uploads were rejected for private/public access-mode mismatch. Public image flow remains blocked pending the correct public-store token. No successful URL, database/account changes, existing blob deletion, provisioning, commit or deployment.
- Updated setup/progress documentation. Inspected existing verified-account-only admin promotion instructions in response to restricted /admin access; no role or verification changes made.

## 2026-12-08 — Defence commerce sprint / DEC-049

- Implemented pending checkout/hosted Paystack test flow, strict server verification and signed webhooks, transactional confirmation/cart reconciliation and safe retry. Replaced simulated browser success with persisted server state.
- Added customer Orders/details and admin paid-only sequential fulfilment with unique durable receipt/dispatch/delivery events. Optional disabled-by-default Brevo worker supports conditional claims, definitive failures and manual handling of uncertain outcomes.
- Verified 51 isolated tests, real MongoDB transaction/provider-mock fixtures with cleanup, hosted test initialization (no submitted payment), browser Orders/admin flows and frontend build. Existing two lint findings remain. Actual paid provider callback/public webhook/email and configured verified identity still require manual demonstration. No commit/deploy or role/verification bypass.

## 2026-12-08 — Auth and email integration follow-up / DEC-050

- Verified matching loaded Google client IDs and rendered live Google sign-in; enabled local email settings with owner-designated recipient privately.
- Connected signup verification to shared branded Brevo delivery; added accurate failure/uncertain status UX. Order emails send after transaction commit through durable event claims. Added mock tests and an explicit disposable live auth smoke script; increased bounded Atlas discovery timeout for local stability.
- Live auth/session smoke passed; 53 isolated tests and frontend build passed. Brevo reads rejected with 403 and live transactional send with 401; no delivered emails claimed. Paystack hosted test initialization succeeded, but browser security verification prevented completing payment. No production data changes, identity/role bypass, commit or deployment.


## 2026-12-08 — Corrected Brevo key retest

- Confirmed private key load and outbound api-key header match. Authorized recipient test returned 401 unauthorized with an explicit unrecognized-IP error; Brevo IP allowlisting is the current external blocker. Restarted backend watcher for the corrected environment; no application logic, credentials, commits or deployment changed.


## 2026-12-08 — Brevo live acceptance verified

- Correct api-key header and HTTP 201/message ID confirmed after authorization changes. Existing account received a legitimate verification-link send; three clearly labelled synthetic order-email templates accepted with duplicate suppression. Only temporary template order/events removed; no successful payment or inbox delivery claimed. Progress/setup docs synchronized; no application code, commit or deployment change.

## 2026-12-08 — Critical latency and payment recovery fixes

- Added safe timing/query-count diagnostics; measured Atlas cold/warm reuse, hashing and external latency. Removed email provider waits from auth/order requests using durable jobs and a separate local worker; added queue lookup indexes and fixed development watch shutdown.
- Coalesced session reads, removed redundant cart read/upsert and dummy hash, parallelized rate counters. Added immediate submit locks/timeouts and retryable verification-link handling; fixed StrictMode duplicate payment callback requests.
- Origin-correct Paystack callbacks, persisted-paid fast path, failed-order URL protection and guarded same-reference recovery for provider-confirmed absent initialization. Recovered the actual pending attempt to hosted-ready while retaining pending status.
- 54 isolated tests, MongoDB transaction/retry fixtures, live auth smoke, browser request-count/redirect/verification checks and production build pass. Existing two lint errors remain. No real card payment, commit, deployment or security bypass.

## 2026-12-20 — Customer and administration UI refinement

- Aligned authentication, email verification, profile and admin screens with existing Sakamoto typography, panels, forms and colours. Added password visibility, initials avatars and accessible account navigation with a readable Sign Out action.
- Refined order lists, receipts, verified confirmation and unpaid recovery views. Kept full SKM references in details, separated payment and fulfilment and added the four-step progress indicator.
- Repaired the exact obsolete shrimp tempura image in the frontend, added shared image fallback handling and made existing footer contacts clickable. Retained catalogue data, API contracts and the shopping flow.
- Cleared both baseline frontend lint errors. Production build, 54 backend tests, local auth and MongoDB transaction smoke tests passed. Browser checks covered desktop, tablet and mobile. Paystack test initialization passed but a hosted HTTP 403 challenge prevented completing payment. See [PROGRESS](PROGRESS.md) for screenshots, test boundaries and manual checks. No deployment.

## 2026-12-20 — Checkout delivery location / DEC-051

- Added an unselected dropdown for all 36 Nigerian states and the Federal Capital Territory. City or town stays free text and clears when the selected state changes.
- Checkout prefills saved profile contact details and supplies browser autofill hints. Street address and optional instructions stay in place when the state changes.
- Added API validation for the state list and checked parity with the form. Existing `Lagos State` requests remain compatible.

## 2026-12-20 — Release readiness hardening

- Updated the frontend lockfile and Blob SDK to resolve npm advisories. Removed undeclared CORS and unused form-body middleware from the same-origin JSON API. Clean installs, build, lint and both advisory audits passed.
- Authenticate Paystack test-mode webhooks before connecting to Atlas. Added order ownership, webhook connection and same-origin response assertions. The isolated backend suite passed 56 tests.
- Avoid a redundant catalogue fetch when the guest cart is empty. Verified one initial menu request, downstream cart behavior and checkout location regression on the production preview.
- Recorded live Atlas, browser, Paystack, Blob and Brevo results and production release gates in [PROGRESS](PROGRESS.md). Deployment remains blocked.

## 2026-12-20 — Vercel deployment preparation / DEC-052

- Added an environment-configured same-origin Vercel rewrite and retained the SPA fallback and native Express entrypoint. Confirmed the prior CORS removal and manifest/lockfile parity.
- Added the authenticated Vercel email schedule. The bounded handler awaits MongoDB claims and delivery outcomes, and concurrent automatic runs cannot retry a failed or uncertain delivery.
- Added production cookie, reverse-proxy, webhook and schedule tests. Backend 60/60 tests, frontend lint and build passed. See [VERCEL_DEPLOYMENT](VERCEL_DEPLOYMENT.md) for configuration, test boundaries and remaining blockers.

## 2026-12-21 — Production API rewrite / DEC-053

- Configured the storefront’s static Vercel rewrite to the supplied production backend, ahead of the SPA fallback. Updated actual project URLs and rollout checks.
- Frontend lint and build and all 60 backend tests passed locally. The live storefront still serves SPA HTML for API requests, and the backend returned HTTP 500. Production integration remains pending a healthy backend and deployment of the frontend rewrite.

## 2026-12-30 — Production session and origin handling

- Enforce HTTPS cookie settings on Vercel deployments, require explicit HTTPS origins and reject local HTTP defaults in production. Preserve explicit HTTPS allowlists and local development.
- Added regression coverage for the deployed CSRF flow and documented frontend Google configuration and reauthentication after rollout.

## 2026-12-30 — Production email and brand favicon

- Removed the recipient allowlist from production verification and order emails. Order messages use the verified account address. Local and preview deliveries remain restricted.
- Added mailbox rate limiting for verification resends and kept one-use verification links, scheduler authentication and durable notification claims.
- Replaced the default favicon with the existing crimson seal, rendered as a transparent 64×64 PNG.
