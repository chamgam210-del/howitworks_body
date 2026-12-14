#Requires -Version 5.1
<#
.SYNOPSIS
  Fetch latest web app, build, and open in browser (Windows desktop launcher).

.DESKTOP SHORTCUT
  Point the shortcut Target to:
    powershell.exe -NoProfile -ExecutionPolicy Bypass -File "C:\path\to\howitworks_body\Start-HowItWorksBody.ps1"
  After git pull updates this script, re-save the shortcut only if you moved the repo folder.
#>
Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

$RepoRoot = $PSScriptRoot
if (-not (Test-Path (Join-Path $RepoRoot '.git'))) {
  throw "Not a git repo: $RepoRoot"
}

Set-Location $RepoRoot

# Web lane branches (prefer newest tip that touches apps/web)
$WebBranches = @(
  'cursor/exterior-v8-vision-ux-1901',  # PR #7 stacked on living-body (exterior + UX)
  'cursor/web-living-body-c2b5'         # PR #6 depth base
)

function Get-RemoteCommitDate([string]$Branch) {
  $line = git log -1 --format='%ct' "origin/$Branch" 2>$null
  if (-not $line) { return 0 }
  return [int64]$line
}

Write-Host "Fetching origin..." -ForegroundColor Cyan
git fetch origin

$best = $null
$bestTs = -1
foreach ($b in $WebBranches) {
  git show-ref --verify --quiet "refs/remotes/origin/$b" 2>$null
  if ($LASTEXITCODE -ne 0) {
    Write-Host "  (skip missing origin/$b)" -ForegroundColor DarkGray
    continue
  }
  $ts = Get-RemoteCommitDate $b
  if ($ts -gt $bestTs) {
    $bestTs = $ts
    $best = $b
  }
}

if (-not $best) {
  throw "No known web branch on origin. Expected one of: $($WebBranches -join ', ')"
}

Write-Host "Checking out newest web branch: $best" -ForegroundColor Green
git checkout $best
git pull origin $best

$WebDir = Join-Path $RepoRoot 'apps\web'
Set-Location $WebDir

Write-Host "npm install..." -ForegroundColor Cyan
npm install

Write-Host "npm run build..." -ForegroundColor Cyan
npm run build

$Port = 5173
$listeners = Get-NetTCPConnection -LocalPort $Port -ErrorAction SilentlyContinue |
  Where-Object { $_.State -eq 'Listen' }
foreach ($c in $listeners) {
  $pid = $c.OwningProcess
  if ($pid -and $pid -ne $PID) {
    Write-Host "Stopping process on port ${Port}: PID $pid" -ForegroundColor Yellow
    Stop-Process -Id $pid -Force -ErrorAction SilentlyContinue
    Start-Sleep -Milliseconds 400
  }
}

$url = "http://127.0.0.1:${Port}/"
Write-Host "Starting preview at $url" -ForegroundColor Green
Start-Process $url

# Foreground preview (close window or Ctrl+C to stop)
npx vite preview --host 127.0.0.1 --port $Port --bypass-lock