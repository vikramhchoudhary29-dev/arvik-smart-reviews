# Database migration instructions

## Current release: v0.10.0 — 10 December 2026

Live migration approval is required before activating this release. The new reviewed SQL file is prisma/migrations/20261210090000_unique_review_drafts/migration.sql. It adds only GeneratedReviewDraft, its two foreign keys and three indexes. Existing business, outlet, stand, staff, template, subscription and analytics records are not rewritten or deleted. The table stores a SHA-256 draft fingerprint, input digest, server seed and random request identifier; it stores no raw review, customer notes, email or device fingerprint.

After approval and a restorable backup of the intended database:

```powershell
npm ci
# Configure DATABASE_URL locally for the approved target, without sharing credentials.
npx prisma migrate status
npx prisma migrate deploy
npm run build
npm start
```

For an existing live deployment, verify that only the reviewed pending migration will apply before running migrate deploy. Do not run migrate reset, db push or the general seed. Apply the additive table before deploying the new API; if the table is absent, generation returns a database-update error rather than silently issuing unchecked duplicates.

The approved Neelam menu/wording refresh inserts absent phrases while preserving existing text and active states. Fully disabled topic/sentiment pools remain disabled. Reapplying the pack is idempotent. No other business receives Neelam menu choices.

Keep GeneratedReviewDraft in backups and do not purge its fingerprints if you need continuing non-repetition. Uniqueness starts at activation; historical review text was not stored and cannot be backfilled. Restoring or clearing the ledger resets that history. On an application rollback, leave the additive table intact. Customer edits and externally published reviews remain outside generated-draft uniqueness.

## Archived migration notes from earlier releases

The notes below are retained as history. The current-release instructions above take precedence; old general-seed commands are not instructions to reseed an existing live database.

No live database was accessed or modified for this delivery. Do not reset databases or delete migration history. Prisma remains pinned to 6.19.3.

## Before approval

Review prisma/migrations/20261112090000_complete_reviews/migration.sql and the actual target migration history. Take a restorable backup. Test on an isolated Neon branch first. The supplied original init migration must already be present in the target history; if the database was created with db push or has drift, inspect and reconcile its baseline manually rather than blindly resolving migrations. Do not mark an unapplied migration as applied.

The incremental migration is additive except for changing the default status for **new** Business rows to INACTIVE. Existing business statuses, IDs, codes, relationships, loyalty records and analytics remain intact. Added fields use safe defaults or nullable values. No tables or columns are dropped. PostgreSQL 12+ is required for adding the two enum variants in this migration; Neon satisfies this requirement.

## Approved migration commands (PowerShell)

From the extracted project directory, with Node.js 24 and the reviewed .env configuration:

```powershell
npm ci
npx prisma generate
# Assign only the APPROVED target's DIRECT Neon endpoint; never paste it into chat.
$env:DATABASE_URL = 'postgresql://USER:PASSWORD@DIRECT_HOST/DB?sslmode=require'
npx prisma migrate status
npx prisma migrate deploy
npm run seed
npx prisma migrate status
Remove-Item Env:DATABASE_URL
```

Replace the placeholder endpoint locally. The explicit shell value overrides .env. Removing it restores the .env/application URL for later commands. Stop immediately if migrate deploy reports an error; inspect the migration state and database before retrying. Do not use migrate reset, db push or automatic destructive recovery. No production commands above have been run by this task.

The seed inserts 99 stable-ID starter phrases only when absent. It never overwrites existing phrase edits or active states. It does not create fake client businesses or stands.

## Required existing-data review / backfill

1. Existing Business rows have category=general, empty contact/branding fields and linkTestedAt=NULL. Existing stand URLs/codes remain identical, but public lookup now requires confirmation. Plan this transition so administrators can re-certify businesses before public use.
2. In the admin business editor, set the correct category and branding, open the stored Google link and verify the right business review form, then check the explicit confirmation and save. Ordinary Maps listing URLs must be replaced with a supported review-form URL. Do not bulk-mark untested links as confirmed.
3. Existing ReviewPhrase rows default to sentiment=neutral. Review any old positive-only or fabricated phrases and classify, edit or disable them before enabling public use. Category keys are hotel, restaurant, optical, jewellery, salon, clinic, retail, automobile, education, professional and general. Resorts/cafes/spas use their corresponding shared category.
4. Existing Stand rows default to type=NFC_QR and location empty; set their actual type/location. The new updatedAt initially reflects migration time. lastActivity remains NULL until a new interaction. Historical rows retain their original timestamps.
5. Existing events have dedupKey=NULL and are preserved. New events use unique stand/type/event-ID keys. Old duplicate data is not silently removed. New indexes support business and stand date reports.
6. Verify the public URL, Google destination, event totals and QR for one business before rolling out the remainder. Migration SQL was tested on disposable PGlite/PostgreSQL, not on your live Neon instance.

## Rollback / recovery

Prefer a forward corrective migration. Do not remove migration rows or drop new tables to simulate rollback. If an approved migration fails, use its Prisma error and database state to plan repair with the database administrator. Restore the verified backup/Neon branch if necessary under your own approved recovery process. Preserve the original ZIP and deployment artifact before upgrading. Once the new public API is in use, reverting old code can reintroduce unsafe URL validation and remove confirmation checks; evaluate that behavior explicitly.

## Task 5 / v0.4.0 index-only upgrade from v0.3.0

