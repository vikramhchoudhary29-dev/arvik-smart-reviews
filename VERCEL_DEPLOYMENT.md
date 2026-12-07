# Vercel deployment

- Source: https://github.com/vikramhchoudhary29-dev/arvik-smart-reviews
- Project: arvik-smart-reviews
- Team: vikramhchoudhary29-3054s-projects
- Public origin: https://reviews.arvikdigital.in
- Runtime: Node.js 24.x, Next.js App Router
- Install: npm ci --include=dev (Prisma CLI and TypeScript are required at build time)
- Build: npm run build (explicit Prisma Client generation runs first)

Production configuration is stored in Vercel environment variables. Real .env files, private keys, .vercel links, generated builds and verification artifacts are excluded from Git. The existing local configured database and Firebase project are used; no migrations or seed scripts are run by installation/build/deployment.

NEXT_PUBLIC_APP_URL is set to the public HTTPS origin for production. Client Firebase variables are build-time public identifiers; database URL, Firebase Admin key and administrator allowlist remain server-side settings. Local environment files are preserved. Preview credentials are not automatically shared with production resources.

Production releases should be staged, smoke-tested and promoted. Existing tests can run against isolated fixtures via npm test and npm run test:e2e. Do not use fake Google review submissions for deployment testing. A real verified allowlisted administrator should check sign-in after launch; Firebase authorized domains and API key restrictions must permit the deployed origin when applicable.

## Custom subdomain — 7 December 2026

Primary domain: https://reviews.arvikdigital.in. Project arvik-smart-reviews belongs to Vercel workspace vikramhchoudhary29-3054s-projects (team_yw48biqE9vEroO03e7QDgIWg). GoDaddy authoritative DNS ns61/ns62.domaincontrol.com: CNAME reviews points to the project-recommended 8b93b7e6951764f8.vercel-dns-017.com, with the existing main, www, cm and email records preserved. Nameservers were not changed.

Production NEXT_PUBLIC_APP_URL is https://reviews.arvikdigital.in, so newly generated stand QR URLs and owner setup continue URLs use this origin. Keep the existing arvik-smart-reviews.vercel.app alias active: previously printed NFC/QR links continue working. Firebase project nfc-cards-3ab28 now includes reviews.arvikdigital.in in authorizedDomains while retaining all four previous entries. NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN remains nfc-cards-3ab28.firebaseapp.com; no auth provider, service-account role or user permissions were changed. The console owner Google email was not determined; the existing deployment service credential performed the scoped domain update.

Vercel DNS configuration is valid, HTTPS works with certificate verification, and the new production deployment serves both hostnames. The one-time domain configuration script was removed and normal npm run build restored after successful verification. No database migration or live database record change was needed. Login page availability and authentication guards were smoke-tested; a real owner/admin login remains a manual account acceptance check.
