#Requires -Version 5.1
<#
.SYNOPSIS
  Fetch latest web app, build, and open in browser (Windows desktop launcher).

.DESKTOP SHORTCUT
  1) Double-click Install-DesktopShortcut.cmd once (creates Desktop icon), or
  2) Point a shortcut Target at:
       C:\Users\YOU\Documents\howitworks_body-1\Start-HowItWorksBody.cmd
     Start in: that same folder.
#>
Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

$RepoRoot = if ($PSScriptRoot) { $PSScriptRoot } else { Split-Path -Parent $MyInvocation.MyCommand.Path }
if (-not (Test-Path (Join-Path $RepoRoot '.git'))) {
  throw "Not a git repo: $RepoRoot"
}

$ExteriorBranch = 'cursor/exterior-v8-vision-ux-1901'
$LivingBranch = 'cursor/web-living-body-c2b5'
$WebBranches = @($ExteriorBranch, $LivingBranch)
$PreviewPort = 5173

function Write-LauncherError([string]$Message) {
  Write-Host $Message -ForegroundColor Red
}

function Assert-Command([string]$Name, [string]$Hint) {
  $cmd = Get-Command $Name -ErrorAction SilentlyContinue
  if (-not $cmd) {
    throw "Missing '$Name'. $Hint"
  }
}

function Invoke-Git {
  param([Parameter(ValueFromRemainingArguments = $true)][string[]]$GitArgs)
  $prev = $ErrorActionPreference
  $ErrorActionPreference = 'Continue'
  $out = & git -C $RepoRoot @GitArgs 2>&1
  $code = $LASTEXITCODE
  $ErrorActionPreference = $prev
  if ($code -ne 0) {
    $text = ($out | Out-String).Trim()
    throw "git $($GitArgs -join ' ') failed (exit $code): $text"
  }
  if ($null -eq $out) { return '' }
  if ($out -is [System.Array]) { return ($out | ForEach-Object { "$_" }) -join "`n" }
  return "$out"
}

function Test-RefExists([string]$Ref) {
  & git -C $RepoRoot show-ref --verify --quiet $Ref 2>$null | Out-Null
  return ($LASTEXITCODE -eq 0)
}

function Get-RemoteTipUnix([string]$Branch) {
  if (-not (Test-RefExists "refs/remotes/origin/$Branch")) { return $null }
  $ts = Invoke-Git log -1 --format='%ct' "origin/$Branch"
  return [int64]$ts.Trim()
}

function Test-IsAncestor([string]$MaybeAncestor, [string]$Descendant) {
  if (-not (Test-RefExists "refs/remotes/origin/$MaybeAncestor")) { return $false }
  if (-not (Test-RefExists "refs/remotes/origin/$Descendant")) { return $false }
  & git -C $RepoRoot merge-base --is-ancestor "origin/$MaybeAncestor" "origin/$Descendant" 2>$null | Out-Null
  return ($LASTEXITCODE -eq 0)
}

function Select-NewestWebBranch {
  Write-Host "Fetching origin ($($WebBranches -join ', '))..." -ForegroundColor Cyan
  Invoke-Git fetch origin $ExteriorBranch $LivingBranch

  $haveExterior = Test-RefExists "refs/remotes/origin/$ExteriorBranch"
  $haveLiving = Test-RefExists "refs/remotes/origin/$LivingBranch"

  # Desktop always prefers PR #7 exterior when present: it carries voice/UX + merged living-body.
  # Only fall back to living-body if exterior remote is missing.
  if ($haveExterior) {
    if ($haveLiving -and -not (Test-IsAncestor $LivingBranch $ExteriorBranch)) {
      Write-Host "  Note: living-body tip is ahead of exterior; still using $ExteriorBranch for full UX. Merge living into PR #7 later if needed." -ForegroundColor DarkYellow
    } else {
      Write-Host "  Using $ExteriorBranch (desktop product tip)." -ForegroundColor DarkGray
    }
    return $ExteriorBranch
  }

  if ($haveLiving) {
    Write-Host "  Using $LivingBranch (exterior branch missing on origin)." -ForegroundColor DarkGray
    return $LivingBranch
  }

  throw "No known web branch on origin. Expected: $($WebBranches -join ', ')"
}

