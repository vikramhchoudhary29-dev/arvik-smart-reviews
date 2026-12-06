import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { route } from '@/lib/http';
import { ownerEmail } from '@/lib/auth';
import { templateSchema } from '@/lib/validation';
import { templateScope } from '@/lib/template-scopes';
import { profileFor } from '@/lib/hospitality-profiles';
export const GET = route(async () => {
  const [phrases, businesses] = await Promise.all([
    prisma.reviewPhrase.findMany({ orderBy: { createdAt: 'desc' } }),
    prisma.business.findMany({
      select: {
        id: true,
        name: true,
        category: true,
        outlets: { select: { id: true, name: true, category: true } },
      },
      orderBy: { name: 'asc' },
    }),
  ]);
  return NextResponse.json(
    {
      templates: phrases.map((p) => {
        const [scope, businessId, outletId] = p.category.split(':');
        const business = businesses.find((b) => b.id === businessId);
        const outlet = business?.outlets.find((o) => o.id === outletId);
        return ['business', 'outlet'].includes(scope)
          ? {
              ...p,
              category:
                business && outlet
                  ? profileFor(business.name, outlet)
                  : business?.category || 'general',
              businessId,
              outletId: outletId || '',
            }
          : { ...p, businessId: '', outletId: '' };
      }),
      businesses,
    },
    { headers: { 'Cache-Control': 'private, no-store' } },
  );
}, true);
export const POST = route(async (r) => {
  const { businessId, outletId, ...values } = templateSchema.parse(await r.json());
  const data = { ...values, category: await templateScope(values.category, businessId, outletId) };
  const template = await prisma.$transaction(async (tx) => {
    const v = await tx.reviewPhrase.create({ data });
    await tx.adminAudit.create({
      data: { action: 'template.create', targetId: v.id, actorEmail: ownerEmail(r) },
    });
    return v;
  });
  return NextResponse.json({ template }, { status: 201 });
}, true);
