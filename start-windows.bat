@echo off
setlocal EnableExtensions
rem Double-click this file to start ByteGuard on Windows.
rem It starts two things: the ByteGuard server (accounts and saved progress,
rem in its own window) and the website. On the first start it automatically
rem downloads portable Node.js LTS (if Node.js 22.12+ is not installed) and
rem the project tools (a few minutes, needs internet).
cd /d "%~dp0"

if not exist "%~dp0server\package.json" (
  echo Please extract ^(unzip^) the whole folder first, then double-click start-windows.bat inside the extracted folder.
  pause
  exit /b 1
)
if not exist "%~dp0app\package.json" (
  echo Please extract ^(unzip^) the whole folder first, then double-click start-windows.bat inside the extracted folder.
  pause
  exit /b 1
)

rem Use local portable Node.js if already downloaded into .node
if exist "%~dp0.node\node.exe" (
  set "PATH=%~dp0.node;%PATH%"
)

call :check_node
if not errorlevel 1 goto :node_ready

echo Node.js 22.12 or newer was not found on this computer.
echo Downloading portable Node.js LTS into "%~dp0.node" (no admin rights needed)...
set "BG_ROOT=%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "$ErrorActionPreference='Stop'; $ProgressPreference='SilentlyContinue'; [Net.ServicePointManager]::SecurityProtocol=[Net.SecurityProtocolType]::Tls12; $arch=if($env:PROCESSOR_ARCHITECTURE -eq 'ARM64' -or $env:PROCESSOR_ARCHITEW6432 -eq 'ARM64'){'arm64'}elseif($env:PROCESSOR_ARCHITECTURE -eq 'AMD64' -or $env:PROCESSOR_ARCHITEW6432 -eq 'AMD64'){'x64'}else{'x86'}; $list=Invoke-RestMethod 'https://nodejs.org/dist/index.json'; $rel=$list | Where-Object { $_.lts -and ($_.files -contains ('win-' + $arch + '-zip')) } | Select-Object -First 1; if(-not $rel){ throw ('No Node.js LTS zip found for Windows ' + $arch) }; $ver=$rel.version; Write-Host ('Downloading Node.js ' + $ver + ' (' + $arch + ')...'); $root=$env:BG_ROOT.TrimEnd('\'); $dest=Join-Path $root '.node'; $tmp=Join-Path $root '.node_tmp'; $zip=Join-Path $root ('node-' + $ver + '.zip'); try { if(Test-Path $tmp){ Remove-Item -Recurse -Force $tmp }; if(Test-Path $zip){ Remove-Item -Force $zip }; Invoke-WebRequest -UseBasicParsing -Uri ('https://nodejs.org/dist/' + $ver + '/node-' + $ver + '-win-' + $arch + '.zip') -OutFile $zip; Write-Host 'Extracting portable Node.js...'; Add-Type -AssemblyName System.IO.Compression.FileSystem; [System.IO.Compression.ZipFile]::ExtractToDirectory($zip, $tmp); $inner=Join-Path $tmp ('node-' + $ver + '-win-' + $arch); if(-not (Test-Path (Join-Path $inner 'node.exe'))){ throw 'Downloaded archive is missing node.exe' }; if(Test-Path $dest){ Remove-Item -Recurse -Force $dest }; Move-Item -Path $inner -Destination $dest; Write-Host ('Portable Node.js ' + $ver + ' is ready.') } finally { if(Test-Path $zip){ Remove-Item -Force $zip -ErrorAction SilentlyContinue }; if(Test-Path $tmp){ Remove-Item -Recurse -Force $tmp -ErrorAction SilentlyContinue } }"

if errorlevel 1 (
  echo.
  echo Automatic Node.js download failed. Check your internet connection,
  echo or download the LTS version manually from https://nodejs.org, install it,
  echo and double-click this file again.
  pause
  exit /b 1
)

set "PATH=%~dp0.node;%PATH%"
call :check_node
if errorlevel 1 (
  echo.
  echo Node.js 22.12 or newer is still not available.
  echo Download the LTS version from https://nodejs.org, install it, then double-click this file again.
  pause
  exit /b 1
)

:node_ready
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
cd /d "%~dp0app"
call npm run dev -- --open
pause
exit /b 0

:check_node
where node >nul 2>nul
if errorlevel 1 exit /b 1
node -e "const [a,b]=process.versions.node.split('.').map(Number);process.exit(a>22||(a===22&&b>=12)?0:1)" >nul 2>nul
exit /b %errorlevel%
