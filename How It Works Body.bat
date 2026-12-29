@echo off
title How It Works Body
cd /d "%~dp0"

where node >nul 2>&1
if errorlevel 1 goto missing
where npm >nul 2>&1
if errorlevel 1 goto missing

where git >nul 2>&1
if errorlevel 1 goto pulled
git rev-parse --is-inside-work-tree >nul 2>&1
if errorlevel 1 goto pulled
for /f "delims=" %%B in ('git rev-parse --abbrev-ref HEAD') do set "BRANCH=%%B"
git fetch origin %BRANCH%
if errorlevel 1 goto stale
git merge --ff-only origin/%BRANCH%
if errorlevel 1 goto stale
goto pulled
:stale
echo Could not update. Starting the copy already on this computer.
:pulled

if not exist "apps\web\package.json" (
  echo How It Works Body could not find the web app next to this launcher.
  pause
  exit /b 1
)

if not exist "apps\web\node_modules\vite\" (
  echo Installing dependencies...
  pushd apps\web
  call npm install
  if errorlevel 1 (
    echo Could not install dependencies.
    popd
    pause
    exit /b 1
  )
  popd
)

cd apps\web
node scripts\launch.mjs
exit /b %errorlevel%

:missing
echo How It Works Body needs Node.js and npm.
echo Install them from https://nodejs.org and try again.
pause
exit /b 1
