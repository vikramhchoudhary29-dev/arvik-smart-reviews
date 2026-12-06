import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { route } from '@/lib/http';
import { ownerEmail } from '@/lib/auth';
import { templateSchema, partialInput } from '@/lib/validation';
import { templateScope } from '@/lib/template-scopes';
export const PATCH = route(async (r, c) => {
  const { id } = await c.params;
  const { businessId, outletId, ...values } = partialInput(templateSchema, await r.json());
  const previous = await prisma.reviewPhrase.findUniqueOrThrow({ where: { id } });
  const [previousScope, previousBusiness, previousOutlet] = previous.category.split(':');
  const wasScoped = ['business', 'outlet'].includes(previousScope);
  const nextBusiness = businessId ?? (wasScoped ? previousBusiness : '');
  const nextOutlet =
    outletId ??
    (businessId !== undefined && businessId !== previousBusiness
      ? ''
      : wasScoped
        ? previousOutlet || ''
        : '');
  const data = {
    ...values,
    ...('category' in values || businessId !== undefined || outletId !== undefined
      ? {
          category: await templateScope(
            values.category || (wasScoped ? 'general' : previous.category),
            nextBusiness,
            nextOutlet,
          ),
        }
      : {}),
  };
  if (businessId === undefined && outletId === undefined && !('category' in values))
    data.category = previous.category;
  const template = await prisma.$transaction(async (tx) => {
    const v = await tx.reviewPhrase.update({ where: { id }, data });
    await tx.adminAudit.create({
      data: { action: 'template.update', targetId: id, actorEmail: ownerEmail(r) },
    });
    return v;
  });
  return NextResponse.json({ template });
}, true);
export const DELETE = route(async (r, c) => {
  const { id } = await c.params;
  await prisma.$transaction([
    prisma.reviewPhrase.delete({ where: { id } }),
    prisma.adminAudit.create({
      data: { action: 'template.delete', targetId: id, actorEmail: ownerEmail(r) },
    }),
  ]);
  return NextResponse.json({ ok: true });
}, true);
