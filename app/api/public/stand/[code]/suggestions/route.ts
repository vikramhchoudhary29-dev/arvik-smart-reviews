import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { route } from '@/lib/http';
import { z } from 'zod';
import { activeStand, unavailable, limited } from '@/lib/http';
import { reviewSuggestions } from '@/lib/review-suggestions';
import { recordEvent } from '@/lib/events';
import { mentionStaff } from '@/lib/experience';
import { profileFor, neelamProfile } from '@/lib/hospitality-profiles';
import { aspectOptions, scopedOptions, scopeKey, selectPhrases } from '@/lib/template-scopes';
import { uniqueReviewDraft, FreshDraftError, sha256 } from '@/lib/unique-review-drafts';
import { neelamMenuItems } from '@/lib/neelam-menu';
export const POST = route(async (r, c) => {
  if (await limited(r, 'suggestions', 20))
    return NextResponse.json(
      { error: 'Please wait a minute before generating again.' },
      { status: 429 },
    );
  const { code } = await c.params;
  const input = z
    .object({
      aspects: z.array(z.string()).max(6),
      sentiment: z.enum(['positive', 'neutral', 'critical']),
      notes: z.string().max(1500),
      variation: z.number().int().min(0).max(100000),
      eventId: z.uuid(),
      outletId: z.string().max(100).optional(),
      staffId: z.string().max(100).optional(),
    })
    .strict()
    .parse(await r.json());
  const stand = await activeStand(code);
  if (!stand) return unavailable();
  const outlet = input.outletId
    ? await prisma.outlet.findFirst({
        where: { id: input.outletId, businessId: stand.businessId, active: true },
      })
    : null;
  if (input.outletId && !outlet)
    return NextResponse.json(
      { error: 'Outlet unavailable. Please select again.' },
      { status: 400 },
    );
  const category = outlet ? profileFor(stand.business.name, outlet) : stand.business.category;
  const menuItems = neelamMenuItems(
    stand.business.name,
    outlet ? { ...outlet, category } : undefined,
  );
  const options = await scopedOptions(stand.businessId, outlet ? [outlet.id] : [], [category]);
  let staff = null;
  if (input.staffId) {
    const config = await prisma.businessExperience.findUnique({
      where: { businessId: stand.businessId },
    });
    staff = config?.staffEnabled
      ? await prisma.staffMember.findFirst({
          where: {
            id: input.staffId,
            businessId: stand.businessId,
            active: true,
            deletedAt: null,
            outletId: outlet?.id || null,
          },
          select: { id: true, name: true, role: true },
        })
      : null;
    if (!staff)
      return NextResponse.json(
        { error: 'That staff member is no longer available. Please update your selection.' },
        { status: 400 },
      );
  }
  if (
    input.aspects.some(
      (a) => !aspectOptions(category, options, stand.businessId, outlet?.id, menuItems).includes(a),
    )
  )
    return NextResponse.json({ error: 'Invalid aspect' }, { status: 400 });
  const rows = await prisma.reviewPhrase.findMany({
    where: {
      category: { in: [...new Set([scopeKey(stand.businessId, outlet?.id), category, 'general'])] },
      sentiment: input.sentiment,
      tag: { in: [...new Set([...input.aspects, '*'])] },
    },
    orderBy: { id: 'asc' },
  });
  const phrases = selectPhrases(
    [...new Set(input.aspects)].sort(),
    input.sentiment,
    category,
    rows,
    stand.businessId,
    outlet?.id,
    Boolean(outlet && neelamProfile(stand.business.name, outlet.name)),
  );
  let draft: string;
  try {
    draft = await uniqueReviewDraft({
      businessId: stand.businessId,
      standId: stand.id,
      eventId: input.eventId,
      inputHash: sha256(
        JSON.stringify({
          aspects: [...new Set(input.aspects)].sort(),
          sentiment: input.sentiment,
          notes: input.notes.trim(),
          outletId: outlet?.id || null,
          staffId: staff?.id || null,
          variation: input.variation,
        }),
      ),
      render: (seed) =>
        mentionStaff(
          reviewSuggestions(
            [...new Set(input.aspects)],
            input.sentiment,
            input.notes,
            phrases,
            seed,
            { businessName: stand.business.name, ...(outlet ? { outletName: outlet.name } : {}) },
          ),
          staff,
        ).at(-1)!,
    });
  } catch (e) {
    if (e instanceof FreshDraftError)
      return NextResponse.json({ error: e.message }, { status: 409 });
    if (e instanceof Error && /No active phrases|Select an experience/.test(e.message))
      return NextResponse.json({ error: (e as Error).message }, { status: 400 });
    throw e;
  }
  await recordEvent(
    stand,
    input.variation ? 'SUGGESTION_REGENERATE' : 'SUGGESTION_GENERATE',
    input.eventId,
    staff?.id,
    outlet?.id,
  );
  return NextResponse.json({ suggestions: [draft] }, { headers: { 'Cache-Control': 'no-store' } });
});
