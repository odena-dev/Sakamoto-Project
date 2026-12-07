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
│   └── .gitkeep          # Empty-directory placeholder; backend not scaffolded
├── docs/                 # Requirements, design, decisions and milestone evidence
├── AGENTS.md             # Contributor/AI instructions
├── README.md
└── .gitignore            # Shared exclusions for both applications
```

One Git repository contains the applications. Each application owns its dependencies and configuration; there is no root npm package or workspace runner. Git records files rather than empty directories, so `.gitkeep` reserves the backend directory until the separately approved scaffolding milestone.

## Run the frontend

Prerequisites: Node.js compatible with the locked dependencies and npm. Milestone 00B verification uses Node 22.23.3 and npm 10.9.9.

From the repository root:

```sh
cd frontend
npm ci
npm run dev
```

Open the local URL Vite prints. Stop the server with Ctrl+C. No environment variables or backend are required for the existing frontend.

From `frontend/`, run checks and preview the production bundle:

```sh
npm run lint
npm run build
npm run preview
```

`npm ci` installs the existing lockfile without selecting new dependency versions. `npm run build` writes generated files to `frontend/dist/`, which Git ignores. Preview serves that build locally; it is not a deployment.

## How the existing app works

Vite serves `frontend/index.html`, which loads `/src/main.jsx`. React Router renders `/`, `/menu`, `/menu/:id`, `/cart`, `/checkout` and `/confirmation`. Menu data is currently static; the cart uses React Context and browser localStorage (`sakamoto_cart`). Checkout produces a simulated confirmation in the browser. No API, database, payment provider or email service is connected yet.

Moving the application does not add `/frontend` to website URLs. Vite treats `frontend/` as the application root, so `/favicon.svg`, `/src/main.jsx` and existing relative imports retain their meaning. Branding, styling and route behavior remain established frontend behavior.

For a manual smoke check, search/filter the menu, open a dish, change quantity, add it to the cart and refresh to confirm persistence. Proceed through simulated checkout using fake details such as `Demo Customer`, `demo@example.test` and a fictitious address. Verify the confirmation, then check empty-cart checkout and direct route refreshes. Never enter real card or contact details for testing.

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

Backend scaffolding requires owner approval after review of milestone 00B. Nothing is committed, pushed or deployed automatically.
