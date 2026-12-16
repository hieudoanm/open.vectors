# 07 — UI/UX Design

## Pages

- **Home** — `Hero` (title, tagline, stats, terminal-style demo), `MapGallery`
  (the interactive atlas), `Features`, `CTA`, `Footer`.
- **Map page** — back link to `/#atlas`, title block (name, filename, group,
  region, geoViewBox), preview card, download button, prev/next nav.

## Components

- `src/components/molecules/` — `Navbar`, `Hero`, `Features`, `CTA`, `Footer`,
  `SectionHead`, `Terminal`, `ThemeToggle`: **byte-identical** across
  `hieudoanm/*/packages/landing`; never fork, pass content via props.
- `src/components/routes/maps/MapGallery.tsx` — the only app-specific
  component: search input, region chips, card grid grouped by region.

## Theming

- DaisyUI 5 themes `svgmaps` / `svgmaps-dark` (custom, in `globals.css`),
  `data-theme` on `<html>`, init script + `ThemeToggle` storage key
  `svgmaps-theme`; light default, dark via `prefers-color-scheme` fallback.
- Inter via `next/font`; Tailwind CSS 4 + `prettier-plugin-tailwindcss`.

## Accessibility & robustness

- Semantic headings, `aria-label` on the theme toggle, `alt`-equivalent `title`
  on previews.
- `error.tsx`, `global-error.tsx`, `not-found.tsx`, `loading.tsx` cover the
  static-export edge cases.
- `images.unoptimized` — SVG previews are `<img>` (not `next/image`) so they
  stay resolution-independent.
