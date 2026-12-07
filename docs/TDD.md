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
| Backend & data | Node.js, Express, MongoDB Atlas; Mongoose proposed for schemas and validation; REST JSON APIs. |
| Authentication | Email/password + Google Identity Services; proposed opaque server sessions in MongoDB and secure HttpOnly cookies. |
| Integrations | Paystack test mode, Brevo transactional email, Vercel Blob (proposed). |
| Tooling & hosting | GitHub monorepo, Postman, ESLint, Vercel frontend and Express Function deployment. |

## 03 Repository and deployment
DEC-041 approves `frontend/` for the existing React/Vite application and `backend/` for the future Node/Express application in the same GitHub repository. Keep `docs/`, `AGENTS.md`, `README.md` and shared `.gitignore` at the root. Each application owns its dependencies and configuration; no root package or workspace tooling is required. Milestone 00B reserved the backend directory; milestone 01 replaces that placeholder with the Express scaffold. `src/app.js` exports the app without listening or loading local configuration; `src/server.js` starts the local listener using `src/config/env.js`. The router delegates `GET /api/health` to its controller, returning HTTP 200 JSON `{"status":"ok"}` as liveness only. Models, middleware and services remain empty placeholders. Express is the only direct dependency; Mongoose remains proposed and deferred. Node 22.x supplies watch mode, optional env loading and the test runner. Configuration currently supports only optional `PORT` (default 3000; integer 1–65535); no provider credentials or connections are required.

The frontend Vercel project must use Root Directory `frontend`, framework Vite, install command `npm ci`, build command `npm run build` and output directory `dist` (relative to that root). `frontend/vercel.json` supplies the SPA fallback to `/index.html` for direct React Router navigation. Root Directory is a remote project setting, not a property of this JSON file. No Vercel settings or deployments are changed by milestone 00B. See [Vercel build configuration](https://vercel.com/docs/builds/configure-a-build) and [Vite SPA routing](https://vercel.com/docs/frameworks/frontend/vite).

Two Vercel projects linked to the same repository remain the proposed deployment arrangement, to confirm during foundation: use application roots `frontend` and `backend`. Once a backend destination exists, place its same-origin `/api` rewrite before the frontend SPA fallback. Do not configure a placeholder API destination; deployment of the scaffold is outside milestone 01.

Express runs as a Vercel Function. Reuse Atlas connections across warm invocations; keep all durable data external, not in local files or process memory.

## 04 Core MongoDB collections
| Collection | Key information |
|---|---|
| users / sessions | Unique normalized email, name, contact, password hash (if applicable), Google subject ID, role; hashed session token, user ID, expiry (TTL). |
| menuItems | Name, category, description, integer price in kobo, image URL, availability, featured flag, removedAt and timestamps. Soft-delete; filter removed items from public menu. |
| carts | Unique user ID, dish IDs, quantities, revision, processed merge IDs and timestamps. Guest cart uses local storage. |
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
Server-only: `MONGODB_URI`, `GOOGLE_CLIENT_ID`, `PAYSTACK_SECRET_KEY`, `BREVO_API_KEY`, verified sender and Blob credentials. Configure callback/webhook URLs and Atlas access. Test duplicate callbacks, payment failures, cart merge, soft deletion and invalid status transitions.
