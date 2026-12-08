# Sakamoto — API contracts (foundation draft)

Milestone 02, 2026-12-07. Milestone 03 amendment (2026-12-08): health/readiness and public GET /api/menu and GET /api/menu/:id are mounted. Milestone 04 mounts register/login/Google/logout/verification and GET/PATCH me. Cart-write/order/payment/admin/upload routes remain planned. No checkout, admin feature, upload or webhook endpoint is registered. Unmounted feature routes receive structured 404s. See TDD §04–06 and DEC-042–045.

## Conventions and implemented infrastructure

JSON requests/responses; ordinary JSON body limit 100 KiB, object/array bodies only; compressed request bodies rejected. All money fields end in `Kobo` and are nonnegative safe integers (NGN); quantities are positive safe integers. Public menu `id` maps directly to the immutable string MongoDB `_id` (for example `salmon-sushi`). Other IDs are MongoDB ObjectId strings serialized in API responses. Never expose database internals, password hashes, session/verification token hashes, secrets, card details or provider raw payloads.

| Mounted method/path | Response |
|---|---|
| GET /api/menu | 200 `{items:[MenuItem]}`; optional literal search/category filters; removedAt excluded; unavailable dishes remain visible |
| GET /api/menu/:id | 200 `{item:MenuItem}`; unknown/removed/malformed ID returns 404 |
| GET /api/health | 200 `{"status":"ok"}`; no database activity |
| GET /api/ready | 200 `{"status":"ready"}` after configured database connect/ping; otherwise 503 `DATABASE_UNAVAILABLE` |

Readiness is an explicit database operation; importing the app or hitting health does not connect. No local database settings currently exist, so live Atlas connectivity has not been tested. Helmet supplies response security headers, `X-Powered-By` is disabled, and proxy trust defaults to false. Milestone 04 now implements auth rate limits, session issuance, CSRF and account authorization; the initial foundation alone did not provide them.

Errors use `{"error":{"code":"NOT_FOUND","message":"Route not found."}}`. Implemented mappings: 400 `INVALID_JSON`/`VALIDATION_ERROR`, 404 `NOT_FOUND`, 409 `CONFLICT` (duplicate key), 413 `BODY_TOO_LARGE`, 415 `UNSUPPORTED_ENCODING`, 500 `INTERNAL_ERROR`, 503 `DATABASE_UNAVAILABLE`. Unknown errors use generic messages and never echo stacks, submitted values, connection strings or database error details. Future 401 `UNAUTHENTICATED`, 403 `FORBIDDEN`, 409 `REVISION_CONFLICT` and 429 `RATE_LIMITED` belong to feature middleware, not dummy routes.

## Catalogue (implemented), identity and cart (planned)

| Method/path | Input → success shape | Access / rules |
|---|---|---|
| GET /api/menu | Optional `search`, `category` query → `{items:[MenuItem]}` | Public; exclude soft-deleted items; unavailable items may display but cannot be ordered |
| GET /api/menu/:id | String dish ID → `{item:MenuItem}` | Public; missing/removed item 404 |
| POST /api/auth/register | `{name,email,password}` → 201 `{user:User,verificationRequired:true}` | Public; normalize unique email, hash password; no role assignment from browser |
| POST /api/auth/login | `{email,password}` → `{user:User}` + session cookie | Public; rate limiting; unverified users cannot checkout |
| POST /api/auth/google | `{credential}` (Google identity token) → `{user:User}` + cookie | Verify signature/issuer/audience/expiry and verified email; never link accounts solely because email strings match |
| POST /api/auth/logout | No JSON fields → 204 | Revoke session; clear cookie; protect against CSRF |
| POST /api/auth/verify-email | `{token}` → `{verified:true}` | Planned for milestone 04; hash stored tokens and enforce one-use expiry; no implementation/provider calls now |
| GET /api/me | — → `{user:User}` | Own authenticated account |
| PATCH /api/me | `{name?,phone?}` → `{user:User}` | Own account; no email/role/password identity changes through profile |
| GET /api/cart | — → `{cart:Cart,adjustments:[]}` | Own account; revalidate catalogue data |
| PUT /api/cart | `{revision,items:[{menuItemId,quantity}]}` → `{cart:Cart,adjustments:[]}` | Own account; atomic revision condition; reject stale writes with 409 |
| POST /api/cart/merge | `{mergeId,revision,items:[{menuItemId,quantity}]}` → `{cart:Cart,adjustments:[]}` | Own account; apply each merge ID once, including concurrent retries; never clear guest copy before success |

