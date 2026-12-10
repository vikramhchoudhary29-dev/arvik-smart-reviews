# v0.10.0 setup and verification

Use Node.js 24.x. In VS Code, open the extracted project directory and run in PowerShell:

```powershell
npm ci
Copy-Item .env.example .env
# Fill .env with your own database/Firebase settings; never commit credentials.
npx prisma generate
npx prisma migrate status
# New local/test DB, or a reviewed and backed-up approved target only:
npx prisma migrate deploy
npm run build
npm start
```

The existing production database has already received the approved migration. Never run migrate reset, db push or a general seed on it. For a fresh development database only, npm run seed supplies starter data. For development, npm run dev runs the application.

```powershell
npm test
npm run build
$env:PLAYWRIGHT_CHANNEL='chrome'
npm run test:e2e
```

Browser fixtures require the build and installed Google Chrome; they create isolated PostgreSQL-compatible test databases. Do not point test fixtures at production. The protected administrator outlet pack action adds the researched Neelam menu wording only for the matching Neelam business. Further templates can be added in Super Admin > Review Templates with the appropriate business, outlet, topic and sentiment.

See MIGRATIONS.md, TESTING_RESULTS.md, REVIEW_VARIETY_GUIDE.md and KNOWN_ISSUES.md for scope and limitations. Source ZIP excludes credentials, local backups, dependencies and build output.
