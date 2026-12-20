# 03 — User Stories

## Visitor (developer / designer)

- **US-1** As a visitor, I want to search for a country by name so that I can
  find its map quickly. _Acceptance:_ typing "canada" shows Canada; search is
  case-insensitive and matches name, code, and region.
- **US-2** As a visitor, I want to filter maps by region (Africa, Americas,
  Asia, Europe, Oceania, World) so that I can browse a continent at a time.
- **US-3** As a visitor, I want a dedicated page per map with a large preview
  so that I can inspect the artwork before downloading.
- **US-4** As a visitor, I want a one-click "Download SVG" button so that I can
  save the raw vector file.
- **US-5** As a visitor, I want prev/next navigation on a map page so that I
  can browse neighbouring entries without returning to the gallery.
- **US-6** As a visitor, I want the site to work on GitHub Pages under
  `/open.vectors/` so that all assets resolve without a server.

## Maintainer (repo owner)

- **US-7** As a maintainer, I want to drop an SVG into
  `public/maps/<region>/<group>/` (or `public/variants/<id>/<region>/`)
  and re-run one command so that the catalog
  and site update automatically. _Acceptance:_ `python3
scripts/generate-maps.py` regenerates `maps.ts`; build emits a new
  `/maps/<code>/` page.
- **US-8** As a maintainer, I want the catalog contract tested so that a bad
  folder/name pairing fails CI instead of shipping a broken page.
- **US-9** As a maintainer, I want generated files marked "do not edit" so
  that hand edits are not lost on the next regeneration.
