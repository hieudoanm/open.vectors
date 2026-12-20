# AGENTS.md — packages/landing

Next.js 16 (App Router) static-export site for open.vectors — PNG/JPEG → SVG
tracing demo, docs, downloads, and the SVG map atlas. Deployed to GitHub Pages
under `/open.vectors/` (`basePath: "/open.vectors"` in production).

## Commands

```bash
pnpm install
pnpm run dev      # dev server (basePath applies)
pnpm run build    # static export → out/ (uploaded to Pages by CI)
pnpm run lint
pnpm run typecheck
pnpm run test     # vitest
```

## Structure

- `src/app/` — routes: `/` (landing + converter), `/editor/`,
  `/docs/[[...slug]]`, `/downloads/`, `/maps/`, `/maps/[code]/`, `sitemap.ts`.
- `src/components/` — `Converter.tsx`, `Dropzone.tsx`, `FilePreview.tsx`,
  `ResultView.tsx` (client wasm pipeline), `editors/svg/` (browser SVG editor) +
  shared `molecules/`.
- `src/lib/` — `core.ts` (`@vectors/core` wasm bindings), `docs.ts`,
  `sections.ts`, `log.ts`, `paths.ts` (`mapUrl`/`variantUrl` for static SVGs).
- `public/` — favicon, logo, og, robots, llms.txt, humans.txt, plus
  `maps/<region>/<group>/<code>.svg` and `variants/<id>/<region>/<code>.svg`.

## Conventions

- Keep `output: "export"` — no server features or API routes.
- `basePath` is `/open.vectors` in production; raw asset URLs must include it.
- Themes `vectors-light`/`vectors-dark` (dark default) on `<html>` via
  `data-theme`; keep the init script and toggle storage key in sync.
- Conversion runs fully client-side via `@vectors/core` wasm — keep the
  graceful-degradation path when wasm is unavailable.
- The map catalog comes from `@vectors/maps`; `packages/libs/maps/src/maps.ts`
  is generated. Run `python3 scripts/generate-maps.py` from the repository root
  after adding, removing, or moving SVGs. Use `mapUrl`/`variantUrl` for raw
  public asset URLs so the `/open.vectors` production prefix is preserved.
- Downloads page asset names must match `packages/extensions/browsers`
  (`vectors-v{2,3}.{zip,xpi,crx}`) and the CLI release artifacts.

## Validation

`pnpm run lint` + `pnpm run typecheck` + `pnpm run test` + `pnpm run build`
(must produce `out/`).
