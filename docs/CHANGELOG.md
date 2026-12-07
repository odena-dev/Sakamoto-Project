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
