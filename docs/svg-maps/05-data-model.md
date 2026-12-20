# 05 — Data Model

## `SvgMap` (packages/libs/maps/src/maps.ts — generated)

```ts
export type MapRegion =
  'Africa' | 'Americas' | 'Asia' | 'Europe' | 'Oceania' | 'World';

export interface SvgMap {
  code: string; // file stem + URL slug: /maps/<code>/  (e.g. "fra")
  name: string; // display name (e.g. "France") — from NAMES table
  region: MapRegion; // top-level folder → region
  group: string | null; // subregion folder display name, null for world/continent maps
  file: string | null; // path inside public/maps/; null when the map only exists as variants
  geoViewBox: string | null; // 'minLon minLat maxLon maxLat' from mapsvg: metadata
  width: number | null;
  height: number | null;
  variants?: readonly SvgMapVariant[]; // alternative renderings of the same map
}

export interface SvgMapVariant {
  id: string; // variant identifier, e.g. "hexagon"
  label: string; // display label, e.g. "Hexagon"
  file: string; // path inside public/variants/, e.g. "hexagon/europe/fra.svg"
  width: number | null;
  height: number | null;
}
```

## File-system contract

```text
public/maps/<region-folder>/<group-folder>/<code>.svg   # grouped maps
public/maps/world/<code>.svg                            # world/continent maps
public/variants/<variant-id>/<region-folder>/<code>.svg  # variants (no group level)
```

- `<region-folder>` ∈ `africa americas asia europe oceania world` → `MapRegion`.
- `<group-folder>` slug → display name via `GROUPS` (e.g. `western-europe` →
  `Western Europe`); `world/` has no group level.
- `<variant-id>` ∈ keys of `VARIANTS` in the generator (`hexagon` → `Hexagon`).
- `<code>` is the ISO-3166-ish alpha-3 stem; slugified group names must match
  the `slug()` rules in the data tests (lowercase, `&` stripped, non-alnum → `-`).
- Variants attach to the `SvgMap` entry with the same `code`. Codes that have
  no standard outline SVG become variant-only entries (`file: null`) whose
  subregion comes from `VARIANT_ONLY_GROUPS`.
- Current variant set: `hexagon` — hex-tile cartograms of first-level
  subdivisions for all 195 UN member states (source:
  `hieudoanm.github.io/images/svg/maps/hexagon`).

## SVG sources

- **MapSVG exports** — carry `mapsvg:geoViewBox="…"` in the `<svg>` attributes.
- **amCharts** — no geoViewBox (`null`); CC BY 4.0, attribution required.

## Helpers

- `getMap(code)` — O(1) lookup via a `Map` built once at module load.
- `mapsInRegion(region)` — filter preserving catalog order.
- `searchMaps(query, region?)` — case-insensitive substring on name, code,
  region; empty query returns all (optionally region-scoped).
