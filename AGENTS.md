# AGENTS.md — Sakamoto

## Mission
Extend the existing fictional Japanese restaurant frontend into a functional full-stack portfolio and backend course defence project. Preserve the established interface. Use test payments and simulated physical delivery only. The owner is learning full-stack development: teach, do not just generate code.

## Read before significant work
- `docs/PRD.md` — product scope and acceptance criteria.
- `docs/VDB.md` — existing branding, screens and interaction states.
- `docs/TDD.md` — architecture, models, API contracts and security.
- `docs/DECISIONS.md` — approved decisions and adopted defaults.
- `docs/PLAN.md` and `docs/PROGRESS.md` — milestones and actual completion.
- `docs/CHANGELOG.md` — significant changes.

If documentation conflicts with code or another specification, flag it. Approved decisions govern; adopted defaults may be revisited with the owner. Do not silently change scope. For a major product/architecture/security decision, present the impact and wait for approval before acting. Routine implementation choices within scope may be made and explained.

## Repository and stack
Inspect the actual Git tree, package manifests, lockfiles, existing scripts and git status first. DEC-041 approves one repository with the existing React/Vite application in `frontend/`, the future Node/Express application in `backend/`, and shared documentation/instructions at the root. Run frontend npm commands from `frontend/`; each application owns its package manifest and lockfile when scaffolded. Do not add root workspace tooling or relocate applications without approval. Milestone 02 adds foundation middleware, health/readiness and initial models in `backend/`; public catalogue GET routes are now mounted in milestone 03; other feature routes remain unmounted. Read docs/API_CONTRACTS.md for current/planned contracts. Run backend npm commands from `backend/`; milestones 04 auth/profile and 05 account cart synchronization are implemented; milestone 06 admin menu is implemented; owner authorized consecutive milestones 07–10 in DEC-049; checkout/payments/orders/admin fulfilment and optional email worker are implemented. Stop after the defence sprint; no deployment or commit without authorization. DEC-048 defers separate category CRUD; see API_CONTRACTS for validated Blob uploads and the live private/public store mismatch blocking public uploads. Cart mutations require session ownership, CSRF and X-Cart-Account; retain durable merge IDs on unknown outcomes and never replay stale whole-cart replacements. React/Vite/React Router/CSS/Context/Lucide; Node/Express/MongoDB Atlas; Paystack test mode, Google sign-in, Brevo, proposed Blob; approved Mongoose (DEC-042); Vercel hosting. Prefer existing JS style and package manager; no framework rewrites or needless dependencies. Keep frontend routes, assets and visual identity unless the feature requires an extension.

## Work in small vertical milestones
- Implement only the requested stage or feature. Before editing, summarize the intended changes and affected files; ask only for consequential unresolved decisions.
- Preserve unrelated changes, don't discard user work, and don't rewrite history. Do not commit, push, deploy, provision paid resources or send real email without owner authorization.
- Follow simple Express route/controller/service/model separation where helpful. Avoid speculative layers. Use server-side validation, consistent errors, loading/empty/error states and accessible UI.
- Test the feature before marking complete. Run relevant scripts, inspect git diff, document limitations and update progress with evidence. Never claim a test ran if it did not.
- Keep documentation in sync when behavior/contracts change: assess impact, update DECISIONS/affected docs and CHANGELOG; obtain approval for new significant choices. Avoid broad unrelated changes.

## Security and data invariants
- Never commit real secrets, credentials, session tokens, personal data or card details. Use `.env.example` placeholders; server secrets must not enter Vite client env. Redact logs. Use test fixtures only.
- Enforce server-side ownership and admin roles; private admin provisioning; secure password hashing, verified Google identity and safe account linking; hashed session tokens, expiry and secure cookies, CSRF protection and rate limits. A hidden admin link is not security.
- Recompute prices in integer kobo, verify availability, keep immutable order snapshots and soft-delete menu items. Treat all browser data as untrusted.
- Create pending orders before test payment; verify provider reference, amount, currency and success server-side; authenticate webhook signatures with required body format. Make callbacks, status changes and cart reconciliation idempotent and concurrency-safe. Do not clear cart on failure or remove later additions.
- Payment status is separate from fulfilment. Only verified paid orders start Confirmed; advance Preparing → Out for delivery → Delivered, one step at a time. No cancellations, refunds, live payments or Seiri integration.
- Unique notification records for receipt, dispatch and delivery; no blind retries on ambiguous provider responses. No unawaited post-response work on Vercel.
- Validate upload authorization, actual file type/size; no local persistent files on Vercel. Use approved provider test/dev resources. Verify current official docs for version-sensitive integration details.

## Required teaching report after every task
Stop after the requested milestone. Give the owner a concise report, even when work is blocked:
1. **What changed:** files added/edited and responsibilities; distinguish generated boilerplate from business logic.
2. **How it works:** explain request/data flow from browser to API to database/provider and back, as relevant; explain key concepts and why choices were made in beginner-friendly terms.
3. **How to run it:** exact commands from the correct directory; env variable names only, never secret values; manual steps and sample test requests using fake data.
4. **Verification:** tests actually run, results, manual checks still needed, edge cases and failures; summarize diff.
5. **Learning checkpoint:** 2–3 concrete questions or a small exercise to help the owner understand the implementation.
6. **Next step:** remaining blockers, decisions and suggested commit message. Do not advance to the next milestone automatically.

The owner should be able to explain the code during a defence. Prefer clear, understandable code over clever abstractions.


## Repository layout restored (2026-12-08)
The owner authorized restoring DEC-041 after frontend build files drifted to the root. Frontend source, assets, HTML, manifests and configs now all live under frontend/. Run frontend commands from frontend/ and backend commands from backend/. The root holds shared instructions/docs only; no root npm package or workspace runner is required.

## Integration follow-up (DEC-050)
Owner authorized real signup-verification and transactional email testing to a designated controlled recipient. Email/verification flags and recipient stay in ignored backend/.env; defaults in .env.example remain disabled. Shared Brevo adapter is wired to auth and post-transaction order events. Latest live Brevo send returned 201; signup link and labelled template tests accepted. Earlier 401/IP errors are historical. Inbox/link-click confirmation remains manual; never bypass verification. Google IDs match/button renders but real consent remains interactive. No credentials/tokens/recipient addresses in tracked docs or output.
