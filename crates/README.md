# crates/ — open.vectors Rust workspace

The Rust workspace behind the image-to-SVG tracer — tracing pipeline core
consumed by the CLI and wasm bindings.

Members of the root Cargo workspace. Clients (CLI, desktop, extensions, landing)
never reimplement shared logic — they consume these crates.

| Crate                           | Kind                         | Purpose                                            |
| ------------------------------- | ---------------------------- | -------------------------------------------------- |
| [`vectors-cli`](vectors-cli/)   | library + binary (`vectors`) | Raster to vector image tracer: PNG/JPG in, SVG out |
| [`vectors-core`](vectors-core/) | library                      | Raster to vector image tracer core                 |

## Commands

```bash
cargo test --workspace
cargo clippy --workspace --all-targets -- -D warnings
cargo fmt --all -- --check
cargo run -p vectors-cli    # run the CLI
```
