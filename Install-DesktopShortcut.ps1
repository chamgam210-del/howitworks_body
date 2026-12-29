#Requires -Version 5.1
# Creates/updates a Desktop shortcut to Start-HowItWorksBody.cmd
Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

$Main = Join-Path $PSScriptRoot 'Start-HowItWorksBody.ps1'
if (-not (Test-Path $Main)) {
  Write-Host "Missing $Main" -ForegroundColor Red
  Write-Host 'Press Enter to close...'
  Read-Host | Out-Null
  exit 1
}

& powershell.exe -NoProfile -ExecutionPolicy Bypass -File $Main -InstallShortcut
$code = $LASTEXITCODE
if ($code -ne 0) {
  Write-Host 'Press Enter to close...'
  Read-Host | Out-Null
  exit $code
}

Write-Host ''
Write-Host "Double-click 'How It Works Body' on your Desktop to run the app."
Write-Host 'Press Enter to close...'
Read-Host | Out-Null
