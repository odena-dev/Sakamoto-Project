# Sakamoto — Decision Master Register

**Version:** 1.1 | **Baseline:** 2026-12-07 | **Maintainer:** Project owner

Source: previous 40-decision register, reconciled with the V1.1 PDF baseline. IDs are stable. Approved = owner-selected direction; Adopted = implementation default included in the synchronized baseline, not a separately confirmed provider or library decision. Proposed = not yet accepted; Superseded = replaced. Original decision dates are not individually established; baseline date is not the date of each decision.

**Total:** 47 | **Approved:** 30 | **Adopted:** 17

## Product decisions

| ID | Decision | Affected documents | Status |
|---|---|---|---|
| DEC-001 | Single-restaurant food ordering system | PRD, VDB, TDD | Approved |
| DEC-002 | Consumer and administrator roles only | PRD, VDB, TDD | Approved |
| DEC-003 | Independent operation from Seiri | PRD, TDD | Approved |
| DEC-004 | Unrestricted menu browsing and cart access | PRD, VDB, TDD | Approved |
| DEC-005 | Authentication required at checkout | PRD, VDB, TDD | Approved |
| DEC-006 | Email/password and Google authentication | PRD, VDB, TDD | Approved |
| DEC-007 | Persistent and synchronized shopping carts | PRD, VDB, TDD | Approved |
| DEC-008 | Profile and Orders navigation only (plus sign out; no Settings) | PRD, VDB | Approved |
| DEC-009 | Delivery-based food ordering (simulated physical delivery) | PRD, VDB, TDD | Approved |
| DEC-010 | Paystack test-mode payments only | PRD, VDB, TDD | Approved |
| DEC-011 | No functional cancellations or refunds | PRD, VDB, TDD | Approved |
| DEC-012 | Administrator menu and order management | PRD, VDB, TDD | Approved |

## Design decisions

| ID | Decision | Affected documents | Status |
|---|---|---|---|
| DEC-013 | Preserve existing frontend visual identity | VDB | Approved |
| DEC-014 | Retain existing logo, typography and colour palette | VDB | Approved |
| DEC-015 | Extend existing frontend rather than redesigning it | PRD, VDB, TDD | Approved |
| DEC-016 | Combine brand identity and UI/UX into Visual Design Brief | VDB | Approved |
| DEC-017 | Omit non-functional cancellation controls | PRD, VDB | Adopted |
| DEC-018 | Provide pending, successful and failed payment states | PRD, VDB, TDD | Adopted |

## Technical decisions

| ID | Decision | Affected documents | Status |
|---|---|---|---|
| DEC-019 | React, Vite, React Router and CSS | TDD | Approved |
| DEC-020 | Node.js and Express.js backend | TDD | Approved |
| DEC-021 | REST API architecture | TDD | Adopted |
| DEC-022 | MongoDB Atlas database | TDD | Approved |
| DEC-023 | Single GitHub repository | TDD | Approved |
| DEC-024 | Vercel frontend and backend hosting | TDD | Approved |
| DEC-025 | Vercel Blob image storage | TDD | Adopted |
| DEC-026 | Protected /admin route | PRD, VDB, TDD | Approved |
| DEC-027 | Server-side role-based authorization | TDD | Adopted |
| DEC-028 | Brevo transactional email service | TDD | Adopted |
| DEC-029 | Postman API testing | TDD | Approved |
| DEC-041 | Existing React/Vite app in `frontend/`; future Node/Express app in `backend/`; docs and shared files at repository root; independent app packages without root workspace tooling | TDD, VDB, PLAN, AGENTS, CODEX_PROMPTS, README | Approved |

### DEC-041 — Repository structure amendment

- **Date:** 2026-12-07. **Category:** Technical. **Status:** Approved by owner through Prompt 00B and its implementation plan.
- **Supersedes:** Original V1.1 TDD §03 wording placing the frontend at the repository root and the future backend in `server/`, plus corresponding instructions in AGENTS and CODEX_PROMPTS. DEC-023 (one repository) and DEC-024 (Vercel hosting) remain approved.
- **Rationale:** Separate application dependencies/configuration while retaining the existing GitHub repository and frontend interface. No application recreation or monorepo tooling is needed.
- **Implementation:** Preserve frontend source/assets and its npm manifest/lockfile in `frontend/`; reserve `backend/` using `.gitkeep` only until scaffold approval. Keep docs, instructions, README and shared exclusions at the root.
- **Deployment/test impact:** Frontend Vercel Root Directory becomes `frontend`; output remains `dist` relative to it. Future backend root is `backend`. Reinstall locked frontend dependencies, run lint/build and browser smoke checks; no database migration or API contract changes.
- **Synchronization:** Completed across TDD §03, VDB source paths, PLAN, AGENTS, CODEX_PROMPTS and README; verification evidence is recorded separately in PROGRESS and CHANGELOG.

