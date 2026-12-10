# Development Log

## 2026-11-11

- Created initial Next.js 16/Tailwind 4 scaffold.
- Added preliminary Prisma models for businesses, stands, customers, loyalty, transactions, redemptions, review phrases, analytics.
- Added environment example, safety notes and project context.
- Known issues: no implemented APIs/auth/OTP/consent UI; no tests/build run; database migration not executed.
- Next: install dependencies, validate schema, implement verified owner-only auth and business CRUD before customer data collection.

## Phase 1 implementation

- Added Firebase client sign-in and Firebase Admin ID token verification with verified-email ADMIN_EMAILS allowlist.
- Added protected business list/create/update APIs; slug uniqueness, Google HTTPS URL validation and no hard deletion.
- Added responsive owner dashboard, business form, status controls and counts.
- Added shared Prisma client, Firebase helpers, web Firebase environment examples and alias paths.
- Customer-facing flows and OTP are not implemented. Do not enter production customer data until security and deployment verification.

## 2026-11-12 · Phase 2

- Added owner-protected NFC stand list/create/activation APIs and management screen.
- Added public stand lookup and customer-facing editable English review suggestions.
- Added anonymous aggregate copy and Google-click events; removed verbose owner auth debug log.
- No Prisma schema changes or migrations; no database reset.
- Environment secrets excluded from distributable ZIP; restore locally from existing configuration.
- Known limitations: QR artwork, OTP, loyalty, and rate limiting not implemented. Google review submission cannot be verified.

## 2026-11-12 — Complete implementation extension

- Inspected the original ZIP, package lock, schema/init migration, Firebase client/Admin authorization, business/stand CRUD, public routes and prior documentation before implementation. Preserved the stack, original migration, permanent stand codes and optional loyalty entities.
- Added business contact/address/branding fields, verified-link activation workflow, sanitized drag/drop uploads, business/stand editing and search/status/pagination, guarded deletion and reassignment.
- Added 11 category groups, 99 idempotent active-template starter phrases, sentiment-aware experience drafts, regeneration, full editing, one-click copy/continue and manual failure fallback.
- Added PNG/SVG QR downloads, printable stand layout and truthful NTAG213 writing instructions.
- Added distributed rate buckets, bounded bodies, origin validation, URL allowlisting, safe errors, headers, transactional business/stand audit entries, event deduplication, activity timestamps, date-filtered real analytics/charts/reports and settings/retention cleanup.
- Created an additive migration from the original schema without connecting to a live database. Tested preservation of a legacy business and permanent stand code in disposable PostgreSQL/PGlite.
- Found and corrected Zod default application during partial updates; patches now mutate only explicitly supplied keys. Added regression assertions so editing branding cannot silently deactivate a business or re-enable a template.
- Investigated 15 original audit findings. Added explicit grpc-js 1.14.7, deepmerge-ts 8.0.2 and uuid 11.1.1 overrides rather than forcing Firebase/Prisma major changes. Current npm audit reports zero findings. Prisma generation/migration diff/build and used Firebase Admin initialization paths pass; unused Firestore/Storage APIs are not claimed tested.
- Added disposable unit/API integration tests and production-server browser tests. Initial browser attempt could not spawn downloaded Chromium; installed Chrome works through PLAYWRIGHT_CHANNEL=chrome. Test fixtures intercept Google navigation and never post reviews.
- Replaced outdated setup documentation, retained this historical log, added migration/backfill instructions, verification evidence and known launch checks. Complete source package excludes dependencies, builds, secrets and temporary data.
- Live Neon/Firebase/Google listing/NFC/Vercel verification remains outstanding. No deployment or live database action was performed.

- Final audit extension records verified administrator emails for transactional business, stand, template and settings changes. Final checks: 18 unit/integration tests and three Chrome browser tests pass, build/typecheck/Prisma checks pass, audit zero.

## 2026-11-12 - Task 5: premium dashboard and reports, v0.4.0

