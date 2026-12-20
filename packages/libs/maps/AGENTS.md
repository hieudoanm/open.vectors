# AGENTS.md — `packages/libs/maps`

`@vectors/maps` is the generated catalog contract for the SVG map atlas: one
`SvgMap` entry per country/territory/region/world map, plus lookup and search
helpers consumed by `packages/landing`.

## Commands

```bash
pnpm typecheck
pnpm lint
pnpm test
python3 scripts/generate-maps.py   # from the repository root after SVG changes
```

## Conventions

- `src/maps.ts` is generated — never edit it by hand. Update the name, region,
  group, or variant tables in `scripts/generate-maps.py` and re-run it.
- Standard SVGs live in
  `packages/landing/public/maps/<region>/<group>/<code>.svg`; world/continent
  files sit directly under `world/`.
- Variant SVGs live in
  `packages/landing/public/variants/<id>/<region>/<code>.svg` and attach to
  catalog entries by `code`.
- Keep the catalog deterministic and cover contract changes in
  `tests/maps.test.ts`.
