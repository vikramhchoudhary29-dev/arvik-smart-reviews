# Arvik Smart Reviews

**v0.4.1 startup repair:** See [STARTUP_FIX.md](STARTUP_FIX.md). Dev/build explicitly generate Prisma Client even if install lifecycle scripts were skipped; API response errors are handled safely. Existing configured installations need no new migration.

**v0.4.0 / Task 5:** See [REPORTING_GUIDE.md](REPORTING_GUIDE.md) for the redesigned dashboard, dedicated Reports module, UTC filter semantics, CSV/Excel exports, A4 Print / Save PDF and the index-only upgrade. No additional service credentials are needed.

Arvik Digital's centrally managed NFC/QR review assistance platform with yearly business subscriptions. This extends the supplied Phase 2 project using Next.js 16, React 19, Tailwind 4, Prisma **6.19.3**, PostgreSQL/Neon and Firebase Authentication. No paid AI calls. Yearly subscriptions and manual payments are managed by Super Admin; no payment gateway or auto-debit is used.

**Release status: implemented and locally verified; not certified production-ready.** Live Firebase sign-in, Neon, Vercel, real Google listings and physical phones/tags must still be verified with the intended configuration. See TESTING_RESULTS.md and KNOWN_ISSUES.md.

## Exact local setup (PowerShell, Node.js 24 LTS)

Extract the entire project ZIP and open PowerShell in its arvik-smart-reviews directory. Use a fresh development database or an isolated Neon development branch. Commands below do not deploy anything.

```powershell
node --version
npm install
Copy-Item .env.example .env
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
notepad .env
```

Fill every Firebase setting, DATABASE_URL, ADMIN_EMAILS, and RATE_LIMIT_SECRET (use the generated random value). Keep NEXT_PUBLIC_APP_URL=http://localhost:3000 locally. The .env file is loaded by Next.js, Prisma CLI, and the documented seed/cleanup scripts. Do not put service-account credentials in NEXT_PUBLIC_* variables.

Create or select a Firebase project, enable Email/Password authentication, create the administrator account, verify its email, and add that exact email to ADMIN_EMAILS. Register the web application; use its web config for NEXT_PUBLIC_FIREBASE_* settings. Set the server project's service-account project ID, client email and private key separately. Add localhost and the eventual custom domain to Firebase Authentication's authorized domains. An empty allowlist denies all administrator access.

After reviewing and approving changes to the **development** database:

```powershell
npx prisma validate
npx prisma generate
npx prisma migrate status
npx prisma migrate deploy
npm run seed
npm run typecheck
npm test
npm run build
npm run dev
```

Open http://localhost:3000/admin/login. Do not run migrate reset or db push against existing data. If port 3000 is occupied, use npm run dev -- --port 3001 and update NEXT_PUBLIC_APP_URL accordingly.

## Verify browser flows locally

Unit/integration tests create their own disposable PGlite PostgreSQL instance in memory; they override DATABASE_URL inside the test process. No external database is used. Firebase verifier responses are stubbed only in the test process; application authorization logic is exercised unchanged. There is no test authentication bypass in the application.

```powershell
npx playwright install chromium
npm run build
npm run test:e2e
npm run format:check
npm audit
```

The browser suite starts a disposable local database and production-mode server on **4317**, plus isolated analytics and owner component/API/SQL fixtures on **4318** and **4319**. Keep all three ports free. On this Windows host the downloaded Chromium executable could not spawn, so the verified run used installed Chrome:

```powershell
$env:PLAYWRIGHT_CHANNEL = 'chrome'
npm run test:e2e
Remove-Item Env:PLAYWRIGHT_CHANNEL
```

These tests intercept the Google destination instead of contacting Google or submitting reviews. Browser screenshots and JSON results are written under test-results. No ESLint configuration existed in the original; TypeScript, automated tests, and Prettier are the configured checks.

## Administrator workflow