- Inspected the existing complete project, event schema/writer/deduplication, auth and APIs before changing analytics. Scoped work to requested Task 5; attached Tasks 1-4 are reference context.
- Replaced mixed inventory cards and aggregate-all-events bars with ten explained KPIs, separate inventory/activity scopes, labelled visits/clicks trends, independent-event funnel, rankings, business visit distribution and recent-event timeline.
- Added UTC Today/7-day/30-day/month/custom presets, business/stand/interval filters, explicit pending/applied states, request ordering guard, skeletons, retry and empty states.
- Added dedicated Reports navigation/page and six report tabs. Template usage is clearly unavailable rather than fabricated. Tables support search, sort, pagination, ratios, filtered summary and generation metadata.
- Added owner-only CSV and genuine XLSX exports with all matching rows, safe formula-like strings, metadata, numeric percentages, summary and definitions sheets. Added A4 landscape browser Print / Save PDF with repeated headings and page numbers; rendered all three test-report pages and inspected them. Fixed dark-mode PDF margins and scoped named report pages to preserve QR printing.
- Added a non-destructive date/type index migration, left unapplied to live Neon. Existing data, migrations, deduplication writer, NFC codes, templates and customer review flows remain intact. Aggregate queries run in one repeatable-read transaction and use grouped SQL plus linear entity maps.
- Added independent ExcelJS parsing (test-only), SQL/date/ratio/export tests, responsive report component browser harness outside app/, and retained original review flow browser tests. fflate is the only added production dependency.
- Updated project context, operator/setup/migration notes, known limits, verification report and complete-project ZIP delivery. No live migration, deployment or external analytics service was used.

## 2026-11-13 - v0.4.1 startup / API response repair

- Read supplied npm/Prisma/Next terminal output and screenshots. Migration deploy had succeeded; the import-time Prisma Client initialization failure caused API 500 responses before normal handlers, with secondary JSON parsing errors in the UI.
- Generated Prisma Client 6.19.3 in the user's named Downloads project and verified constructor-only initialization without queries. Did not modify environment files, schema or live data, rerun migrations, or deploy.
- Added an explicit Prisma-before-Next main entry point for dev/build and initialization validation for start, avoiding reliance on dependency install lifecycle scripts.
- Added safe shared API object reading for admin requests, uploads/export errors and public lookup/generation; preserved actionable JSON validation errors and editable review text on failure.
- Updated the seven local runtime files only after comparing them with the delivered Task 5 ZIP. Saved original source copies under work/startup-fix-local-backup.
- Passed 31 unit/integration tests and nine Chrome browser tests. A clean npm ci --ignore-scripts reproduced a missing client; the fixed entry point generated it and started successfully without real environment files or a live database. Production build and TypeScript checks passed.
- Supplied STARTUP_FIX.md and a complete corrected project ZIP. User must restart the already running dev server; no new migration is required.

## 2026-11-16 — v0.5.0 implementation

- Implemented Business Owner access management, assignment/revocation, login/password recovery/email verification, tenant-scoped analytics/reports/QR and owner workspace.
- Added optional category-aware staff configuration, public staff selection, neutral editable name attribution and deduplicated staff-generation counts.
- Redesigned customer page with business-first light branding, contrast-aware buttons and preserved Google/clipboard/error/privacy flows.
- Shared hardened upload/export implementations between separately authorized admin/owner endpoints. Added transaction audit entries for assignments, staff and owner branding/settings changes; setup links are never persisted/logged.
- Added four-table additive migration, pending explicit live-database approval. Isolated migration/integration checks passed; no seed/backfill or real client accounts were created.
- Added real-API/isolated-database browser fixture for owner UI; Firebase provider mocked in fixture only. Production build and initial 40 unit/integration checks passed. Final browser and verification results recorded in TESTING_RESULTS.md.

## v0.5.0 approved production rollout — 2026-11-16

