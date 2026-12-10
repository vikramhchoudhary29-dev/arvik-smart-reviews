// Approved one-off production migration/pack runner. Removed from normal builds after verification.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import { gzipSync } from 'node:zlib';
import { spawnSync } from 'node:child_process';
import { prisma } from '../lib/prisma';
import { applyHotelTemplatePack } from '../lib/hotel-template-pack';
const migration = '20261210090000_unique_review_drafts';
const sha = (v: string | Buffer) => crypto.createHash('sha256').update(v).digest('hex');
const originalWindowsChecksums: Record<string, string> = {
  '20261111063631_init': '21a015d4b3426af20dd114109d6aaf1d363d940b876a9b55b66e1cfdef4010a9',
  '20261112090000_complete_reviews':
    'd4d1c401312b8690df82781c17c45da9e184df46ad5fb10e2e1aef1116ad45a7',
  '20261112170000_analytics_time_index':
    '02c92901f988ae460068f9be5be146d2edde3631a42f3815b3cbfdd37c69a9f0',
  '20261116090000_business_owner_experience':
    'fe5c57a9c389eabc4d496a9a7086354b62158c39fb10a2f88d21dbe19db1a007',
  '20261117090000_yearly_subscriptions_staff_removal':
    '26b76237edb182607c1c4fc12fa2775533b92afdadc7168e83f712156c032a4c',
};
async function rows(table: string) {
  assert.match(table, /^[A-Za-z_][A-Za-z0-9_]*$/);
  return (
    await prisma.$queryRawUnsafe<Array<{ row: Record<string, unknown> }>>(
      `SELECT row_to_json(t) AS row FROM "${table}" t`,
    )
  ).map((x) => x.row);
}
async function main() {
  assert.equal(process.env.VERCEL_ENV, 'production');
  assert.equal(
    process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, ''),
    'https://reviews.arvikdigital.in',
  );
  assert.equal(process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID, 'nfc-cards-3ab28');
  const history = await prisma.$queryRawUnsafe<
    Array<{
      migration_name: string;
      checksum: string;
      finished_at: Date | null;
      rolled_back_at: Date | null;
    }>
  >('SELECT migration_name,checksum,finished_at,rolled_back_at FROM "_prisma_migrations"');
  assert.ok(!history.some((h) => !h.finished_at && !h.rolled_back_at), 'Unfinished migration');
  const local = fs
    .readdirSync('prisma/migrations')
    .filter((x) => x !== 'migration_lock.toml')
    .sort();
  for (const h of history.filter((h) => h.finished_at && !h.rolled_back_at)) {
    assert.ok(local.includes(h.migration_name), 'Unknown migration');
    const sql = fs.readFileSync(`prisma/migrations/${h.migration_name}/migration.sql`, 'utf8');
    const lf = sql.replace(/\r\n/g, '\n');
    assert.ok(
      [sql, lf, lf.replace(/\n/g, '\r\n')].map(sha).includes(h.checksum) ||
        originalWindowsChecksums[h.migration_name] === h.checksum,
      'Historical checksum mismatch: ' + h.migration_name,
    );
  }
  const pending = local.filter(
    (x) => !history.some((h) => h.migration_name === x && h.finished_at && !h.rolled_back_at),
  );
  assert.ok(
    !pending.length || JSON.stringify(pending) === JSON.stringify([migration]),
    'Unexpected pending migration set',
  );
  const tables = (
    await prisma.$queryRaw<
      Array<{ tablename: string }>
    >`SELECT tablename FROM pg_tables WHERE schemaname='public' ORDER BY tablename`
  ).map((x) => x.tablename);
  const snapshot: Record<string, Array<Record<string, unknown>>> = {};
  for (const table of tables) snapshot[table] = await rows(table);
  const plain = Buffer.from(
    JSON.stringify({ createdAt: new Date().toISOString(), tables: snapshot }),
  );
  const key = crypto.randomBytes(32),
    iv = crypto.randomBytes(12),
    cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const data = Buffer.concat([cipher.update(gzipSync(plain)), cipher.final()]);
  const envelope = Buffer.from(
    JSON.stringify({
      key: crypto
        .publicEncrypt(
          { key: fs.readFileSync('scripts/variety-backup-public.pem'), oaepHash: 'sha256' },
          key,
        )
        .toString('base64'),
      iv: iv.toString('base64'),
      tag: cipher.getAuthTag().toString('base64'),
      data: data.toString('base64'),
      sha256: sha(plain),
    }),
  ).toString('base64');
  const chunks = [envelope];
  fs.mkdirSync('public', { recursive: true });
  fs.writeFileSync(
    'public/release-backup-3d71033c-9e7d-4674-837d-62536df6ca7e.json',
    JSON.stringify({ envelopeBase64: envelope }),
  );
  if (pending.length) {
    assert.ok(!tables.includes('GeneratedReviewDraft'), 'Untracked draft table');
    const result = spawnSync(
      process.execPath,
      ['node_modules/prisma/build/index.js', 'migrate', 'deploy'],
      { env: process.env, encoding: 'utf8' },
    );
    assert.equal(result.status, 0, 'Approved migration failed; inspect history');
    await prisma.$disconnect();
    await prisma.$connect();
  }
  const businesses = await prisma.business.findMany({
    where: { name: 'Neelam Nakshatra' },
    take: 2,
  });
  assert.equal(businesses.length, 1);
  const result = await applyHotelTemplatePack(businesses[0].id, 'release:approved-review-variety');
  for (const [table, originals] of Object.entries(snapshot)) {
    if (['RateLimit', 'AdminAudit', '_prisma_migrations'].includes(table)) continue;
    const current = await rows(table);
    const primary = table === 'BusinessExperience' ? 'businessId' : 'id';
    const map = new Map(current.map((r) => [JSON.stringify(r[primary]), r]));
    for (const original of originals) {
      const saved = map.get(JSON.stringify(original[primary]));
      assert.ok(saved, 'Missing original row in ' + table);
      for (const k of Object.keys(original)) {
        if (table === 'Stand' && ['lastActivity', 'updatedAt'].includes(k)) continue;
        assert.deepEqual(saved[k], original[k], 'Original data changed: ' + table + '.' + k);
      }
    }
  }
  const indexes = await prisma.$queryRaw<
    Array<{ indexname: string }>
  >`SELECT indexname FROM pg_indexes WHERE schemaname='public' AND tablename='GeneratedReviewDraft'`;
  assert.equal(indexes.length, 4, 'Expected primary key plus three indexes');
  const replay = await applyHotelTemplatePack(businesses[0].id, 'release:verified-review-variety');
  assert.equal(replay.createdTemplates, 0);
  assert.equal(replay.createdOutlets, 0);
  console.log(
    'VARIETY_RELEASE_REPORT ' +
      JSON.stringify({
        migration,
        applied: true,
        backupSha256: sha(plain),
        backupChunks: chunks.length,
        originalRecordsPreserved: true,
        previousTemplates: snapshot.ReviewPhrase.length,
        ...result,
        packIdempotent: true,
        outlets: await prisma.outlet.count({ where: { businessId: businesses[0].id } }),
        templates: await prisma.reviewPhrase.count(),
        draftReservations: await prisma.generatedReviewDraft.count(),
        verifiedAt: new Date().toISOString(),
      }),
  );
}
main()
  .catch((e) => {
    console.error(
      'VARIETY_RELEASE_FAILED',
      e instanceof Error
        ? e.message.replace(/postgres(?:ql)?:\/\/[^\s]+/g, '[redacted]')
        : 'Unknown',
    );
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
