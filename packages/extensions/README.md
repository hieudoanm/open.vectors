# packages/extensions — open.vectors editor + browser extensions

Extensions for [open.vectors](../../README.md), the PNG/JPEG → SVG vectorizer.
Two surfaces share the same tracing engine:

- `editors/` — VS Code, Zed and JetBrains integrations
- `browsers/` — Chromium MV3 + Firefox MV2 browser extension

See each subdirectory's `AGENTS.md` for details.

## Editors

- `editors/vscode/` (`@open.vectors/vectors-vscode`) — **Vectors: Convert Image
  to SVG**: traces images with the same `@open.vectors/core` wasm build used by
  the CLI, landing converter, and browser extension.
- `editors/zed/` (`vectors-zed`) — `/vectors <image>` assistant slash command;
  contains no tracing code — shells out to the `vectors` CLI (`Worktree::which`,
  else auto-downloads the matching `cli-vectors-*` release asset via
  `zed::download_file`).
- `editors/jetbrains/` (`vectors-jetbrains`) — IntelliJ Platform plugin
  (Kotlin): `Vectors → Convert Image to SVG` shells out to the `vectors` CLI;
  path configurable in Settings → Tools → vectors.

## Browsers

- `browsers/` (`@open.vectors/browser`) — right-click a PNG/JPEG on any page,
  trace it to SVG via the `vectors` wasm build, download the result. Two
  variants from one sourcebase: MV3 (`dist/v3`, Chrome/Edge/Firefox ≥ 109) and
  MV2 (`dist/v2`, Firefox legacy / older Chrome). Context-menu image detection
  walks the DOM (`findImageSrc`, ≤3 hops); conversion runs in an offscreen
  document on MV3.

## Commands

Run inside each package directory:

```bash
pnpm install && pnpm build:wasm && pnpm build   # vscode (first build builds wasm)
cargo build --target wasm32-wasip2              # zed
./gradlew build                                 # jetbrains
pnpm typecheck && pnpm test && pnpm build       # browsers
```

## Conventions

- Tracing logic lives in `vectors-core`/`@open.vectors/core` — editors and the
  browser extension must not fork it; Zed/JetBrains intentionally shell out to
  the CLI instead.
- Browser extension ships MV2 + MV3 from one sourcebase; keep manifests and
  download flows in sync across both.
