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

node -e "const net=require('net');(async()=>{for(let p=5173;p<5400;p++){const ok=await new Promise(r=>{const s=net.createServer();s.once('error',()=>r(false));s.listen(p,()=>s.close(()=>r(true)));});if(ok){console.log(p);return;}}process.exit(1);})();" > "%TEMP%\how-it-works-body-port.txt"
if errorlevel 1 (
  echo Could not find a free port.
  pause
  exit /b 1
)
set /p PORT=<"%TEMP%\how-it-works-body-port.txt"
del "%TEMP%\how-it-works-body-port.txt" >nul 2>&1

echo How It Works Body
echo http://127.0.0.1:%PORT%/

start "" /b node -e "const http=require('http');const u='http://127.0.0.1:%PORT%/';function ping(){http.get(u,function(){require('child_process').exec('cmd /c start '+u);}).on('error',function(){setTimeout(ping,400);});}ping();"

cd apps\web
call npm run dev -- --port %PORT% --strictPort
exit /b %errorlevel%

:missing
echo How It Works Body needs Node.js and npm.
echo Install them from https://nodejs.org and try again.
pause
exit /b 1