`MenuItem`: `{id,name,japaneseName,description,category,priceKobo,imageUrl,ingredients,prepTime,spicy,featured,available}`. `User`: `{id,name,email,phone,role,emailVerified}`. `Cart`: `{revision,items:[{menuItemId,quantity,unitPriceKobo}],subtotalKobo}`; prices are resolved by server, not persisted from browser payloads. Adjustment entries report affected dish ID, reason (`price_changed`, `unavailable`, `removed`) and applicable current price. The exact email verification delivery/recovery UX is deferred to milestone 04.

DEC-043 approves opaque expiring sessions: only token hashes in MongoDB; production cookie Secure/HttpOnly/SameSite=Lax. Explicit Origin/CSRF checks and session expiry checks are required; SameSite and eventual TTL deletion alone are insufficient. Session duration and token delivery details must be finalized before milestone 04. DEC-044 requires verified email before checkout; Google identity verification is server-side. No auth behavior is active now.

## Planned orders, test payments and webhook

| Method/path | Input → success shape | Access / rules |
|---|---|---|
| POST /api/orders/checkout | `{cartRevision,delivery:{fullName,email,phone,address,city,state,notes?}}` → 201 `{order:Order,payment:{reference,authorizationUrl}}` | Own authenticated, email-verified user; recalculate catalogue totals, create pending immutable snapshot before Paystack test initialization; never accept browser totals |
| GET /api/orders | — → `{orders:[OrderSummary]}` | Only own orders |
| GET /api/orders/:id | Order ID → `{order:Order}` | Ownership enforced in database query; unavailable/non-owned returns 404 |
| POST /api/payments/verify | `{reference}` → `{orderId,paymentStatus,fulfilmentStatus}` | Own attempt only; server checks provider reference, amount, NGN currency, success; pending stays pending |
| POST /api/webhooks/paystack | Provider JSON bytes and `x-paystack-signature` → 200 acknowledgement after durable processing | Verify provider HMAC before trusting data; no browser session/CSRF requirement for signed provider callback |

`Order` contains `{id,reference,items:[{menuItemId,name,unitPriceKobo,quantity}],delivery,subtotalKobo,deliveryFeeKobo,totalKobo,currency,paymentStatus,fulfilmentStatus,createdAt}`. Payment states: pending/paid/failed. Fulfilment is null unless paid, then Confirmed → Preparing → Out for delivery → Delivered. Summaries contain ID/reference, total/currency, states and creation time. Admin/customer output includes no card data or internal hashes.

Retry contract must be finalized in milestone 07: verification precedes retries; no new attempt for paid orders; confirmed failure permits a fresh reference on unchanged snapshots only, otherwise a fresh order. Do not use checkout or callbacks to blindly create duplicates. Atomic/transaction-safe paid transition, purchased-quantity cart reconciliation and durable unique receipt event are required then. Current schemas provide storage fields and indexes, not these business operations.

Raw-body preparation: the global JSON parser's `verify` callback copies the original uncompressed buffer only for `/api/webhooks/paystack` into `req.rawBody`; never recreate signed bytes using JSON.stringify. A later signed webhook handler must use that buffer and a timing-safe comparison, validate the current official provider procedure, and deliberately retain/review the 100 KiB limit. Unsupported compression is rejected rather than silently transforming bytes. A test-only fixture verifies byte preservation; there is no active webhook route.

## Planned administration and uploads

Every admin operation requires server-authenticated role `admin`; a frontend route guard alone grants no authority. Provision admins privately; browser-submitted roles are never trusted.

| Method/path | Input → success shape | Rules |
|---|---|---|
| GET /api/admin/menu | — → `{items:[MenuItem]}` | Include management availability/removal fields |
| POST /api/admin/menu | `{id,name,description,category,priceKobo,imageUrl,...displayFields}` → 201 `{item:MenuItem}` | Validate immutable unique string ID; category is currently a string, no category CRUD introduced |
| PATCH /api/admin/menu/:id | Editable menu fields excluding ID → `{item:MenuItem}` | Integer kobo and approved image URL; changes affect public catalogue |
| DELETE /api/admin/menu/:id | — → 204 | Set removedAt, never delete order history |
| POST /api/admin/uploads | Validated JPEG/PNG/WebP upload → 201 `{url}` | Actual byte type, size, ownership/admin checks; approved Blob resource; final upload transport/size limit awaits milestone 06 |
| GET /api/admin/orders | — → `{orders:[OrderSummary]}` | Admin-only list |
| GET /api/admin/orders/:id | — → `{order:Order}` | Admin-only contacts, delivery and item snapshots |
| PATCH /api/admin/orders/:id/status | `{expectedStatus,nextStatus}` → `{order:Order}` | Paid only; atomic exact-next-state condition; durable unique dispatch/delivery events |

