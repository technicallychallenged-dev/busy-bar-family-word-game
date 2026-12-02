# Word bank

Exactly **3,000 unique English entries** in 13 categories. The original 2,277 entries are retained; this revision adds 723 individually selected entries, not generated plurals or arbitrary letter combinations.

## Provenance and license

AI-assisted original vocabulary selection, expanded on 2026-12-01 from general English knowledge. No dictionary export, scraped corpus, third-party game deck, or external vocabulary dependency was used. Candidates were checked against the existing bank for duplicates and length; selection was spread across animals, creatures, nature, weather/space/time, food, home, and actions. No third-party corpus license is claimed.

The project MIT license applies to code, documentation, and the selection to the extent rights apply. No copyright is asserted over individual words. See the project LICENSE file.

## Format and curation

The ES module src/words.js exports WORDS, an object of single-space-separated strings. Existing category names and the consuming API are unchanged. Each prompt is 2–12 lowercase ASCII letters, displayed as uppercase by the game. No runtime word generation or new dependency is required.

Words use ordinary family-safe meanings: animals and their young, natural features, household objects, foods from multiple cuisines, and everyday actions. Categories are broad topic buckets rather than a formal taxonomy: small_creatures also contains animal anatomy and sounds; weather_space includes time. Existing naturally plural forms (such as trousers) and existing inflections remain, but expansion does not manufacture plurals to reach the target. Proper names, brands, explicit content, slurs, and deliberately invented words are excluded.

This is a mixed-difficulty family deck, not a certified reading-level list: words such as axolotl, rhododendron, and constellation provide harder prompts alongside kitten and doorbell. Players can skip unfamiliar words. Semantic suitability requires editorial review; regex tests cannot prove that a word is meaningful or familiar to every family.

## Validation

Run node --test test/words.test.js or npm test. Dedicated tests require exactly 3,000 entries, global uniqueness, stable category counts, canonical spacing, 2–12 ASCII-letter prompts, a vowel, no repeated-letter artifacts, stable uppercase length, and representative recognizable expansion words. These are structural/display-readability checks, not a dictionary or age-rating claim.

- animals: 212
- small_creatures: 216
- nature: 232
- weather_space: 232
- food: 279
- home: 285
- clothing: 149
- actions: 347
- places_travel: 189
- sports_games: 143
- arts_learning: 216
- people_feelings: 239
- qualities: 261

Total: **3,000 unique words**.
