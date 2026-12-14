@echo off
setlocal
cd /d "%~dp0"
if not exist ".git" (
  echo ERROR: Not a git repo: %~dp0
  echo Clone howitworks_body first, then run this from the repo root.
  pause
  exit /b 1
)
where git >nul 2>&1
if errorlevel 1 (
  echo ERROR: git not found. Install Git for Windows, then reopen this window.
  pause
  exit /b 1
)
where node >nul 2>&1
if errorlevel 1 (
  echo ERROR: node not found. Install Node.js LTS from https://nodejs.org/ then reopen.
  pause
  exit /b 1
)
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0Start-HowItWorksBody.ps1"
if errorlevel 1 pause
exit /b %errorlevel%
