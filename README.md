# ZimPhones

ZimPhones is a production-oriented pnpm/Turborepo monorepo for a Zimbabwe-focused phone-selling business. It contains two independent Next.js applications:

- **Storefront** (`apps/storefront`) — a public, mobile-first catalogue and controlled WhatsApp order flow.
- **Admin** (`apps/admin`) — a private catalogue, offer, image, order, settings and audit-management site.

The backend uses Firebase Authentication, Cloud Firestore, Firebase Storage, App Check and the Firebase Admin SDK. Shared TypeScript types, Zod contracts, Firebase setup, UI primitives and business utilities are kept in workspace packages so a future Flutter application can implement the same collections and rules without changing the data model.

> **Important:** seeded products, descriptions and prices are demonstration data only. Review every seeded offer, price, delivery estimate, warranty and product image before any public launch.

## Architecture

```text
Browser
  ├─ Storefront Next.js app
  │    ├─ Server Components query public catalogue through Firebase Admin
  │    ├─ Client Components only for filters, dialog/form interaction and App Check
  │    └─ POST /api/orders verifies App Check, rate limits, validates, rereads offer price,
  │       creates an immutable order snapshot, and returns a WhatsApp click-to-chat URL
  └─ Admin Next.js app
       ├─ Firebase email/password sign-in in the browser
       ├─ ID token exchanged for an HttpOnly Firebase session cookie
       ├─ every protected layout, route handler and mutation verifies the cookie and admin claim
       └─ Firebase Admin SDK performs authorized Firestore/Storage operations and writes audit logs

Firebase
  ├─ Authentication: administrators only; role assigned using a custom claim
  ├─ Firestore: phoneModels, offers, orders, settings, auditLogs and rateLimits
  ├─ Storage: optimized catalogue WebP images and thumbnails
  ├─ App Check: reCAPTCHA Enterprise on public browser requests
  └─ App Hosting: one backend rooted at apps/storefront and one at apps/admin
```

Firebase Admin bypasses Firestore and Storage Security Rules. Consequently, every server-side admin function independently checks the verified session and `admin: true` custom claim before a privileged action.

## Repository structure

```text
zimphones/
├── apps/
│   ├── storefront/
│   │   ├── public/placeholders/
│   │   ├── src/app/                 # App Router pages, metadata and API routes
│   │   ├── src/components/          # storefront-specific interactive/presentation UI
│   │   ├── src/lib/                 # cached catalogue and Firebase browser config
│   │   ├── apphosting.yaml
│   │   └── package.json
│   └── admin/
│       ├── public/placeholders/
│       ├── src/app/                 # auth/protected pages and secured route handlers
│       ├── src/components/          # forms and admin shell
│       ├── src/lib/                 # sessions, origin checks and revalidation
│       ├── src/proxy.ts             # early cookie-presence redirect; server checks remain authoritative
│       ├── apphosting.yaml
│       └── package.json
├── packages/
│   ├── ui/                          # shared shadcn-style accessible primitives
│   ├── firebase-client/             # modular browser SDK and emulator/App Check setup
│   ├── firebase-admin/              # trusted repositories, session verification and audit logging
│   ├── schemas/                     # Zod request, entity and environment contracts
│   ├── types/                       # cross-platform collection/domain contracts
│   ├── utils/                       # money, phone, labels, WhatsApp and snapshot utilities
│   ├── eslint-config/
│   └── typescript-config/
├── firebase/
│   ├── firestore.rules
│   ├── storage.rules
│   └── firestore.indexes.json
├── scripts/
│   ├── seed-database.ts
│   ├── create-admin.ts
│   └── clear-development-data.ts
├── tests/
│   ├── unit/
│   └── e2e/
├── .env.example
├── firebase.json
├── pnpm-workspace.yaml
├── turbo.json
└── README.md
```

## Business rules implemented

- Brands are limited to `APPLE` and `SAMSUNG` (Galaxy S-series only).
- Availability is exactly `IN_STOCK` or `ORDER_FROM_CHINA`.
- Condition is exactly `BOXED`, `LIKE_NEW_99` or `USED_90`.
- All money is stored as integer USD cents.
- Offers calculate deposit and balance from the offer price and deposit percentage.
- In-stock offers require `stockQuantity` and reject delivery-day fields.
- China-order offers require a valid minimum/maximum delivery range and reject stock quantity.
- Customer accounts and online payments are intentionally absent.
- An order stores an immutable product and price snapshot.
- Firestore document IDs never appear in the customer WhatsApp message.
- Models share up to three catalogue images; offers do not duplicate images.

