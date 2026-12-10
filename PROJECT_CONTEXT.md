# Project context — Arvik Smart Reviews

Updated 17 November 2026. Owner: Arvik Digital. Centrally managed yearly subscription service; public customers do not sign in. Manual payment tracking; no auto-debit, paid AI, review incentives or Google submission automation.

## Architecture

Next.js 16.4.6 App Router and React 19, Tailwind CSS 4 plus shared responsive CSS. Firebase web email/password login is preserved. Firebase Admin verifies revoked ID tokens, verified email and ADMIN_EMAILS allowlist on protected APIs. Prisma client/CLI remain exactly 6.19.3 against PostgreSQL/Neon; hosting preparation targets Vercel and HTTPS.

- app/admin/login: existing Firebase login. components/admin.tsx: protected responsive shell and business/stand/template managers. components/reports.tsx: dashboard, analytics and settings.
- app/r/[code]: branded mobile customer flow, experience/sentiment input, active stored-phrase suggestions, editing, one-button clipboard plus same-tab Google navigation and manual fallback.
- lib/validation.ts: strict Zod schemas, reviewed Google host/path rules, safe image paths and patch-only-field parsing. lib/http.ts: safe API errors, origin checks, bounded body reads, distributed minute rate limits and active stand resolution.
- lib/review-suggestions.ts: three English drafts derived from declared aspects and customer notes only. lib/seed.ts: 99 idempotent starter phrases across 11 category groups.
- lib/events.ts: privacy-conscious events with per-stand/type/event-ID deduplication and last activity. Admin analytics aggregates real database events over UTC date ranges. Counts are not successful Google reviews or verified unique people.
- /api/admin/*: protected CRUD, analytics, settings, images and QR exports. /api/public/stand/[code]: public branding; /suggestions generates drafts; /event records allowed events. /api/media/[id] serves sanitized public branding images.
- QR PNG/SVG exports use the configured NEXT_PUBLIC_APP_URL and permanent random stand code. Print layout and NTAG213 writing guidance are in the stand UI.

## Data model

Preserves Business, Stand, Customer, LoyaltyProgram, StampTransaction, RewardRedemption, AnalyticsEvent and ReviewPhrase. Adds Business contact/branding/category/link-test fields, Stand metadata/activity, generation event variants, event dedup/indexes and phrase sentiment. New ApplicationSettings, MediaAsset, RateLimit and AdminAudit tables support operations. Uploaded images are sanitized WebP bytes in PostgreSQL. Existing loyalty data is retained; no new loyalty API or incentives are implemented.

Original init migration is preserved. The incremental complete_reviews migration must be reviewed and approved before live use. Existing business links require real administrator testing and confirmation after upgrade; their stand codes are preserved.

## Configuration and operations

.env.example has every required variable without credentials. Node 24 LTS is the documented runtime. Set the permanent HTTPS NEXT_PUBLIC_APP_URL before manufacturing stands. Firebase client variables are public build-time identifiers; Firebase Admin and DATABASE_URL are server secrets. RATE_LIMIT_SECRET protects keyed IP hashes. Use a trustworthy hosting proxy; direct public deployments need their own appropriate proxy/IP policy.

README.md contains exact commands and deployment/NFC instructions. MIGRATIONS.md covers backup, direct Neon endpoint, migrate deploy and backfill. npm run cleanup applies configured analytics retention and removes expired rate-limit rows; schedule it only in an approved environment. No deployment, scheduler or live migration was performed.

## Verification boundary

Local TypeScript/build/tests/audit and mobile browser flow evidence are in TESTING_RESULTS.md and verification/. In-memory PGlite is a test-only PostgreSQL implementation, not a database replacement. The Firebase token verifier is stubbed only in integration tests. No real Firebase owner sign-in, Neon networking, Google listing interaction, NFC hardware or Vercel deployment has been verified. Production readiness remains conditional on those checks and operational/privacy review.

## Task 5 - v0.4.0 dashboard and report extension

- Ten individually described KPIs separate platform-wide current inventory from UTC date/entity-filtered activity. Google CTR is an event ratio; zero denominator is N/A and repeated clicks can exceed 100%.
- components/analytics-workspace.tsx and analytics-charts.tsx provide responsive dashboard visuals, presets, scoped summaries, timelines, report tabs, sorting/search, loading/errors and A4 printing. components/reports.tsx is the protected wrapper; settings moved unchanged to components/settings.tsx. /admin/reports is added; /admin/analytics remains.
- lib/analytics-filters.ts validates inclusive UTC dates, Monday weeks and zero-filled periods. analytics-model.ts shares report calculations. analytics-server.ts uses parameterized, indexed aggregates in a repeatable-read transaction and preserves legacy response fields. report-export.ts writes protected CSV and genuine three-sheet XLSX exports through /api/admin/reports.
- Only schema change: additive AnalyticsEvent(createdAt,type) index in 20261112170000_analytics_time_index. No migrations deployed and no data transformed. Existing event deduplication, public review routes, codes, templates and Firebase rules remain unchanged.
- Template usage remains explicitly unsupported because events have no template IDs; no fake usage numbers or historical cohort/submission conversion is inferred.
- REPORTING_GUIDE.md is the detailed operator/developer guide. .env needs no new service variables. Tests include pure/date calculations, isolated actual SQL aggregation, independent Excel reading, export authorization, responsive component browser interaction and rendered A4 PDF QA. Live Firebase/Neon and native-device/Excel/printer checks remain manual.

## v0.4.1 - 13 November 2026 startup repair

The reported API/JSON failures were caused by missing generated Prisma Client after installation, not a failed migration. scripts/run-next.mjs explicitly generates the pinned client before dev/build and validates it for start; this does not depend on install hooks. lib/api-response.ts is shared by admin/public/upload/export response handling to avoid raw empty/HTML JSON parser errors. Existing schema, migrations, auth, event writer, suggestion engine and clipboard/Google logic are unchanged. See STARTUP_FIX.md and verification/startup-fix/ for restart instructions and clean-install proof.

## v0.5.0 — Business Owner and branded customer experience (2026-11-16)

- Reuses Firebase Email/Password. Existing `requireOwner` retains its historical name but still means allowlisted **Super Admin**, never ordinary Business Owner.
- Business Owner membership is stored in BusinessOwner keyed by Firebase UID + business ID; every protected owner route verifies revocation/email verification and membership. Owner analytics/report queries scope events, inventory, entity options, names and exports to one assigned business.
- New `/owner` workspace has overview, analytics, stand previews/QR downloads, CSV/XLSX/A4-print reports, staff and branding. Super Admin `/admin/owners` manages assignments and generates private setup links on demand; no automated mail is sent by server code.
- Business identity, Google URL and stand activation remain Super Admin-owned. Owner branding fields are logo, brand colour and welcome message only.
- Staff configuration is separate in BusinessExperience. StaffMember supports active/inactive display names and optional roles. Category defaults/custom question, skip selection and feature toggle are supported. Public suggestions validate staff against active stand business; all drafts use neutral attribution and remain editable for every sentiment.
- StaffMention stores one deduplicated successful generation attribution per request, not per draft or Google review. UTC date filters and shared retention apply. Review text/customer identity are not persisted.
- Public review UI is scoped light theme with prominent business branding, contrast-aware brand buttons, optional cover, category wording, clearly labelled sections and existing same-tab copy/Google/manual fallback.
- Additive migration `20261116090000_business_owner_experience`: four new tables, no existing records rewritten. Public lookup tolerates pending migration; new owner features return clear 503 until tables exist. No migration runs during deployment.
- Tests use isolated PGlite and fixture Firebase verification. There is no test-auth bypass in shipped application code. Live owner password setup/email delivery and physical NFC/QR checks remain separate rollout checks.

### Live v0.5.0 status — 2026-11-16

- Code deployed to the existing Smart Reviews Vercel project and approved additive migration applied successfully.
- Verified existing 1 business, 1 stand, 99 templates and 24 analytics events unchanged; new owner/staff tables empty.
- Live public branding and unauthenticated access boundaries checked. Owner invitation/email delivery and a real owner's first login remain human onboarding checks; no real accounts or staff were created as test fixtures in production.

## v0.6.0 — yearly subscriptions and staff deletion (2026-11-17)

- User selected warning-only expiry: never suspend or redirect public review pages on subscription expiry. No configured plan means no restriction.
- New admin `/admin/subscriptions`, private `/api/admin/subscriptions` and payments endpoints manage calendar-year terms, INR fees in integer paise, manual payment ledger/voids and appended renewal history. Payment status and expiry status derive from recorded data. Payment writes and overlapping-term validation run in serializable transactions.
- Read-only owner `/api/owner/subscription` and workspace Subscription view use active UID/business assignment; private notes/payment references are excluded. Expiring/expired warning displays to the owner; all customer sentiments and Google workflows remain unchanged.
- Business `renewalWhatsapp` contact is admin-managed and separate from other WhatsApp/contact fields. Manual `wa.me` composer uses the chosen number; 10 Indian digits get +91. No automatic messages, auto-debit, invoicing, gateway, real test payments or fabricated plan fees.
- Staff settings bug fixed at both server DTO and client payload boundaries. Existing row metadata (`businessId`, `updatedAt`) no longer enters strict validation on resave.
- Staff Delete is a soft deletion (`deletedAt`, active=false); public/owner lists exclude removed rows and edits cannot restore them. Existing StaffMention and AnalyticsEvent rows remain intact.
- Migration `20261117090000_yearly_subscriptions_staff_removal`: 2 tables + 2 additive columns, no data deletion/backfill. Migration must precede code rollout. Live execution remains subject to the user's explicit database approval.

### v0.6.0 activation status

Approved additive migration applied on 17 November 2026; existing row values verified unchanged. Plans/payments and renewal contacts intentionally unconfigured until Super Admin enters real commercial terms. Staff saves/deletions use the fixed client/API after a browser refresh.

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

## v0.10.0 activation record — 10 December 2026

User explicitly approved the GeneratedReviewDraft migration, menu pack and deployment in this chat. Production migration succeeded; the preservation runner verified unchanged original records and all 399 existing templates. Added 10,919 researched opinion phrases, leaving 11,318 total templates across the platform, seven existing Neelam outlets and unchanged NFC/Google destinations. Reapplying the pack created zero rows. No fake production generation events were added by verification.

The encrypted full database snapshot was recovered locally and its SHA-256 verified (22 tables); private keys and backup data remain excluded from source delivery. The temporary migration/backup runner and public encryption key were removed; normal deployment builds use npm run build. Live public menu/branding, admin and owner protection, mobile overflow and screenshots were verified. Generated uniqueness covers drafts from activation, not historical text or manual edits.
