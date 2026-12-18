#!/bin/sh
# Double-click this file to start ByteGuard on a Mac (or run it in a terminal on Linux).
# It starts two things: the ByteGuard server (accounts and saved progress) and
# the website. On the first start it automatically downloads portable Node.js LTS
# (if Node.js 22.12+ is not installed) and the project tools (a few minutes,
# needs internet).
cd "$(dirname "$0")" || exit 1

if [ ! -f "server/package.json" ] || [ ! -f "app/package.json" ]; then
  echo "Please extract (unzip) the whole folder first, then open start-mac.command inside the extracted folder."
  read -r _
  exit 1
fi

check_node() {
  command -v node >/dev/null 2>&1 || return 1
  node -e "const [a,b]=process.versions.node.split('.').map(Number);process.exit(a>22||(a===22&&b>=12)?0:1)" >/dev/null 2>&1
}

if [ -x "$PWD/.node/bin/node" ]; then
  export PATH="$PWD/.node/bin:$PATH"
fi

if ! check_node; then
  echo "Node.js 22.12 or newer was not found on this computer."
  echo "Downloading portable Node.js LTS into $PWD/.node (no admin rights needed)..."

  OS=$(uname -s)
  ARCH=$(uname -m)
  case "$OS" in
    Darwin) PLATFORM="darwin"; FILE_PREFIX="osx" ;;
    Linux)  PLATFORM="linux";  FILE_PREFIX="linux" ;;
    *)      PLATFORM="";       FILE_PREFIX="" ;;
  esac
  case "$ARCH" in
    arm64|aarch64) NODE_ARCH="arm64" ;;
    x86_64|amd64)  NODE_ARCH="x64" ;;
    *)             NODE_ARCH="" ;;
  esac

  if [ -n "$PLATFORM" ] && [ -n "$NODE_ARCH" ] && command -v curl >/dev/null 2>&1; then
    if [ "$PLATFORM" = "darwin" ]; then
      TOKEN="${FILE_PREFIX}-${NODE_ARCH}-tar"
    else
      TOKEN="${FILE_PREFIX}-${NODE_ARCH}"
    fi

    VER=$(curl -fsSL "https://nodejs.org/dist/index.tab" 2>/dev/null | awk -F '\t' -v tok="$TOKEN" '
      NR == 1 {
        for (i = 1; i <= NF; i++) {
          if ($i == "version") vcol = i
          if ($i == "files") fcol = i
          if ($i == "lts") lcol = i
        }
        next
      }
      $lcol != "-" && ("," $fcol ",") ~ ("," tok ",") {
        print $vcol
        exit
      }
    ')

    if [ -n "$VER" ]; then
      TAR_NAME="node-${VER}-${PLATFORM}-${NODE_ARCH}.tar.gz"
      URL="https://nodejs.org/dist/${VER}/${TAR_NAME}"
      TMP_DIR="$PWD/.node_tmp"
      rm -rf "$TMP_DIR"
      mkdir -p "$TMP_DIR"
      echo "Downloading Node.js ${VER} (${PLATFORM}-${NODE_ARCH})..."
      if curl -fL --progress-bar "$URL" -o "$TMP_DIR/$TAR_NAME" && tar -xzf "$TMP_DIR/$TAR_NAME" -C "$TMP_DIR"; then
        EXTRACTED="$TMP_DIR/node-${VER}-${PLATFORM}-${NODE_ARCH}"
        if [ -x "$EXTRACTED/bin/node" ]; then
          rm -rf "$PWD/.node"
          mv "$EXTRACTED" "$PWD/.node"
          export PATH="$PWD/.node/bin:$PATH"
          echo "Portable Node.js ${VER} is ready."
        fi
      fi
      rm -rf "$TMP_DIR"
    fi
  fi
fi

if ! check_node; then
  echo ""
  echo "Automatic Node.js download failed or is not supported on this machine."
  echo "Download the LTS version from https://nodejs.org, install it, then open this file again."
  read -r _
  exit 1
fi

for part in server app; do
  if [ ! -d "$part/node_modules" ]; then
    echo "First start: downloading the $part tools. This takes a few minutes..."
    (cd "$part" && npm install) || { echo "Something went wrong while downloading. Check the internet connection and try again."; read -r _; exit 1; }
  fi
done

echo "Starting the ByteGuard server..."
(cd server && npm start) &
# Stop the server too when this window is closed or Ctrl+C is pressed. (Stopping
# only the "&" job would leave the server program itself running.)
trap 'trap - EXIT INT TERM; kill 0 2>/dev/null' EXIT INT TERM

echo "Starting ByteGuard at http://localhost:3001  (close this window to stop it)"
cd app && npm run dev -- --open
