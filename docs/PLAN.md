# Sakamoto — Implementation plan

Baseline: V1.1, 2026-12-07, with repository amendment DEC-041. This is an execution sequence, not evidence of implementation. Follow [CODEX_PROMPTS.md](CODEX_PROMPTS.md) one milestone at a time. Preserve the existing application in `frontend/`; reserve `backend/` for the separately approved scaffold. Keep docs and shared files at the root; no separate frontend skeleton phase or root workspace tooling.

| ID | Milestone | Exit gate |
|---|---|---|
| 00 | Repository preflight | Actual tree, baseline scripts and conflicts inspected; docs installed |
| 00B | Repository restructuring | Existing frontend preserved in `frontend/`; empty `backend/` placeholder; synchronized docs; frontend lint, build and browser checks; Vercel settings documented |
| 01 | Backend scaffold | Owner approval after 00B; minimal local Express app in `backend/`, health endpoint, package scripts, safe env template |
| 02 | Backend foundation | Atlas helper, schemas/index declarations, middleware, health/readiness, documented API contracts and offline tests; live connectivity only if configured; no feature endpoints |
| 03 | Public menu | Seed existing dishes and connect home/menu/detail to API; search/filter preserved |
| 04 | Accounts and auth | Email/password and Google, session, profile, route protection; guest cart preserved |
| 05 | Persistent cart | Guest/account merge exactly once under concurrent retries, session ownership/account-switch isolation, revision conflicts, cross-device refresh, current prices/availability and recoverable failures |
| 06 | Admin menu | Role-protected CRUD, category/availability management, Blob upload, soft deletion |
| 07 | Checkout and Paystack | Server totals, pending order, verified success, signed webhook, safe retry and cart reconciliation |
| 08 | Customer Orders | Persisted own orders, detail/receipt, payment/fulfilment states and resume |
| 09 | Admin order management | Order details, atomic sequential fulfilment transitions |
| 10 | Transactional email | Brevo receipt/dispatch/delivery; unique event records and safe recovery |
| 11 | Release validation | End-to-end negative tests, security checks, Vercel configuration and authorized deployment |

After each milestone: review diff, run tests, reproduce manually, teach back, update PROGRESS, approve a commit, then continue. For payment stage, defer email delivery to stage 10; document that intermediate gap, don't claim complete PRD acceptance until stage 10. Do not assume provider accounts or credentials exist.

Defence sprint amendment (DEC-049): owner authorized milestones 07–10 consecutively. Their implementation/check evidence and external-service limitations are recorded in PROGRESS; original individual approval gates were waived for this sprint only. No release/deployment authorization.
