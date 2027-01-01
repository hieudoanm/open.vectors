#!/usr/bin/env bash
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
CRATES_DIR="$REPO_ROOT/crates"
BROWSER_DIR="$REPO_ROOT/packages/extensions/browsers"
VSCODE_DIR="$REPO_ROOT/packages/extensions/editors/vscode"
ZED_DIR="$REPO_ROOT/packages/extensions/editors/zed"
JETBRAINS_DIR="$REPO_ROOT/packages/extensions/editors/jetbrains"

ts() { date '+%Y-%m-%dT%H:%M:%S%z'; }

log()   { printf '[%s] [INFO ] %s\n' "$(ts)" "$*"; }
warn()  { printf '[%s] [WARN ] %s\n' "$(ts)" "$*" >&2; }
error() { printf '[%s] [ERROR] %s\n' "$(ts)" "$*" >&2; }
die()   { error "$*"; exit 1; }

usage() {
  cat <<'EOF'
Usage: install-local.sh [--cli|--firefox|--chrome|--vscode|--zed|--jetbrains] [DEST]

  --cli        Build the vectors CLI from source and install it (default)
  --firefox    Build the MV2 extension and install vectors-v2.xpi for Firefox
  --chrome     Build the MV3 extension and unpack vectors-v3.zip for Chrome/Edge
  --vscode     Build the VS Code extension and install @open.vectors/vectors-vscode.vsix
  --zed        Build the Zed extension and unpack extension-zed-vectors.tar.gz
  --jetbrains  Build the JetBrains plugin and copy vectors-jetbrains zip

DEST is the install path for --cli, the download directory for --firefox,
--vscode, --zed and --jetbrains, or the extension directory for --chrome.
EOF
  exit "${1:-0}"
}

# --- Parse arguments -------------------------------------------------------
MODE=cli
DEST=""
for arg in "$@"; do
  case "$arg" in
    --cli)     MODE=cli ;;
    --firefox) MODE=firefox ;;
    --chrome)  MODE=chrome ;;
    --vscode)  MODE=vscode ;;
    --zed)     MODE=zed ;;
    --jetbrains) MODE=jetbrains ;;
    -h|--help) usage 0 ;;
    --*)       die "Unknown flag: $arg" ;;
    *)         [ -z "$DEST" ] && DEST="$arg" || die "Unexpected argument: $arg" ;;
  esac
done

# --- Detect the OS ---------------------------------------------------------
case "$(uname -s)" in
  Linux*)   OS=linux ;;
  Darwin*)  OS=macos ;;
  MINGW*|MSYS*|CYGWIN*) OS=windows ;;
  *)        die "Unsupported OS: $(uname -s)" ;;
esac
log "Detected OS: $OS, mode: $MODE"

# --- CLI -------------------------------------------------------------------
install_cli() {
  command -v cargo >/dev/null 2>&1 || die "cargo not found; install Rust from https://rustup.rs"
  log "cargo $(cargo --version | awk '{print $2}')"

  # Pick a writable install destination.
  local dest="$DEST"
  if [ -z "$dest" ]; then
    dest="$(command -v vectors 2>/dev/null || true)"
    if [ -n "$dest" ]; then
      log "Found existing install at $dest; will overwrite"
    elif [ "$OS" = "macos" ] && [ -d "/opt/homebrew/bin" ] && [ -w "/opt/homebrew/bin" ]; then
      dest="/opt/homebrew/bin/vectors"
    elif [ "$OS" = "macos" ] && [ -d "/usr/local/bin" ] && [ -w "/usr/local/bin" ]; then
      dest="/usr/local/bin/vectors"
    elif [ -d "$HOME/.local/bin" ]; then
      mkdir -p "$HOME/.local/bin"
      dest="$HOME/.local/bin/vectors"
    elif [ "$OS" = "windows" ]; then
      dest="$HOME/bin/vectors.exe"
      mkdir -p "$HOME/bin"
    else
      die "Could not find a writable install directory; pass one explicitly."
    fi
  fi

  local dest_dir
  dest_dir="$(dirname "$dest")"
  mkdir -p "$dest_dir"
  [ -w "$dest_dir" ] || die "$dest_dir is not writable"

  log "Building release binary from $CRATES_DIR"
  (cd "$CRATES_DIR" && cargo build --release -p vectors-cli)

  local bin="$CRATES_DIR/target/release/vectors"
  [ "$OS" = "windows" ] && bin="$bin.exe"
  [ -x "$bin" ] || die "Build finished but $bin not found"
  log "Built $(wc -c < "$bin" | tr -d ' ') bytes at $bin"

  log "Installing to $dest"
  cp "$bin" "$dest"
  chmod +x "$dest"
  log "Installed vectors to $dest"

  if command -v "$dest" >/dev/null 2>&1; then
    log "Verifying install: $dest --version"
    "$dest" --version || true
  else
    log "Note: $dest is not on PATH yet. Add $dest_dir to your shell's PATH."
  fi
}

# --- Build the extension package -------------------------------------------
build_extension() {
  command -v pnpm >/dev/null 2>&1 || die "pnpm not found; install pnpm 12+"
  command -v make >/dev/null 2>&1 || die "make not found"
  log "Building extension package (wasm + dist + artifacts)"
  (cd "$BROWSER_DIR" && make package)
  local xpi="$BROWSER_DIR/download/vectors-v2.xpi"
  local zip="$BROWSER_DIR/download/vectors-v3.zip"
  [ -f "$xpi" ] || die "Expected $xpi after make package"
  [ -f "$zip" ] || die "Expected $zip after make package"
}

