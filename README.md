# Sakamoto

A fictional Japanese restaurant frontend being extended into a full-stack portfolio and backend course defence project. Preserve the established React interface; future payments use test mode and physical delivery is simulated.

## Repository structure

```text
Sakamoto-Project/
├── frontend/             # Existing React/Vite application
│   ├── src/              # Pages, components, cart context, static menu and CSS
│   ├── public/           # Browser-served static assets
│   ├── index.html        # Vite HTML entry point
│   ├── package.json      # Frontend dependencies and commands
│   ├── package-lock.json # Locked frontend dependency versions
│   ├── vite.config.js
│   ├── eslint.config.js
│   └── vercel.json       # SPA navigation fallback
├── backend/
│   ├── src/app.js        # Importable Express app (no listener)
│   ├── src/server.js     # Local listener
│   ├── src/config/       # Optional env loading and port validation
│   ├── src/routes/       # URL/method routing
│   ├── src/controllers/  # Health JSON response
│   ├── src/models/       # Seven initial collection models
│   ├── src/middleware/   # Errors and bounded JSON/raw-body handling
│   ├── src/services/     # Reserved for future provider/business operations
│   ├── tests/            # Built-in Node HTTP test
│   ├── .env.example      # Env names and DB placeholders
│   ├── .nvmrc            # Node 22
│   ├── package.json
│   └── package-lock.json
├── docs/                 # Requirements, design, decisions and milestone evidence
├── AGENTS.md             # Contributor/AI instructions
├── README.md
└── .gitignore            # Shared exclusions for both applications
```

One Git repository contains the applications. Each application owns its dependencies and configuration; there is no root npm package or workspace runner. Git records files rather than empty directories, so `.gitkeep` retains the unused services directory until later milestones give them responsibilities.

## Terminal directories

The approved layout is restored: frontend files are in frontend/ and backend files are in backend/. Open two terminals at the repository root, then change into the appropriate application folder before running npm. There is no package.json at the repository root. You can also stay at root and use `npm --prefix frontend run dev` or `npm --prefix backend run dev`.

## Run the frontend

Prerequisites: Node.js compatible with the locked dependencies and npm. Milestone 00B verification uses Node 22.23.3 and npm 10.9.9.

From the repository root:

```sh
cd frontend
npm ci
npm run dev
```

Open the local URL Vite prints. Stop the server with Ctrl+C. No frontend environment variables are required. Start the backend separately for catalogue API requests.

From frontend/, run checks and preview the production bundle:

```sh
npm run lint
npm run build
npm run preview
```

`npm ci` installs the existing lockfile without selecting new dependency versions. `npm run build` writes generated files to frontend/dist/, which Git ignores. Preview serves that build locally; it is not a deployment.

## How the existing app works

Vite serves frontend/index.html, which loads /src/main.jsx. React Router renders `/`, `/menu`, `/menu/:id`, `/cart`, `/checkout` and `/confirmation`. Catalogue pages now fetch the public API; the cart uses React Context, guest localStorage (`sakamoto_cart`) and authenticated MongoDB cart storage. Checkout produces a simulated confirmation in the browser. The public catalogue uses the API/database; accounts/profile are implemented; real payment and email delivery remain deferred.

Moving the application does not add `/frontend` to website URLs. Vite treats frontend/ as its application root and serves public/ at browser-root asset URLs, so /favicon.svg and /src/main.jsx resolve correctly. Existing relative component imports retain their meaning. Branding, styling and route behavior remain established frontend behavior.

For a manual smoke check, search/filter the menu, open a dish, change quantity, add it to the cart and refresh to confirm persistence. Proceed through simulated checkout using fake details such as `Demo Customer`, `demo@example.test` and a fictitious address. Verify the confirmation, then check empty-cart checkout and direct route refreshes. Never enter real card or contact details for testing.

## Run and test the backend

Use Node 22.x (verification: 22.23.3) and npm. From the repository root:

