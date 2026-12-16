# 10 — Implementation Plan

## Delivered

- [x] Migrate 120 MapSVG exports + amCharts country maps into
      `packages/landing/public/maps/<region>/<group>/` (214 standard + 12
      variant-only entries; 195 hexagon variants under
      `public/variants/hexagon/`).
- [x] `scripts/generate-maps.py` — folder→region/group mapping, `NAMES` table,
      `mapsvg:geoViewBox` parsing, `maps.ts` emission.
- [x] `@vectors/maps` package — types, `MAPS`, `MAP_REGIONS`, lookup/search
      helpers, contract tests.
- [x] `@vectors/landing` — atlas gallery (search + region filter),
      `/maps/[code]/` detail pages via `generateStaticParams`, sitemap,
      shared molecules, custom DaisyUI themes.
- [x] CI — landing build + Pages deploy, maps lint/test.
- [x] Repo hygiene — husky/commitlint/lint-staged, renovate,
      AGENTS.md/README.md.

## Possible next steps

- [ ] Per-map download counts / analytics (needs a backend — out of scope).
- [ ] SVG optimisation pass (svgo) if file weight becomes an issue.
- [ ] More territories or alternate projections (e.g. equal-earth, Robinson).
- [ ] Client-side "copy SVG markup" button on map pages.
