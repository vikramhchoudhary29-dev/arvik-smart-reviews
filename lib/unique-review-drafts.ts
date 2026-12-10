import { createHash, randomInt } from 'node:crypto';
import { Prisma } from '@prisma/client';
import { prisma } from './prisma';

export class FreshDraftError extends Error {}
export const sha256 = (value: string) => createHash('sha256').update(value).digest('hex');
export function draftFingerprint(text: string) {
  return sha256(
    text
      .normalize('NFKC')
      .toLowerCase()
      .replace(/[\p{P}\p{S}]/gu, ' ')
      .replace(/\s+/gu, ' ')
      .trim(),
  );
}
type DraftInput = {
  businessId: string;
  standId: string;
  eventId: string;
  inputHash: string;
  render: (seed: number) => string;
};
export async function uniqueReviewDraft(
  input: DraftInput,
  nextSeed = () => randomInt(0, 2147483647),
) {
  const where = { standId_eventId: { standId: input.standId, eventId: input.eventId } };
  async function replay(saved: {
    businessId: string;
    inputHash: string;
    seed: number;
    fingerprint: string;
  }) {
    if (saved.businessId !== input.businessId)
      throw new FreshDraftError('This stand assignment changed. Please generate a new draft.');
    if (saved.inputHash !== input.inputHash)
      throw new FreshDraftError(
        'This request was already used for different selections. Generate a new draft.',
      );
    const text = input.render(saved.seed);
    if (draftFingerprint(text) !== saved.fingerprint)
      throw new FreshDraftError('The writing templates changed. Please generate a new draft.');
    return text;
  }
  const saved = await prisma.generatedReviewDraft.findUnique({ where });
  if (saved) return replay(saved);
  for (let attempt = 0; attempt < 96; attempt++) {
    const seed = nextSeed();
    const text = input.render(seed);
    if (!text.trim())
      throw new FreshDraftError('Please select an experience or add your own words.');
    try {
      await prisma.generatedReviewDraft.create({
        data: {
          businessId: input.businessId,
          standId: input.standId,
          eventId: input.eventId,
          inputHash: input.inputHash,
          seed,
          fingerprint: draftFingerprint(text),
        },
      });
      return text;
    } catch (error) {
      if (!(error instanceof Prisma.PrismaClientKnownRequestError) || error.code !== 'P2002')
        throw error;
      const concurrent = await prisma.generatedReviewDraft.findUnique({ where });
      if (concurrent) return replay(concurrent);
    }
  }
  // Never silently recycle an old draft when a finite wording pool cannot yield a fresh one.
  throw new FreshDraftError(
    'A fresh draft could not be prepared for these selections. Add your own details or write your review in your own words.',
  );
}