```sh
cd backend
npm ci
npm test
npm run dev
```

For a normal listener without automatic restart, use `npm start` instead. Stop either listener with Ctrl+C. The optional local `.env` can be copied from `.env.example`; it names NODE_ENV and PORT (default 3000), with commented MONGODB_URI/MONGODB_DB_NAME placeholders. Configure both database settings together; production requires them. Development can run without them, with readiness returning 503. Existing process environment values take priority. Invalid ports fail startup with a clear error. No credentials are needed.

From another terminal:

```sh
curl -i http://localhost:3000/api/health
```

Expected: HTTP 200 and `{"status":"ok"}`. This checks that Express can respond, not database readiness. Unmatched routes return structured JSON 404 errors. `curl -i http://localhost:3000/api/ready` returns 503 without database settings and 200 only after a successful database ping. Merely starting the server or requesting health does not connect.

The request travels through `src/app.js` → health router → health controller → JSON response. `src/server.js` opens the local network port; importing `app.js` opens none, allowing tests and a future Vercel integration to control how requests arrive. No Vercel integration has been configured or tested yet.

Express, Mongoose and Helmet are the direct backend dependencies. Node provides env-file loading, watch mode, HTTP/fetch, assertions and the test runner. The lockfile is npm-generated; the application wiring and health response are handwritten scaffold code. Mongoose schemas and a connection-reuse helper are now present; Helmet supplies security headers. Public catalogue routes are implemented; session issuance/CSRF, payment/Google calls and other feature integrations are deferred. See [API_CONTRACTS](docs/API_CONTRACTS.md) for the health/readiness contract, planned endpoints and model/index limits.

The health test imports the app, listens on an OS-assigned loopback port, verifies status/content type/exact JSON and closes its listener. This exercises real HTTP without contacting providers. The frontend still runs independently from `frontend/`; its dev server now proxies relative `/api` requests to backend port 3000. Catalogue pages fetch the public API. Change the proxy target if you deliberately change the backend port.

## Vercel configuration

Before an authorized deployment of this layout, update the existing frontend Vercel project settings:

| Setting | Value |
|---|---|
| Root Directory | `frontend` |
| Framework Preset | Vite |
| Install Command | `npm ci` |
| Build Command | `npm run build` |
| Output Directory | `dist` |

