# 06 — API Specification

There is no backend API. The "API" surface is the static site itself plus the
`@vectors/maps` package contract.

## Routes (production basePath `/open.vectors`)

| Route                                | Description                                |
| ------------------------------------ | ------------------------------------------ |
| `/maps/`                             | Gallery: search + region filter + map grid |
| `/maps/<code>/`                      | Map detail page (226 prerendered entries)  |
| `/maps/<region>/<group>/<code>.svg`  | Raw SVG asset (download)                   |
| `/variants/<id>/<region>/<code>.svg` | Variant SVG asset (download)               |
| `/sitemap.xml`                       | Home, docs, atlas index, and all map pages |
| `/robots.txt`                        | Allow all + sitemap pointer                |
| `404`                                | `not-found` page for unknown codes         |

Unknown `/maps/<code>/` codes return the 404 page (`notFound()` in the page
component; `generateStaticParams` only emits known codes).

## `@vectors/maps` exports

```ts
MAPS: readonly SvgMap[]
MAP_REGIONS: readonly MapRegion[]
getMap(code: string): SvgMap | undefined
mapsInRegion(region: MapRegion): SvgMap[]
searchMaps(query: string, region?: MapRegion): SvgMap[]
```

## Conventions for consumers

- Always build asset URLs via `mapUrl(file)` / `variantUrl(file)` / `BASE` from
  `packages/landing/src/lib/paths.ts` — `public/` files bypass `basePath`.
- `transpilePackages: ['@vectors/maps']` lets Next consume the TS source
  directly; no build step is needed for the data package.
