# Sakamoto — Codex implementation playbook

Version 1.1 + DEC-041 repository amendment | 2026-12-07 | Use one prompt at a time, from the existing repository root. These are proposed work packages, not implemented features. Read AGENTS.md first. Do not run the next prompt until you have inspected the diff, tested the milestone and understood the teaching report. Use test accounts and data only.

## 00 — Repository preflight (read-only)

```text
Act as my lead engineer and tutor for Sakamoto. Read AGENTS.md and docs/PRD.md, VDB.md, TDD.md, DECISIONS.md, PLAN.md and PROGRESS.md. Inspect the real repository tree, git status, package files, scripts, existing React routes, data and cart/checkout logic. Identify how the current frontend is organized and any discrepancy with the approved TDD layout (frontend/ and backend/, DEC-041). Do not edit, install, relocate, commit or deploy anything. Give me a short baseline report, proposed backend/ structure, relevant existing frontend interfaces, potential conflicts, and the commands I should use to establish the current frontend baseline. Identify required provider accounts without requesting secrets in chat. Stop for my review.
```

## 00B — Repository restructuring

```text
Read AGENTS.md and all foundational docs, inspect git status and preserve uncommitted work. Complete the approved DEC-041 layout: existing React/Vite source, assets, package.json, package-lock.json and frontend configuration in frontend/; backend/.gitkeep only for the future API; docs, AGENTS.md, README.md and shared .gitignore at the root. Preserve any move already in progress. Do not recreate/redesign the app, upgrade dependencies, add root workspace tooling or implement backend code. Update affected paths only where necessary; browser-root URLs still resolve from the Vite application root. Add frontend/vercel.json SPA fallback and document frontend Vercel Root Directory frontend, Vite framework, npm ci, npm run build and output dist; leave remote settings unchanged and defer API rewrites until a backend exists. Synchronize DECISIONS, TDD, VDB source paths, PLAN, AGENTS, this playbook, README, PROGRESS and CHANGELOG. Run npm ci, npm run lint and npm run build from frontend/; allow minimal behavior-preserving lint cleanup without rule suppression. Verify six routes, search/filter, cart persistence and simulated checkout with fake details in a browser, including mobile layout and production preview. Record exact results and limitations, inspect the final diff and give the teaching report. Do not stage, commit, push or deploy. Stop and await owner approval before backend scaffolding.
```

## 01 — Scaffold the backend only

```text
Read AGENTS.md and the project documents. Implement milestone 01 only. Keep the existing frontend in frontend/. After owner approval following milestone 00B, scaffold the reserved backend/ directory with its own package.json and lockfile (remove its .gitkeep once real scaffold files exist), an Express application module and a separate local start entry point, minimal config, routes, controllers, models, middleware, services and tests directories (use meaningful placeholders only where needed). Use the existing package manager and compatible supported Node version; install Express, Mongoose if confirmed from the TDD, and only the minimal dependencies required now. Defer feature-specific packages. Add dev/start/test scripts, backend/.env.example with placeholder names, and safe gitignore rules without overwriting existing rules. Expose GET /api/health with a simple liveness result, no database claim. Keep the app importable without starting a listener for tests and Vercel. Add a minimal health test and run it. Do not connect Atlas, create business schemas, implement feature endpoints, change frontend files or deploy. Explain folder responsibilities, dependency choices, app vs entry point and how I can run/test it. Update progress with real evidence and stop before foundation. No commit until I authorize.
```

## 02 — Backend foundation (infrastructure, schemas, contracts)