The only new migration for Task 5 is 20261112170000_analytics_time_index. It creates AnalyticsEvent_createdAt_type_idx on (createdAt,type) to support platform-wide date-range scans. It contains no DROP, DELETE, UPDATE or data backfill. Business/stand IDs, codes, template records, stored review URLs and existing link confirmations are not changed. No re-confirmation is needed when upgrading an already configured v0.3.0 installation.

Review the SQL, test it on an isolated Neon branch, back up and obtain approval before applying to live Neon. Use the same approved direct-endpoint migrate status / migrate deploy procedure above. The standard CREATE INDEX can temporarily block writes and consumes index storage on large tables; plan the approved migration window based on the real table size. No live query plan/load test or production index build was performed here. Local tests apply all three migration files to disposable PostgreSQL/PGlite instances.

## v0.5.0 — additive Business Owner and staff migration

Migration: `prisma/migrations/20261116090000_business_owner_experience/migration.sql`.

Adds **only four new tables** and their indexes/foreign keys: BusinessOwner (Firebase UID/business assignments), BusinessExperience (optional staff-question settings), StaffMember (display names/roles/status) and StaffMention (deduplicated generation attribution). No existing columns are changed. No DROP, DELETE, UPDATE or data backfill is included. No owner account, staff entry or fake analytics is seeded. Staff starts disabled by default.

Reviewed and exercised on disposable PostgreSQL/PGlite by owner integration tests, including legacy code preservation and migration-pending public fallback. Live execution requires explicit user approval and an existing backup/recovery point. Do not reset the database or run `db push`. Do not re-run old initialisation SQL manually.

```powershell
# Configure DATABASE_URL locally to the APPROVED target; never paste it into chat.
npx prisma migrate status
# Confirm that only 20261116090000_business_owner_experience is pending.
npx prisma migrate deploy
npx prisma migrate status
```

Stop if older migrations are pending, Prisma reports drift/failed migrations, or the target is not the intended database. Resolve the actual state before continuing. No seed command is required. The app does not auto-run migrations during build/deploy. Do not include `.env*`, `.vercel` or database backups in ZIPs.

After migration: sign in as Super Admin → Business Owners → grant access → privately deliver a setup link if needed. Owner verifies email and signs in → Staff → add real staff and enable selection. Test one existing NFC URL, including critical feedback and manual clipboard fallback. Do not create fake client data to test production.

Code is backward compatible with the previous schema for existing public review pages: missing new config tables disable staff selection; new feature routes show 503. Roll back application code if needed without dropping the new tables or deleting historical mentions. Cleanup applies the configured event-retention window to staff mentions too; it is an explicit maintenance command, never run as part of this upgrade.

### Production activation — 2026-11-16

The user approved and the task applied `20261116090000_business_owner_experience` to the existing production Neon database. All four migrations are complete. Existing business, stand/code, template and event rows were compared before/after and are unchanged. Do not re-run initialisation SQL or seed for this upgrade. The four new tables start empty; assign a real owner through the Super Admin UI to begin onboarding.

## v0.6.0 migration — yearly subscriptions and staff deletion

Review `prisma/migrations/20261117090000_yearly_subscriptions_staff_removal/migration.sql`.

- Adds `Business.renewalWhatsapp` (empty string default) and nullable `StaffMember.deletedAt` (null for all existing staff).
- Adds `SubscriptionPeriod` and `SubscriptionPayment`, with indexes, date/amount checks and restrictive foreign keys. New tables start empty. No price, plan, expiry, payment, removal, change to existing settings, template or historical analytics is backfilled.
- Approved rollout order: preservation backup/check existing migration checksums → confirm exactly this migration pending → `npx prisma migrate deploy` → verify original records/stand codes remain unchanged → deploy the updated code. No `db push`, reset, seed, cleanup or manual UPDATE/DELETE is part of the upgrade.
- This version expects new columns on Business/StaffMember; migrate **before** activating the new code. Older v0.5.0 code tolerates the additive columns/tables while the new deployment builds. Rollback application code without dropping the new tables or erasing subscription/payment history.
- Staff Delete is a user-triggered soft removal, not a migration action. Expiry warnings are computed from dates; no background job deactivates businesses/stands.

### v0.6.0 approved live migration — 2026-11-17

User approved and migration `20261117090000_yearly_subscriptions_staff_removal` was applied before code rollout. All five migrations completed. Verified every original field value preserved across 1 business, 1 stand, 99 templates, 49 events, 1 owner assignment, 1 experience config, 1 staff record and 3 mentions. New period/payment tables remain empty; added renewal contact is blank and deletedAt null. No price/payment/plan/contact/removal was backfilled. Do not rerun initialization/seed or delete migration records.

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

## v0.8.1

No database schema migration. Existing protected upload endpoints persist the business image reference alongside the asset in a transaction. This uses the already-deployed schema.

## v0.9.0

No database schema migration. Existing ReviewPhrase.category string values use indexed business/outlet namespaces alongside legacy shared category names. Apply the researched hotel pack through Super Admin Outlets only when intentionally configuring that hotel. Normal npm run build/start do not change live data. Never reset, db push or run a general seed on an existing live database.

## Applied release

The user explicitly approved and the existing production database received this migration on 10 December 2026. No further migration is needed on that target. On another existing installation, first inspect its pending migrations and take a restorable backup; the setup commands above apply only to the intended approved target. The one-time release runner is deliberately absent from normal builds.
