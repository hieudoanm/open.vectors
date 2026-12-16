# 08 — Tech Stack

| Layer             | Choice                                    | Version (pinned)           |
| ----------------- | ----------------------------------------- | -------------------------- |
| Runtime           | Node.js                                   | 26.14.0 (`.nvmrc`)         |
| Package manager   | pnpm                                      | 12.26.0 (`packageManager`) |
| Monorepo          | Turborepo                                 | 2.11.13                    |
| Framework         | Next.js (App Router, static export)       | 16.4.6                     |
| UI                | React                                     | 19.3.1                     |
| Styling           | Tailwind CSS 4 + DaisyUI 5                | 4.3.5 / 5.8.3              |
| Language          | TypeScript (strict)                       | 6.0.3                      |
| Unit tests        | Vitest                                    | 5.1.2                      |
| Lint/format       | ESLint 10 + typescript-eslint, Prettier 3 | —                          |
| Catalog generator | Python 3 stdlib only                      | —                          |
| Hosting           | GitHub Pages (static `out/`)              | —                          |
| Git hooks         | Husky 9 + lint-staged + commitlint        | —                          |

## Rationale

- **Static export** keeps hosting free and the attack surface zero; the whole
  site is prerendered HTML + SVG.
- **`@vectors/maps` as a TS-source package** (`exports: "./src/index.ts"` +
  `transpilePackages`) avoids a build step and keeps one catalog contract
  shared by tests and site.
- **Python stdlib generator** — no npm dependency for the codegen step; regex
  over the first ~4 KB of each SVG is enough for `mapsvg:geoViewBox`.
