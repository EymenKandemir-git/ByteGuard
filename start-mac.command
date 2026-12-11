#!/bin/sh
# Double-click this file to start ByteGuard on a Mac (or run it in a terminal on Linux).
# It starts two things: the ByteGuard server (accounts and saved progress) and
# the website. The first start downloads the tools (a few minutes, needs internet).
cd "$(dirname "$0")" || exit 1

if ! command -v node >/dev/null 2>&1; then
  echo "Node.js is not installed."
  echo "Download the LTS version from https://nodejs.org, install it, then open this file again."
  read -r _
  exit 1
fi

# The server needs Node.js 22.12 or newer (for its built-in database).
if ! node -e "const [a,b]=process.versions.node.split('.').map(Number);process.exit(a>22||(a===22&&b>=12)?0:1)"; then
  echo "This computer has an older Node.js. ByteGuard needs version 22.12 or newer."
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
