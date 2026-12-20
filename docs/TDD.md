# Sakamoto — Technical Design Document

**Version:** 1.1 | **Baseline:** 2026-12-07  
**Source:** Sakamoto_TDD_V1.1.pdf (3 pages). Markdown conversion; content and section numbers retained.

**Repository amendment:** 2026-12-07, DEC-041 replaces the original repository layout in §03; other V1.1 contracts remain unchanged.

## 01 Architecture
Retain the existing React frontend and add a Node.js/Express REST API. Both live in one GitHub repository and deploy on Vercel. MongoDB Atlas persists application data; Vercel Blob is the proposed storage for public food images. Paystack and Brevo support test payments and transactional email.

React / Vite → Express API → MongoDB Atlas.

Express integrates with Paystack (verification), Brevo (email), Vercel Blob (authorized upload) and Google (identity verification). API secrets never enter the client bundle.

## 02 Technology stack
| Layer | Technology / rationale |
|---|---|
| Frontend (existing) | React, Vite, React Router, CSS, Context API, Lucide React. Retain components and routes. |
| Backend & data | Node.js, Express, MongoDB Atlas; Mongoose approved (DEC-042) for schemas and validation; REST JSON APIs. |
| Authentication | Email/password + Google Identity Services; approved opaque server sessions in MongoDB and secure HttpOnly cookies (DEC-043). |
| Integrations | Paystack test mode, Brevo transactional email, Vercel Blob (proposed). |
| Tooling & hosting | GitHub monorepo, Postman, ESLint, Vercel frontend and Express Function deployment. |

## 03 Repository and deployment
DEC-041 approves `frontend/` for the existing React/Vite application and `backend/` for the future Node/Express application in the same GitHub repository. Keep `docs/`, `AGENTS.md`, `README.md` and shared `.gitignore` at the root. Each application owns its dependencies and configuration; no root package or workspace tooling is required. Milestone 00B reserved the backend directory; milestone 01 replaces that placeholder with the Express scaffold. `src/app.js` exports the app without listening or loading local configuration; `src/server.js` starts the local listener using `src/config/env.js`. The router delegates `GET /api/health` to its controller, returning HTTP 200 JSON `{"status":"ok"}` as liveness only. Milestone 02 adds validated env settings, reusable Atlas connection/promise handling, Helmet, bounded JSON parsing/raw webhook byte preservation, structured errors and readiness. Seven Mongoose models declare unique/TTL/lookup indexes and validation; autoCreate/autoIndex are disabled, so no remote schema/index setup happens automatically. Services remain reserved for later feature logic. `GET /api/health` remains database-independent; `GET /api/ready` attempts connect/ping and reports 503 until configured. Catalogue, auth/profile and account cart routes are now mounted by milestones 03–05; commerce/admin routes remain unmounted. See [API_CONTRACTS](API_CONTRACTS.md) for current and planned interfaces, schema enforcement limits, test evidence and deployment requirements.