- Dashboard/Analytics: real visits, generation/regeneration, copies, outbound clicks, business/stand status counts, recent activity, daily/weekly/monthly charts, business and stand reports; UTC date filtering up to 366 days. These events do not prove published reviews, unique visitors, or NFC versus QR usage.
- Businesses: create/view/edit, all contact/address/branding fields, category and business color, drag/drop logo and cover images, search/status filter/pagination, assigned stands and analytics. New businesses are inactive. Delete is permitted only when there are no stands, customers, events or stamp transactions; otherwise deactivate to preserve history.
- Google destination: copy the review link from Google Business Profile's **Get more reviews** action. Open the test link and confirm the intended business. Then mark the confirmation checkbox and activate. Format validation is enforced on the server; the administrator confirms real listing identity. Changing a destination clears its confirmation; an active business cannot save an unconfirmed replacement. Set inactive first if replacing a link before testing it.
- Supported review destinations: HTTPS g.page/r/CODE/review, legacy g.page/SHORT-NAME/review, and search.google.com/local/writereview?placeid=YOUR_REAL_PLACE_ID. Generic Google pages, ordinary Maps listings and arbitrary shortened URLs are rejected. Store a Maps listing separately under Google Maps URL. Do not fabricate a Place ID. Other formats need explicit validation support before use.
- Stands: random 128-bit permanent codes, label/type/location, reassignment, active state, last activity, copy public URL, PNG/SVG QR exports, print layout and stand analytics. Reassignment never changes the stand code. Historical events retain their original business assignment.
- Templates: category, aspect (* means any selected aspect), sentiment, editable text with {aspect}, enable/disable, preview, search/filter/pagination and delete. The engine uses active database phrases. The seed adds 99 starter phrases across 11 categories and three sentiments; repeating it does not overwrite edits or re-enable disabled phrases.
- Settings: support contact and analytics retention, plus public origin configuration visibility. Change secrets, allowlist and public origin through environment configuration.

Google's instructions for obtaining a review link: https://support.google.com/business/answer/16816815?hl=en. This app validates permitted URL shapes; it does not establish Google ownership or verify a live listing automatically.

## Customer workflow

/r/PERMANENT_CODE loads only an active, confirmed business and active stand. The customer selects category aspects, chooses positive/neutral/critical experience, optionally adds their own words, generates three drafts, selects/edits or writes their own review, then clicks **Copy & Continue to Google**. A successful clipboard write records best-effort anonymous copy/outbound interactions and immediately navigates in the same tab. Tracking failures do not block navigation. A denied clipboard shows manual selection and a separate Google link without falsely claiming success. The fallback stays available if navigation does not complete.

Google receives no automatic review prefill. The customer pastes, chooses a rating and submits voluntarily. No review incentives, gating or automated posting. Draft text and personal notes are not stored in analytics. Public pages require no account.

## Database migration and existing-data upgrade

See MIGRATIONS.md **before running against an existing database**. The original 20261111063631_init migration is preserved. The additive 20261112090000_complete_reviews migration adds branding/contact fields, stand metadata, generation event variants, event deduplication/indexes, phrase sentiment, settings, media, audit and rate-limit tables. Loyalty tables and existing IDs/stand codes are preserved. No live migration has been executed for this delivery.

Existing business links have no confirmation timestamp after migration. Their public pages intentionally remain unavailable until an administrator reviews the destination and saves the confirmation. Categorize legacy businesses and review their existing ReviewPhrase records; old phrases default to neutral. Starter phrases are not a legal or content-quality review of existing phrases.

## Image storage and maintenance

Uploads accept PNG/JPEG/WebP up to 1 MB. The server checks signatures and decodes them, limits decoded images to 20 megapixels, rotates/resizes to at most 1600x1200, strips metadata and stores WebP bytes in PostgreSQL. This works on Vercel without an ephemeral filesystem or a new paid storage service. Media URLs are public for page branding and use immutable caching. Replacing an image creates a new URL. Assess database storage/caching costs at scale; do not upload private documents.

