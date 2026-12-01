# Word bank

AI-assisted original curation of common English vocabulary for family play. Words were selected from general vocabulary, not copied from a corpus, dictionary export, or third-party game deck. Categories describe intended everyday meanings. Vocabulary includes beginner and familiar school-age words rather than a formal reading level.

The project intends to use the MIT license for its code, documentation, and selection to the extent rights apply. No copyright is asserted over individual words. This statement neither claims a third-party corpus license nor replaces the project LICENSE file.

## Format and curation

The ES module src/words.js exports const WORDS, an object of space-separated strings. Entries contain lowercase ASCII letters only and at most 12 letters. Selection avoids phrases, proper names, brands, offensive language, adult content, and violent subject matter. Household objects and actions use their ordinary nonviolent meanings. No external vocabulary sources or dependencies were used.

## Node validation

Node assertions verified 10–15 categories, at least 1,100 entries, global uniqueness, and /^[a-z]{1,12}$/ for every entry. Semantic suitability was reviewed during curation; character and count checks alone do not establish semantic suitability.

- animals: 117
- small_creatures: 112
- nature: 127
- weather_space: 127
- food: 174
- home: 180
- clothing: 149
- actions: 243
- places_travel: 189
- sports_games: 143
- arts_learning: 216
- people_feelings: 239
- qualities: 261

Total: 2277 unique words in 13 categories.