Commands and output paths are relative to the selected Root Directory; do not use `frontend/dist` after choosing `frontend`. Root Directory is a project setting, not a property in `vercel.json`. See [Vercel build configuration](https://vercel.com/docs/builds/configure-a-build).

`frontend/vercel.json` rewrites navigation requests to `/index.html` so React Router can handle deep links such as `/menu/salmon-sushi` and `/cart`; existing static files take precedence. See [Vercel's Vite SPA guidance](https://vercel.com/docs/frameworks/frontend/vite). Local Vite/preview checks do not prove this deployed routing behavior; refresh these routes after an authorized deployment.

Two Vercel projects remain a proposal to confirm during backend foundation. The future API project's root would be `backend`. Once its destination exists, a same-origin `/api` rewrite must precede the frontend SPA fallback. No backend project, placeholder API rewrite, remote setting change or deployment is part of this milestone.

## Milestone 00B verification

The locked install and production build passed. Automated headless Chrome checks passed on both the development server and production preview: all six routes, missing-dish and empty states, menu search/category filtering, quantities, cart persistence, fake checkout/confirmation, removal, static favicon and mobile navigation. Desktop/mobile screenshots were inspected. No runtime errors or failed local asset requests were observed.

Lint initially reported 21 errors. Removing 19 unused imports left two pre-existing errors: `react-hooks/set-state-in-effect` in Navbar and `react-refresh/only-export-components` in CartContext. Application logic and module boundaries were preserved as agreed; the lint gate remains blocked pending a separate review. Some external image/font requests were cancelled during navigation, and one existing Unsplash image was blocked by Chrome; remote image reliability is not fully verified. Deployed Vercel routing also remains unverified. See [PROGRESS](docs/PROGRESS.md) for exact evidence.

## Documentation and next milestone

Start with [AGENTS.md](AGENTS.md), [PRD](docs/PRD.md), [VDB](docs/VDB.md), [TDD](docs/TDD.md) and [DECISIONS](docs/DECISIONS.md). DEC-041 records the approved repository structure. [PLAN](docs/PLAN.md), [CODEX_PROMPTS](docs/CODEX_PROMPTS.md), [PROGRESS](docs/PROGRESS.md) and [CHANGELOG](docs/CHANGELOG.md) track the work and verification.

Milestone 01 is authorized and implemented independently of the two documented frontend lint findings. Milestone 02 foundation is implemented with offline validation; Atlas connectivity/index enforcement remain unverified without a configured development database. Milestone 03 catalogue code is implemented; live seeding in the explicitly selected development database has now passed; nothing is committed, pushed or deployed automatically.


Foundation tests cover config validation, safe structured errors, invalid/oversized JSON, exact raw webhook bytes, security headers, connection reuse/retry, model validation and declared indexes. A schema describes allowed fields/rules; a model is the JavaScript interface for a collection; an index helps lookup and can enforce uniqueness in MongoDB. A TTL index eventually deletes expired sessions, but auth must still reject expiry itself. Offline tests do not install or enforce database indexes. Connection reuse avoids opening a new pool for every warm request; simultaneous callers share one connection attempt, and a failed attempt can be retried.

Atlas is now configured locally and a live ping/menu read passed in milestone 04. For a manual check, configure a dedicated development database/user and network access, put credentials only in ignored backend/.env, restart the backend and request `/api/ready`. Do not use production data. Automatic collection/index creation is disabled; a separate reviewed index setup is required before future feature writes. Full details and approved session/verification/menu-ID decisions are in API_CONTRACTS and DECISIONS.


## Milestone 03 — public catalogue

Start the API from backend with `npm run dev`, then start Vite with `npm run dev` in a separate terminal inside frontend/. Home/Menu/Food Detail use GET /api/menu and GET /api/menu/:id. Soft-deleted dishes return no public record; unavailable dishes remain visible but cannot be added or submitted in the existing simulated checkout. API failures show retryable messages rather than static fallback dishes. Guest carts are retained on network failures and refreshed against current prices/availability.

To seed a development database, privately configure MONGODB_URI and MONGODB_DB_NAME in ignored backend/.env, then run from backend:

```sh
npm run seed:menu -- --database YOUR_DEVELOPMENT_DATABASE
```

Replace the argument with your explicitly selected development database name; it must match MONGODB_DB_NAME, with NODE_ENV=development. The command refuses missing/mismatched selections and production mode. It validates all 16 original dishes and inserts missing records only; repeat it without duplicate records, repeated price conversion or overwriting edits/removals. It never drops collections. Do not run against production. Live seed execution in owner-selected sakamoto_dev completed in milestone 04; reruns preserved the 16 records.

Example: original 18500 naira becomes 1850000 kobo in MongoDB/API. The explicit frontend adapter divides by 100 to preserve the existing UI/cart `price` in naira and the unchanged 2000-naira fee. No legacy cart units or IDs are silently rewritten. Original source data is retained as seed provenance; customer pages no longer render it as an API fallback.

Run `npm test` from backend for API/seed/cart fixtures; run `npm run build` from frontend/. Postman request examples, payload shapes and enforcement limits are in [API_CONTRACTS](docs/API_CONTRACTS.md). Test evidence/remaining live integration checks are in PROGRESS. Auth/profile and cart synchronization are implemented in subsequent milestones; admin/payment endpoints remain deferred.


## Milestone 04 — accounts and profile

Use /register, /login and /profile. Browsing/cart stay public; checkout requires a valid session and verified email. Login merges the guest cart into the account once; logout clears account data from the displayed cart while preserving its database copy. Orders is a future-milestone notice only.

Auth uses bcrypt passwords and seven-day random session cookies, with only token hashes stored in MongoDB. HTTP-only cookies stop frontend JavaScript from reading the session credential; Secure cookies require deployed HTTPS. Local HTTP uses Secure=false only in development. CSRF tokens plus an exact Origin check protect state changes; shared database counters rate-limit attempts. Profile updates can change name/phone only, never email/role.

Backend .env adds APP_ORIGINS (exact frontend origins) and optional GOOGLE_CLIENT_ID. Frontend .env may contain public VITE_GOOGLE_CLIENT_ID only; it must match the backend Google client ID. No database/provider secrets belong in frontend env files. For Google setup, create a Web OAuth client and authorize your frontend origins in Google Cloud, then restart both servers. Without it, Google sign-in is unavailable; real sign-in remains a manual check. See API_CONTRACTS for official guidance and Postman steps.

Email verification before checkout is required. You explicitly chose to keep real email delivery disabled in this milestone. Links/one-use token handling are implemented and tested with mock delivery; unverified password accounts cannot checkout yet. No verification tokens are logged or returned as a bypass, and adding Brevo credentials does not enable sends. Enabling actual verification email delivery requires separate authorization. Matching-email Google/password accounts are rejected, not merged.

The existing sakamoto_dev database was successfully pinged, seeded twice and confirmed to contain exactly 16 menu dishes. GET /api/menu and /api/menu/salmon-sushi returned 200 from the real database. Required auth unique/TTL indexes were installed without dropping indexes. No real account/admin was provisioned. On a fresh development database, after explicit selection, run from backend:

```sh
npm run setup:auth -- --database YOUR_SELECTED_DEVELOPMENT_DATABASE
```

For private admin provisioning, first register and verify the intended account. The owner can then run `npm run admin:promote -- --database YOUR_SELECTED_DATABASE --email demo@example.test`, replacing that fake email locally. It refuses an unverified/nonexistent account. No public role-provisioning endpoint exists.

Automated auth tests use isolated fake users and mocked Google/delivery. Real Google OAuth, actual verification delivery and deployed HTTPS/proxy behavior still require manual verification. No production deployment, real email or account linking is included. Account cart persistence is documented below. Details and evidence are in API_CONTRACTS and PROGRESS.

## Guest and account carts — milestone 05

Guests keep the existing localStorage cart and UI. Signing in loads the account cart from MongoDB and merges guest quantities by stable dish ID once. A durable retry ID prevents a lost response from adding the same guest cart twice. The guest source is cleared only after acknowledgement; failed transfers remain saved and bound to their original account. Logout hides account data and preserves the database cart; a different account never inherits it. Account carts load on another device after sign-in and refresh on page reload/focus (no real-time push).

From the repository root, use separate terminals:

```sh
cd backend
# Existing ignored .env: NODE_ENV, MONGODB_URI, MONGODB_DB_NAME, APP_ORIGINS
# Explicit development-only index setup; already verified for sakamoto_dev:
npm run setup:cart -- --database sakamoto_dev
npm run dev
```

```sh
cd frontend
npm run dev
```

Open http://localhost:5173/cart. No new env variables or packages are required. The Vite /api proxy and production same-origin plan are unchanged. Use a current browser with Web Locks; storage failures show a recoverable error and retain the source. The account API requires the session, X-Cart-Account and CSRF for mutations; Postman examples and precise states are in [API_CONTRACTS](docs/API_CONTRACTS.md#milestone-05--account-cart-persistence-and-synchronization-2026-12-08).

From backend run `env -u MONGODB_URI -u MONGODB_DB_NAME NODE_ENV=test npm test` for isolated backend and cart-client tests. From frontend run `npm run build` and `npm run lint`. Revisions stop a stale device from overwriting newer changes; review/retry after a conflict. The server refreshes prices and removes unavailable/deactivated dishes with notices. API/storage amounts are kobo; the existing UI explicitly formats naira (1850000 kobo → ₦18,500). Account cart contents are never written into guest localStorage.

This milestone does not implement checkout/payment APIs. The earlier browser simulation remains a demonstration, not a verified payment or order. See PROGRESS for actual test evidence and remaining lint/deployment checks.

## Admin menu — milestone 06

Open /admin as an existing privately provisioned admin. Consumers cannot access admin APIs by bypassing the UI. Manage dishes, exact NGN prices, category, description, HTTPS image URL/upload, availability and featured status. Removal retains the database record/history. Separate category CRUD and order administration are deferred.

Configure BLOB_READ_WRITE_TOKEN privately in backend/.env for your authorized public Vercel Blob store, then restart with `cd backend` and `npm run dev`; start frontend separately with `cd frontend` and `npm run dev`. No frontend token is needed. Accepted uploads: JPEG/PNG/WebP up to 3 MiB and 16 megapixels, non-animated; server validates/normalizes bytes and stores only the public URL when you save the dish. Uploading and then cancelling can leave an unattached blob. Live Blob access/upload remains unverified; no upload was performed remotely.

Existing private admin provisioning requires an already verified account; see the accounts section. No account was promoted and verification delivery remains disabled. Use the isolated suite (`npm test` from backend/) and fixture identities for testing; Postman examples and manual Blob verification are in docs/API_CONTRACTS.md. No order/payment features were added.


Blob verification update (2026-12-08): configured token/store read access now succeeds. Public test uploads fail with a private/public store access-mode mismatch; public upload/read is not verified. Configure the token for an authorized public food-image store and restart backend before retrying. No successful fixture upload URL was returned, no existing blobs were deleted, and no credentials were exposed.

## Defence sprint — checkout, orders and fulfilment

Start from repository root in separate terminals:

```sh
cd backend
npm ci
npm run setup:commerce -- --database sakamoto_dev
npm run dev
```

```sh
cd frontend
npm ci
npm run dev
```

Open http://localhost:5173 (use localhost consistently for cookie/callback handling). Sign in to a verified test account, add dishes, checkout with test delivery details, and continue to hosted Paystack TEST checkout. The callback verifies server-side before showing paid confirmation. Refresh /orders or reopen its detail to show persistence. An existing verified admin can open /admin/orders and advance Confirmed → Preparing → Out for delivery → Delivered; customer refresh shows updates. No card data is entered into Sakamoto. Failed/pending payment retains cart; use Recheck and resume payment from order detail before retrying. A changed cart after definitive failure requires fresh checkout. No email verification bypass or admin promotion was added.

Configured Paystack test credentials passed read-only access and actual hosted initialization with a reserved example.com fixture (unpaid; no successful transaction submitted). Paystack rejected example.test; use a controlled valid-domain test identity for your manual payment. Callback/public verification is still a manual demonstration step, not a claim of completed payment. Configure an authorized tunnel and Paystack test webhook URL only if webhook delivery is needed locally.

Optional missing settings: BREVO_API_KEY (Brevo API keys), BREVO_SENDER_EMAIL (Brevo verified sender), GOOGLE_CLIENT_ID plus matching frontend VITE_GOOGLE_CLIENT_ID (Google Cloud Web OAuth client if using Google sign-in). APP_ORIGINS is optional locally, defaults to localhost/127.0.0.1:5173; set explicit frontend origin(s) before nondefault use. Secrets stay backend-only. Real order email requires explicit EMAIL_DELIVERY_ENABLED=true and EMAIL_TEST_RECIPIENTS allowlist, then from backend run npm run email:send -- --database sakamoto_dev. No sends occur by default; receipt/dispatch/delivery events persist even without Brevo. Previously disabled signup-verification delivery remains disabled; a verified identity is required for checkout/admin provisioning.

Tests: from backend npm test (isolated fixtures); npm run smoke:commerce -- --database sakamoto_dev (explicit development MongoDB fixtures, mocked providers, cleanup); frontend npm run build. See PROGRESS for results. No automatic deployment/commit. Production proxy trust, HTTPS cookies, public webhooks and real emails still require release checks.

**Current demo blocker:** the final read-only check found zero verified accounts and zero verified admins. Before manual checkout, configure Google Web OAuth (backend GOOGLE_CLIENT_ID + frontend VITE_GOOGLE_CLIENT_ID), sign in using a supported verified Google identity, then privately promote that already verified account using the existing admin command. Alternatively, signup-verification email integration needs separate authorization and Brevo configuration; the order-email worker does not verify accounts. Never set verification flags/roles in the browser or bypass server checks.

## Enabled integration follow-up

Backend and frontend Google client IDs now load and match. Open http://localhost:5173/login and complete the Google consent flow yourself. In Google Cloud, Authorized JavaScript origins must include that exact origin. Matching-email password/Google collisions intentionally require the existing login method; accounts are never linked just by email.

Signup verification and order emails now use the shared Brevo adapter. Local ignored .env has EMAIL_DELIVERY_ENABLED=true, VERIFICATION_EMAIL_ENABLED=true and the owner-designated EMAIL_TEST_RECIPIENTS. Example defaults remain disabled. Receipt/dispatch/delivery sends are awaited after transaction commit; manual npm run email:send -- --database sakamoto_dev retries only pending/definitively failed events. Do not retry uncertain/sending events blindly. Request verification from Profile; follow the inbox link and click confirmation. No token is printed publicly.

Current external blocker: live Brevo reads returned 403 permission_denied; transactional send returned 401. Check the active API key belongs to the intended Brevo account and has transactional API permissions, then verify its sender. No live email delivery is claimed. Google interactive login still awaits owner completion. Automated hosted Paystack checkout encountered the provider's bot-verification screen, so complete payment using your normal browser and published Paystack TEST details; never use a real card or treat a callback alone as success.


Latest Brevo retest (2026-12-08): corrected key is loaded and passed in api-key. Transactional send still returns 401 unauthorized, now explicitly reporting an unrecognized server IP. Authorize the reported IP through https://app.brevo.com/security/authorised_ips, then retry. No accepted/delivered email claimed.


Brevo resolved (2026-12-08): latest authorized send returned HTTP 201/message ID. Real signup-verification link and clearly labelled receipt/dispatch/delivery template tests were accepted; duplicate attempts suppressed. Earlier 401/IP errors above describe historical checks. Inbox delivery/link-click still requires recipient confirmation. Synthetic template tests do not represent a successful Paystack payment.

## Critical fixes: local run and payment recovery

Run npm run dev from backend/ and frontend/ in separate terminals. The local backend now runs a separate persistent email queue worker: verification/order requests return without waiting for Brevo, while durable jobs are picked up within roughly five seconds plus provider time. For explicit recovery of definitively failed jobs run npm run email:send -- --database sakamoto_dev from backend/. No worker timer runs when app.js is imported on Vercel; production scheduling remains separate work.

The existing stuck pending payment was recovered using its original reference and remains pending. Sign in, open Orders → its detail → Recheck and resume payment. Callback host follows the allowed browser Origin; use the same host throughout the flow. Only server verification can mark paid. Check Orders after a timeout before retrying; no automatic new payment reference is created on unknown outcomes.

REQUEST_TIMINGS=true (backend-only, optional) prints safe route-template latency/query counts. Warm MongoDB connections are reused; remote network latency and bcrypt remain expected costs. No secrets or request bodies are logged. Current tested browser fixes include immediate double-submit lock, one callback-verification request, session-read coalescing and retryable verification links.
