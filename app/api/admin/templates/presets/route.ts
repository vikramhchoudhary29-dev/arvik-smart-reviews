import { route } from '@/lib/http';
import { ownerEmail } from '@/lib/auth';
import { applyHotelTemplatePack } from '@/lib/hotel-template-pack';
import { z } from 'zod';
export const POST = route(async (r) => {
  const { businessId } = z
    .object({ businessId: z.string().min(1).max(100) })
    .strict()
    .parse(await r.json());
  return Response.json(await applyHotelTemplatePack(businessId, ownerEmail(r)));
}, true);
