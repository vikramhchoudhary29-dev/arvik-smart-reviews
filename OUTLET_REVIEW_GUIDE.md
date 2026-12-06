# Outlet review topics and templates

Reviewed 6 December 2026 against the hotel's own websites:

- [Hotel and seven brands](https://neelamnakshatra.com/brands.html)
- [Hotel dining menu](https://neelamnakshatra.com/menu.html)
- [Pablo bar menu](https://neelamnakshatra.com/bar.html)
- [Quadro business lounge](https://quadro.neelamnakshatra.com/)
- [Rohini events and Cinema Club](https://rohini.neelamnakshatra.com/)
- [Pablo Esco-Bar dining](https://pabloescobar.neelamnakshatra.com/)
- [Thali De Taali](https://thalidetaali.neelamnakshatra.com/)
- [KAFFA](https://kaffa.neelamnakshatra.com/)
- [JusJaas](https://jusjaas.neelamnakshatra.com/)

These sources establish offered services and menu topics. They do not establish what any particular customer ordered or experienced. No reviews were copied from third-party listings. Suggestions reflect only the topics, sentiment and own words chosen by the customer; drafts remain editable. No star rating or published review is invented.

| Experience     | Customer topics                                                                                                 |
| -------------- | --------------------------------------------------------------------------------------------------------------- |
| Boutique Hotel | Room comfort, cleanliness, check-in, housekeeping, room dining, hospitality                                     |
| Quadro         | Workspace comfort, Wi-Fi, meeting facilities, presentation setup, refreshments, supervisor assistance           |
| Rohini         | Event coordination, vegetarian catering, seating comfort, venue ambience, cinema experience, guest service      |
| Pablo Escobar  | World cuisine, pizza/pasta, tandoor/grills, Chinese dishes, cocktails, beverages, theme ambience, table service |
| Thali De Taali | Veg/non-veg thali, Malvani/Punjabi/Chinese flavours, kids thali, portions, table service                        |
| KAFFA          | Filter coffee, espresso/cappuccino, tea/iced tea, Benne dosa, sky cafe ambience, seating, Wi-Fi, service        |
| JusJaas        | Fresh juices, mastani, Ulta lassi, Towar sandwich, snacks, desserts, hygiene, serving time                      |

## Manage templates

Super Admin → Outlets → select Neelam Nakshatra → Apply seven-outlet experience pack. The action creates missing brand outlets, updates the profile category of recognised existing outlets, and adds 300 editable phrases (two per sentiment for each of 50 topics) on a clean pack. Existing scoped topic/sentiment phrases, inactive outlets, outlet names, staff assignments and stand codes are preserved. Reapplying does not duplicate phrases. Ambiguous duplicate brand names stop the transaction with an actionable error.

Super Admin → Review Templates → Add template:

1. Choose a business, or leave it blank for shared category templates.
2. Choose an outlet, or leave it blank for that business's general experience.
3. Enter the Customer topic or choose an existing one. `*` applies wording to all topics.
4. Choose positive, neutral or critical, and enter text with exactly the `{aspect}` placeholder.
5. Save. Active new topics appear on the matching review page immediately; add wording for all three sentiments for new topics. If a chosen sentiment has no active matching wording or fallback, the customer can write their own review.

Use the business/outlet filters and search to find a template. Edit/View changes wording or scope; Deactivate removes a custom topic when no active phrase remains for it. Built-in menu topics remain available even if their phrases are deactivated; those customers can write their own words. Delete is available for optional phrase cleanup; historical analytics are not deleted by these actions. Scope-specific wording takes precedence over shared category wording. General business topics do not leak into outlets; outlet topics do not appear in other outlets or businesses.

Recognised Neelam outlet names use their researched profile even when an older assignment was a broad category such as restaurant or cafe. Specialised category assignments take priority. Other businesses continue to use their explicitly configured categories. Owners can manage outlet profile categories; template management and the researched pack remain Super Admin only.

## Setup and data

No schema migration is needed for this release. The existing indexed ReviewPhrase.category field holds namespaced scope keys, alongside untouched legacy global category keys. No external analytics or image service is introduced. Normal `npm run build` never applies the pack or modifies live data.

```powershell
npm ci
npm run build
npm start
```

Use the existing environment configuration. For a brand-new database only, follow MIGRATIONS.md and run reviewed migrations against that intended database; do not reset, db push or seed an existing live database.
