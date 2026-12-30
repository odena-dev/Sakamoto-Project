# Deploying Sakamoto to Vercel

Both projects use the same GitHub repository. The backend project name is `sakamoto-project-backend`, distinct from its public hostname. The frontend project is `sakomoto-project-niit`. The production storefront is https://sakomoto-project-niit.vercel.app and the production API origin is https://sakamoto-project.vercel.app. Keep preview tests isolated from production data and email settings.

## Project configuration

| Setting | Backend | Frontend |
|---|---|---|
| Root Directory | `backend` | `frontend` |
| Framework | Express, native detection | Vite |
| Node version | 22.x | 24.x |
| Install command | Vercel default (npm) | Vercel default (npm) |
| Build and output | Express defaults, no custom build or output | `npm run build`, `dist` |

1. Confirm the backend project uses the current source. Its production `APP_ORIGINS` should include `https://sakomoto-project-niit.vercel.app` without a trailing slash. When listing more than one origin, put the canonical frontend first because it supplies verification links.
2. Vercel loads the Express default export from `backend/src/app.js`. The local command `npm run dev` still launches `src/server.js`. Keep Fluid compute enabled and allow enough time for a cold Atlas connection and an email batch. An instance reuses its MongoDB pool and shares one connection promise across simultaneous cold requests. Other instances have separate pools.
3. `frontend/vercel.json` forwards `/api/*` to `https://sakamoto-project.vercel.app/api/*` before the SPA fallback. A preview pointing to an isolated backend needs a separate branch configuration before testing writes. Browser requests stay on the storefront origin, including `Set-Cookie`, `Cookie`, and `Origin` handling. Use Vercel's frontend hostname for sign-in and checkout. Stop if the deployed proxy does not pass these headers correctly.
4. Make the backend production origin reachable by the frontend rewrite and Paystack webhook. Confirm that Deployment Protection does not intercept these requests. Keep the app's authorization, exact Origin checks and session cookie settings. Verify effective client IPs on Vercel before changing Express proxy trust or relying on the per-IP bucket for rollout.

## Environment variables

| Project | Variables | Required values |
|---|---|---|
| Frontend | `VITE_GOOGLE_CLIENT_ID` | Public Web OAuth client ID matching the backend. Register the exact storefront origin in Google Cloud. |
| Backend | `NODE_ENV`, `APP_ORIGINS` | Production and the exact allowed storefront HTTPS origin or comma-separated origins. |
| Backend | `MONGODB_URI`, `MONGODB_DB_NAME` | Dedicated Atlas credentials and database name. Configure Atlas network access and provision the required unique, TTL and query indexes before enabling writes. See API_CONTRACTS. The local maintenance scripts retain their development guards. |
| Backend | `GOOGLE_CLIENT_ID`, `PAYSTACK_SECRET_KEY`, `BLOB_READ_WRITE_TOKEN` | Matching OAuth ID, Paystack test-mode secret key and authorized public food-image store token. |
| Backend | `CRON_SECRET` | Random server-only bearer secret using at least 16 letters, digits, dashes or underscores. Set it in each environment running the schedule. |
| Backend | `BREVO_API_KEY`, `BREVO_SENDER_EMAIL` | Brevo credentials and verified sender. Confirm provider access from Vercel. |
| Backend | `EMAIL_TEST_RECIPIENTS` | Comma-separated controlled addresses for local and preview sends. Production ignores this list. |
| Backend | `EMAIL_DELIVERY_ENABLED`, `VERIFICATION_EMAIL_ENABLED` | Enable delivery for order notifications. Enable both flags for signup verification. Keep both disabled on previews unless testing with isolated data and recipients. |
| Backend | `REQUEST_TIMINGS`, `PORT` | Optional safe diagnostics and the local listener port, respectively. |

Keep provider keys, the scheduler secret and Atlas credentials in backend project settings. Use the project environment appropriate to each deployment.

## Email schedule