function Stop-ListenerOnPort([int]$Port) {
  try {
    $listeners = @(Get-NetTCPConnection -LocalPort $Port -ErrorAction Stop |
      Where-Object { $_.State -eq 'Listen' })
    foreach ($c in $listeners) {
      $procId = $c.OwningProcess
      if ($procId -and $procId -ne $PID) {
        Write-Host "Stopping process on port ${Port}: PID $procId" -ForegroundColor Yellow
        Stop-Process -Id $procId -Force -ErrorAction SilentlyContinue
      }
    }
    if ($listeners.Count -gt 0) { Start-Sleep -Milliseconds 500 }
  } catch {
    # Fallback: netstat (works without Get-NetTCPConnection)
    try {
      $lines = @(netstat -ano | Select-String ":$Port\s+.*LISTENING")
      foreach ($line in $lines) {
        $parts = ($line.ToString() -split '\s+') | Where-Object { $_ }
        $procId = [int]$parts[-1]
        if ($procId -and $procId -ne $PID) {
          Write-Host "Stopping process on port ${Port}: PID $procId" -ForegroundColor Yellow
          Stop-Process -Id $procId -Force -ErrorAction SilentlyContinue
        }
      }
    } catch {
      Write-Host "Could not free port $Port (continuing): $_" -ForegroundColor DarkYellow
    }
  }
}

function Main {
  Set-Location $RepoRoot

  Assert-Command git 'Install Git for Windows: https://git-scm.com/download/win'
  Assert-Command node 'Install Node.js LTS: https://nodejs.org/'
  Assert-Command npm 'Install Node.js LTS (includes npm): https://nodejs.org/'

  $best = Select-NewestWebBranch
  $short = Invoke-Git rev-parse --short "origin/$best"
  Write-Host "Checking out $best @ origin/$short" -ForegroundColor Green

  $dirty = Invoke-Git status --porcelain
  if ($dirty.Trim().Length -gt 0) {
    Write-Host "Stashing local changes so checkout can proceed..." -ForegroundColor Yellow
    Invoke-Git stash push -u -m "Start-HowItWorksBody auto-stash $(Get-Date -Format 'yyyy-MM-dd HH:mm')"
  }

  Invoke-Git checkout $best
  Invoke-Git pull --ff-only origin $best

  $WebDir = Join-Path $RepoRoot 'apps\web'
  if (-not (Test-Path $WebDir)) {
    throw "Missing apps/web — is branch $best correct?"
  }
  Set-Location $WebDir

  Write-Host "npm install..." -ForegroundColor Cyan
  & npm install
  if ($LASTEXITCODE -ne 0) { throw "npm install failed (exit $LASTEXITCODE)" }

  Write-Host "npm run build..." -ForegroundColor Cyan
  & npm run build
  if ($LASTEXITCODE -ne 0) { throw "npm run build failed (exit $LASTEXITCODE)" }

  Stop-ListenerOnPort -Port $PreviewPort

  $url = "http://127.0.0.1:${PreviewPort}/"
  Write-Host "Starting preview at $url (branch $best)" -ForegroundColor Green
  Write-Host "Leave this window open while you use the app. Ctrl+C to stop." -ForegroundColor DarkGray
  Start-Process $url

  & npx --yes vite preview --host 127.0.0.1 --port $PreviewPort --strictPort --bypass-lock
  if ($LASTEXITCODE -ne 0) { throw "vite preview failed (exit $LASTEXITCODE)" }
}

try {
  Main
} catch {
  Write-LauncherError $_.Exception.Message
  if ($_.ScriptStackTrace) {
    Write-Host $_.ScriptStackTrace -ForegroundColor DarkGray
  }
  Write-Host ""
  Write-Host "Press Enter to close..." -ForegroundColor Yellow
  Read-Host | Out-Null
  exit 1
}