Lists are initially unpaginated contract drafts; pagination/limits must be finalized before mounting them. No settings, cancellations, refunds, live payments or delivery integration APIs are planned.

## Models, indexes and enforcement limits

Seven collection models are defined with timestamps, strict fields, disabled operation buffering and disabled automatic collection/index creation. `menuItems._id` is the existing slug string; references to it in cart/order items are strings. Other collections use ObjectIds.

Unique indexes: users.email, optional string users.googleSubject, sessions.tokenHash, carts.user, orders.reference, payments.reference, notifications.(order,event). Session expiresAt has a TTL index with expireAfterSeconds=0. Lookup indexes cover session user, user orders by creation time, payment order and catalogue availability/category/removal. MongoDB already uniquely indexes `_id`.

Order item/contact/address/price snapshots and totals are immutable through the Mongoose model. Validation checks safe integer money/quantities, order totals and paid/fulfilment consistency. This is not a database permission boundary: direct driver writes, replacement writes and updates that bypass full validation can circumvent model protections. Later services must whitelist mutable fields, validate complete documents and use conditional atomic updates/transactions. They must test concurrency and historical snapshots against a dedicated test database. No feature writer exists now.

`unique` declares a database index, not a Mongoose validator. Offline tests inspect index declarations only; they cannot prove duplicates are rejected or TTL deletion occurs. Production index installation/reconciliation requires a separate reviewed operation before feature writes; do not run syncIndexes or automatically mutate Atlas at startup. Expired sessions must always be rejected in code even before TTL removes them. No indexes have been installed on Atlas in this milestone.

## Existing data and browser integration

All 16 static dish IDs are unique slugs. DEC-045 keeps them exactly as MongoDB `_id`, routes and cart identifiers. Seed later maps `price` (naira) → `priceKobo` once (`18500` → `1850000`), `image` → `imageUrl`, `isPopular` → `featured`. Existing fee 2000 naira becomes 200000 kobo. No seed, migration, identifier rewrite or cart modification occurs in foundation. Preserve all other display fields and categories; `All` is only a UI filter.

Vite dev proxies `/api` to `http://127.0.0.1:3000`; browsers use relative `/api/...` URLs. Start frontend/backend in separate terminals; custom backend ports require matching the proxy target. No cross-origin CORS workaround is needed. Frontend still reads static data.

Production plan (not deployed): confirm the proposed two Vercel projects with roots frontend/backend. Add an `/api/:path*` external rewrite to the actual backend origin before the SPA fallback only when its destination exists. Use the frontend origin for cookies, callbacks and CSRF checks; no provider secrets in VITE variables. Establish exact Vercel forwarded-header trust rules and tests before cookie/rate-limit deployment; never globally trust client-supplied proxy headers. No production rewrite or remote setting changed here.

## Developer verification and Atlas setup

From `backend/`: `npm ci`, `npm test`, `npm run dev`. In another terminal:

```sh
curl -i http://localhost:3000/api/health
curl -i http://localhost:3000/api/ready
```

Without DB settings expect health 200 and readiness 503. To verify Atlas yourself, create an authorized development database/user and permitted network access, set server-only MONGODB_URI and MONGODB_DB_NAME in ignored `backend/.env`, restart and request readiness (expect 200 only after ping). Do not paste secrets or use production data. Readiness does not create collections/indexes or seed records. Use a distinct test database for future database integration tests. Current tests use fake documents/mocked connections only; they never connect to MongoDB.