- User explicitly approved the four-table additive live migration and deployment.
- Published application commit `0e6a9d9a80754b955a0082afe1c5933a1095b396` to the existing GitHub main branch; Vercel production deployment `dpl_EJkEUrg2ytrPaAncJGfEwtKfBs2j` reached READY at `https://arvik-smart-reviews.vercel.app`.
- Production preflight matched the configured Firebase project, verified all three previous migration checksums, and confirmed exactly the approved migration was pending. Created a local, gitignored preservation backup of existing business/stand/template/event rows. Credentials and backup data are excluded from deliverables.
- Applied `20261116090000_business_owner_experience` with Prisma migrate deploy against the existing direct Neon endpoint. All four migrations are recorded complete.
- Before/after comparison verified every original row unchanged: 1 business, 1 stand, 99 templates and 24 analytics events. New tables start empty; no test owner/staff/client records, seed, cleanup, backfill or fake review events were inserted.
- Live Chrome smoke checks passed: both login screens, anonymous owner redirect, protected API 401 responses, existing active stand lookup, business-branded mobile/desktop rendering and no browser exceptions/overflow. Production PAGE_VIEW/event requests were intercepted during browser smoke tests to avoid contaminating analytics. No generation/copy/Google-click event was submitted in production.
- Onboarding remains an operational step: Super Admin assigns a real owner under Business Owners; privately delivers a setup link if needed; owner verifies email and adds real staff/enables the question. No live password reset or verification email was sent during deployment verification.

## 2026-11-17 — v0.6.0 implementation

- Reproduced staff-settings resave error from metadata entering strict schema; fixed response DTO and explicit form/save allowlist. Added regression for existing saved settings, disabled selection, blank defaults and custom question.
- Added history-preserving staff Delete endpoint/action and scoped deleted-row exclusions.
- Added yearly Subscription workspace/admin APIs, appended term history, manual payment/void ledger, balance/status calculations and owner read-only status/expiry warning. Public page policy explicitly warning-only per user choice.
- Added Renewal WhatsApp field to business create/edit, Business→Subscription shortcut and manual WhatsApp reminder composer. No message is sent automatically or marked delivered.
- Added/reviewed additive migration and isolated tests. 45 unit/integration checks and 14 browser tests passed; production build passed. No live schema/records were changed during these implementation checks.

### Approved migration execution — 2026-11-17

- Compared the existing Firebase project/Neon target and all four historical migration checksums; confirmed exactly the v0.6.0 migration pending.
- Created a local gitignored preservation backup of business/stand/template/event/owner/config/staff/mention rows; applied only the approved migration.
- Verified all original field values unchanged: 1 / 1 / 99 / 49 / 1 / 1 / 1 / 3 rows respectively. Added column defaults correct; subscription/payment tables empty. No live message, payment, plan or staff deletion was made during verification.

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

### Approved outlet release operations

Recovered Git push access by selecting the saved GitHub username. Production migration used the existing Vercel production environment, without exporting credentials. Recovered an encrypted preservation backup locally (kept outside Git and ZIP). Original mixed LF/CRLF migration hashes were checked against unchanged Windows originals. A pre-migration deployment was briefly assigned because vercel.json overrode the deployment build override; the prior working production release was immediately restored. The guarded migration applied, then post-DDL cached-plan verification was retried with a fresh connection and backup fingerprints. One-time migration scripts, public encryption key and fingerprints were removed from final source; normal npm run build behavior restored.

### v0.7.0 live completion (approved 2026-11-22)

Migration 20261122090000_business_outlets is applied. Fresh-connection verification against the recovered encrypted backup passed: Business 1, Stand 1, ReviewPhrase 99, AnalyticsEvent 62, BusinessOwner 1, BusinessExperience 1, StaffMember 1 and StaffMention 4 preserved. Existing billing/loyalty/customer tables were also checked (empty at snapshot). Stand lastActivity/updatedAt are excluded from immutable-field fingerprints because customer traffic can legitimately update them. No outlets or assignments were fabricated or seeded; historical outlet IDs remain null.

Live smoke checks passed: both login pages, anonymous API rejection including admin/owner outlet APIs, owner login redirect, existing public stand with new outlet payload, mobile/desktop branding, no browser exceptions or mobile overflow. Smoke event POSTs were intercepted to avoid fake production analytics. Authenticated mutations were verified in isolated tests, not by impersonating live users. Actual account onboarding and physical NFC hardware remain customer acceptance checks. Normal build restored; future migrations still require separate approval.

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

### v0.8.0 approved live release — 2026-12-06

