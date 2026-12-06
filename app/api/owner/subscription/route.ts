import { assignedBusiness, businessRoute, denied, privateJson } from '@/lib/business-access';
import { prisma } from '@/lib/prisma';
import { subscriptionDetails } from '@/lib/subscriptions';
export const GET = businessRoute(async (r, identity) => {
  const businessId = r.nextUrl.searchParams.get('businessId') || '';
  if (!(await assignedBusiness(identity.uid, businessId))) return denied();
  const [subscription, business] = await Promise.all([
    subscriptionDetails(businessId),
    prisma.business.findUniqueOrThrow({ where: { id: businessId }, select: { plan: true } }),
  ]);
  return privateJson({ ...subscription, plan: business.plan });
});