References checked: [Mongoose connections](https://mongoosejs.com/docs/connections.html), [validation and unique indexes](https://mongoosejs.com/docs/validation.html), [Express security/Helmet](https://expressjs.com/advanced/best-practice-security/).


## Milestone 03 — implemented public catalogue

Catalogue requests await the existing database connector, query menuItems with removedAt=null and serialize an explicit public field allowlist. List ordering uses displayOrder derived from the original source position, then `_id`; this retains featured/menu ordering. Search is a literal case-insensitive match against name/description/category, optionally combined with an exact category. Unknown/repeated/non-string/over-200-character filters return 400. Empty lists return `{items:[]}`. No static menu fallback is served when MongoDB is unavailable; connection failure returns structured 503. Unknown/removed detail returns structured 404; unavailable detail returns 200 with available=false.

`npm run seed:menu -- --database YOUR_DEVELOPMENT_DATABASE` from backend requires NODE_ENV=development, a configured MongoDB pair and the explicit database argument matching MONGODB_DB_NAME before connecting. It validates all 16 original source documents, maps stable `_id`/display fields, converts original naira prices to kobo once and uses `_id`-keyed `$setOnInsert` upserts. Existing documents (including edited prices, availability and removedAt) are never overwritten; no collection is dropped. Initial source prices—not existing database values—are converted. Interrupted runs can be repeated. See [MongoDB setOnInsert](https://www.mongodb.com/docs/manual/reference/operator/update/setoninsert/) and [Mongoose timestamps](https://mongoosejs.com/docs/timestamps.html). Original source data remains in frontend/src/data/foodData.js for seed provenance; customer catalogue screens fetch the API.

The API/database money unit remains integer kobo. Frontend `toLegacyFood` explicitly maps priceKobo/100 to legacy `price` in naira, imageUrl to image and featured to isPopular. Existing cart records and delivery fee remain naira-based; they are not multiplied, renamed or discarded. Cart IDs/quantities survive refresh. Cart reconciliation marks removed/unavailable dishes as unavailable rather than silently deleting them; add-to-cart rechecks current detail, and existing simulated checkout rechecks the whole catalogue, blocks on unknown availability/network failure/unavailable items, and asks for review after a price change. There is no payment integration or account cart persistence.

All three catalogue screens expose loading, empty/missing and retryable network error states. Cards/detail disable unavailable additions. No automatic fallback to hardcoded food data hides API failures.

Postman examples (No Auth; no body):

- GET `http://localhost:3000/api/menu` → 200 with seeded dishes.
- GET `http://localhost:3000/api/menu?category=Sushi&search=salmon` → matching items.
- GET `http://localhost:3000/api/menu/salmon-sushi` → item with priceKobo=1850000 on an unedited initial seed.
- GET `http://localhost:3000/api/menu/fictional-missing-dish` → 404 NOT_FOUND.
- GET `http://localhost:3000/api/menu?search=fictional-no-match` → 200 `{items:[]}`.
- GET `http://localhost:3000/api/menu?search=a&search=b` → 400 VALIDATION_ERROR.

Layout repair (2026-12-08, owner-authorized): frontend manifests, HTML and configs have been restored to frontend/ under DEC-041. Run frontend npm commands from frontend/ and backend commands from backend/. HTML loads /src/main.jsx and Vite serves public/ normally; /api still proxies to local port 3000. Frontend Vercel Root Directory frontend and output dist are again aligned with the repository layout, but remote settings/deployment remain unverified and unchanged.


## Milestone 04 — accounts/auth/profile (2026-12-08)

Implemented routes: GET /api/auth/csrf; POST /api/auth/register, /login, /google, /logout, /verify-email, /resend-verification; GET/PATCH /api/me. The auth router is restricted to /auth and /me paths; catalogue/health remain public. Responses carry Cache-Control: no-store. Errors add 401 INVALID_CREDENTIALS/UNAUTHENTICATED/GOOGLE_INVALID, 403 CSRF_FAILED/EMAIL_UNVERIFIED/FORBIDDEN, 409 ACCOUNT_EXISTS/IDENTITY_CHANGED, 429 RATE_LIMITED, 503 GOOGLE_UNAVAILABLE/AUTH_NOT_READY. No order/cart/admin writer is mounted.

All auth mutations require an exact allowed Origin plus X-CSRF-Token matching the HTTP-only CSRF cookie issued by GET /api/auth/csrf. Clients read the token from JSON, not document.cookie. Duplicate security cookies and malformed tokens fail closed. An initial GET /api/me uses the existing session cookie and needs no CSRF header. POST logout deletes the matching session and clears the cookie. Profile accepts name/phone only; role/email identity changes and unknown fields are rejected. Public user DTOs never contain hashes or tokens. The existing frontend simulated checkout route is gated by a freshly checked authenticated, email-verified account; no real server checkout/payment route exists yet. Exported verified/admin guards are ready for future feature APIs, not claims of existing commerce protection.

Passwords use bcryptjs cost 12; minimum 12 characters, maximum 72 UTF-8 bytes to avoid bcrypt truncation. Generic incorrect-credential messages and a dummy hash comparison protect unknown-account paths. Successful auth rotates the presented session. Seven-day random 256-bit session tokens are SHA-256 hashed in MongoDB; expiry is checked on every protected request independently of eventual TTL deletion. In production cookies are __Host-sakamoto_session / __Host-sakamoto_csrf, Secure, HttpOnly, SameSite=Lax, Path=/, no Domain. Local HTTP development uses unprefixed host-only cookies with Secure=false; do not deploy with NODE_ENV=development.

APP_ORIGINS lists exact allowed frontend origins (comma-separated, no trailing slash). Defaults only in development/test: http://localhost:5173 and http://127.0.0.1:5173. Production requires explicit HTTPS origins. Keep same-origin /api forwarding; never widen CORS or proxy trust to make cookies work. Proxy trust remains false: before Vercel release, configure/test exact trusted forwarding behavior so distributed IP rate limits distinguish users safely. Current shared MongoDB counters hash IP/email bucket keys, apply 30 requests per fixed 15-minute window and fail closed on DB failure. TTL deletes old buckets, never determines whether a request is allowed.

Email verification: registration signs in an unverified consumer and returns verificationRequired:true plus verificationDelivery (currently disabled). One-hour random tokens are hashed in the User model; links use /verify-email#token=... so raw tokens do not enter HTTP request URLs. Explicit confirmation POST consumes a valid token atomically and removes its hash/expiry. Resend requires a session/CSRF/rate limit and replaces prior tokens. Owner chose mocked delivery with all real sending disabled: there is no raw-token public response, console-link output, auto-verification or private verification bypass. Password users can register/login/edit profiles but cannot checkout until a legitimate link is delivered and consumed. Enabling delivery is separate authorized work, not achieved by setting Brevo credentials now.

Google: configure a Web OAuth client with the exact local frontend origins in Google Cloud and set GOOGLE_CLIENT_ID (backend) and VITE_GOOGLE_CLIENT_ID (frontend) to that same public client ID. No client secret is needed for ID-token verification. Restart both servers after env changes. The frontend renders the official GIS button; backend google-auth-library verifyIdToken checks signature/certificates, audience, issuer and expiry, with explicit claim checks as well. Only sub identifies a Google account. Matching email alone never links accounts (DEC-047); collisions return 409 and direct users to the existing sign-in method. Changed email on an existing Google subject requires account review rather than reassignment. Gmail and verified Workspace identities can satisfy email verification; third-party-domain Google emails still require our email verification link. See [Google verification guidance](https://developers.google.com/identity/gsi/web/guides/verify-google-id-token) and [client setup](https://developers.google.com/identity/gsi/web/guides/get-google-api-clientid). Real Google integration remains a manual test requiring owner-configured OAuth settings.

User adds select-hidden verificationTokenHash/verificationExpiresAt. AuthRateLimit is a shared infrastructure collection with _id bucket keys/count/expiresAt and a TTL index. User email/Google-subject unique indexes, Session token unique/expiry TTL and auth-counter TTL are installed using an explicit maintenance command, never syncIndexes/drop. The read-only auth index guard returns 503 before auth operations if required indexes are missing. In development: from backend run npm run setup:auth -- --database YOUR_SELECTED_DEVELOPMENT_DATABASE. The selected sakamoto_dev seed and auth index setup were actually executed; no live auth test accounts were created.

Private admin provisioning: first create/verify the intended ordinary account, then the owner can run from backend `npm run admin:promote -- --database YOUR_SELECTED_DATABASE --email demo@example.test` (replace fake email locally). It promotes only an existing account with a verification date, not arbitrary unverified signup. There is no web provisioning endpoint, bootstrap password or self-assigned role. This command was not run for any real identity.

Frontend adds /login, /register, /profile, /verify-email and account navigation (Profile, Orders, sign out; no Settings). Orders is explicitly an availability notice until milestone 08, not fake order history. Return paths are allowlisted to /checkout or /profile, preventing external redirects. Session loading/failure/expiry gates prevent protected content from relying indefinitely on cached identity. CartProvider remains mounted through login/logout; guest cart key/IDs/quantities remain unchanged. No authenticated cart persistence, merging or cross-device sync is implemented.

Postman: GET /api/auth/csrf and retain its cookie, then supply that JSON csrfToken as X-CSRF-Token and Origin matching APP_ORIGINS on POST/PATCH. Register fake test data only: {"name":"Demo Customer","email":"demo@example.test","password":"Fake-Passphrase-123!"}; preserve cookies to GET /api/me. PATCH /api/me with {"name":"Updated Demo","phone":"00000000000"}. Login with incorrect credentials should return 401; supplying role/admin or changing email through profile returns 400; missing CSRF/foreign origin returns 403; expired/logout session returns 401. Default disabled verification delivery does not validate email ownership. Use isolated fixtures for automated tests, not production accounts.
