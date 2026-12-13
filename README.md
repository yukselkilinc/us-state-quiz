# State Quiz

A US state map quiz built as an installable, offline-capable web app for iPhone. No build step, no dependencies.

## Modes
- **Find it**: a random state is shown; slide on the map (a magnifier follows your finger), then confirm. Rounds of 10, 25 or 50.
- **Pick & place**: all 50 states, sorted by population or A to Z. Pick one, place it on the map, confirm.

## Play on iPhone
Open the GitHub Pages URL in Safari, tap **Share**, then **Add to Home Screen**.

## Run locally
    python3 -m http.server 8000

When you change any file, bump `VERSION` in `sw.js` so installed copies update.

Each state shows its capital, the date it joined the Union (ratification for the original 13) and a short note on how the land became part of the U.S. Some states were assembled from several acquisitions, so the note is simplified.

## Data and credits
- Population: U.S. Census Bureau, Vintage 2025 estimates (July 1, 2025).
- Map shapes: [us-atlas](https://github.com/topojson/us-atlas) (ISC), from U.S. Census cartographic boundaries.
- Flags: [noto-emoji region-flags](https://github.com/googlefonts/noto-emoji/tree/main/third_party/region-flags) (public domain / exempt); Minnesota, Mississippi and Utah current designs from [us-state-flags](https://www.npmjs.com/package/us-state-flags) (ISC).
- License plates: real images, see [PLATES.md](PLATES.md). Most are openly licensed Wikimedia Commons photos; eight are official state sample images with no stated license. Arkansas, Idaho, Kansas, Ohio, Oklahoma, Pennsylvania, South Carolina and Wyoming still show older designs. Tap a plate to enlarge it.

50 states only: no D.C. or territories yet.
