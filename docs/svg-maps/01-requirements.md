# 01 — Requirements

## Functional requirements

| ID   | Requirement                                                                                                              |
| ---- | ------------------------------------------------------------------------------------------------------------------------ |
| FR-1 | Browse all maps on a single searchable/filterable gallery page.                                                          |
| FR-2 | One dedicated page per map (`/maps/<code>/`) with preview, metadata, prev/next navigation, and a direct `.svg` download. |
| FR-3 | Search by name, ISO-style code, or region; filter by region.                                                             |
| FR-4 | Every map SVG is downloadable as a static file under `/maps/...`.                                                        |
| FR-5 | Catalog (`maps.ts`) is generated from the SVG files on disk — never hand-edited.                                         |
| FR-6 | `sitemap.xml` lists the home page and every map page.                                                                    |
| FR-7 | amCharts-derived maps keep visible CC BY 4.0 attribution.                                                                |

## Non-functional requirements

| ID    | Requirement                                                          |
| ----- | -------------------------------------------------------------------- |
| NFR-1 | Fully static output (`output: "export"`) — no server runtime.        |
| NFR-2 | Works under GitHub Pages project-site `basePath` `/vectors`.         |
| NFR-3 | Deterministic builds: `pnpm install --frozen-lockfile`, pinned deps. |
| NFR-4 | Typecheck, lint, and tests must pass in CI on every push/PR.         |
| NFR-5 | SVGs are resolution-independent; pages must not rasterise them.      |
| NFR-6 | Conventional Commits enforced; lint-staged formats staged files.     |
