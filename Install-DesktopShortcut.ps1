#Requires -Version 5.1
# Creates/updates a Desktop shortcut to Start-HowItWorksBody.cmd
Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

$RepoRoot = if ($PSScriptRoot) { $PSScriptRoot } else { Split-Path -Parent $MyInvocation.MyCommand.Path }
$CmdPath = Join-Path $RepoRoot 'Start-HowItWorksBody.cmd'
if (-not (Test-Path $CmdPath)) {
  Write-Host "Missing $CmdPath" -ForegroundColor Red
  Write-Host "Press Enter to close..."
  Read-Host | Out-Null
  exit 1
}

$Desktop = [Environment]::GetFolderPath('Desktop')
$ShortcutPath = Join-Path $Desktop 'How It Works Body.lnk'

$w = New-Object -ComObject WScript.Shell
$s = $w.CreateShortcut($ShortcutPath)
$s.TargetPath = $CmdPath
$s.WorkingDirectory = $RepoRoot
$s.WindowStyle = 1
$s.Description = 'Fetch newest How It Works Body web app and open in browser'
$s.Save()

Write-Host "Desktop shortcut created:" -ForegroundColor Green
Write-Host "  $ShortcutPath"
Write-Host "  Target: $CmdPath"
Write-Host ""
Write-Host "Double-click 'How It Works Body' on your Desktop to run the app."
Write-Host "Press Enter to close..."
Read-Host | Out-Null