## 2026-12-07 — Foundation decisions

| ID | Decision | Affected documents | Status |
|---|---|---|---|
| DEC-042 | Use Mongoose for the seven initial collection models, validation and index declarations requested in milestone 02 | TDD, API_CONTRACTS, README | Approved |
| DEC-043 | Opaque expiring browser sessions backed by hashed tokens in MongoDB; production Secure/HttpOnly/SameSite=Lax cookies; implement issuance/expiry checks/CSRF in milestone 04 | TDD, API_CONTRACTS | Approved |
| DEC-044 | Email must be verified before checkout; reserve verification state now, implement the verification flow in milestone 04 | PRD, TDD, API_CONTRACTS | Approved |
| DEC-045 | Preserve all existing dish slugs directly as string MongoDB menuItems._id values and string cart/order menu references | TDD, API_CONTRACTS | Approved |

Owner explicitly selected DEC-043 after a plain-language explanation, required verified email before checkout (DEC-044), and selected slug `_id` values instead of separate public/internal menu IDs (DEC-045). DEC-042 follows the explicit request to define initial Mongoose models. These amend proposed baseline defaults without changing the one-repository structure. No session/login, verification, catalogue seed or checkout behavior is implemented in foundation. Session duration, verification recovery UX and safe identity-linking implementation must be finalized before auth work. Synchronization completed in the referenced documents; no data migration has run.

## Business rules and implementation decisions

| ID | Decision | Affected documents | Status |
|---|---|---|---|
| DEC-030 | Create pending orders before payment | PRD, VDB, TDD | Adopted |
| DEC-031 | Verify payments server-side before confirming orders | PRD, VDB, TDD | Adopted |
| DEC-032 | Separate payment and fulfilment statuses | PRD, TDD | Adopted |
| DEC-033 | Sequential fulfilment: Confirmed → Preparing → Out for delivery → Delivered | PRD, VDB, TDD | Adopted |
| DEC-034 | Retain cart following unsuccessful payment | PRD, VDB, TDD | Adopted |
| DEC-035 | Merge guest and account carts on authentication once per merge ID | PRD, VDB, TDD | Adopted |
| DEC-036 | Validate current prices and item availability | PRD, TDD | Adopted |
| DEC-037 | Receipt, dispatch and delivery emails | PRD, VDB, TDD | Adopted |
| DEC-038 | Soft deletion of food items | PRD, TDD | Adopted |
| DEC-039 | Preserve historical order item snapshots | PRD, TDD | Adopted |
| DEC-040 | Never store raw payment card credentials | TDD | Adopted |

## Implementation choices still to confirm

These are not new approved requirements. Mongoose and opaque sessions are approved by DEC-042/043. Two Vercel projects with a same-origin API rewrite remain proposed. Validate these during the foundation stage; record changes before implementation. Blob and Brevo are adopted defaults subject to account setup and feasibility. Verify current provider documentation and any pricing/limits before use. DEC-044 requires verified email before checkout; finalize verification delivery/recovery, session duration and safe account-linking details before authentication work. DEC-045 fixes menu ID representation; review category management and implement the seed/naira-to-kobo conversion before catalogue integration. Do not silently narrow the PRD.

## Change template

```text
ID: DEC-XXX (next unused ID)
Date: YYYY-MM-DD
Category: Product / Design / Technical / Business rule
Previous decision / supersedes: ...
New decision: ...
Rationale: ...
Affected documents and sections: ...
Code, migration and test impact: ...
Status: Proposed / Approved / Adopted / Superseded
Synchronization: Pending / Completed
```

## Synchronization policy

