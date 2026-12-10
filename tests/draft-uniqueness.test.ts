import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { PGLiteSocketServer } from '@electric-sql/pglite-socket';
import { NextRequest } from 'next/server';

test('fresh drafts across customers, races, retries and finite-pool exhaustion', async (t) => {
  const db = await PGlite.create();
  for (const name of readdirSync('prisma/migrations')
    .filter((n) => n !== 'migration_lock.toml')
    .sort())
    await db.exec(readFileSync(`prisma/migrations/${name}/migration.sql`, 'utf8'));
  const server = new PGLiteSocketServer({ db, port: 0, host: '127.0.0.1', maxConnections: 8 });
  await server.start();
  process.env.DATABASE_URL = `postgresql://postgres:postgres@${server.getServerConn()}/postgres?connection_limit=1`;
  // PGlite sockets share one embedded backend; queue SQL while racing HTTP requests.
  process.env.RATE_LIMIT_SECRET = 'isolated-unique-drafts';
  const { prisma } = await import('../lib/prisma');
  const { POST } = await import('../app/api/public/stand/[code]/suggestions/route');
  const { uniqueReviewDraft, draftFingerprint, FreshDraftError, sha256 } =
    await import('../lib/unique-review-drafts');
  const { topicPhrases } = await import('../lib/review-wording');
  const { scopeKey } = await import('../lib/template-scopes');
  const ctx = { params: Promise.resolve({ code: 'unique-thali' }) };
  let ip = 1;
  const input = () => ({
    aspects: ['Veg thali'],
    sentiment: 'positive',
    notes: '',
    variation: 0,
    eventId: randomUUID(),
    outletId: 'thali',
  });
  const request = (body: unknown) =>
    new NextRequest('https://reviews.test/api/public/stand/unique-thali/suggestions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-forwarded-for': `198.51.100.${ip++}` },
      body: JSON.stringify(body),
    });
  try {
    await prisma.business.create({
      data: {
        id: 'hotel',
        name: 'Neelam Nakshatra',
        slug: 'hotel',
        status: 'ACTIVE',
        googleReviewUrl: 'https://g.page/r/hotel/review',
        linkTestedAt: new Date(),
      },
    });
    await prisma.stand.createMany({
      data: [
        { id: 'stand-a', businessId: 'hotel', code: 'unique-thali' },
        { id: 'stand-b', businessId: 'hotel', code: 'other-counter' },
      ],
    });
    await prisma.outlet.create({
      data: { id: 'thali', businessId: 'hotel', name: 'Thali De Taali', category: 'thali_dining' },
    });
    await prisma.reviewPhrase.createMany({
      data: topicPhrases('Veg thali').map((p) => ({ ...p, category: scopeKey('hotel', 'thali') })),
    });
    await t.test(
      '100 different visitors selecting the same veg thali get 100 different complete drafts',
      async () => {
        const drafts: string[] = [];
        for (let i = 0; i < 100; i++) {
          const r = await POST(request(input()), ctx);
          assert.equal(r.status, 200);
          const payload = await r.json();
          assert.equal(payload.suggestions.length, 1);
          const text = payload.suggestions[0];
          assert.match(text, /veg thali/i);
          assert.match(text, /Thali De Taali/);
          assert.doesNotMatch(
            text,
            /paneer|prawns|seafood|unlimited|refills|5 stars|disappointed/i,
          );
          drafts.push(text);
        }
        assert.equal(new Set(drafts.map(draftFingerprint)).size, 100);
        assert.equal(await prisma.generatedReviewDraft.count(), 100);
        assert.equal(
          await prisma.analyticsEvent.count({ where: { type: 'SUGGESTION_GENERATE' } }),
          100,
        );
      },
    );
    await t.test(
      'concurrent requests are different; simultaneous retries are idempotent',
      async () => {
        const requests = Array.from({ length: 16 }, input);
        const responses = await Promise.all(requests.map((body) => POST(request(body), ctx)));
        const texts = [];
        for (const r of responses) {
          assert.equal(r.status, 200);
          texts.push((await r.json()).suggestions[0]);
        }
        assert.equal(new Set(texts.map(draftFingerprint)).size, 16);
        const retry = input();
        const before = await prisma.generatedReviewDraft.count();
        const events = await prisma.analyticsEvent.count();
        const copies = await Promise.all(
          Array.from({ length: 6 }, () => POST(request(retry), ctx)),
        );
        const repeated = [];
        for (const r of copies) {
          assert.equal(r.status, 200);
          repeated.push((await r.json()).suggestions[0]);
        }
        assert.equal(new Set(repeated).size, 1);
        assert.equal(await prisma.generatedReviewDraft.count(), before + 1);
        assert.equal(await prisma.analyticsEvent.count(), events + 1);
        const altered = await POST(request({ ...retry, notes: 'Different words' }), ctx);
        assert.equal(altered.status, 409);
        assert.equal(await prisma.generatedReviewDraft.count(), before + 1);
      },
    );
    await t.test(
      'database uniqueness covers other stands and survives a client reconnect',
      async () => {
        const render = (seed: number) =>
          seed === 0
            ? 'I enjoyed the veg thali.'
            : 'My experience with the veg thali was positive.';
        await uniqueReviewDraft(
          {
            businessId: 'hotel',
            standId: 'stand-a',
            eventId: randomUUID(),
            inputHash: sha256('first'),
            render,
          },
          () => 0,
        );
        await prisma.$disconnect();
        let calls = 0;
        const second = await uniqueReviewDraft(
          {
            businessId: 'hotel',
            standId: 'stand-b',
            eventId: randomUUID(),
            inputHash: sha256('second'),
            render,
          },
          () => (calls++ === 0 ? 0 : 1),
        );
        assert.equal(second, render(1));
        assert.equal(calls, 2);
        assert.equal(draftFingerprint(' I ENJOYED the veg thali! '), draftFingerprint(render(0)));
      },
    );
    await t.test(
      'a saturated renderer refuses a duplicate instead of recycling or adding a number',
      async () => {
        const before = await prisma.generatedReviewDraft.count();
        await assert.rejects(
          uniqueReviewDraft(
            {
              businessId: 'hotel',
              standId: 'stand-b',
              eventId: randomUUID(),
              inputHash: sha256('exhausted'),
              render: () => 'I enjoyed the veg thali.',
            },
            () => 0,
          ),
          FreshDraftError,
        );
        assert.equal(await prisma.generatedReviewDraft.count(), before);
      },
    );
    await t.test(
      'selected sentiment and own words survive; unselected menu items and customer text are not stored',
      async () => {
        for (const sentiment of ['neutral', 'critical']) {
          const own = 'My private note, exactly as typed.';
          const r = await POST(request({ ...input(), sentiment, notes: own }), ctx);
          assert.equal(r.status, 200);
          const text = (await r.json()).suggestions[0];
          assert.ok(text.endsWith(own));
        }
        assert.ok(
          !JSON.stringify(await prisma.generatedReviewDraft.findMany()).includes('My private note'),
        );
        const invalid = await POST(request({ ...input(), aspects: ['Mango Mastani'] }), ctx);
        assert.equal(invalid.status, 400);
        const unknown = await POST(request({ ...input(), outletId: 'other-business-outlet' }), ctx);
        assert.equal(unknown.status, 400);
      },
    );
    await t.test(
      'existing staff/template/event history remains intact and a changed template cannot silently alter a retry',
      async () => {
        const body = input();
        const r = await POST(request(body), ctx);
        assert.equal(r.status, 200);
        await r.json();
        const before = await prisma.generatedReviewDraft.count();
        await prisma.reviewPhrase.updateMany({
          where: { sentiment: 'positive' },
          data: { text: 'I had this opinion about the {aspect}.' },
        });
        const retry = await POST(request(body), ctx);
        assert.equal(retry.status, 409);
        assert.equal(await prisma.generatedReviewDraft.count(), before);
        assert.equal(
          (await prisma.stand.findUniqueOrThrow({ where: { id: 'stand-a' } })).code,
          'unique-thali',
        );
        assert.equal(
          (await prisma.business.findUniqueOrThrow({ where: { id: 'hotel' } })).googleReviewUrl,
          'https://g.page/r/hotel/review',
        );
      },
    );
  } finally {
    await prisma.$disconnect();
    await server.stop();
    await db.close();
  }
});
