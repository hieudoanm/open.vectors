# vectors — editor extensions

Editor integrations for [vectors](https://github.com/hieudoanm/open.vectors) —
PNG/JPEG → SVG conversion inside the editor, powered by the same `vectors-core`
tracer as the CLI, landing converter, and browser extension.

| Editor    | Directory    | Stack           | How it works                                                                              |
| --------- | ------------ | --------------- | ----------------------------------------------------------------------------------------- |
| VS Code   | `vscode/`    | TypeScript+wasm | **Convert Image to SVG** command via `vectors-core` wasm (`@open.vectors/vectors-vscode`) |
| Zed       | `zed/`       | Rust            | `/vectors <image>` slash command drives the `vectors` CLI                                 |
| JetBrains | `jetbrains/` | Kotlin + Gradle | Right-click image → **Convert Image to SVG** via the `vectors` CLI                        |

## Build

```bash
# VS Code — builds crates/vectors-core wasm on demand (make build-wasm)
pnpm --filter @open.vectors/vectors-vscode build
pnpm --filter @open.vectors/vectors-vscode package        # → build/@open.vectors/vectors-vscode.vsix

# Zed
make -C packages/extensions/editors/zed package

# JetBrains — plugin zip + kover coverage gate
cd packages/extensions/editors/jetbrains && ./gradlew buildPlugin test koverVerify
```

Per-extension READMEs and `AGENTS.md` files document commands, packaging, and
conventions in detail.