Analytics retention is enforced by this command using the saved retentionDays (default 90). It also removes expired minute-rate-limit rows:

```powershell
npm run cleanup
```

Schedule the command daily in an approved maintenance environment. It deletes expired analytics only; do not point it at a live database until retention/deletion is approved. No scheduler has been provisioned. Orphan image cleanup and audit retention need an operator policy; they are not automatic.

## Deployment preparation (requires your separate approval)

1. Back up the intended Neon database and verify restore capability. Validate the migration on a separate Neon branch. Review MIGRATIONS.md and approve the production change.
2. Commit source/lockfile to your GitHub repository, excluding populated .env files, node_modules, .next and test results. No repository has been published by this task.
3. Configure Vercel for Next.js, Node.js 24, install command npm ci, build command npx prisma generate && npm run build. Use a separate approved migration step; do not run migrations automatically on every build.
4. Set the variables from .env.example in the correct Vercel environment. Set NEXT_PUBLIC_APP_URL to the permanent HTTPS custom-domain origin with no path/trailing slash. Public Firebase variables are build-time values; rebuild after changing them. Use the appropriate Neon application connection URL. For migrations, use the direct Neon endpoint, not a transaction pool.
5. After approval only, run npx prisma migrate deploy against that production endpoint and npm run seed with the intended DATABASE_URL. See the exact migration procedure below. Deploy through the approved Vercel/GitHub workflow; no deployment was performed here.
6. Add the custom domain in Vercel, configure the DNS records it provides, wait for HTTPS, and authorize that hostname in Firebase Authentication. Verify security headers and intended proxy client-IP handling. Public traffic rate limiting assumes your hosting proxy supplies trustworthy x-forwarded-for values.
7. Complete the production smoke tests in TESTING_RESULTS.md. Print/program stands only after the permanent origin and real Google destinations are confirmed.

## NFC writing / QR printing

Use a compatible NFC phone and a trusted NFC writer to store the stand's permanent HTTPS /r/code URL as an NDEF URL record on an NTAG213 sticker. Read it back and test on Android and iPhone. Do not write the direct Google URL. Keep URLs short enough for the tag capacity. Test the QR from both PNG and SVG at the intended print size with the quiet zone intact. The printable layout includes business name, instructions and a high-contrast QR with four-module margin. Confirm multiple phones can scan the actual printed stand. Do not lock a tag until verified. The software generates URLs/QR images; it does not claim to program NFC hardware.

## Security / privacy boundaries

All /api/admin endpoints require a Firebase ID token, server-side revocation check, verified email and the server allowlist. APIs reject unknown fields, invalid URLs, bad request bodies and cross-origin writes. Admin and public rate limits use shared database buckets with keyed hashes of proxy-supplied IP addresses, not raw stored IPs. Event IDs deduplicate retries per stand/type. This reduces accidental duplicates; it cannot prove unique humans or prevent determined analytics manipulation. Business, stand, template and settings mutations write transactional audit entries with the verified administrator email. Review drafts/notes are not persisted. React text rendering prevents HTML injection; uploads exclude SVG and are re-encoded.

Review privacy notice, hosting region, retention/backup handling and applicable Indian DPDP obligations with your organization before launch. Existing loyalty/customer tables are preserved but no new loyalty collection, OTP or rewards collection is enabled. Business Owner access is described below.

## Project files

PROJECT_CONTEXT.md describes architecture, DEVELOPMENT_LOG.md records changes, CHANGED_FILES.md lists source additions/changes, MIGRATIONS.md covers upgrade safety, TESTING_RESULTS.md records evidence, KNOWN_ISSUES.md names remaining boundaries. verification/ contains final test/build/audit evidence and mobile screenshots. The full ZIP excludes installed dependencies, build caches, real environment files and temporary local databases.

## v0.5.0 — Business Owner, staff mentions and customer branding

