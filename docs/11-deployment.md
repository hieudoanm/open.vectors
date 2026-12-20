# 11 — Deployment

- **CI** (`.github/workflows/ci.yaml`) — `cli-quality` (fmt/clippy/test),
  `cli-build` matrix (ubuntu, macOS arm64/x64, Windows) producing
  `cli-vectors-<triple>` artifacts merged into the `latest` GitHub
  release; wasm build for `vectors-core`; landing build/deploy.
- **Releases** — `cli-vectors-<target-triple>` binaries attached to GitHub
  Releases; naming is a contract shared by CI, `PACKAGING.md`,
  `DOWNLOADS.md` and `scripts/install.sh`.
- **Container** — multi-stage `Dockerfile` for self-hosted `serve`.
- **Web** — `packages/landing` static export → GitHub Pages under
  `basePath: /open.vectors`.
- **Install** — `scripts/install.sh` resolves `latest` (or a tag) and
  verifies checksums where provided.
