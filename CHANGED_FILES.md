# Changed files - v0.4.1 startup repair

Compared with the complete Task 5 v0.4.0 ZIP. All earlier modules are included; no source files were removed.

## Added

- `lib/api-response.ts`
- `scripts/run-next.mjs`
- `STARTUP_FIX.md`
- `tests/api-response.test.ts`

## Changed

- `app/r/[code]/page.tsx`
- `components/admin.tsx`
- `components/reports.tsx`
- `DEVELOPMENT_LOG.md`
- `KNOWN_ISSUES.md`
- `package-lock.json`
- `package.json`
- `PROJECT_CONTEXT.md`
- `README.md`
- `TESTING_RESULTS.md`
- `tests/browser/review.spec.ts`
- `tests/fixtures/analytics-entry.tsx`

No schema, migration, authentication, event writer, template engine or copy/Google navigation logic changes. Current verification is under verification/startup-fix/. Prior Task 5 evidence is retained.

## v0.5.0 additions and updates

- Added `app/owner`, `app/api/owner/*`, `app/admin/owners`, `app/api/admin/owners/*`, owner dashboard/login/access-manager components, `lib/business-access.ts`, `lib/experience.ts`, shared upload/export handlers, four-table additive migration and owner integration/browser fixtures.
- Updated Prisma schema, customer review page/public APIs, analytics server/model/workspace/export scope, Super Admin navigation/login label, home login links, event attribution, error handling, retention maintenance, version metadata and documentation.
- Existing template engine, stable stand codes, Google destination validation, Firebase Super Admin allowlist, QR generation and recorded historical analytics remain in place. No new runtime dependency or analytics service introduced.

## v0.6.0 changed files

- Added admin Subscriptions page/manager and subscription/payment endpoints; owner Subscription API/view/expiry warning; shared server summary and pure date/currency/WhatsApp helpers.
- Fixed owner settings DTO/client allowlist; added scoped staff soft-delete action and hidden/deleted exclusions.
- Added Business renewal contact, create/edit label, subscription shortcut and navigation; switched platform home/service description to yearly subscription wording.
- Added two-table/two-column additive migration; extended API/browser regressions and documentation. No runtime dependency or external paid messaging/payment service added.

## v0.7.0

Added Outlet schema/migration, lib/outlet-model.ts and lib/outlets.ts, admin/owner outlet APIs, components/outlets.tsx and /admin/outlets. Updated admin/owner navigation, public lookup/suggestions/events/customer UI, event attribution, category options and staff filtering. Stand reassignment clears obsolete default outlet. Extended isolated integration/browser fixtures/tests; updated version, project context, development log, setup/migration and validation documentation. No runtime dependencies or environment variables added.

## v0.8.0

New: app/admin/plans/page.tsx, app/api/admin/plans/route.ts, components/plans.tsx, lib/plan-model.ts, app/review-refinement.css and prisma/migrations/20261206090000_editable_plans/migration.sql. Updated Business relation, business create/edit/list UI/API, subscriptions and owner plan display, customer review page and layout stylesheet imports. Updated relevant isolated test fixtures, browser/API regressions, version, setup/migration/context/development/verification documentation.

## v0.8.1

Updated lib/image-upload.ts, protected admin/owner upload routes, admin/owner upload UI notices and persistence targeting, public description markup/CSS, upload integration/browser regression coverage, version and release/context documentation. No schema change.

## v0.10.0 changes

Added randomized server-side composition and GeneratedReviewDraft unique fingerprint reservations with idempotent retries; expanded menu-specific editable Neelam template pack; optional outlet-specific dish/drink/service selector; aggregated public topic lookup and selected-topic phrase queries. Added additive Prisma migration, uniqueness/concurrency tests and customer browser checks. See REVIEW_VARIETY_GUIDE.md and MIGRATIONS.md. Live activation approved and applied on 10 December 2026.
