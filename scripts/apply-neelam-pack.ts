// Temporary release runner; removed after the requested hotel data update is verified.
import assert from 'node:assert/strict';
import { prisma } from '../lib/prisma';
import { applyHotelTemplatePack } from '../lib/hotel-template-pack';
async function main() {
  if (process.env.VERCEL_ENV !== 'production') {
    console.log('Hotel pack: skipped outside production.');
    return;
  }
  assert.equal(process.argv[2], '--apply-requested-hotel-pack');
  const businesses = await prisma.business.findMany({
    where: { name: 'Neelam Nakshatra' },
    take: 2,
  });
  assert.equal(businesses.length, 1, 'Expected exactly one existing Neelam Nakshatra business.');
  const before = businesses[0];
  const [stands, staff, outlets, phrases, events] = await Promise.all([
    prisma.stand.findMany({
      select: {
        id: true,
        code: true,
        businessId: true,
        outletId: true,
        label: true,
        location: true,
        type: true,
        active: true,
        createdAt: true,
      },
      orderBy: { id: 'asc' },
    }),
    prisma.staffMember.findMany({ orderBy: { id: 'asc' } }),
    prisma.outlet.findMany({ orderBy: { id: 'asc' } }),
    prisma.reviewPhrase.findMany({ orderBy: { id: 'asc' } }),
    prisma.analyticsEvent.count(),
  ]);
  const result = await applyHotelTemplatePack(before.id, 'release:requested-hotel-templates');
  assert.deepEqual(await prisma.business.findUniqueOrThrow({ where: { id: before.id } }), before);
  assert.deepEqual(
    await prisma.stand.findMany({
      select: {
        id: true,
        code: true,
        businessId: true,
        outletId: true,
        label: true,
        location: true,
        type: true,
        active: true,
        createdAt: true,
      },
      orderBy: { id: 'asc' },
    }),
    stands,
  );
  assert.deepEqual(await prisma.staffMember.findMany({ orderBy: { id: 'asc' } }), staff);
  for (const outlet of outlets) {
    const saved = await prisma.outlet.findUniqueOrThrow({ where: { id: outlet.id } });
    const { category: _oldCategory, updatedAt: _oldUpdated, ...oldStable } = outlet;
    const { category: _newCategory, updatedAt: _newUpdated, ...newStable } = saved;
    assert.deepEqual(newStable, oldStable);
    if (outlet.businessId !== before.id) assert.deepEqual(saved, outlet);
  }
  const oldIds = phrases.map((p) => p.id);
  assert.deepEqual(
    await prisma.reviewPhrase.findMany({ where: { id: { in: oldIds } }, orderBy: { id: 'asc' } }),
    phrases,
  );
  assert.ok((await prisma.analyticsEvent.count()) >= events);
  console.log(
    'HOTEL_PACK_APPLIED',
    JSON.stringify({
      ...result,
      existingBusinessesPreserved: true,
      standCodesPreserved: stands.length,
      existingStaffPreserved: staff.length,
      historicalTemplatesPreserved: phrases.length,
      analyticsPreserved: true,
    }),
  );
}
main()
  .catch((error) => {
    console.error(
      'Hotel pack release failed:',
      error instanceof Error ? error.message : 'Unknown error',
    );
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