- Super Admin: /admin/login → Business Owners → assign an email to an existing business. Firebase accounts are created only through this protected action, when needed; there is no public registration UI or automatic access based on email/domain.
- Generate a password setup link only when needed and share it privately with the intended owner. This action does **not** send email automatically. The link is short-lived, not stored/logged, and resets the account password. Owners verify their email using Firebase's verification email at first sign-in. Existing verified accounts can sign in directly.
- Owner sign-in: /owner/login. Forgotten-password and first-login verification use the existing Firebase Email/Password provider. Configure Firebase authorized domains and email templates for your actual application domain. No new authentication provider or API key is needed.
- Owner workspace: Overview, Analytics, My Stands (preview/QR download), Reports (CSV/XLSX/A4 print), Staff and Branding. Every request requires a verified, non-revoked Firebase ID token **and** an active UID/business assignment. Each business selector and report is scoped server-side; business IDs from a browser never grant access.
- Owners edit logo, brand colour and welcome message only. Business name/category, Google destination and stand activation remain Super Admin-controlled. Logo uploads reuse validated, re-encoded PNG/JPEG/WebP handling and the 1 MB limit.
- Staff: add/edit/activate/deactivate up to 100 records; optional role; enable/disable the public question; custom wording or category default. Use staff-approved display names. Inactive staff are hidden and rejected by generation APIs; historical counts remain.
- Mentions count successful generation requests (including regenerations), deduplicated by the analytics event. They are not three mentions per three drafts, published reviews, unique people, staff ratings or review-copy counts. Staff name/role attribution is neutral and editable; no praise is invented. Selected UTC date filters apply to mention counts.
- Customer page: business-first light theme, optional cover/logo, accessible brand-colour buttons, category wording, optional staff choice, editable drafts, existing clipboard/manual fallback and Google workflow. All sentiments can continue to Google. No auto-posting or review gating.
- Apply the additive migration in MIGRATIONS.md **only after live-database approval**. No seed is required for this upgrade. Existing stand codes/URLs, templates, historical events and Google-link confirmations remain unchanged.
- Without the new tables, existing public review pages continue with staff disabled. New owner/admin-owner features return a clear 503 database-update message. This permits a safe code rollout while migration is pending; it does not mean the new features are activated.

### Exact local setup (PowerShell)

Copy .env.example to .env and fill in the existing database/Firebase settings locally. Do not commit environment files. For a new isolated development database, apply all migrations; for an existing database, review migration status first.

```powershell
npm ci
npx prisma generate
npx prisma migrate status
# Only against your approved development/upgrade database:
npx prisma migrate deploy
npm run dev
# Open http://localhost:3000/owner/login or /admin/login
```

Verification (disposable databases; no seed/live credentials required):

```powershell
npm run typecheck
npm test
npm run build
$env:PLAYWRIGHT_CHANNEL = 'chrome'
npm run test:e2e
Remove-Item Env:PLAYWRIGHT_CHANNEL
npm run format:check
```

## v0.6.0 — staff fixes and yearly subscription management

### Owner staff settings

The customer-question DTO and save payload now contain only `staffEnabled` and `staffQuestion`. Database metadata is not sent back as editable form values. Owners can disable selection, leave the question blank for the category default, or save custom wording, including after an existing settings row has been reloaded. Delete staff removes it from the owner/current customer lists and makes it unselectable; a deletion timestamp and inactive state preserve previous mention/event history. Deleted staff cannot be reactivated through the edit endpoint.

### One place for yearly subscriptions

Super Admin → **Subscriptions** lists businesses, active/expiring/expired/not-configured terms, yearly fee, paid/unpaid/partial balance and renewal history. Businesses also have a **Subscription** shortcut. Add a yearly term with start date and INR annual fee, or choose Renew yearly. Term expiry is inclusive and one calendar year; leap dates are tested. Early renewal starts after the latest term; a lapsed renewal starts today. No automatic backdating or payment confirmation occurs. Dates use UTC calendar days. Edit fee/internal notes and record manual UPI, bank, cash or other payments; overpayments are rejected. Void a mistakenly recorded payment without deleting its history. Renewing creates a new term and never overwrites old records.

