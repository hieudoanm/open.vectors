# 00 — Overview

**svg.maps** is a collection of country and world maps shipped as clean,
resolution-independent SVG files, plus a static gallery website to browse,
preview, search, and download them.

It was migrated out of `drive/images/svg/maps` (the original 120 MapSVG-style
exports) into a shared catalog contract (`packages/libs/maps`) and a Next.js static-export
gallery (`packages/landing`). The collection has since been merged into the
vectors workspace.

## Goals

- Every map is a single self-contained `.svg` file, organised by
  `region/group/code` on disk.
- One generated catalog (`packages/libs/maps/src/maps.ts`) is the single source of
  truth for code, name, region, group, file path, and geo metadata.
- The gallery is a fully static site — no server, no client data fetching —
  deployed to GitHub Pages at `https://hieudoanm.github.io/open.vectors/maps/`.

## Non-goals

- No map rendering engine, tile server, or interactive GIS features.
- No user accounts, uploads, or server-side storage.
- No API beyond what the static site itself serves.

## Scale

- **226 maps** across 6 regions (Africa, Americas, Asia, Europe, Oceania,
  World) and ~30 subregion groups.
- 227 prerendered atlas pages (the `/maps/` index plus one page per map).
- Two SVG sources: original MapSVG exports (`mapsvg:geoViewBox` metadata) and
  amCharts country/territory maps (CC BY 4.0, attribution kept on the site).
