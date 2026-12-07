# Sakamoto — Decision Master Register

**Version:** 1.1 | **Baseline:** 2026-12-07 | **Maintainer:** Project owner

Source: previous 40-decision register, reconciled with the V1.1 PDF baseline. IDs are stable. Approved = owner-selected direction; Adopted = implementation default included in the synchronized baseline, not a separately confirmed provider or library decision. Proposed = not yet accepted; Superseded = replaced. Original decision dates are not individually established; baseline date is not the date of each decision.

**Total:** 41 | **Approved:** 24 | **Adopted:** 17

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

These are not new approved requirements. The TDD proposes Mongoose, opaque server sessions and two Vercel projects with a same-origin API rewrite. Validate these during the foundation stage; record changes before implementation. Blob and Brevo are adopted defaults subject to account setup and feasibility. Verify current provider documentation and any pricing/limits before use. Decide email/password identity verification and safe account-linking details before authentication work; decide category management representation and stable legacy dish ID migration before catalogue work. Do not silently narrow the PRD.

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