## Required software

Install these before starting:

1. **Git** — recent stable release.
2. **Node.js 22 LTS or newer**. Confirm with `node --version`.
3. **pnpm 11**. The repository pins `pnpm@11.15.1` through `packageManager`.
4. **Java 11 or newer** for the Firebase Emulator Suite. Confirm with `java -version`.
5. A **Firebase/Google Cloud project** with billing available for App Hosting, reCAPTCHA Enterprise and production use.
6. A GitHub account/repository for Firebase App Hosting continuous deployment.

Enable pnpm through Corepack:

```bash
corepack enable
corepack prepare pnpm@11.15.1 --activate
pnpm --version
```

## Installation

```bash
git clone <your-repository-url> zimphones
cd zimphones
pnpm install
cp .env.example .env.local
```

Both applications read the root `.env.local` when commands are launched from this workspace. Never commit `.env.local`, service-account JSON, exported credentials or real passwords.

## Environment setup

Open `.env.example`, copy every required key into `.env.local`, then replace placeholders.

### Public browser values

These may be exposed to the browser and therefore use `NEXT_PUBLIC_`:

- `NEXT_PUBLIC_FIREBASE_API_KEY`
- `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
- `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
- `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`
- `NEXT_PUBLIC_FIREBASE_APP_ID`
- `NEXT_PUBLIC_FIREBASE_APP_CHECK_SITE_KEY`
- `NEXT_PUBLIC_WHATSAPP_NUMBER`
- `NEXT_PUBLIC_STOREFRONT_URL`
- `NEXT_PUBLIC_ADMIN_URL`
- `NEXT_PUBLIC_BRAND_ACCENT`

The initial WhatsApp number is configured as `8613260050047`; update the environment or business settings rather than hardcoding another number.

### Server-only values

Never prefix these with `NEXT_PUBLIC_`:

- `FIREBASE_PROJECT_ID`
- `FIREBASE_ADMIN_CLIENT_EMAIL`
- `FIREBASE_ADMIN_PRIVATE_KEY`
- `FIREBASE_STORAGE_BUCKET`
- `SESSION_COOKIE_SECRET`
- `IP_HASH_SECRET`
- `REVALIDATION_SECRET`
- rate-limit and session settings

Generate independent random values for the secrets, for example:

```bash
node -e "console.log(require('node:crypto').randomBytes(48).toString('base64url'))"
```

The Admin private key in `.env.local` may contain escaped line breaks:

```dotenv
FIREBASE_ADMIN_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
```

The server environment parser converts literal `\n` sequences into real newlines before initializing Firebase Admin.

The Zod environment schemas fail fast when required variables are malformed or absent. The unit suite also tests both public and server environment validation.

## Firebase project setup

### 1. Create or select a project

1. Open Firebase Console and create a project.
2. Upgrade to a billing plan appropriate for Firebase App Hosting and reCAPTCHA Enterprise.
3. Register a Web app. Copy its Firebase Web configuration into the `NEXT_PUBLIC_FIREBASE_*` variables.
4. In **Project settings → Service accounts**, generate a private key only for secure local/server use. Prefer Google-managed runtime credentials in hosted environments where available; App Hosting secrets are supported for the variables declared in each `apphosting.yaml`.

### 2. Authentication

1. Open **Build → Authentication → Sign-in method**.
2. Enable **Email/Password** only.
3. Do not enable anonymous/customer sign-in for this phase.
4. Administrator roles are never selected in the UI; they are assigned by `scripts/create-admin.ts` as custom claims.

### 3. Firestore

1. Create a Firestore database in Native mode in the region appropriate for the business and hosting setup.
2. Deploy rules and indexes:

```bash
pnpm exec firebase login
cp .firebaserc.example .firebaserc
# Replace the project alias in .firebaserc
pnpm exec firebase deploy --only firestore:rules,firestore:indexes
```

The rules deny by default. Public clients may read only published models and active offers. Orders, settings, audit logs and rate-limit records are not publicly readable or writable. Browser users cannot create orders directly.

### 4. Storage

1. Enable Firebase Storage.
2. Deploy rules:

```bash
pnpm exec firebase deploy --only storage
```

Only authenticated users with the `admin` custom claim can write catalogue files. Rules constrain location, content type and size where Firebase Storage Rules can enforce them. The server also validates the MIME type, applies a 10 MB input limit and processes the file with Sharp before upload.

### 5. App Check and reCAPTCHA Enterprise

