@echo off
setlocal EnableExtensions
cd /d "%~dp0"

if /I "%~1"=="-InstallShortcut" goto :install_shortcut
if /I "%~1"=="--InstallShortcut" goto :install_shortcut

if not exist ".git" (
  echo ERROR: Not a git repository.
  echo Folder: %~dp0
  echo Clone howitworks_body here, then run from the repo root.
  pause
  exit /b 1
)

where git >nul 2>&1
if errorlevel 1 (
  echo ERROR: git not found. Install Git for Windows: https://git-scm.com/download/win
  echo Reopen this window after installing.
  pause
  exit /b 1
)

where node >nul 2>&1
if errorlevel 1 (
  echo ERROR: node not found. Install Node.js LTS from https://nodejs.org/
  echo Reopen this window after installing.
  pause
  exit /b 1
)

where powershell.exe >nul 2>&1
if errorlevel 1 (
  echo ERROR: powershell.exe not found.
  pause
  exit /b 1
)

powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0Start-HowItWorksBody.ps1" %*
if errorlevel 1 pause
exit /b %errorlevel%

:install_shortcut
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0Start-HowItWorksBody.ps1" -InstallShortcut
if errorlevel 1 pause
exit /b %errorlevel%