The frontend Vercel project must use Root Directory `frontend`, framework Vite, install command `npm ci`, build command `npm run build` and output directory `dist` (relative to that root). `frontend/vercel.json` supplies the SPA fallback to `/index.html` for direct React Router navigation. Root Directory is a remote project setting, not a property of this JSON file. No Vercel settings or deployments are changed by milestone 00B. See [Vercel build configuration](https://vercel.com/docs/builds/configure-a-build) and [Vite SPA routing](https://vercel.com/docs/frameworks/frontend/vite).

Two Vercel projects linked to the same repository remain the proposed deployment arrangement, to confirm during foundation: use application roots `frontend` and `backend`. Once a backend destination exists, place its same-origin `/api` rewrite before the frontend SPA fallback. Do not configure a placeholder API destination; deployment of the scaffold is outside milestone 01.

Express runs as a Vercel Function. Reuse Atlas connections across warm invocations; keep all durable data external, not in local files or process memory.

## 04 Core MongoDB collections
| Collection | Key information |
|---|---|
| users / sessions | Unique normalized email, name, contact, password hash (if applicable), Google subject ID, role; hashed session token, user ID, expiry (TTL). |
| menuItems | Name, category, description, integer price in kobo, image URL, availability, featured flag, removedAt and timestamps. Soft-delete; filter removed items from public menu. |
| carts | Unique user ID, dish IDs, quantities, current unitPriceKobo, revision, processed merge IDs/receipts and timestamps. Guest cart uses local storage. |
| orders | Unique reference, user ID, immutable item/contact/address/price snapshots, subtotal/fee/total in kobo, NGN, payment and fulfilment states, timestamps. |
| payments / notifications | Unique Paystack attempt reference, linked order, expected amount/currency, state and verified time. Unique order/event notification record with send state and attempts. |

## 05 REST API endpoints
| Area | Representative endpoints |
|---|---|
| Public catalogue | `GET /api/menu`; `GET /api/menu/:id` |
| Account | `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/google`, `POST /api/auth/logout`; `GET/PATCH /api/me` |
| Cart | `GET/PUT /api/cart`; `POST /api/cart/merge` |
| Orders & payment | `POST /api/orders/checkout`; `GET /api/orders`; `GET /api/orders/:id`; `POST /api/payments/verify`; `POST /api/webhooks/paystack` |
| Admin | `GET/POST /api/admin/menu`; `PATCH/DELETE /api/admin/menu/:id`; `POST /api/admin/uploads`; `GET /api/admin/orders`; `GET /api/admin/orders/:id`; `PATCH /api/admin/orders/:id/status` |

Enforce ownership and admin role on the server; validate inputs and return structured HTTP errors. Use unique indexes for payment references, order/event and account cart; index user order lookup. No cancellation or refund API in V1. Endpoint names are proposed.

## 06 Authentication and commerce workflows
**Authentication:** Hash passwords (bcrypt or Argon2); verify Google token signature, issuer, audience and expiry. Require verified identity and safe account linking. Use random opaque Secure, HttpOnly, SameSite session cookies; check expiry, role and ownership. Protect mutations against CSRF, validate input, rate-limit auth; provision admins privately.

**Cart:** On login, merge quantities by dish ID once using a merge ID; remove unavailable/deactivated items and return current prices plus adjustment messages. Persist the result to the account, then clear the guest copy. Revalidate at checkout. Preserve cart on failure; after paid success reconcile only purchased quantities once, preserving later additions.

**Delivery location (DEC-051):** Checkout uses a local list of Nigeria’s 36 states and the Federal Capital Territory. The API validates state membership and a required city or town string. Contact fields reuse the signed-in profile when available. The app has no saved-address profile field. Historical delivery snapshots retain their original strings.

**Payment:** Server recomputes totals; create pending order and unique payment attempt before Paystack test checkout. Verify status, reference, expected amount and currency; authenticate webhook signatures. Idempotently mark paid and Confirmed once. For pending attempts recheck before retry; confirmed failure permits a new reference on the same pending order if its snapshot is unchanged, otherwise create a new order. Never retry a paid order. No raw card storage.

**States:** Payment = pending / paid / failed; fulfilment = none until paid, then Confirmed → Preparing → Out for delivery → Delivered. Admin updates enforce only the next state atomically. No cancellations/refunds. Menu removal sets removedAt; order snapshots remain immutable.

**Images & email:** Admin-only Blob uploads (JPEG/PNG/WebP, size limits). Store public URLs in MongoDB. Brevo sends receipt on paid, dispatch on Out for delivery and delivery on Delivered. Record unique order/event send attempts; retry failed notifications separately, never change payment state. Avoid post-response background work; handle uncertain sends without blind retries.

## 07 Implementation sequence
| Phase | Deliverable |
|---|---|
| 1. Foundation | Express, Atlas, seed menu, Postman catalogue tests. |
| 2. Accounts & menu | Auth, cart merge, profile, menu CRUD and images. |
| 3. Orders & payment | Pending order, Paystack verify/webhook, retry, receipts and Orders. |
| 4. Admin & deployment | Status transitions, delivery emails, authorization/failure tests and Vercel smoke test. |

## 08 Configuration
Foundation settings: `NODE_ENV`, `PORT`, server-only `MONGODB_URI` and explicit `MONGODB_DB_NAME`. The database pair is optional in development and mandatory in production; no local credentials are present or live connectivity verified in milestone 02. Future server-only integrations: `GOOGLE_CLIENT_ID`, `PAYSTACK_SECRET_KEY`, `BREVO_API_KEY`, verified sender and Blob credentials. Configure callback/webhook URLs and Atlas access. Test duplicate callbacks, payment failures, cart merge, soft deletion and invalid status transitions.


## 09 Foundation amendments (2026-12-07)

DEC-043 approves hashed, expiring opaque sessions; cookie issuance and CSRF protection still await milestone 04. DEC-044 requires verified email before checkout. DEC-045 uses existing menu slugs as string MongoDB `_id` values; cart/order references use strings for dishes and ObjectIds for accounts/orders. Seed later converts legacy naira prices to integer kobo once; foundation changes no frontend data or carts.

Vite proxies `/api` to local port 3000. Production same-origin forwarding remains a documented plan: real backend destination before SPA fallback, explicit proxy trust/cookie/CSRF validation before deployment. No CORS workaround, production rewrite or deployment added. Index enforcement/TTL deletion and direct-database snapshot behavior require dedicated database integration tests later; offline validation is not proof of those guarantees.


## 10 Public catalogue implementation (2026-12-08)

Milestone 03 mounts public catalogue list/detail over MenuItem and the shared connector. See API_CONTRACTS for actual filters, errors, availability, insert-only development seed and explicit naira/kobo adapter. MenuItem displayOrder is source-array order metadata to retain the existing menu/featured sequence. Soft deletion is excluded at query time; availability stays explicit. No seed has been run against a live database without an owner-selected target.

The owner authorized restoring the DEC-041 layout on 2026-12-08: all frontend manifests/configs/HTML now live in frontend/ alongside source/public. Run frontend npm commands there and backend commands from backend/. HTML uses /src/main.jsx, Vite public assets use the default public/ folder and /api proxy remains intact. Shared docs/README/AGENTS/gitignore stay at root. No production setting changed.


## 11 Accounts/auth/profile implementation (2026-12-08)

DEC-046/047 resolve verification delivery and Google collisions. Auth routes, private admin CLI, hashed sessions, bcrypt, exact-Origin/double-submit CSRF controls, MongoDB-shared rate counters and profile whitelisting are implemented. Required auth indexes are read-checked before operations. Verification links are one-use/one-hour, with mocked delivery and real sending disabled. Google SDK verification and frontend GIS integration require matching configured client IDs; real Google login not yet tested. See API_CONTRACTS for exact cookie/env/error/route contracts, default lifetimes and production proxy-trust review requirements.

Checkout UI requires fresh session and verified email; public browsing/guest cart remain. Orders navigation only provides a clearly labelled future-milestone notice. Milestone 05 adds cart persistence/account merge as described below. No payment/admin feature endpoints or account-linking workflow are implemented. The user-authorized sakamoto_dev menu seed ran twice and contains 16 dishes; Atlas ping and live menu API were verified. No live auth users/admins were inserted.

## 12 Cart synchronization implementation (2026-12-08)

Milestone 05 implements GET/PUT /api/cart and POST /api/cart/merge only. All queries use session ownership; X-Cart-Account binds requests to their intended signed-in identity; mutations require existing CSRF controls. A unique user index prevents duplicate carts. Revisions provide optimistic concurrency: a write is accepted only if no newer cart write has occurred. One atomic cart-document update saves reconciled quantities/prices, advances revision and records the merge ID/fingerprint/adjustments together. Duplicate retries cannot add twice; stale full replacements require review, never blind replay. Current menu records determine integer-kobo prices; unavailable/removed dishes are excluded with adjustment messages. See API_CONTRACTS for exact validation/limits and examples.

Guest storage retains stable IDs/naira units and supports legacy arrays, upgrading on write to a versioned record with an account-bound durable pending transfer. A Web Lock serializes localStorage transfer preparation/cleanup across tabs. Acknowledged success atomically subtracts the frozen source snapshot and removes its marker; later additions survive. Unknown responses retain source/ID. Account carts live in MongoDB and current in-memory UI only, never guest localStorage. Auth identity changes reset cart state and late responses are ignored; focus/reload loads current cross-device data. No live push channel or speculative monorepo tooling added.

`npm run setup:cart -- --database sakamoto_dev` explicitly installs only declared cart indexes in the selected development database. Startup only checks indexes; no automatic index synchronization/drop. The normal tests use isolated fixtures; an additional development integration run verified real concurrent atomic updates with two temporary random-owner carts, deleting only those fixtures afterward. No user identities/menu records were changed. Checkout/payment, paid-cart reconciliation and admin remain future milestones.

## 13 Admin menu implementation (2026-12-08)

Milestone 06 mounts server-role-protected admin menu list/create/edit/soft-removal and binary image upload. Frontend /admin extends the brand with menu list/add/edit only. DEC-048 confirms category as an editable dish field; separate category CRUD deferred. Integer kobo is validated server-side; form converts decimal NGN exactly. Patches preserve unrelated original display fields; removal retains historical data with removedAt. Current catalogue/cart filters apply immediately on subsequent API requests. No live push or order administration.

Uploads use @vercel/blob and Sharp: authorized/CSRF-checked request → bounded in-memory raw image → actual decode/type/pixel validation → normalized WebP → public Blob → URL returned → separate menu save to MongoDB. 3 MiB, JPEG/PNG/WebP, single frame, 16 megapixels. BLOB_READ_WRITE_TOKEN stays server-side. Owner has a store but access remains unverified pending private local configuration; missing access fails 503, no fake URL fallback. Uploaded but unsaved blobs may remain; no destructive cleanup or image deletion is implemented. See API_CONTRACTS for exact fields, errors and manual tests.


Blob verification update (2026-12-08): configured token/store read access now succeeds. Public test uploads fail with a private/public store access-mode mismatch; public upload/read is not verified. Configure the token for an authorized public food-image store and restart backend before retrying. No successful fixture upload URL was returned, no existing blobs were deleted, and no credentials were exposed.

## 14 Defence commerce sprint (2026-12-08)

Milestones 07–10 now implement pending checkout → hosted test Paystack → strict server verification → transactional paid/Confirmed/cart reconciliation/receipt event → customer Orders → admin sequential fulfilment with dispatch/delivery events. Checkout snapshot uses current catalogue prices and fixed existing 200000-kobo delivery fee. Unique checkout key prevents duplicate button submissions; per-line generation/addition counters preserve later cart additions. Retry verifies prior attempt first and creates a new reference only after confirmed failure with unchanged cart/menu snapshots. Multi-document transactions require Atlas/replica set; explicit commerce index CLI installs unique indexes without dropping data. APIs/screens/error/env/notification worker contracts are in API_CONTRACTS.

No real email or completed provider payment claimed. Brevo credentials missing; optional explicit awaited worker claims durable events with failed/uncertain distinctions and test-recipient allowlist. Verification-email policy remains unchanged. /confirmation no longer accepts client-supplied random order state. Production deployment/webhook/HTTPS remains separate review.

## 15 Auth/email integration completion (2026-12-08)

DEC-050 authorizes real verification and order-email integration. Shared Brevo adapter handles allowlisted test recipients, branded escaped email content, bounded provider calls and sent/failed/uncertain outcomes. Auth verification delivery plugs into the existing one-use hashed link service. Commerce event delivery is awaited after transactional state commit; failures leave durable events and never undo payment/fulfilment. Local private flags enabled with the designated recipient; public example defaults disabled. Google matched-client/live-button and isolated token validation tests pass; real consent remains interactive. Current Brevo authorization errors prevent live sender/delivery verification. Atlas discovery timeout now 15 seconds after observed transient connection failures; no pool/index behavior change.

## 16 Critical performance/payment amendment

Auth email is durably queued on User; order notifications retain the existing queue. Local persistent server independently drains both, with explicit CLI for failed-job recovery; no post-response work is assumed on Vercel. Provider latency is outside auth/payment critical paths. Verified pending recovery reinitializes only the same reference after explicit provider absence; confirmed failure/snapshot retry rules remain. Allowed request Origin selects callback host. Atomic ownership/role/CSRF/price/paid transitions remain unchanged. Safe request timing instrumentation, 30s browser/10s Paystack/8s email bounds, coalesced session reads and preserved forms reduce avoidable delays. See PROGRESS for measured results and remaining manual provider challenge.