User authorized publication and the described plan migration. Applied 20261206090000_editable_plans through the existing Vercel production connection after migration-history verification and an encrypted preservation backup. Recovered and verified the backup locally; backup files, keys and credentials are excluded from Git/ZIP. Original records/fields preserved: Business 2, Outlet 2, Stand 2, ReviewPhrase 99, AnalyticsEvent 99, BusinessOwner 1, BusinessExperience 1, StaffMember 1, StaffMention 5, SubscriptionPeriod 0, SubscriptionPayment 0, Customer 0, LoyaltyProgram 0, StampTransaction 0, RewardRedemption 0. The three editable catalog plans are present with 2/4/7 stands; existing businesses remain unassigned until Super Admin chooses a plan. No existing subscription/payment amounts, NFC codes, historical analytics or image records were changed.

Live checks passed on both existing active business stands: two-step UI and centered larger logo, manual writing path, mobile/desktop layout, login pages, anonymous owner redirect, and protected API 401 including Plans. Smoke event requests were intercepted to avoid fake production analytics; no draft generation, copy, Google click, email or WhatsApp message was sent. Authenticated plan/assignment/billing mutations were verified in isolated tests rather than by impersonating a live user.

Removed the one-time upgrade runner and public encryption key from final source; restored normal npm run build. Hosting remains Vercel, database Neon PostgreSQL, images in existing MediaAsset, Firebase auth unchanged. Future schema changes still require separate approval.

## v0.8.1 — Persistent logo uploads and visible description (2026-12-06)

The live Neelam public payload was inspected and its logo/coverImage references were empty; the page was correctly showing its initial fallback rather than failing to load an existing image. Previous uploads created MediaAsset records and required a separate business/branding save to attach them. No unassociated old image was guessed or attached to a business.

Owner logo upload now atomically creates the normalized WebP asset, saves the assigned business logo reference and adds an audit entry. Existing-business Super Admin logo/cover uploads do the same using a validated businessId and logo/coverImage target. Failed/missing targets roll back the asset creation. New-business uploads still require creating/saving the business and explicitly say so. UI notices distinguish an uploaded draft from an applied image. Owner colour/welcome changes still use Save branding. No schema, hosting, image-provider or authentication change. Existing unlinked logos need one re-upload through the corrected form.

Public business description is now always visible beneath the welcome message; no About dropdown or summary toggle. Two-step review, plan/billing features, stand codes and historical analytics remain intact.

## v0.8.2 — Larger logo input (2026-12-06)

Raised decoded input limit from 20 to 40 megapixels. The supplied Neelam 4500 x 4500 PNG is 20.25 megapixels and was rejected by the old limit despite being only 511,525 bytes. Verified the actual file now normalizes to 1200 x 1200 WebP (59,606 bytes). Retained the 1 MB file limit, format validation, resize bounds, authentication and atomic business image save. No database migration. Regression test uploads a 4500 x 4500 PNG through the authenticated API and checks the served output dimensions. Live authenticated upload has not been verified because computer control could not establish the browser URL.

## v0.9.0 — Outlet-specific review topics and editable templates (2026-12-06)

Researched the official Neelam hotel site and all six brand microsites, including food and bar menus. Added seven distinct experience profiles: Boutique Hotel, Quadro business lounge, Rohini banquet/Cinema Club, Pablo Escobar dining/bar, Thali De Taali, KAFFA sky cafe and JusJaas. Existing broad-category Neelam outlets resolve their recognised names to the correct topics without changing NFC codes or Google destination. Other businesses retain their configured category. Customers may select up to six topics; changing outlet clears the prior topic, staff and draft state.

Super Admin Review Templates now supports shared category, general business and individual outlet scopes; custom active topic tags appear only on matching public experiences. Business/outlet filters, search, editing, activation and deletion use existing Firebase Super Admin authentication. Specific topic wording overrides wildcard wording within a scope, and scoped wording overrides shared category wording; disabled matching pools are not silently replaced. Existing indexed ReviewPhrase storage supports namespaced scope keys without schema migration or historical-row rewrites.

