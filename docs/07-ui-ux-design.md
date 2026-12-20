# 07 — UI/UX Design

- **Landing site** (`packages/landing`) — Next.js static export under
  `basePath: /open.vectors`, deployed to GitHub Pages. Shared molecules
  (Navbar/Hero/Features/CTA/Footer) follow the cross-repo contract;
  DaisyUI themes, Inter via `next/font`.
- **In-browser converter** (`packages/app`) — paste/drop an image, get
  SVG or PNG entirely client-side via `@vectors/wasm`; nothing is
  uploaded.
- **CLI UX** — stderr carries the human summary (`--quiet` suppresses);
  stdout carries only command output so it composes with pipes. Errors
  are structured and exit non-zero.
- **Editor extensions** — browser, VS Code, Zed and JetBrains surfaces
  expose trace/render through the shared CLI/WASM engine; per-package
  UX lives in each extension's own docs.
