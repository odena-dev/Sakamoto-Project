# Sakamoto — Progress tracker

Baseline: 2026-12-07. Update only with evidence, not planned outcomes.

| Milestone | Status | Evidence / blocker |
|---|---|---|
| Frontend baseline | Build/browser verified; lint blocked | 00B checks exercised all 6 routes and simulated checkout; two pre-existing lint errors remain |
| Documentation pack | Verified (local presence) | Foundational Markdown docs, assets and root AGENTS inspected; DEC-041 synchronized |
| 00 Repository preflight | Verified | Git tree/status, npm manifests, lockfile, scripts and foundational docs inspected; existing uncommitted frontend move preserved |
| 00B Repository restructuring | Blocked (lint gate) | Target structure implemented; locked install/build and dev/preview browser checks pass; two pre-existing lint errors need separate review before full verification |
| 01 Scaffold | Verified (local) | Express 5.3.0 health-only scaffold; locked install, HTTP test, start/dev and invalid-port smoke checks passed; frontend unchanged |
| 02 Foundation | Not started | — |
| 03 Public menu | Not started | — |
| 04 Auth/profile | Not started | — |
| 05 Cart | Not started | — |
| 06 Admin menu | Not started | — |
| 07 Payment | Not started | — |
| 08 Orders | Not started | — |
| 09 Admin fulfilment | Not started | — |
| 10 Email | Not started | — |
| 11 Release | Not started | — |

## Checkpoint log

Append date, milestone, files, commands/results, manual tests, blockers, decisions and commit hash (if actually committed). Status: Not started / In progress / Blocked / Verified. Do not mark Verified when required checks are unrun.


### 2026-12-07 — 00B repository restructuring (DEC-041)

- **Starting state:** Git reported 24 root frontend files deleted with identical replacements under untracked `frontend/`. Compared all 24 with `HEAD`: no content changes before this task. Root AGENTS and docs were already untracked. Preserved all existing work; no index changes, commits, push, remote settings or deployments.
- **Files:** Retained all frontend source, public assets, HTML, npm manifest/lockfile and Vite/ESLint configs under `frontend/`; added `frontend/vercel.json` and `backend/.gitkeep`; expanded shared `.gitignore`; replaced template README; synchronized DECISIONS, TDD, VDB source paths, PLAN, CODEX_PROMPTS, AGENTS and CHANGELOG. Removed 19 unused imports across 13 JSX files only; no application logic, CSS, static menu data, package versions or lockfile changes. No backend scaffold or business logic added.
- **Environment:** Node v22.23.3, npm 10.9.9. Initial install failed with an unwritable default npm cache; a retry using `/tmp/sakamoto-npm-cache` showed registry DNS failures (`EAI_AGAIN`) within the sandbox. Authorized network execution of `npm ci --cache /tmp/sakamoto-npm-cache --no-audit --no-fund --fetch-retries=0 --fetch-timeout=20000` from `frontend/` passed: 142 packages installed. No repository npm configuration was added.
- **Lint:** `cd frontend && npm run lint` initially exited 1 with 21 errors. After the approved unused-import cleanup it exited 1 with exactly two existing errors: `react-hooks/set-state-in-effect` at `frontend/src/components/Navbar.jsx:27` and `react-refresh/only-export-components` at `frontend/src/context/CartContext.jsx:6`. No rules disabled. Both flagged code sections match the original baseline except unused imports. Changes to navbar state handling/cart module boundaries are deferred for separate review per the approved plan.
- **Build:** `cd frontend && npm run build` passed before and after import cleanup (Vite 8.2.2, 1,840 modules). Final outputs: HTML 0.96 kB, CSS 6.59 kB, JS 299.69 kB (89.35 kB gzip). CSS/JS asset hashes remained identical after import cleanup.
- **Browser execution:** Sandbox port binding returned EPERM; authorized local dev and preview servers then ran successfully via `npm run dev -- --host 127.0.0.1` and `npm run preview -- --host 127.0.0.1`. The connected browser host was unavailable, so temporary Playwright tooling under `/tmp/sakamoto-browser-check` drove isolated headless installed Chrome. No browser-test dependency or test harness was added to the repository.
- **Browser results:** `node /tmp/sakamoto-browser-check/smoke.cjs` exited 0 on both dev (5173) and production preview (4173). Checked direct loads of all six routes plus missing dish, 16 dishes, Sushi filtering, search/no-results/reset, quantity controls, add/remove, cart persistence after reload, empty cart/checkout/confirmation, invalid empty checkout, fake checkout with `demo@example.test`, confirmation and cart clearing. Favicon returned SVG/200. Mobile menu navigation closed its drawer; document width equalled the 390 px viewport on home/menu/detail/empty cart/empty checkout. No page runtime errors or failed local asset requests.
- **Visual/manual evidence:** Inspected desktop home and mobile menu screenshots; existing brand and layout retained. Temporary script, screenshots and results are under `/tmp/sakamoto-browser-check` and are not durable repository artifacts. Navigation cancelled some external image/font requests; one original Unsplash URL (`photo-1581515282460-013d31e2c608`) was blocked by Chrome's ORB check. External media reliability and a human interactive walkthrough remain review items; no asset URLs changed.
- **Repository checks:** Parsed Vercel JSON; compared relocated files against HEAD and inspected all 13 import-only differences. `git diff --check` passed. Confirmed nested dependencies, build output, `.env`, `.env.local` and Vercel metadata are ignored while frontend/backend `.env.example` paths are not ignored. Only historical superseded wording retains `server/` in active docs.
- **Deployment:** Documented frontend Root Directory `frontend`, Vite, `npm ci`, `npm run build`, output `dist`. SPA fallback configured locally; deployed deep-link behavior remains unverified. Future `backend` project/API rewrite is deferred until a backend exists and deployment arrangement is confirmed.
- **Gate / next step:** Structure is implemented, but 00B is not fully Verified because lint still fails. Review the two baseline lint findings separately; do not silently change application logic. Await owner approval before backend scaffolding. Suggested commit message: `chore: organize frontend and reserve backend directory`. No commit created.