Expiry is **warning only**, as requested: the owner sees an expiry warning and a read-only Subscription section. NFC/QR pages remain active unless the Super Admin independently deactivates the business/stand. A business without a configured plan is unchanged. No plan, price, payment or subscription is seeded for existing businesses. Owners cannot change fees, term dates, payments or renewal contacts.

### Renewal WhatsApp contact

Business create/edit has **Renewal WhatsApp number** separate from other contact fields. Indian 10-digit numbers use +91; international numbers include the country code. Subscriptions → WhatsApp reminder opens `wa.me` for that configured number with business name, recorded expiry and annual renewal fee. The Super Admin reviews the message and presses Send in WhatsApp. The application never claims it was delivered, never sends automatically, and does not introduce a WhatsApp API service. No tool messages were sent as part of implementation/testing.

### Upgrade commands

No new environment variable or runtime dependency is required. Review `20261117090000_yearly_subscriptions_staff_removal` in MIGRATIONS.md. It must be applied to the approved database **before** serving the v0.6.0 code, because the updated generated client expects the added columns.

```powershell
npm ci
npx prisma generate
npx prisma migrate status
# Approved database only; exactly the reviewed migration should be pending:
npx prisma migrate deploy
npm run build
npm run dev
```

No seed/reset/db-push/cleanup is needed for this upgrade. Existing businesses, stand codes, templates, settings, owner assignments and events are preserved. Refresh the browser after deployment to load the fixed staff form.

## v0.7.0 — Business outlets (2026-11-22)

Implemented and locally verified. The user approved the live outlet migration and deployment; see release completion notes below.

- Super Admin: Outlets navigation, select business, create/edit/deactivate outlets, assign staff and stand defaults. Owner: Outlets in the assigned business workspace with the same scoped management.
- Customer chooses one outlet or General. All outlets use the existing business Google Review URL; no separate listing or link is created. Existing stand codes and QR URLs stay unchanged. A stand can preselect an active outlet, and the customer can change it.
- Outlet category controls experience options (including Cafe, Bar and Thali); only that outlet's active, undeleted staff are shown when business staff selection is enabled. General staff appear under General. Each staff member currently has one outlet assignment.
- Drafts identify the selected outlet and only use customer-supplied experience and sentiment. Category-specific recorded templates are preferred; Cafe/Bar/Thali fall back to existing active General templates when none exist. No fabricated positive claims. Changing outlet clears generated drafts, selected aspects and staff; the customer's own notes remain.
- Outlet activity table supports Today / Last 7 / Last 30 / This Month in UTC. Counts include generations (with regenerations), copies, outbound Google clicks and attributable page visits. Historical events and visits before outlet selection remain General; these are event counts, not unique customers or published reviews. Existing reports retain their overall totals. Outlet CSV/XLSX exports and multiple staff outlet assignments are not included in this release.
- Normal builds do not apply migrations. No live seeding or external messages were performed. No new dependencies or environment settings.

### Migration order

Back up the intended database. Review prisma/migrations/20261122090000_business_outlets/migration.sql. It creates Outlet and adds nullable outletId to Stand, StaffMember and AnalyticsEvent, with foreign keys and indexes. It does not update/delete existing rows or backfill historical outlet attribution. Apply migration before running the new application.

PowerShell in the extracted project, with development .env configured:

```powershell
npm ci
npx prisma validate
npx prisma generate
npx prisma migrate status
npx prisma migrate deploy
npm run typecheck
npm test
npm run build
npm run dev
```

Do not run migration commands against the live database until approved. Seeding is optional for a fresh development database (npm run seed); no live seed is required because existing General templates supply fallback wording.

## v0.8.0 — Editable packages and a simpler review page (2026-12-06)

