# 09 — Testing Strategy

## Unit / contract tests

- `packages/libs/maps/tests/maps.test.ts` (Vitest) enforces the catalog contract:
  - exactly **226** entries, unique `code`s;
  - every `file` matches `<region>/<group>/<code>.svg` (or `world/<code>.svg`);
  - every `region` is in `MAP_REGIONS`;
  - `getMap`/`searchMaps`/`mapsInRegion` behaviour incl. edge cases;
  - Oceania membership snapshot.
- `packages/landing` Vitest suite for components/lib (`passWithNoTests` safe).

## What is intentionally not tested

- Pixel rendering of SVGs (they are vendor assets).
- Playwright e2e — the site is fully static; contract tests + static export
  cover the risk surface. (Add e2e if interactive gallery behaviour grows.)

## CI gates (`.github/workflows/ci.yaml`)

| Job              | Steps                                                                      |
| ---------------- | -------------------------------------------------------------------------- |
| `landing-build`  | install → typecheck → lint → test → `next build` → Pages artifact (master) |
| `landing-deploy` | `actions/deploy-pages` on master                                           |
| `maps-quality`   | typecheck → lint → test for `@vectors/maps`                                |

All jobs run on push to `master`, PRs to `master`, and manual dispatch.
`pnpm install` resolves the committed workspace lockfile; run it before the package-level checks.
