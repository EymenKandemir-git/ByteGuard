@echo off
rem Double-click this file to start ByteGuard on Windows.
rem The first start downloads the tools (a few minutes, needs internet).
cd /d "%~dp0app"

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed.
  echo Download the LTS version from https://nodejs.org, install it, then double-click this file again.
  pause
  exit /b 1
)

if not exist node_modules (
  echo First start: downloading the tools. This takes a few minutes...
  call npm install
  if errorlevel 1 (
    echo Something went wrong while downloading. Check the internet connection and try again.
    pause
    exit /b 1
  )
)

echo Starting ByteGuard at http://localhost:3001  (close this window to stop it)
call npm run dev -- --open
pause
