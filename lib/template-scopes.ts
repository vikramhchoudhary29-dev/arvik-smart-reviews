import { prisma } from './prisma';
import { categories } from './categories';
import { hospitalityProfiles, profilePhrases } from './hospitality-profiles';
import { z } from 'zod';
export function templateError(message: string): never {
  throw new z.ZodError([{ code: 'custom', path: [], message }]);
}

// ReviewPhrase.category already stores strings and has a category/sentiment/active index.
// Namespaced keys keep private templates separate without altering historical rows or schema.
export const scopeKey = (businessId: string, outletId?: string | null) =>
  outletId ? `outlet:${businessId}:${outletId}` : `business:${businessId}`;

export async function templateScope(category: string, businessId?: string, outletId?: string) {
  if (outletId && !businessId) templateError('Select a business before selecting an outlet.');
  if (!businessId) return category;
  if (!(await prisma.business.findUnique({ where: { id: businessId }, select: { id: true } })))
    templateError('Business not available.');
  if (outletId && !(await prisma.outlet.findFirst({ where: { id: outletId, businessId } })))
    templateError('Outlet does not belong to this business.');
  return scopeKey(businessId, outletId);
}

export async function scopedOptions(
  businessId: string,
  outletIds: string[],
  categoryKeys: string[] = [],
) {
  const topics = await prisma.reviewPhrase.groupBy({
    by: ['category', 'tag'],
    where: {
      active: true,
      category: {
        in: [
          ...new Set([
            scopeKey(businessId),
            ...outletIds.map((id) => scopeKey(businessId, id)),
            ...categoryKeys,
          ]),
        ],
      },
    },
  });
  return topics.map((topic) => ({ ...topic, active: true }));
}
type Phrase = { category: string; tag: string; text: string; sentiment: string; active: boolean };
export function aspectOptions(
  category: string,
  scoped: Pick<Phrase, 'category' | 'tag' | 'active'>[],
  businessId: string,
  outletId?: string,
  extraTopics: string[] = [],
) {
  const scope = scopeKey(businessId, outletId);
  return [
    ...new Set([
      ...(categories[category] || categories.general),
      ...extraTopics,
      ...scoped
        .filter(
          (p) => (p.category === scope || p.category === category) && p.active && p.tag !== '*',
        )
        .map((p) => p.tag),
    ]),
  ];
}
export function selectPhrases(
  aspects: string[],
  sentiment: string,
  category: string,
  rows: Phrase[],
  businessId: string,
  outletId?: string,
  useProfileDefaults = false,
) {
  const keys = [scopeKey(businessId, outletId), category, 'general'];
  return aspects.flatMap((aspect) => {
    // A saved inactive phrase overrides its identical built-in counterpart.
    for (const key of [...new Set(keys)]) {
      const matching = rows.filter((p) => p.category === key && p.sentiment === sentiment);
      const exact = matching.filter((p) => p.tag === aspect);
      const pool = exact.length ? exact : matching.filter((p) => p.tag === '*');
      if (pool.length)
        return pool
          .filter((p) => p.active)
          .map((p) => ({ ...p, tag: aspect, category, active: true }));
    }
    return useProfileDefaults && category in hospitalityProfiles
      ? profilePhrases
          .filter((p) => p.sentiment === sentiment)
          .map((p) => ({ ...p, tag: aspect, category, active: true }))
      : [];
  });
}
