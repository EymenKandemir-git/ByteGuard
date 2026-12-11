@echo off
rem Double-click this file to start ByteGuard on Windows.
rem It starts two things: the ByteGuard server (accounts and saved progress,
rem in its own window) and the website. The first start downloads the tools
rem (a few minutes, needs internet).
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed.
  echo Download the LTS version from https://nodejs.org, install it, then double-click this file again.
  pause
  exit /b 1
)

rem The server needs Node.js 22.12 or newer (for its built-in database).
node -e "const [a,b]=process.versions.node.split('.').map(Number);process.exit(a>22||(a===22&&b>=12)?0:1)"
if errorlevel 1 (
  echo This computer has an older Node.js. ByteGuard needs version 22.12 or newer.
  echo Download the LTS version from https://nodejs.org, install it, then double-click this file again.
  pause
  exit /b 1
)

if not exist server\node_modules (
  echo First start: downloading the server tools...
  pushd server
  call npm install
  if errorlevel 1 (
    popd
    echo Something went wrong while downloading. Check the internet connection and try again.
    pause
    exit /b 1
  )
  popd
)

if not exist app\node_modules (
  echo First start: downloading the website tools. This takes a few minutes...
  pushd app
  call npm install
  if errorlevel 1 (
    popd
    echo Something went wrong while downloading. Check the internet connection and try again.
    pause
    exit /b 1
  )
  popd
)

echo Starting the ByteGuard server in a second window (close it to stop the server)...
start "ByteGuard server" /d "%~dp0server" cmd /k npm start

echo Starting ByteGuard at http://localhost:3001  (close this window to stop it)
cd app
call npm run dev -- --open
pause
