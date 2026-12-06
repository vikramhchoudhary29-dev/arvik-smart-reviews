// Verified against the hotel's own brand websites on 2026-12-06.
export const hospitalityProfiles = {
  boutique_hotel: {
    name: 'Boutique Hotel',
    aliases: ['boutique hotel', 'hotel', 'rooms', 'stay'],
    aspects: [
      'Room comfort',
      'Room cleanliness',
      'Check-in experience',
      'Housekeeping',
      'Room dining',
      'Hospitality',
    ],
    prompt: 'How was your hotel stay?',
  },
  coworking: {
    name: 'Quadro',
    aliases: ['quadro'],
    aspects: [
      'Workspace comfort',
      'Wi-Fi',
      'Meeting facilities',
      'Presentation setup',
      'Refreshments',
      'Supervisor assistance',
    ],
    prompt: 'How was your workspace or meeting experience?',
  },
  banquet: {
    name: 'Rohini',
    aliases: ['rohini'],
    aspects: [
      'Event coordination',
      'Vegetarian catering',
      'Seating comfort',
      'Venue ambience',
      'Cinema experience',
      'Guest service',
    ],
    prompt: 'How was your event or Cinema Club visit?',
  },
  world_dining: {
    name: 'Pablo Escobar',
    aliases: ['pablo escobar', 'pablo esco bar', 'pablo'],
    aspects: [
      'World cuisine',
      'Pizza and pasta',
      'Tandoor and grills',
      'Chinese dishes',
      'Cocktails',
      'Beverage selection',
      'Theme ambience',
      'Table service',
    ],
    prompt: 'How was your dining and bar experience?',
  },
  thali_dining: {
    name: 'Thali De Taali',
    aliases: ['thali de thali', 'thali de taali', 'thali de tall', 'thali'],
    aspects: [
      'Veg thali',
      'Non-veg thali',
      'Malvani flavours',
      'Punjabi flavours',
      'Chinese flavours',
      'Kids thali',
      'Portion size',
      'Table service',
    ],
    prompt: 'How was your thali experience?',
  },
  sky_cafe: {
    name: 'KAFFA',
    aliases: ['kaffa'],
    aspects: [
      'Filter coffee',
      'Espresso and cappuccino',
      'Tea and iced tea',
      'Benne dosa',
      'Sky cafe ambience',
      'Seating comfort',
      'Wi-Fi',
      'Cafe service',
    ],
    prompt: 'How was your sky cafe visit?',
  },
  juice_bar: {
    name: 'Jus Jaas',
    aliases: ['jus jaas', 'jusjaas', 'jus jaas juice'],
    aspects: [
      'Fresh juices',
      'Mastani',
      'Ulta lassi',
      'Towar sandwich',
      'Snacks',
      'Desserts',
      'Preparation hygiene',
      'Serving time',
    ],
    prompt: 'How was your juice and beverage experience?',
  },
} as const;
export type HospitalityProfile = keyof typeof hospitalityProfiles;
export const normalizeName = (name: string) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
export function neelamProfile(businessName: string, outletName: string): HospitalityProfile | null {
  if (normalizeName(businessName) !== 'neelam nakshatra') return null;
  const name = normalizeName(outletName);
  return (
    (Object.keys(hospitalityProfiles) as HospitalityProfile[]).find((key) =>
      hospitalityProfiles[key].aliases.some(
        (alias) => name === alias || name.startsWith(alias + ' '),
      ),
    ) || null
  );
}
export function profileFor(businessName: string, outlet: { name: string; category: string }) {
  // Explicit specialised profiles take precedence; only broad historical assignments are inferred.
  return ['general', 'restaurant', 'hotel', 'cafe', 'bar', 'thali'].includes(outlet.category)
    ? neelamProfile(businessName, outlet.name) || outlet.category
    : outlet.category;
}
export const profilePhrases = [
  { sentiment: 'positive', text: 'I was pleased with the {aspect}.' },
  { sentiment: 'positive', text: 'The {aspect} made a positive impression on me.' },
  { sentiment: 'neutral', text: 'The {aspect} was satisfactory overall.' },
  { sentiment: 'neutral', text: 'My experience with the {aspect} was mixed.' },
  { sentiment: 'critical', text: 'The {aspect} did not meet my expectations.' },
  { sentiment: 'critical', text: 'I felt the {aspect} could be improved.' },
] as const;
