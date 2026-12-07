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
│   ├── src/models/       # Reserved for future data models
│   ├── src/middleware/   # Reserved for future request processing
│   ├── src/services/     # Reserved for future provider/business operations
│   ├── tests/            # Built-in Node HTTP test
│   ├── .env.example      # PORT only; no secrets required
│   ├── .nvmrc            # Node 22
│   ├── package.json
│   └── package-lock.json
├── docs/                 # Requirements, design, decisions and milestone evidence
├── AGENTS.md             # Contributor/AI instructions
├── README.md
└── .gitignore            # Shared exclusions for both applications
```

One Git repository contains the applications. Each application owns its dependencies and configuration; there is no root npm package or workspace runner. Git records files rather than empty directories, so `.gitkeep` retains the unused models, middleware and services directories until later milestones give them responsibilities.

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

Vite serves `frontend/index.html`, which loads `/src/main.jsx`. React Router renders `/`, `/menu`, `/menu/:id`, `/cart`, `/checkout` and `/confirmation`. Menu data is currently static; the cart uses React Context and browser localStorage (`sakamoto_cart`). Checkout produces a simulated confirmation in the browser. The frontend is not connected to the new health-only API, a database, payment provider or email service.

Moving the application does not add `/frontend` to website URLs. Vite treats `frontend/` as the application root, so `/favicon.svg`, `/src/main.jsx` and existing relative imports retain their meaning. Branding, styling and route behavior remain established frontend behavior.

For a manual smoke check, search/filter the menu, open a dish, change quantity, add it to the cart and refresh to confirm persistence. Proceed through simulated checkout using fake details such as `Demo Customer`, `demo@example.test` and a fictitious address. Verify the confirmation, then check empty-cart checkout and direct route refreshes. Never enter real card or contact details for testing.

## Run and test the backend

Use Node 22.x (verification: 22.23.3) and npm. From the repository root:

```sh
cd backend
npm ci
npm test
npm run dev
```

For a normal listener without automatic restart, use `npm start` instead. Stop either listener with Ctrl+C. The optional local `.env` can be copied from `.env.example`; it contains only `PORT`, defaulting to 3000 when absent. Existing process environment values take priority. Invalid ports fail startup with a clear error. No credentials are needed.

From another terminal:

```sh
curl -i http://localhost:3000/api/health
```

Expected: HTTP 200 and `{"status":"ok"}`. This checks that Express can respond, not database readiness. Unmatched routes retain Express's default 404 behavior.

The request travels through `src/app.js` → health router → health controller → JSON response. `src/server.js` opens the local network port; importing `app.js` opens none, allowing tests and a future Vercel integration to control how requests arrive. No Vercel integration has been configured or tested yet.

Express is the only direct backend dependency. Node provides env-file loading, watch mode, HTTP/fetch, assertions and the test runner. The lockfile is npm-generated; the application wiring and health response are handwritten scaffold code. Mongoose remains proposed in the TDD and is deferred along with database connections, security middleware and feature endpoints to later approved milestones.

The health test imports the app, listens on an OS-assigned loopback port, verifies status/content type/exact JSON and closes its listener. This exercises real HTTP without contacting providers. The frontend still runs independently from `frontend/`.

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

Milestone 01 is authorized and implemented independently of the two documented frontend lint findings. Backend foundation (milestone 02) requires a separate instruction; nothing is committed, pushed or deployed automatically.
