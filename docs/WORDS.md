# Word bank

AI-assisted curation of original vocabulary for family play. The 391-word **young_kids** list focuses on familiar foods, animals, colors, household items, play, and simple actions for early readers. The other lists offer broader everyday and school-age words. “Young kids” is a practical play mode, not a formal reading-level guarantee.

The vocabulary was selected from general knowledge rather than copied from a corpus, dictionary export, or third-party game deck. Categories describe intended everyday meanings. No external vocabulary source or runtime dependency was used.

The project uses the MIT license for code and project materials; see [LICENSE](../LICENSE). Individual ordinary words are not claimed as exclusive property.

## Format and curation

The ES module [src/words.js](../src/words.js) exports `WORDS`, an object of space-separated strings. Entries contain lowercase ASCII letters only and at most 12 letters. The curation avoids phrases, proper names, brands, offensive language, adult content, and violent subject matter. Household objects and actions use ordinary, nonviolent meanings. Character and count checks do not establish semantic suitability, so the lists should still be reviewed by people before play.

## Node validation

Assertions verify 14 categories, at least 3,000 entries, global uniqueness, and `/^[a-z]{1,12}$/` for every entry.

- animals: 174
- small_creatures: 190
- nature: 152
- weather_space: 168
- food: 199
- home: 225
- clothing: 151
- actions: 483
- places_travel: 239
- sports_games: 189
- arts_learning: 278
- people_feelings: 258
- qualities: 418
- young_kids: 391

Total: 3,515 globally unique words in 14 categories.