1. Propose the change and assess its impact across requirements, screens, APIs, data, security, integrations and tests.
2. Obtain owner approval for significant changes. Do not silently expand scope.
3. Append a new decision ID; mark the old decision superseded and cross-reference it. Never recycle IDs.
4. Update affected PRD/VDB/TDD sections, PLAN and CHANGELOG as appropriate. Leave unaffected text alone.
5. Verify consistency; update revisions when needed and mark synchronization complete only after checking.
6. Commit related documentation and code together when appropriate, with owner approval. Git tracks history.

If specifications conflict, flag the conflict and ask the owner before implementing the disputed behavior. Approved decisions take precedence over stale wording; adopted defaults are not authority to contradict an approved decision. Do not interpret proposed changes as requirements.


## Milestone 03 implementation notes — 2026-12-08

DEC-045 remains unchanged: dish `_id` strings are preserved. The seed derives displayOrder from the original array and converts only original source prices to kobo. API responses remain kobo; a named frontend compatibility adapter supplies naira-based legacy UI/cart records, preserving existing cart IDs/quantities without a unit migration. This is an implementation detail within the approved catalogue scope. Owner-moved frontend build files at root are an observed discrepancy with DEC-041, not a newly approved layout; preserve them and reconcile deployment separately. Live seed execution requires explicit development database selection.


## DEC-041 layout restoration — 2026-12-08

Owner explicitly requested repairing frontend files outside their folder. Restored the existing frontend manifest/lockfile, Vite/ESLint configs and HTML to frontend/ without recreating the app or altering dependencies/features. DEC-041 is now reflected in the actual local tree again; no new architecture decision is needed. Frontend commands run from frontend/, backend commands from backend/. Prior root-layout discrepancy notes describe historical state. Current docs are synchronized; remote deployment settings remain unchanged.


## 2026-12-08 — Auth implementation policies

| ID | Decision | Affected documents | Status |
|---|---|---|---|
| DEC-046 | Build one-use expiring email verification links; mock delivery in tests, keep real email sending disabled until explicitly authorized | API_CONTRACTS, TDD, README | Approved |
| DEC-047 | Reject matching-email Google/password account collisions; no automatic or explicit linking feature in milestone 04 | API_CONTRACTS, TDD, README | Approved |

Owner confirmed both choices before implementation, and explicitly selected sakamoto_dev for the original menu seed. DEC-043/044 remain in force. Implementation defaults: bcrypt cost 12, 12-character minimum/72-UTF-8-byte maximum passwords, seven-day fixed sessions, one-hour verification tokens, 30 auth attempts per IP/email per fixed 15-minute window. These are documented routine defaults, not separately selected product decisions. Google Gmail/verified Workspace identity can verify email; third-party-domain Google accounts require separate email verification per official guidance. Sessions/verification tokens are stored only as hashes. No raw verification link is logged, returned publicly or exposed through an admin bypass. Auth rate counters use a dedicated shared MongoDB collection; TTL only cleans expired buckets. Unique/TTL indexes are checked before auth operations; production proxy trust/HTTPS configuration still requires deployment review.

## 2026-12-08 — Milestone 05 implementation of DEC-035/036

Owner explicitly requested account cart persistence/synchronization. Existing approved layout, stable dish IDs and sessions remain unchanged. Routine implementation choices within this scope: one atomic revision-conditioned cart-document update includes the merge receipt; unique user index is a prerequisite; a payload fingerprint rejects merge-ID reuse with different items; X-Cart-Account rejects requests left over from a different browser identity. Limits are 100 distinct lines and quantities 1–999. Prices are always server-resolved integer kobo; optional browser quotes only support adjustment notices.

Guest localStorage retains its key and naira values, supports old arrays and upgrades on write to a versioned durable transfer record. Web Locks coordinate tabs; uncertain merges remain reserved for the initiating account until acknowledged/retried. Account data is stored only in MongoDB and the active UI, refreshed on focus/reload rather than through real-time push. Full-cart revision conflicts require review instead of silent overwrite. These implement DEC-035/036, not new payment, account-linking or checkout policies. API_CONTRACTS/TDD/README/AGENTS/PLAN synchronized; no new dependencies, commits or deployments.

## DEC-048 — Admin categories and image transport (2026-12-08)