1. In Google Cloud Console, create a reCAPTCHA Enterprise website key for each live storefront domain.
2. Register the web app in **Firebase Console → App Check** and select reCAPTCHA Enterprise.
3. Put the site key in `NEXT_PUBLIC_FIREBASE_APP_CHECK_SITE_KEY`.
4. Keep `APP_CHECK_ENFORCEMENT=false` during initial integration and monitor App Check metrics.
5. After verified requests are healthy, set `APP_CHECK_ENFORCEMENT=true` and enable enforcement for supported Firebase products in the Firebase Console.

The order endpoint verifies the App Check token when enforcement is enabled. It also uses a honeypot, same-site request checks, Zod validation, a Firestore-backed IP hash rate limit, idempotency keys and safe error messages.

## Development configuration

For local development, use the values in `.env.example`:

```dotenv
APP_ENV=development
USE_FIREBASE_EMULATORS=true
NEXT_PUBLIC_USE_FIREBASE_EMULATORS=true
APP_CHECK_ENFORCEMENT=false
```

Keep production credentials out of local emulator work. With emulator mode enabled, the browser SDK connects to local Auth, Firestore and Storage, and the Admin SDK uses the demo project ID without a real credential certificate.

### Start the Firebase emulators

Terminal 1:

```bash
pnpm emulators
```

The default ports are:

- Emulator UI: `http://127.0.0.1:4000`
- Authentication: `9099`
- Firestore: `8080`
- Storage: `9199`

### Seed sample catalogue data

Terminal 2:

```bash
pnpm seed
```

The seed creates at least two Apple and two Samsung S-series models, multiple storage/condition combinations and both availability types. It uses neutral local SVG placeholders. Re-running the script updates deterministic sample records rather than relying on production documents.

### Create the first development administrator

Set emulator-only values:

```bash
export INITIAL_ADMIN_EMAIL=admin@example.com
export INITIAL_ADMIN_PASSWORD='use-a-strong-local-only-password'
pnpm create-admin
```

On Windows PowerShell:

```powershell
$env:INITIAL_ADMIN_EMAIL='admin@example.com'
$env:INITIAL_ADMIN_PASSWORD='use-a-strong-local-only-password'
pnpm create-admin
```

The script creates or finds the Auth user and assigns `{ admin: true }`. Sign out and sign back in after changing claims so a fresh ID token contains the role.

### Run both sites

Terminal 3:

```bash
pnpm dev
```

Or run them separately:

```bash
pnpm dev:storefront   # http://localhost:3000
pnpm dev:admin        # http://localhost:3001
```

Turborepo watches the apps and shared packages. Server Components are the default; browser bundles receive only components marked with `"use client"` and their dependencies.

## Firestore structure

### `phoneModels/{phoneModelId}`

Shared descriptive/SEO/specification/image information. Aggregated fields such as `minPriceCents`, `maxPriceCents`, active conditions, active availabilities and active storage options are synchronized from active offers after offer mutations.

### `offers/{offerId}`

A sellable model configuration. It duplicates only the small model identity fields needed for efficient querying (`brand`, `modelName`, `modelSlug`), not model images or full descriptions.

### `orders/{orderId}`

A controlled server-created customer order containing normalized contact data, money breakdown, status/payment state, WhatsApp text and an immutable product snapshot. The deterministic internal document ID is derived from the idempotency key but is not shown to customers.

### `settings/business`

Business name, WhatsApp number, support email, default deposit, warranty, notices, social links and maintenance mode. Changing defaults never rewrites existing orders.

### `auditLogs/{logId}`

Administrator ID, action, resource identity, summarized before/after values and timestamp. Passwords and tokens are never logged.

### `rateLimits/{hash}`

Short-lived server-side counters keyed by a one-way hash of request-network context. Full phone numbers are not used for this rate-limit key.

## Catalogue and image workflow

1. Create or edit a model in the Admin site.
2. Upload JPEG, PNG or WebP only; each input is limited to 10 MB.
3. The server uses Sharp to:
   - auto-rotate from metadata;
   - strip unnecessary metadata;
   - resize within 1600 × 1600 without enlargement;
   - convert to WebP around quality 78;
   - generate a 600 × 600 thumbnail;
   - upload to unique UUID-based paths.
4. Save at most three model images and reorder them in the form.
5. When replacing/removing files, Firestore is updated first; old files are deleted only after the database update succeeds.
6. `next/image` renders precise responsive sizes. The principal above-the-fold image may be prioritized; lower images remain lazy-loaded.

