# 02 — Features

## Gallery (`/`)

- Hero section with site intro and stats.
- `MapGallery` component: live search (name / code / region), region filter
  chips, grouped grid of map cards.
- Features and CTA sections; amCharts CC BY 4.0 attribution in the footer area.

## Map pages (`/maps/<code>/`)

- Prerendered via `generateStaticParams()` — one HTML page per catalog entry.
- Header: map name, filename, group, region, `geoViewBox` when present.
- Large `<img>` preview served from `public/maps/` (or the first variant
  when the map is variant-only, `file: null`).
- "Download SVG" button linking to the raw file (`mapUrl(file)` + `download`).
- "Variants" section listing each `SvgMapVariant` (label, preview,
  `variantUrl(file)` download) when `map.variants` is non-empty.
- Prev/next navigation through the catalog order.
- Per-page metadata + canonical URL for SEO.

## Catalog package (`@vectors/maps`)

- `MAPS` — readonly array of `SvgMap` entries (226).
- `MAP_REGIONS` — the six region literals.
- `getMap(code)`, `mapsInRegion(region)`, `searchMaps(query, region?)`.

## Tooling

- `scripts/generate-maps.py` — scans `public/maps/` and `public/variants/`,
  parses `mapsvg:geoViewBox`, slugifies group folders, emits `maps.ts`.
- `scripts/generate-maps.py` — regenerates the catalog after SVG assets change.
- CI: landing build+deploy to Pages, maps lint/test job.