Status: the user approved the additive plan migration and publication. Live completion checks are recorded below. Hosting remains Vercel, the database remains Neon PostgreSQL, Firebase authentication remains in place, and uploaded images still use MediaAsset in the existing database. No hosting/storage conversion or live data mutation occurred during implementation.

### Editable plans

Super Admin > Plans supports creation, editing, archiving and business assignment. Editable fields: name, description, first-year INR price, renewal INR price, included Arvik Smart Review Standalone count, included outlet count, feature text and availability for new assignments. Businesses > Create/Edit also includes a plan selector; business lists and Subscriptions show the assigned plan. Owners see latest linked plan details in Subscription on refresh/reopening the section.

A package is linked by Business.planId: changing its displayed details updates every assigned business without copying stale values. New yearly terms default to the latest server-side plan rate (first ever term uses first-year price; later terms use renewal price). Super Admin can uncheck plan pricing and record a custom agreed fee. Existing term amounts, payments and expiry dates are not rewritten by a plan edit. Renewal WhatsApp composer uses the latest linked renewal price; no message is automatically sent. Archiving preserves existing assignments/history and blocks new assignments/automatic plan-priced renewals; manual custom billing remains available.

Initial catalog only (all fully editable): Starter INR 2,999 / renewal 2,499, 2 stands and 1 outlet; Business INR 4,999 / renewal 3,499, 4 stands and 3 outlets; Hotel / Multi-Outlet INR 7,999 / renewal 4,999, 7 stands and 7 outlets. Existing businesses are NOT automatically assigned or billed. Counts and listed features are commercial inclusions, not new automatic quotas or feature gates. Physical stands are not created/removed by editing a plan. Taxes, shipping and replacement terms belong in the quotation.

### Customer review journey

Two screens: experience options (outlet, sentiment, optional staff and own words), then one freely editable draft with another-draft action, copy-and-open-Google and clear paste/rating/submit instructions. The backend suggestion contract remains unchanged; the UI displays one detailed draft so selected experiences/notes are retained. Customer can write manually or open Google directly for any sentiment. Multiple outlets show a selector; a sole active outlet is selected automatically. Counter stand defaults remain supported. Changing outlet clears generated draft/aspects/staff; own notes remain.

Centered business logo/initial: 136px desktop, 116px mobile, with business-colour accents and contrast-aware text. The large bold welcome paragraph is now normal readable body text; the longer description is in an About disclosure. Optional cover is preserved; Arvik branding is compact in the footer. A missing uploaded logo continues to show a business initial. Screenshots use isolated preview data; they do not change the live Neelam business. Copy failure preserves the draft and manual fallback. Events remain deduplicated and Google outbound clicks are not published reviews.

### Migration and setup

Review prisma/migrations/20261206090000_editable_plans/migration.sql. It adds SubscriptionPlan, a nullable indexed Business.planId relationship, and the three catalog rows above. It does not update/delete existing businesses, stands, analytics, staff, images, subscription periods or payments. No new environment variables or runtime dependencies.

For a fresh local setup in VS Code with Node.js 24 (configure .env.example values in .env first):

```powershell
npm ci
npx prisma validate
npx prisma generate
npx prisma migrate status
npx prisma migrate deploy
npm run typecheck
npm test
npm run build
npm run dev
```

For an existing deployment: back up the intended database; get approval; apply the reviewed migration before deploying v0.8.0, because the generated client includes Business.planId. Do not run migrate reset, db push or a general seed on live data. If the app rollout fails, restore the previous application deployment while leaving this compatible additive schema in place; do not delete package/history rows as a rollback.

## v0.8.1 logo save correction

Existing-business owner/admin image uploads now save the image reference immediately in the same transaction as the asset. New-business uploads explicitly require saving the new business. Old uploaded-but-unlinked logos need one re-upload; no unrelated asset is guessed. Public descriptions are visible directly, without an About toggle. No new migration, hosting change or storage service.
