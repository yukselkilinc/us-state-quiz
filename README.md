# State Quiz

A US state map quiz built as an installable, offline-capable web app for iPhone. No build step, no dependencies.

## Modes
- **Find it**: all 50 states in random order. Slide on the map (on phones a magnifier follows your finger), then confirm. In both map modes there is a Show flags switch; in Find it, two switches: one marks the states already asked (tint, abbreviation and capital dot), the other fills those states with their flag and removes the dot.
- **Pick & place**: all 50 states, sorted by population, A to Z or statehood date (oldest first). Pick one, place it on the map, confirm. Placed states cannot be picked again.

- **Type it**: type all 50 state names against the clock. The name leaves the box the moment its last letter is typed and flies to its state on the map. The clock starts with your first letter. Best is the most states, then the fastest time (time of the last state found). Give up shows what you missed.
- **Nickname / Flag / Capital**: guess the state from one clue (four choices, confirm). A correct answer reveals everything about the state, including where it is.
- **Landmark**: guess the state from a landmark, one per state, picked at random each round. The answer shows the city and links to the state's other landmarks. Names that contain the state's name are never asked.

**Landmarks** (bottom of the main menu): every landmark by state, with its city, and a search across all of them. Photos come from Wikimedia Commons (credits in [PHOTO_CREDITS.md](PHOTO_CREDITS.md)), downloaded by `tools/fetch_landmark_photos.py` through the *Landmark photos* GitHub Action; tap one to enlarge it. The data is in `landmarks.js`; "near" marks places outside city limits or spread over a wide area.

In the Capital quiz, most capitals show their official, current city flag under the city name (Raleigh shows both sides; Augusta, Carson City, Concord, Dover, Helena, Lansing and Olympia have none, as no freely licensed picture was found). `tools/build_city_flags.py` makes those pictures (`flags/city`) from the source files, blacking out lettering that names the state, as below. Santa Fe's is the yellow one from its ordinance, Salt Lake City's is the 2020 sego flag, and Montgomery's is the one that took effect on Oct 1, 2026.

In the Flag quiz, lettering that names the state is blacked out (`tools/redact_flags.py` makes those copies). Colorado's big C is left as is. The Nickname quiz never offers Oregon and Wisconsin together.


**Main menu extras**: a waving U.S. flag on the mountain top (official proportions, drawn in `scene.js`; it stands still if the device asks for reduced motion), and a small D.C. diamond at the bottom left that opens a page about Washington, D.C.: flag, nicknames, license plate, facts and history. The plate there is an illustration, because no photo of it is in the plate collections used here.

**County line** (a tiny road sign at the bottom of the main menu): every county of a state, biggest first, with the one holding the capital marked. Data: U.S. Census Bureau, Vintage 2025, rebuilt with `tools/build_counties.py`. Connecticut is listed by the Census Bureau's new planning regions.

On a desktop computer the layout is wider, with a larger map and larger pictures, and no magnifier.

Capitals are dots on the map. Touching the northeast opens a close-up. Tap a flag or license plate to enlarge it.

## Play on iPhone
Open the GitHub Pages URL in Safari, tap **Share**, then **Add to Home Screen**.

## Run locally
    python3 -m http.server 8000

When you change any file, bump `VERSION` in `sw.js` so installed copies update (and `IMAGES` if a flag or plate picture changes).

An icon change only shows after removing the app from the Home Screen and adding it again.

Each state shows its capital, the date it joined the Union (ratification for the original 13) and a short note on how the land became part of the U.S. Some states were assembled from several acquisitions, so the note is simplified.

## Data and credits
- Fonts: Overpass and Pacifico, SIL Open Font License (see `fonts/`).
- Population: U.S. Census Bureau, Vintage 2025 estimates (July 1, 2025).
- Map shapes: [us-atlas](https://github.com/topojson/us-atlas) (ISC), from U.S. Census cartographic boundaries.
- Flags: [noto-emoji region-flags](https://github.com/googlefonts/noto-emoji/tree/main/third_party/region-flags) (public domain / exempt; this includes the D.C. flag in `dc/flag.svg`); Minnesota, Mississippi and Utah current designs from [us-state-flags](https://www.npmjs.com/package/us-state-flags) (ISC).
- License plates: Wikimedia Commons photos, see [PLATES.md](PLATES.md). Several show older designs.
- City flags: sources and licenses in [CITY_FLAGS.md](CITY_FLAGS.md).
- Full notices: [THIRD_PARTY_LICENSES.md](THIRD_PARTY_LICENSES.md).

50 states only: no D.C. or territories yet.