Owner approved retaining an editable category field per dish and deferring separate category CRUD. Owner confirmed a public Blob store exists and will configure access locally; no token requested/exposed and live access is not yet verified. Implements adopted DEC-025/approved DEC-026: server-authorized raw binary uploads with 3 MiB limit, actual image decoding/normalization using Sharp and public Vercel Blob SDK storage. Routine safeguards: single frame, 16 megapixel decoded limit, random paths, metadata stripped, no persistent local files. Existing HTTPS image URLs remain editable to preserve original catalogue assets. No orders administration, provider provisioning or deployment included. API_CONTRACTS/TDD/README/PROGRESS synchronized.

## DEC-049 — Defence sprint authorization (2026-12-08)

Owner explicitly authorized consecutive milestones 07–10, prioritizing stable local end-to-end demonstration while preserving authorization, verified identity and real provider verification. Existing test-payment/immutable-snapshot/sequential fulfilment/email-event decisions remain in force. No individual milestone approval pauses, commits, pushes or deployment. Implementation uses Atlas multi-document transactions, checkout idempotency keys, indexed durable notifications and per-cart-line addition provenance; no new dependencies. Optional Brevo unavailable: queue events and expose an explicit opted-in development worker rather than blocking commerce or claiming delivery. No verification bypass or account promotion. Current Paystack legacy raw-body HMAC supported; newer signature migration remains release work.

## DEC-050 — Enable and verify configured auth/email integrations (2026-12-08)

Owner explicitly authorized live integration testing, Brevo transactional email and signup-verification delivery, superseding DEC-046's disabled-real-delivery restriction. Owner designated a controlled recipient privately; its address stays in ignored .env, not repository documentation. Implemented shared bounded Brevo delivery, explicit local email/verification enable flags and recipient allowlist. Signup uses the existing hashed one-use token/link flow; paid/fulfilment events send after transaction commit with durable conditional claims. Provider rejection never verifies an email, confirms a payment or rolls back commerce. No admin/identity bypass or automatic email retry on uncertain outcomes.

## 2026-12-08 — Critical-fix implementation notes

Owner requested eliminating blocking email delays while preserving security/data. Existing durable event/explicit worker design is extended to signup verification and a separate local-process worker; no paid scheduling or serverless background promise introduced. Provider-unknown initialization recovery reuses the same reference only after explicit absence; no new paid-state default, auth/linking policy, role or production deployment decision changed.

## DEC-051 — Checkout delivery location (2026-12-20)

- **Approved** by the owner’s final checkout location request. Checkout offers all 36 Nigerian states and the Federal Capital Territory, with an unselected placeholder.
- City or town remains free text because the repository has no reliable local city dataset. Changing an already selected state clears the city. The form reuses saved profile contact details and supplies native browser address autofill hints.
- The checkout API validates the state and the required city string. It retains the previous literal `Lagos State` for compatibility with existing request fingerprints. The form and API each bundle the state list to support independent builds, with a regression test requiring identical lists.
- Affected references include PRD §07, VDB §06, TDD §06 and API_CONTRACTS. Stored delivery snapshots keep their original values.

## DEC-052 — Two Vercel projects and scheduled email processing (2026-12-20)

The owner approved preparing separate frontend and backend Vercel projects. The frontend uses `BACKEND_URL` for a same-origin API rewrite and the backend retains the native Express app export and separate local entry point. The production email queue uses a bearer-protected Vercel Schedule every 15 minutes. The existing MongoDB records, claims and test-recipient policy remain the source of truth. The cadence works within the documented Hobby interval. No new service dependency or schema migration is required. Project and provider configuration remain subject to deployment approval. See [VERCEL_DEPLOYMENT](VERCEL_DEPLOYMENT.md).

## DEC-053 — Production rewrite destination (2026-12-21)

The owner supplied the live project origins and selected a static `frontend/vercel.json` rewrite to `https://sakamoto-project.vercel.app/api/*`, with the SPA fallback second. This replaces the environment-driven frontend routing configuration from DEC-052. Browser requests remain relative to `https://sakomoto-project-niit.vercel.app`. The backend scheduler and session settings from DEC-052 still apply.

## DEC-054 — Production transactional email

The owner authorized routine transactional delivery to customers. Vercel Production ignores the test-recipient list and honors the existing delivery switches. Preview and local development still require explicit test recipients. Production verification goes to the account address. Receipt, dispatch and delivery emails go to the verified account owner, and the checkout delivery snapshot retains the entered contact information. Queue claims, throttling, one-use verification and Paystack test-mode checks remain in force.
