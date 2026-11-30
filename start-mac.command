#!/bin/sh
# Double-click this file to start ByteGuard on a Mac (or run it in a terminal on Linux).
# The first start downloads the tools (a few minutes, needs internet).
cd "$(dirname "$0")/app" || exit 1

if ! command -v node >/dev/null 2>&1; then
  echo "Node.js is not installed."
  echo "Download the LTS version from https://nodejs.org, install it, then open this file again."
  read -r _
  exit 1
fi

if [ ! -d node_modules ]; then
  echo "First start: downloading the tools. This takes a few minutes..."
  npm install || { echo "Something went wrong while downloading. Check the internet connection and try again."; read -r _; exit 1; }
fi

echo "Starting ByteGuard at http://localhost:3001  (close this window to stop it)"
npm run dev -- --open
