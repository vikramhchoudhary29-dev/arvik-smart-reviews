// One-time domain configuration runner, removed after live verification.
import assert from 'node:assert/strict';
import { cert, initializeApp } from 'firebase-admin/app';
let stage = 'environment checks';

async function configure() {
  if (process.env.VERCEL_ENV !== 'production') {
    console.log('Review domain configuration skipped outside production.');
    return;
  }
  assert.equal(process.argv[2], '--configure-reviews-arvikdigital-in');
  assert.equal(process.env.FIREBASE_PROJECT_ID, 'nfc-cards-3ab28');
  assert.equal(process.env.NEXT_PUBLIC_APP_URL, 'https://reviews.arvikdigital.in');
  stage = 'credential initialization';
  const app = initializeApp({
    credential: cert({
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    }),
  });
  stage = 'Firebase authentication';
  const { access_token } = await app.options.credential.getAccessToken();
  const headers = { Authorization: `Bearer ${access_token}`, 'Content-Type': 'application/json' };
  const name = 'projects/nfc-cards-3ab28/config';
  const endpoint = `https://identitytoolkit.googleapis.com/admin/v2/${name}`;
  stage = 'read Firebase configuration';
  const beforeResponse = await fetch(endpoint, { headers });
  if (!beforeResponse.ok)
    throw Error(`Firebase configuration read failed: HTTP ${beforeResponse.status}`);
  const before = await beforeResponse.json();
  assert.ok([name, 'projects/523925999117/config'].includes(before.name));
  assert.ok(Array.isArray(before.authorizedDomains));
  assert.ok(before.authorizedDomains.includes('arvik-smart-reviews.vercel.app'));
  stage = 'validate Firebase resource';
  const hostname = 'reviews.arvikdigital.in';
  if (!before.authorizedDomains.includes(hostname)) {
    stage = 'append requested authorized domain';
    const update = await fetch(
      `https://identitytoolkit.googleapis.com/admin/v2/${before.name}?updateMask=authorizedDomains`,
      {
        method: 'PATCH',
        headers,
        body: JSON.stringify({
          name: before.name,
          authorizedDomains: [...before.authorizedDomains, hostname],
        }),
      },
    );
    if (!update.ok) throw Error(`Firebase domain update failed: HTTP ${update.status}`);
  }
  stage = 'verify authorized domains';
  const afterResponse = await fetch(endpoint, { headers });
  if (!afterResponse.ok) throw Error(`Firebase verification failed: HTTP ${afterResponse.status}`);
  const after = await afterResponse.json();
  assert.ok(after.authorizedDomains.includes(hostname));
  assert.ok(before.authorizedDomains.every((domain) => after.authorizedDomains.includes(domain)));
  console.log(
    'REVIEW_DOMAIN_CONFIGURED',
    JSON.stringify({
      hostname,
      previousDomainsPreserved: true,
      authorizedDomainCount: after.authorizedDomains.length,
    }),
  );
}
configure().catch((error) => {
  console.error(
    'Review domain configuration failed at ' + stage + ':',
    error instanceof Error && error.message.startsWith('Firebase ')
      ? error.message
      : 'configuration verification failed',
  );
  process.exitCode = 1;
});