```text
Read AGENTS.md and docs, inspect the scaffold and current diff. Implement milestone 02 only. Establish validated environment config, an Atlas connection helper with connection reuse and error handling, JSON parsing with a documented way to preserve the raw Paystack webhook body later, consistent structured errors, not-found handling and basic security middleware. Prepare local dev/proxy strategy and production same-origin API plan without disrupting frontend. Define initial Mongoose models and indexes for users, sessions, menuItems, carts, orders, payments and notifications as described in TDD §04–06; use integer kobo, uniqueness, session TTL, immutable snapshots, separate state enums, soft deletion, merge revision/idempotency fields. Review how the existing static dish IDs will map to stable database IDs. Document request/response shapes, errors, ownership requirements and planned endpoint routes in docs/API_CONTRACTS.md; include auth, cart merge, checkout/verification/webhook, admin and uploads. Mount infrastructure and health/readiness endpoints only; no fake success routes, no feature business logic, no payment or Google calls. Use a separate test database or isolated fixtures, never production data. Run tests for middleware and model validation; verify Atlas connectivity only if I have provided a configured local environment, otherwise document how I verify it. Ask me about any material unresolved decisions (e.g. verified email/password identity and session strategy) rather than treating proposed defaults as owner decisions. Explain Express request flow, schema vs model vs collection, indexes, configuration and connection reuse. Update progress and stop.
```

## 03 — Public menu catalogue (first vertical slice)

```text
Read AGENTS.md, the V1.1 docs and API contracts. Implement public catalogue only: an idempotent seed using the existing 16 static dishes, preserving stable IDs, categories, descriptions, featured items and images. Convert NGN prices to integer kobo once; check the original data fields and do not invent missing content. Seed only the explicitly selected development database; don't drop collections. Implement GET /api/menu and GET /api/menu/:id; exclude soft-deleted items and handle availability as specified, with appropriate errors. Integrate existing Home, Menu and Food Detail pages with the API; retain search/filter, cards, quantity controls and styling. Handle loading, no results, missing dish and network errors; prevent unavailable purchases. Keep existing guest cart working, including its legacy data migration if needed; don't silently change identifiers or pricing units. Test API, seed repeat, existing navigation and visual regression; give Postman examples with fake values. No auth, admin or payments. Explain the complete React → API → MongoDB flow, seed and kobo formatting, and stop.
```

## 04 — Authentication and customer profile

```text
Implement only accounts/auth/profile (PRD §06, VDB §04–05, TDD §04–06). Confirm email/password verified-identity approach and safe Google account linking with me before implementing any unresolved policy. Implement register, login, Google token verification (signature/issuer/audience/expiry), logout and GET/PATCH /api/me. Use password hashing, opaque hashed server sessions with expiry and Secure/HttpOnly/SameSite cookies in deployed HTTPS (document safe local development), CSRF controls, rate limiting, validation and private admin provisioning. Never allow self-assigned admin role or unsafe email-only linking. Add branded Login/Register/Profile screens and navbar account menu with Profile, Orders and sign out (no Settings). Keep public browsing/cart; gate checkout, preserve guest cart and safely resume intended internal route after login. Do not claim account cart sync yet: that is next milestone. Test correct/incorrect credentials, session expiry/logout, authorization and Google failure; use test identities only and no secrets in chat. Explain cookies, hashing, middleware, Google verification and what I must configure. Stop before cart persistence.
```

## 05 — Persistent shopping cart

```text
Implement only cart persistence/synchronization. Keep guest localStorage and current cart UI. Build authenticated GET/PUT /api/cart and POST /api/cart/merge, ownership checks, positive quantity validation and revision/conflict handling. Merge guest and account quantities by stable dish ID once per merge ID; use an atomic or transaction-safe approach so retries cannot double quantities. Refresh prices and remove unavailable/deactivated dishes, returning adjustment messages; clear guest copy only after account merge succeeds. Account cart should load across devices, preserve cart across sign-in and failures, and never leak between accounts on logout or switch. Keep API money in integer kobo and UI formatting correct. Test repeat/concurrent merges, cross-device changes, unavailable items, price updates and network failure. Explain the merge algorithm and state transitions from localStorage to account cart; stop before checkout/payments.
```

## 06 — Admin menu management and uploads