Do not store base64 images or binary files in Firestore. Upload only product images you are authorized to use. Replace the neutral seed placeholders before launch.

## Storefront order flow

1. Customer chooses an active offer.
2. Accessible dialog/bottom-sheet form collects name, Zimbabwe WhatsApp number, town/area, optional note and explicit agreement.
3. Client and server validate with Zod; numbers in `+2637XXXXXXXX`, `2637XXXXXXXX` and `07XXXXXXXX` forms normalize to `+263...`.
4. Server checks App Check, honeypot, origin, rate limit and idempotency.
5. Server rereads the current active offer/model/settings from Firestore. Browser-supplied price data is ignored.
6. Server recalculates cents-based deposit/balance, creates a human-readable reference and stores the immutable snapshot.
7. Browser receives an encoded `wa.me` URL, opens WhatsApp and presents a fallback link if the popup/redirect is blocked.
8. The customer is explicitly told to tap **Send** in WhatsApp; the website cannot silently send a message.

## Admin security model

- Browser login uses Firebase email/password.
- The browser sends a fresh ID token to `/api/auth/session`.
- The server checks `admin: true` and exchanges it for a Firebase session cookie.
- Cookie settings are HttpOnly, Secure in production, SameSite=Lax and time-limited.
- Protected layouts and all mutating/read-sensitive route handlers verify the session and role server-side.
- `src/proxy.ts` provides only an early redirect optimization; it is not the security boundary.
- Same-origin checks protect state-changing routes.
- Logout clears the cookie and revokes refresh tokens.
- Admin actions write summarized audit records.
- Security headers include CSP, frame protection, nosniff, referrer and permissions policies.
- The admin app publishes `robots.txt` with a site-wide disallow rule; authentication remains the actual protection.

## Commands

| Command                  | Purpose                                           |
| ------------------------ | ------------------------------------------------- |
| `pnpm dev`               | Run both apps with Turborepo                      |
| `pnpm dev:storefront`    | Run storefront on port 3000                       |
| `pnpm dev:admin`         | Run admin on port 3001                            |
| `pnpm build`             | Production-build all workspaces                   |
| `pnpm lint`              | Run ESLint across workspaces                      |
| `pnpm typecheck`         | Strict TypeScript checking                        |
| `pnpm test`              | Unit tests with Vitest                            |
| `pnpm test:e2e`          | Playwright browser tests against local emulators  |
| `pnpm format`            | Write Prettier formatting                         |
| `pnpm format:check`      | Verify formatting without changes                 |
| `pnpm emulators`         | Start Auth/Firestore/Storage/UI emulators         |
| `pnpm seed`              | Seed demonstration catalogue data                 |
| `pnpm create-admin`      | Create/claim the initial administrator            |
| `pnpm clear:development` | Clear development collections; refuses production |

## Testing

### Unit tests

```bash
pnpm test
```

Coverage includes:

- Zimbabwe number normalization;
- currency formatting;
- deposit and balance calculations;
- order-reference generation;
- WhatsApp message generation;
- conditional offer validation;
- public/server environment validation.

### End-to-end tests

E2E tests are intentionally local/emulator-only. Start and seed the emulators, create an emulator administrator, then run:

```bash
pnpm test:e2e
```

The suite covers catalogue browsing, URL filters, opening a product, valid and invalid order submission, unauthenticated admin-route redirects, administrator login, model creation, offer creation and order-status updates when `E2E_ADMIN_EMAIL`/`E2E_ADMIN_PASSWORD` are supplied.

Never set E2E URLs or credentials to production.

## Production build