The backend project declares `email-queue` in `backend/vercel.json` using Vercel Schedules. It sends a POST to `/internal/jobs/email` every 15 minutes. Plan-dependent jitter and successive batches can delay verification and order emails. Use **Observability → Schedules → email-queue → Run Schedule** for a controlled test. The schedule uses Vercel's bearer header and the handler compares it before connecting to MongoDB. The path is outside the frontend's API rewrite.

The handler awaits a bounded drain of up to three verification jobs and five notification jobs. MongoDB claims each pending job atomically. Concurrent invocations skip claimed jobs. Automatic runs skip failed, uncertain and interrupted sending states. Investigate those states against Brevo delivery records before any manual recovery. Production sends verification emails to the address on the account and sends order notifications to the verified account owner. Local and preview sends still require the test-recipient allowlist. Customers previously denied a verification email can request it again. Review older failed jobs individually before retrying them. No long-lived worker runs on Vercel.

## Smoke checks

- On the backend origin, request `GET /api/health` and `GET /api/ready`. On the frontend origin, request `GET /api/health`, `GET /api/menu` and `GET /api/me`. The API should return JSON and the anonymous session check should return 401. Open and refresh a dish or order URL to check the SPA fallback.
- Sign in on the frontend hostname. Verify both host-only `__Host-` cookies are Secure, HttpOnly and SameSite=Lax with path `/`. Confirm a valid mutation, an origin or CSRF failure, cart persistence and the consumer admin denial. Test Google consent on the authorized storefront origin.
- In Paystack **test mode**, set the webhook URL to `https://sakamoto-project.vercel.app/api/webhooks/paystack`. Checkout uses the validated browser origin to generate `https://sakomoto-project-niit.vercel.app/confirmation` for production. Use the legacy `x-paystack-signature` test-secret signing mode supported by the current backend. Verify hosted checkout, return, provider webhook delivery and duplicate verification producing one paid order. A genuine provider success must match reference, currency, amount and test mode.
- Run a controlled signup-verification and order email test. Confirm the schedule ran, the controlled inbox received the message, and rerunning did not send a duplicate. Verify a generated JPEG/PNG/WebP upload from the administrator screen and public read access.
- Previous live checks hit a Paystack hosted security challenge and a Blob private/public mode mismatch. These remain provider checks. On 2026-12-21 the storefront served HTML for API paths, and the backend health endpoint returned HTTP 500 with `FUNCTION_INVOCATION_FAILED`. Check the backend runtime logs and get JSON 200 from `/api/health` before retrying integrations. The December 30 audit confirmed that both hosts now serve API JSON and the startup error is no longer present.

[Vercel Express](https://vercel.com/docs/frameworks/backend/express) · [Rewrites](https://vercel.com/docs/routing/rewrites) · [Schedule path and bearer authentication](https://vercel.com/docs/schedules/handle-runs) · [Schedule frequency and jitter](https://vercel.com/docs/schedules/limits) · [Paystack webhooks](https://paystack.com/docs/payments/webhooks/)

## Production origin and session check (2026-12-30)

Keep Vercel system environment variables enabled. The backend treats both production and preview deployments as HTTPS even when a development `NODE_ENV` was copied from a local file. Production requires explicit HTTPS origins in `APP_ORIGINS` and rejects development HTTP defaults. Preview must supply its own exact HTTPS allowlist and isolated database. Local Vite still proxies to port 3000.

After rollout, refresh the storefront and sign in again. The old development cookie names are intentionally ignored. In browser Network, inspect cookie attributes only. The CSRF and session cookies should use the `__Host-` prefix, Secure, HttpOnly, SameSite=Lax and path /. The CSRF-protected logout request should return 204 from the storefront, and 403 with an unapproved origin. A successful menu read alone does not exercise this check.

Set `VITE_GOOGLE_CLIENT_ID` on the **frontend** production project before building. A backend-only setting cannot populate the Vite bundle. Verify the matching Web client in Google Cloud and authorize the exact storefront origin. Deploy from Git with the tracked JSON configuration. Do not upload an old local `frontend/vercel.ts` alongside it.