```text
Implement only admin menu management. Add protected /admin layout/navigation and menu list/add/edit views using the existing brand. Implement server-authorized GET/POST /api/admin/menu, PATCH/DELETE /api/admin/menu/:id and upload endpoint. Support food name, category, description, price, image, availability and featured state per documents and existing data; clarify any separate category CRUD ambiguity with me before expanding scope. Use the proposed Vercel Blob public food-image storage after verifying official upload guidance and confirming access; validate actual file types (JPEG/PNG/WebP), size and authorization, keep secrets server-side. Store URL in MongoDB, not image bytes or persistent local files. Soft-delete using removedAt; preserve historical item data, no destructive delete. Ensure updates appear in public catalogue and unavailable items cannot be ordered. Test consumer/admin role bypass attempts, malformed input, image rejection, price precision and removal. Explain route guard vs server authorization, image upload flow and soft deletion. Do not implement order admin yet. Stop.
```

## 07 — Checkout, pending orders and Paystack test payments

```text
Implement checkout/payment only, strictly Paystack test mode. Read PRD §07–08, TDD §04–06 and payment decisions. Confirm the integration design and current official Paystack docs before using it. Validate authenticated delivery inputs, recalculate integer-kobo totals from current items and demo fee, and store immutable item/contact/address/price snapshots in a pending order with unique reference and attempt. Redirect to Paystack hosted test checkout; never collect or store raw card/CVV. Implement checkout, verification and signed webhook routes, using required raw-body/signature procedure. Verify reference, expected amount, NGN currency and provider status; callbacks alone are not proof. Use concurrency-safe idempotent transitions so exactly one successful confirmation/reconciliation occurs. Keep payment pending/paid/failed separate from fulfilment; only verified paid sets Confirmed. For pending retry, recheck previous attempt; after confirmed failure use a new reference on the same pending order only if snapshot unchanged, otherwise new order. Never retry paid orders. Handle ambiguous/late success without double fulfilment; flag exceptions for manual reconciliation, not automated refunds. Preserve cart on failure; reconcile only purchased quantities once after verified success without deleting later additions. Integrate existing checkout and confirmation screens with actual pending/failure/retry/verified success states; don't show false success. Record receipt event durably for later email milestone; no actual Brevo send yet. Test mismatched amount/currency, duplicate callback/webhook, invalid signature, failure, retry, concurrent requests, late response and cart reconciliation using mocks and authorized test credentials only. Explain complete payment lifecycle, state machine, security and test setup. Stop.
```

## 08 — Customer Orders and order details

```text
Implement GET /api/orders and GET /api/orders/:id with server-side ownership, current/past orders and persisted detail/receipt, including payment reference, item snapshots, delivery data, totals and payment/fulfilment states. Add branded Orders and Order Detail routes; link from account menu. Pending/failed attempts may resume through milestone 07 safe verification/retry flow; paid orders cannot retry. Provide loading/empty/error states and status labels. No Settings, cancellation, refunds, live tracking or new user roles. Test direct URL access, another customer's order ID, refresh, historical snapshots after menu edit/removal and unpaid/paid rendering. Explain ownership filtering and why orders store snapshots; stop.
```

## 09 — Admin order management and fulfilment

```text
Extend the existing /admin interface with Orders List and Order Detail. Implement admin GET /api/admin/orders, GET /api/admin/orders/:id and PATCH /api/admin/orders/:id/status. Show order reference, customer/contact/address, item snapshots, totals, payment status and fulfilment. Only paid orders have fulfilment; enforce atomic next-state-only progression Confirmed → Preparing → Out for delivery → Delivered, reject skipped/backward/arbitrary transitions and repeated or concurrent invalid changes. Record unique durable dispatch/delivery notification events on the corresponding transitions (actual email integration next). Customer Orders should show updated status on refresh/refetch. No kitchen display, driver role or Seiri integration. Test unauthorized requests, unpaid updates, invalid transitions, duplicate/concurrent transitions and updated customer view. Explain the state machine and atomic update conditions; stop.
```