```bash
pnpm format
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

No command should be ignored. Resolve warnings that represent correctness/security problems before deploying.

## Firebase App Hosting deployment

The repository is prepared for two independent backends. Each app has its own `apphosting.yaml`.

### 1. Push to GitHub

```bash
git init
git add .
git commit -m "Initial ZimPhones monorepo"
git branch -M main
git remote add origin <your-github-repository-url>
git push -u origin main
```

### 2. Create the storefront backend

1. Open **Firebase Console → App Hosting**.
2. Select **Get started** and connect GitHub.
3. Choose the repository and live branch (normally `main`).
4. Set the app root directory to `apps/storefront`.
5. Name the backend clearly, for example `zimphones-storefront`.
6. Confirm the build configuration and region.

### 3. Create the admin backend

Repeat the process with:

- root directory: `apps/admin`
- backend name: `zimphones-admin`

Do not point both backends to the repository root.

### 4. Configure variables and secrets

For each backend, configure all variables required by `.env.example`. `apphosting.yaml` already references the sensitive secret names, but project-specific public/server values must also exist in the backend environment.

Create secrets with Firebase CLI/Google Secret Manager according to the App Hosting console prompts, then grant the backend access. At minimum configure:

- `FIREBASE_ADMIN_PRIVATE_KEY`
- `FIREBASE_ADMIN_CLIENT_EMAIL`
- `SESSION_COOKIE_SECRET`
- `IP_HASH_SECRET`
- `REVALIDATION_SECRET`

Also configure the Firebase project/bucket IDs, all `NEXT_PUBLIC_FIREBASE_*` values, both live URLs and `NEXT_PUBLIC_WHATSAPP_NUMBER`. Set:

```text
APP_ENV=production
USE_FIREBASE_EMULATORS=false
NEXT_PUBLIC_USE_FIREBASE_EMULATORS=false
STOREFRONT_URL=https://www.example.com
ADMIN_URL=https://admin.example.com
NEXT_PUBLIC_STOREFRONT_URL=https://www.example.com
NEXT_PUBLIC_ADMIN_URL=https://admin.example.com
```

Replace the example domains before launch. Build-time `NEXT_PUBLIC_*` values must be available during the App Hosting build because Next.js embeds them in browser bundles.

### 5. Deploy and smoke-test default domains

Push the live branch or trigger a rollout in App Hosting. Before custom DNS, verify:

- storefront loads and returns security headers;
- shop filters and a product page work;
- an order can be created with a non-production test offer and opens WhatsApp;
- admin unauthenticated routes redirect to login;
- an authorized administrator can sign in;
- image upload, model/offer save and storefront revalidation work;
- an order status/payment update writes an audit log;
- admin CSV export and print view contain only expected data.

### 6. Attach domains

Intended placeholders:

- storefront: `https://www.example.com`
- admin: `https://admin.example.com`

In each App Hosting backend, choose **Add custom domain** and enter the matching host. Firebase supplies DNS verification/target records.

### 7. Configure Namecheap DNS

1. Sign in to Namecheap.
2. Open **Domain List → Manage → Advanced DNS**.
3. Remove only conflicting records for `www` or `admin`; do not remove unrelated email records.
4. Add exactly the A/AAAA/CNAME/TXT records shown by Firebase App Hosting.
5. Use host `www` for the storefront and `admin` for the admin backend where instructed.
6. Keep TTL Automatic during setup.
7. Wait for DNS verification and managed TLS issuance.
8. Add/verify the apex-domain redirect according to your chosen canonical domain strategy.

Do not copy record values from an old guide; use the values displayed for the current backend.

### 8. Production administrator

Use a secure workstation with production environment values loaded:

```bash
export APP_ENV=production
export USE_FIREBASE_EMULATORS=false
export INITIAL_ADMIN_EMAIL='owner@example.com'
export INITIAL_ADMIN_PASSWORD='a-unique-temporary-password'
pnpm create-admin
```

Immediately sign in, change the temporary password through the reset flow, verify the claim, and remove the password from shell history/environment. Create additional administrators deliberately; never expose a role selector publicly.

### 9. App Check enforcement

Initially monitor valid/invalid traffic. When both live domains consistently send valid tokens:

1. set backend `APP_CHECK_ENFORCEMENT=true`;
2. enable product enforcement in Firebase Console;
3. deploy;
4. repeat order and admin smoke tests;
5. verify invalid/missing tokens receive safe errors.

### 10. Budget alerts

In Google Cloud Billing:

1. Create monthly budget thresholds suitable for the business (for example 50%, 80%, 100%).
2. Enable email notifications to the owner/technical contact.
3. Monitor App Hosting instances, Firestore reads/writes, Storage egress, reCAPTCHA Enterprise and logging.
4. Remember that a budget alert does not automatically cap spend.

## Production smoke-test checklist

- [ ] Correct production project and environment values.
- [ ] Storefront/admin domains have valid HTTPS.
- [ ] Canonical URLs, sitemap and robots are correct.
- [ ] Admin robots disallow crawling.
- [ ] Public cannot read/list orders through SDK or REST.
- [ ] Public cannot upload Storage files.
- [ ] Non-admin Firebase user receives access denied.
- [ ] Session cookie is HttpOnly/Secure/SameSite in production.
- [ ] App Check valid request succeeds; invalid request fails after enforcement.
- [ ] Duplicate order submission produces one order.
- [ ] Rate limiting works without logging raw phone numbers.
- [ ] Offer price changed in admin is reread by the order endpoint.
- [ ] Existing order snapshot/price remains unchanged after catalogue edits.
- [ ] Replaced image is removed only after model update succeeds.
- [ ] All seeded prices and placeholders have been reviewed/replaced.
- [ ] Backup/export and incident contacts are documented.