### 2026-12-07 — 01 backend scaffold

- **Authorization/scope:** Owner confirmed `backend/` rather than the stale `server/` prompt and approved milestone 01 independently of the two existing frontend lint findings. Those findings remain unchanged. Stopped before foundation.
- **Files/responsibilities:** Replaced the backend-root placeholder with an independent private ES-module npm package, npm-generated lockfile, Node 22 `.nvmrc`, PORT-only `.env.example`, importable `src/app.js`, local `src/server.js`, minimal `src/config/env.js`, health router/controller and HTTP test. Models/middleware/services retain empty placeholders. Application wiring and liveness response are handwritten scaffold code; no business logic or database/provider connections exist.
- **Dependencies/runtime:** Express 5.3.0 is the only direct dependency (`^5.3.0`, exact resolved versions in package-lock); Node 22.23.3/npm 10.9.9 used for verification. Mongoose remains proposed, not installed. Node supplies watch mode, env loading, test runner, assertions and fetch. No root tooling or frontend changes.
- **Contract:** `GET /api/health` returns HTTP 200, JSON content type and exactly `{"status":"ok"}`. It does not claim database readiness. Unmatched routes use Express's default 404. App import neither loads local config nor opens a listener.
- **Configuration:** Optional `.env` loaded through `node:process.loadEnvFile`; only a missing file is ignored. Existing environment values take priority. PORT defaults to 3000, accepting integers 1–65535. Startup logs only the port; listener errors fail with a generic message.
- **Install/tests:** `npm install express@5 --cache /tmp/sakamoto-npm-cache --no-audit --no-fund --fetch-retries=0 --fetch-timeout=20000` installed 65 packages with authorized network access. `npm ci --offline --cache /tmp/sakamoto-npm-cache --no-audit --no-fund` passed. Final `npm test` passed: 1 test, 0 failures, using a temporary loopback listener and reliable cleanup. Port-binding tests used authorized execution outside the restricted sandbox.
- **Startup checks:** Temporary `/tmp/sakamoto-01-smoke.py` passed for `npm start` on default port 3000 and `npm run dev` with PORT=3101, checking health JSON and unmatched-route 404, then stopping both processes. PORT values `invalid`, `0`, `65536`, `1.5` and empty string were rejected with the documented error. Importing the app with invalid PORT exited successfully without opening a listener.
- **Resolved issue:** The planned CLI `--env-file-if-exists=.env` combined with watch mode crashed on this installed Node version when `.env` was missing (ENOENT). Replaced that flag with built-in optional env loading in local config; rerun passed. No extra dependency or mandatory local file introduced.
- **Repository/docs checks:** Hash comparison confirmed all 25 frontend project files unchanged from task start. Backend JavaScript syntax and whitespace checks passed, as did `git diff --check`. Existing shared ignore rules already exclude backend `.env`/dependencies and allow `.env.example`; no ignore changes needed. README, AGENTS and TDD reflect the scaffold; DEC-041 remains approved and unchanged. PLAN defines the milestone gate; this log records its completion.
- **Limitations/handoff:** No deployed Vercel integration, foundation middleware, database readiness, feature routes or frontend/API integration tested or implemented. A human walkthrough using README commands remains available. Do not proceed to milestone 02 automatically. Suggested commit for remaining work: `fix: finalize backend scaffold configuration and documentation`.
- **Git observation:** HEAD advanced during execution to `6830c7f` (`implement backend scaffold`), incorporating initial scaffold files. The agent issued no staging/commit/push commands and preserved that external commit; remaining changes are left for owner review. No deployment occurred.