## 10 — Transactional emails (Brevo)

```text
Implement only email delivery for the three existing events: receipt after verified paid, dispatch after Out for delivery, delivery after Delivered. Read TDD and inspect event records from milestones 07/09. Verify current Brevo transactional API and sender verification requirements. Use server-only credentials, test recipients or mocks; do not send actual email without my permission. Generate branded concise emails from persisted order snapshots (reference, itemized charges and relevant status; no card data). Use unique order/event records and concurrency-safe claiming; ensure repeated callbacks/transitions do not blindly resend. Record attempts, success/failure and ambiguous outcomes; provide a safe explicit retry mechanism for definitively failed events, and manual reconciliation for uncertain sends. If provider supports idempotency use it as documented; don't promise exactly-once external delivery. No unawaited post-response work on Vercel; explain how any authorized retry execution occurs, and ask before adding paid scheduler infrastructure. Email failure must not undo payment or fulfilment. Test mocked provider success/failure/timeout, repeat events and receipt consistency. With my permission, demonstrate a test email to my designated test recipient. Explain event vs delivery state and reliability trade-offs; stop.
```

## 11 — Release readiness and deployment

```text
Perform a release readiness review against PRD §10, VDB and TDD. Do not deploy or provision resources before I approve the deployment plan. Inspect git diff, run frontend build/lint, backend tests and full local customer/admin smoke journeys. Test negative paths: unauthenticated checkout, cross-account order access, non-admin CRUD, cart merge retry, unavailable items, price tampering, invalid webhook signature/amount, duplicate payment, payment retry, soft deletion, invalid status and email failure. Review secret exposure, cookie/CSRF settings, logging, data indexes, mobile layout and error states. Prepare Vercel frontend/backend project configuration with Root Directories frontend and backend; check API rewrite before SPA fallback, same-origin session cookies, local/prod environment, Express function entry, Atlas connectivity, Google origins, Paystack test callback/webhook and Brevo/Blob config using official provider docs. Never weaken security or switch live payments. Document setup and manual Postman/browser smoke tests. After explicit approval, deploy only agreed projects, verify actual URLs and report evidence, remaining risks and rollback steps. Update README/progress/changelog; don't mark project complete until acceptance checks pass. Explain local vs Vercel runtime and deployment dependencies.
```

## Reusable review prompt (after every milestone)

```text
Stop feature development. Review only the current milestone diff against AGENTS.md, PRD, VDB, TDD and DECISIONS.md. Look for scope drift, bugs, security/authorization failures, race conditions, incomplete states, regressions, inconsistent API contracts and missing tests. Run relevant checks where possible and report exact results. Rank findings by impact with file/line references. Do not auto-fix unrelated issues or commit. Explain the main risks in plain language and propose the smallest corrections. Wait for my approval before further edits.
```

## Reusable fix and commit checkpoint

```text
Address only the findings I approve. Run the relevant tests again, inspect the final diff, update PROGRESS and affected documentation if needed, and give the required teaching report. Suggest a descriptive commit message and list files to stage. Do not commit or push until I explicitly authorize; do not start the next feature.
```

When satisfied, use a separate instruction: `Commit only the reviewed milestone files with the agreed message; do not push or start another milestone.` Review `git status` before authorizing any push.

## Optional subagent review

```text
If subagents are available, delegate read-only independent backend/security and frontend/UX reviews of the current milestone. Give each exact boundaries and require findings with file/line evidence. Do not have multiple agents edit overlapping files. Main agent consolidates findings; no automatic fixes until I approve.
```

## Learning rhythm

After each teaching report, open the changed files yourself. Reproduce at least one success and one failure manually. Explain the request lifecycle back to Codex in your own words and ask it to identify misconceptions. Keep a small commit for each verified milestone. Use new Codex sessions if context grows, but preserve AGENTS and PROGRESS in the repository.
