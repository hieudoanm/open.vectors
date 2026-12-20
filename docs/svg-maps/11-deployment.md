# 11 — Deployment

## GitHub Pages

The landing package is a Next.js **static export** (`output: "export"` →
`packages/landing/out/`). Production builds set:

```ts
basePath = '/open.vectors';
assetPrefix = '/open.vectors';
```

so the site lives at <https://hieudoanm.github.io/open.vectors/>; the atlas index is <https://hieudoanm.github.io/open.vectors/maps/>.

> `public/` assets bypass `basePath` — always reference them through
> `src/lib/paths.ts` (`BASE`, `mapUrl`).

## CI pipeline (`.github/workflows/ci.yaml`)

1. **`landing-build`** (every push/PR): pnpm install → typecheck → lint →
   test → `next build`. On `master`, uploads `packages/landing/out` as the
   Pages artifact.
2. **`landing-deploy`** (`master` only): `actions/deploy-pages` publishes the
   artifact to GitHub Pages.
3. **`maps-quality`**: typecheck/lint/test for `@vectors/maps`.

## Local production preview

```bash
pnpm build
cd packages/landing && pnpm exec serve out   # or any static server
```

Note: locally `NODE_ENV=development` leaves `basePath` empty, so `pnpm dev`
serves at `/`; the `/open.vectors` prefix only applies to production builds.
