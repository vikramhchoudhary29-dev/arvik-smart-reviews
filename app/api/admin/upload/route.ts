import { route } from '@/lib/http';
import { uploadImage } from '@/lib/image-upload';
import { ownerEmail } from '@/lib/auth';
import { z } from 'zod';
export const POST = route(async (r) => {
  const businessId = r.nextUrl.searchParams.get('businessId');
  if (!businessId) return uploadImage(r);
  const target = z
    .object({ businessId: z.string().min(1).max(100), field: z.enum(['logo', 'coverImage']) })
    .parse({ businessId, field: r.nextUrl.searchParams.get('field') });
  return uploadImage(r, { ...target, actorEmail: ownerEmail(r) });
}, true);
