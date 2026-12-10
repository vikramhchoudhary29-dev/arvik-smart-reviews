type Phrase = { text: string; tag: string; sentiment: string };
import { opinionFollowups, reviewOpeners, type Sentiment } from './review-wording';
export function seededRandom(seed: number) {
  let value = seed >>> 0;
  return () => {
    value = (value + 0x6d2b79f5) >>> 0;
    let t = Math.imul(value ^ (value >>> 15), 1 | value);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function reviewSuggestions(
  aspects: string[],
  sentiment: string,
  notes: string,
  phrases: Phrase[],
  variation: number,
  context?: { businessName: string; outletName?: string },
) {
  const own = notes.trim();
  if (!aspects.length && !own) throw Error('Select an experience or describe it first.');
  function draft(offset: number) {
    const random = seededRandom((variation + Math.imul(offset + 1, 0x9e3779b1)) >>> 0);
    const pick = <T>(values: readonly T[]) => values[Math.floor(random() * values.length)];
    const ordered = [...new Set(aspects)].sort();
    for (let i = ordered.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [ordered[i], ordered[j]] = [ordered[j], ordered[i]];
    }
    const statements = ordered.map((aspect) => {
      const pool = phrases.filter(
        (p) => p.sentiment === sentiment && (p.tag === aspect || p.tag === '*'),
      );
      if (!pool.length)
        throw Error('No active phrases for this experience. Please write your own review.');
      return pick(pool).text.replaceAll('{aspect}', aspect.toLowerCase());
    });
    // Follow-ups only restate the customer's selected sentiment. They never invent
    // a dish, an ingredient, a rating, an occasion, a staff action or a visit count.
    if (statements.length && random() < 0.85) {
      const followup = pick(opinionFollowups[sentiment as Sentiment]);
      if (random() < 0.5) statements.unshift(followup);
      else statements.push(followup);
    }
    let body = statements.join(' ');
    if (context && body) {
      const venues = context.outletName
        ? [
            context.outletName,
            `${context.outletName} at ${context.businessName}`,
            `${context.businessName} (${context.outletName})`,
          ]
        : [context.businessName];
      const opener = pick(reviewOpeners);
      const lead = body.startsWith('I ') ? body : body[0].toLowerCase() + body.slice(1);
      body = opener
        .replaceAll('{venue}', pick(venues))
        .replaceAll('{lead}', lead)
        .replaceAll('{body}', body);
    }
    // Customer words remain verbatim in every candidate, including the full draft.
    return [body, own].filter(Boolean).join(' ');
  }
  return [draft(0), draft(1), draft(2)];
}