Added an idempotent Neelam experience pack: creates missing recognised outlets and 300 editable phrases on a clean pack; preserves existing names, inactive states, custom matching topic/sentiment phrases, staff assignments, stand codes and historical data. Ambiguous duplicate brands or exceeding 50 outlets stops the transaction. The only website-derived facts used in drafts are topics the customer chooses; sentiment comes from that customer. No published-review or star-rating claims. See OUTLET_REVIEW_GUIDE.md for source URLs, the topic mapping and administrator instructions.

### v0.9.0 live configuration verified

Published the tested application, then applied the requested Neelam hotel configuration through a temporary production-only build runner. Exactly one Boutique Hotel outlet and 300 scoped phrases were created; six existing outlet names/IDs, inactive states and assignments were retained while their categories became the researched specialised profiles. Preservation checks passed for the existing business record, both permanent stand codes and assignments, one existing staff member, all 99 historical templates and analytics (concurrent real events remain permitted). The existing Google Review destination is unchanged. No schema migration or provider change. Removed the one-time runner and restored normal npm run build in final source, so future builds do not repeat data writes.

## Custom reviews subdomain — 2026-12-07

Configured reviews.arvikdigital.in for the existing Arvik Smart Reviews Vercel project in vikramhchoudhary29-3054s-projects. Added only the reviews CNAME at GoDaddy, preserving the main/www/cm/email records and nameservers. Updated production NEXT_PUBLIC_APP_URL, appended this owned domain to Firebase nfc-cards-3ab28 authorizedDomains with all previous entries retained, and deployed. HTTPS certificate validation and new-domain pages work. Old vercel.app aliases remain active for existing NFC/QR codes. Removed temporary setup runner and restored normal builds. No database migration or database record changes. See VERCEL_DEPLOYMENT.md.

## v0.10.0 — Fresh review drafts and researched menu choices (2026-12-10)

Root cause: every new browser session sent variation=0 and each hotel topic had only two stock phrase choices. Generation now chooses its recipe from server-side cryptographic randomness and reserves the normalized full draft fingerprint in the database before returning it. The business-wide unique index prevents exact/case/whitespace/punctuation-equivalent generated repeats across stands, sessions and server instances. Retrying the same event returns the same draft without adding analytics; changed request data or changed template content requires a new generation. The API returns one complete editable draft, retaining every chosen topic and verbatim own words.

Added GeneratedReviewDraft as an additive, approval-gated migration. Only hashes, a recipe seed, stand/business IDs, random event ID and timestamp are stored; no raw review/notes or customer identity. A finite phrase bank is not advertised as unlimited semantic uniqueness: after bounded attempts, failure returns 409 and asks for own words instead of recycling an old draft. Manually edited text and Google-published reviews are not controlled. Fingerprint coverage begins at activation.

Rechecked the official hotel brand sites and menus on 10 December. Added optional dish/drink/service selection within the existing two-step page, including named thalis, coffees, mastanis and Pablo dishes. The six-topic limit includes that selection; outlet changes clear it. Drafts mention only selected dishes/topics, selected sentiment and optional selected staff. No unselected ingredient, refill, rating or staff action is invented. Template editor suggests researched menu topics; administrator custom wording remains editable and scoped. Public topic lookup now aggregates active tags rather than loading thousands of phrase texts, and generation loads only the selected tags/wildcards.

The enhanced pack adds absent opinion phrases for all base/menu topics, preserves existing edits and disabled pools, and is idempotent. Existing Google destinations, permanent NFC codes, branding, plans, subscriptions and analytics are preserved. Live migration and template refresh were explicitly approved and applied on 10 December 2026; see the activation record below.

10 December 2026: Following explicit user approval, applied the additive unique-draft migration and enhanced Neelam pack in the existing production environment. Preservation checks passed for original records and 399 templates; 10,919 phrases added, seven outlets preserved; pack idempotency verified. Full encrypted snapshot recovered locally and hash verified; migration runner removed and normal build restored. Verified live lookup/menus/logo/Google target, 401 protection and mobile layout without creating test production analytics. Automated suite 63/63; 25 browser scenarios passed across full and targeted runs; build/typecheck passed.