## Common errors and fixes

### `CONFIGURATION_NOT_FOUND` during login

Enable Email/Password in Firebase Authentication and verify the browser config points to the same project.

### `auth/invalid-credential` or login succeeds but access is denied

The email/password may be wrong, the user may lack `admin: true`, or the browser token may predate the claim. Run `pnpm create-admin` against the correct project, sign out completely and sign in again.

### Invalid Admin private key / PEM decoder error

Keep the key quoted in `.env.local`, preserve `\n`, and ensure no extra spaces were inserted. Never prefix the Admin key with `NEXT_PUBLIC_`.

### Emulator connection refused

Run `pnpm emulators`, verify Java is installed, and confirm all emulator host variables match `firebase.json`.

### Seed data appears in the wrong project

Stop immediately. Check `APP_ENV`, `USE_FIREBASE_EMULATORS`, `FIREBASE_PROJECT_ID`, `.firebaserc` and the emulator processes. `clear-development-data.ts` refuses production, but project selection still deserves manual verification.

### App Check rejects every order

Confirm the site key belongs to the exact live domain, reCAPTCHA Enterprise is registered in Firebase App Check, allowed domains include the host, and build-time public variables were available. Disable server enforcement only while diagnosing in a controlled deployment.

### Images upload but do not render

Check Storage bucket name, deployed Storage rules, Next.js remote image patterns, object token metadata and the stored URL. Local placeholders require paths under each app's `public/placeholders` directory.

### Firebase composite-index error

Open the error's generated index link in a trusted browser or update `firebase/firestore.indexes.json`, deploy indexes, and wait until the index is ready.

### App Hosting build cannot find a workspace package

Verify backend root is exactly `apps/storefront` or `apps/admin`, the repository includes the root lockfile/workspace files, and App Hosting monorepo support is enabled for the connected backend. Do not deploy a copied app directory without shared packages.

### WhatsApp does not open automatically

Popup policies may block it. The confirmation/fallback view retains a normal link. The customer must tap the link and then tap **Send** in WhatsApp.

### CSP blocks an expected resource

Inspect the browser console and adjust `next.config.ts` narrowly. Do not replace the policy with `*` or add `unsafe-eval` in production without a documented, reviewed need.

## Safe dependency updates

1. Create a branch.
2. Check official Next.js, React, Firebase, Tailwind, shadcn/ui, Zod, Vitest and Playwright release notes and compatibility.
3. Inspect available changes:

```bash
pnpm outdated -r
```

4. Update deliberately; avoid `latest` ranges in committed manifests.
5. Review migrations and deprecated APIs.
6. Run:

```bash
pnpm install
pnpm format
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm test:e2e
```

7. Test Authentication session cookies, App Check, rules, image processing and order idempotency before merging.
8. Commit the updated `pnpm-lock.yaml`.

## Future Flutter application

The Flutter app should reuse the backend contract, not TypeScript source files directly:

1. Mirror enum values and collection field names from `packages/types` exactly.
2. Mirror Zod business constraints in Dart validation/domain classes.
3. Keep cents as integers in Dart (`int`), never `double` currency arithmetic.
4. Use the same Firebase project, Authentication strategy and App Check configuration.
5. Customer order creation should call the controlled server endpoint (or a future authenticated callable/server API), not write `orders` directly.
6. Treat Firestore rules as defense in depth; server APIs still authorize privileged actions.
7. Preserve immutable order snapshots and existing-order deposit percentages.
8. Read public published models/active offers only; do not expose admin collections.
9. Normalize Zimbabwe phone numbers to the same `+263` representation.
10. Generate WhatsApp text from the same documented message contract.

When a mobile app is added, consider extracting an OpenAPI/JSON Schema representation from the Zod contracts so TypeScript and Dart models can be generated and contract-tested in CI.

## Launch notes

- Replace `example.com` placeholders.
- Review legal privacy/terms text with qualified Zimbabwe counsel before launch.
- Confirm warranties, returns, import timelines, consumer disclosures and data-retention practices operationally.
- Obtain authorization for every product image.
- Configure backups, monitoring, incident response and least-privilege production access.
- Keep sample-data warnings visible until every demonstration record is reviewed.
