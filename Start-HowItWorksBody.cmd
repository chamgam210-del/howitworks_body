@echo off
setlocal
cd /d "%~dp0"
if not exist ".git" (
  echo ERROR: Not a git repo: %~dp0
  pause
  exit /b 1
)
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0Start-HowItWorksBody.ps1"
if errorlevel 1 pause
exit /b %errorlevel%