import { z } from 'zod';
import { route } from '@/lib/http';
import { prisma } from '@/lib/prisma';
import { ownerEmail } from '@/lib/auth';
import { planSchema } from '@/lib/plan-model';
const json = (data: unknown) =>
  Response.json(data, { headers: { 'Cache-Control': 'private, no-store' } });
export const GET = route(
  async () =>
    json({
      plans: await prisma.subscriptionPlan.findMany({
        orderBy: [{ active: 'desc' }, { firstYearPaise: 'asc' }, { id: 'asc' }],
      }),
      businesses: await prisma.business.findMany({
        select: { id: true, name: true, planId: true },
        orderBy: { name: 'asc' },
      }),
    }),
  true,
);
export const POST = route(async (r) => {
  const input = z
    .discriminatedUnion('action', [
      z
        .object({ action: z.literal('save'), id: z.string().min(1).optional(), values: planSchema })
        .strict(),
      z
        .object({
          action: z.literal('assign'),
          businessId: z.string().min(1),
          planId: z.string().min(1).nullable(),
        })
        .strict(),
    ])
    .parse(await r.json());
  return prisma.$transaction(
    async (tx) => {
      if (input.action === 'save') {
        const plan = input.id
          ? await tx.subscriptionPlan.update({ where: { id: input.id }, data: input.values })
          : await tx.subscriptionPlan.create({ data: input.values });
        await tx.adminAudit.create({
          data: { actorEmail: ownerEmail(r), action: 'PLAN_SAVE', targetId: plan.id },
        });
        return json({ plan });
      }
      if (
        input.planId &&
        !(await tx.subscriptionPlan.findFirst({ where: { id: input.planId, active: true } }))
      )
        return Response.json({ error: 'Choose an active plan.' }, { status: 400 });
      await tx.business.update({ where: { id: input.businessId }, data: { planId: input.planId } });
      await tx.adminAudit.create({
        data: {
          actorEmail: ownerEmail(r),
          action: 'BUSINESS_PLAN_ASSIGN',
          targetId: input.businessId,
        },
      });
      return json({ saved: true });
    },
    { isolationLevel: 'Serializable' },
  );
}, true);
