# 12 — Operations

## Adding or removing a map

1. Drop/move the `.svg` under
   `packages/landing/public/maps/<region>/<group>/<code>.svg`
   (`world/` files sit directly under `world/`).
2. If the folder/name is new, add entries to `FOLDERS`, `GROUPS`, `NAMES` in
   `scripts/generate-maps.py`.
3. Regenerate the catalog:

   ```bash
   python3 scripts/generate-maps.py
   ```

4. `pnpm typecheck && pnpm lint && pnpm test && pnpm build` — the data tests
   will fail if the file path contract is violated (wrong folder, bad slug,
   duplicate code).
5. Commit with a Conventional Commit message; CI deploys on merge to master.

## Changing display names / regions

Edit the tables in `scripts/generate-maps.py` — **never** `maps.ts` (it is
generated; the header says so and tests enforce the contract).

## Routine checks

```bash
pnpm install    # install workspace dependencies
pnpm typecheck  # turbo typecheck
pnpm lint       # turbo lint
pnpm test       # turbo test (vitest)
pnpm build      # turbo build → packages/landing/out
```

## Licensing notes

- Repo code: MIT (`LICENSE`).
- amCharts-derived SVGs: CC BY 4.0 — keep the attribution on the atlas page
  and in README.md; do not strip it.
- MapSVG exports: verify per-file terms before redistributing commercially.

---

- **Add a map:** drop SVG in `public/maps/<region>/<group>/`, update
  `FOLDERS`/`GROUPS`/`NAMES` in `scripts/generate-maps.py` if needed, run
  `python3 scripts/generate-maps.py`, verify `pnpm test` (contract tests),
  push — CI deploys.
- **Rename/re-region:** same flow; `file` paths are derived from folders.
- **Local checks:** `pnpm install && pnpm typecheck && pnpm lint && pnpm test && pnpm build`.
- **Licensing:** MIT for code; amCharts SVGs are CC BY 4.0 (keep attribution);
  check MapSVG export terms before commercial reuse.
- **Rollback:** revert the commit on `master` — Pages redeploys the previous
  `out/` on the next push.
