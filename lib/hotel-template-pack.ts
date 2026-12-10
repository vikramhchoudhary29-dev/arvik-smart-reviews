import { prisma } from './prisma';
import { hospitalityProfiles, normalizeName, neelamProfile } from './hospitality-profiles';
import { neelamMenus } from './neelam-menu';
import { topicPhrases } from './review-wording';
import { scopeKey, templateError } from './template-scopes';

export async function applyHotelTemplatePack(businessId: string, actorEmail: string) {
  return prisma.$transaction(
    async (tx) => {
      const business = await tx.business.findUniqueOrThrow({ where: { id: businessId } });
      if (normalizeName(business.name) !== 'neelam nakshatra')
        templateError('This researched pack is for Neelam Nakshatra only.');
      const existing = await tx.outlet.findMany({ where: { businessId } });
      const missing = Object.keys(hospitalityProfiles).filter(
        (key) => !existing.some((o) => neelamProfile(business.name, o.name) === key),
      ).length;
      if (existing.length + missing > 50)
        templateError('The pack would exceed the 50-outlet limit.');
      let createdOutlets = 0;
      let createdTemplates = 0;
      for (const [category, profile] of Object.entries(hospitalityProfiles)) {
        const matches = existing.filter((o) => neelamProfile(business.name, o.name) === category);
        if (matches.length > 1)
          templateError(
            `Multiple outlets match ${profile.name}. Rename or resolve them before applying this pack.`,
          );
        const outlet = matches[0]
          ? matches[0].category === category
            ? matches[0]
            : await tx.outlet.update({ where: { id: matches[0].id }, data: { category } })
          : await tx.outlet.create({
              data: { businessId, name: profile.name, category, active: true },
            });
        if (!matches.length) createdOutlets++;
        const key = scopeKey(businessId, outlet.id);
        const phrases = await tx.reviewPhrase.findMany({ where: { category: key } });
        const topics = [...new Set([...profile.aspects, ...(neelamMenus[category] || [])])];
        const additions = topics.flatMap((tag) =>
          topicPhrases(tag)
            .filter(
              (p) =>
                !phrases.some(
                  (saved) =>
                    saved.tag === tag && saved.sentiment === p.sentiment && saved.text === p.text,
                ) &&
                !(() => {
                  const savedPool = phrases.filter(
                    (saved) => saved.tag === tag && saved.sentiment === p.sentiment,
                  );
                  return savedPool.length && savedPool.every((saved) => !saved.active);
                })(),
            )
            .map((p) => ({
              category: key,
              tag,
              sentiment: p.sentiment,
              text: p.text,
              active: true,
            })),
        );
        if (additions.length)
          createdTemplates += (await tx.reviewPhrase.createMany({ data: additions })).count;
      }
      await tx.adminAudit.create({
        data: { actorEmail, action: 'NEELAM_OUTLET_TEMPLATE_PACK', targetId: businessId },
      });
      return { createdOutlets, createdTemplates };
    },
    { isolationLevel: 'Serializable', timeout: 30000 },
  );
}