install_firefox() {
  build_extension
  local dir="$DEST"
  [ -z "$dir" ] && dir="$HOME/Downloads"
  mkdir -p "$dir"
  cp "$BROWSER_DIR/download/vectors-v2.xpi" "$dir/vectors-v2.xpi"
  log "Installed $dir/vectors-v2.xpi"
  cat <<EOF

Next steps (Firefox):
  1. Open about:debugging#/runtime/this-firefox
  2. Click "Load Temporary Add-on…" and pick:
       $dir/vectors-v2.xpi
EOF
}

install_chrome() {
  build_extension
  local dir="$DEST"
  [ -z "$dir" ] && dir="$HOME/.local/share/open.vectors/chrome-extension"
  mkdir -p "$dir"
  unzip -q -o "$BROWSER_DIR/download/vectors-v3.zip" -d "$dir"
  log "Unpacked extension to $dir"
  cat <<EOF

Next steps (Chrome/Edge):
  1. Open chrome://extensions (or edge://extensions)
  2. Enable "Developer mode"
  3. Click "Load unpacked" and pick:
       $dir
EOF
}

install_vscode() {
  command -v pnpm >/dev/null 2>&1 || die "pnpm not found; install pnpm 12+"
  log "Building VS Code extension (wasm + vsix)"
  rm -rf "$VSCODE_DIR/dist" "$VSCODE_DIR/build"
  (cd "$VSCODE_DIR" && pnpm build:wasm && pnpm package)
  local vsix="$VSCODE_DIR/build/@open.vectors/vectors-vscode.vsix"
  [ -f "$vsix" ] || die "Expected $vsix after pnpm package"

  local dir="$DEST"
  [ -z "$dir" ] && dir="$HOME/Downloads"
  mkdir -p "$dir"

  if command -v code >/dev/null 2>&1; then
    log "Installing extension: code --install-extension $vsix"
    if code --install-extension "$vsix"; then
      log "Installed @open.vectors/vectors-vscode"
    else
      warn "code --install-extension failed; install $vsix manually"
      cp "$vsix" "$dir/@open.vectors/vectors-vscode.vsix"
      log "Copied $dir/@open.vectors/vectors-vscode.vsix"
    fi
  else
    cp "$vsix" "$dir/@open.vectors/vectors-vscode.vsix"
    log "Copied $dir/@open.vectors/vectors-vscode.vsix"
    cat <<EOF

Next steps (VS Code):
  The 'code' CLI was not found. Install the extension manually:
  1. Open VS Code → Extensions view (Cmd+Shift+X)
  2. Click "…" → "Install from VSIX…"
  3. Pick: $dir/@open.vectors/vectors-vscode.vsix
EOF
  fi
}

install_zed() {
  command -v cargo >/dev/null 2>&1 || die "cargo not found; install Rust from https://rustup.rs"
  command -v make >/dev/null 2>&1 || die "make not found"
  log "Building Zed extension (wasm32-wasip2 + tarball)"
  rm -rf "$ZED_DIR/target" "$ZED_DIR/download"
  (cd "$ZED_DIR" && make package)
  local tarball="$ZED_DIR/download/extension-zed-vectors.tar.gz"
  [ -f "$tarball" ] || die "Expected $tarball after make package"

  local dir="$DEST"
  [ -z "$dir" ] && dir="$HOME/Downloads"
  mkdir -p "$dir/vectors-zed"
  tar -xzf "$tarball" -C "$dir/vectors-zed"
  log "Unpacked Zed extension to $dir/vectors-zed"
  cat <<EOF

Next steps (Zed):
  1. Open the command palette → "zed: install extension"
  2. Choose "Install Dev Extension"
  3. Select: $dir/vectors-zed
  Then use /vectors <image.png|jpg|jpeg> in the assistant panel.
EOF
}

install_jetbrains() {
  command -v java >/dev/null 2>&1 || die "java not found; install JDK 21+"
  log "Building JetBrains plugin (Gradle buildPlugin)"
  rm -rf "$JETBRAINS_DIR/build"
  (cd "$JETBRAINS_DIR" && ./gradlew buildPlugin --console=plain)
  local zip
  zip="$(ls -t "$JETBRAINS_DIR"/build/distributions/*.zip | head -1)"
  [ -n "$zip" ] || die "Expected a plugin zip under $JETBRAINS_DIR/build/distributions"

  local dir="$DEST"
  [ -z "$dir" ] && dir="$HOME/Downloads"
  mkdir -p "$dir"
  cp "$zip" "$dir/extension-jetbrains-vectors.zip"
  log "Copied $dir/extension-jetbrains-vectors.zip"
  cat <<EOF

Next steps (JetBrains IDEs):
  1. Open Settings → Plugins → ⚙ → "Install Plugin from Disk…"
  2. Pick: $dir/extension-jetbrains-vectors.zip
  3. Restart the IDE if prompted, then set the vectors CLI path in
     Settings → Tools → vectors if `vectors` is not on PATH.
  Use: right-click a PNG/JPEG in the Project view → Vectors →
  Convert Image to SVG.
EOF
}

case "$MODE" in
  cli)        install_cli ;;
  firefox)    install_firefox ;;
  chrome)     install_chrome ;;
  vscode)     install_vscode ;;
  zed)        install_zed ;;
  jetbrains)  install_jetbrains ;;
esac
