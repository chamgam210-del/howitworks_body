﻿#Requires -Version 5.1
<#
.SYNOPSIS
  Fetch latest web app, build, and open in browser (Windows desktop launcher).

.PARAMETER InstallShortcut
  Create or refresh a Desktop shortcut that runs this launcher, then exit.

.DESKTOP SHORTCUT
  1) Double-click Install-DesktopShortcut.cmd once (creates Desktop icon), or
     Start-HowItWorksBody.cmd -InstallShortcut
  2) Or point a shortcut Target at:
       C:\path\to\howitworks_body\Start-HowItWorksBody.cmd
     Start in: C:\path\to\howitworks_body
#>
[CmdletBinding()]
param(
  [switch]$InstallShortcut
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

$RepoRoot = if ($PSScriptRoot) { $PSScriptRoot } else { Split-Path -Parent $MyInvocation.MyCommand.Path }
$LauncherCmd = Join-Path $RepoRoot 'Start-HowItWorksBody.cmd'
$ShortcutName = 'How It Works Body.lnk'

$ExteriorBranch = 'cursor/exterior-v8-vision-ux-1901'
$LivingBranch = 'cursor/web-living-body-c2b5'
$WebBranches = @($ExteriorBranch, $LivingBranch)
$PreviewPort = 5173
$MinimumNodeMajor = 18

function Write-LauncherError([string]$Message) {
  Write-Host $Message -ForegroundColor Red
}

function Write-LauncherHint([string]$Message) {
  Write-Host "  -> $Message" -ForegroundColor DarkYellow
}

function Invoke-External {
  param(
    [string]$Label,
    [string]$Exe,
    [Parameter(ValueFromRemainingArguments = $true)]
    [string[]]$ToolArgs
  )
  $display = if ($ToolArgs.Count -gt 0) { "$Exe $($ToolArgs -join ' ')" } else { $Exe }
  & $Exe @ToolArgs
  $code = $LASTEXITCODE
  if ($code -ne 0) {
    throw "${Label}: $display failed (exit $code)."
  }
}

function Test-CommandOnPath([string]$Name, [string]$InstallHint) {
  $cmd = Get-Command $Name -ErrorAction SilentlyContinue
  if (-not $cmd) {
    throw "$Name was not found on PATH.`n$InstallHint"
  }
  return $cmd.Source
}

function Get-NodeMajorVersion {
  $raw = & node -v 2>&1
  if ($LASTEXITCODE -ne 0) { return $null }
  $text = "$raw".Trim()
  if ($text -match '^v?(\d+)') { return [int]$Matches[1] }
  return $null
}

function Assert-LauncherPrerequisites {
  Write-Host "Checking prerequisites..." -ForegroundColor Cyan

  Test-CommandOnPath -Name 'git' -InstallHint @"
Install Git for Windows: https://git-scm.com/download/win
Then reopen this window (or sign out/in) so git is on PATH.
"@ | Out-Null

  Test-CommandOnPath -Name 'node' -InstallHint @"
Install Node.js $MinimumNodeMajor LTS or newer: https://nodejs.org/
npm is bundled with Node. Reopen the terminal after installing.
"@ | Out-Null

  $nodeMajor = Get-NodeMajorVersion
  if ($null -eq $nodeMajor) {
    throw 'Could not read Node version (node -v failed). Reinstall Node.js from https://nodejs.org/'
  }
  if ($nodeMajor -lt $MinimumNodeMajor) {
    throw "Node.js v$nodeMajor is too old; need v$MinimumNodeMajor or newer.`nUpgrade: https://nodejs.org/"
  }
  Write-Host "  Node $( (& node -v 2>&1 | ForEach-Object { "$_" }).Trim() )" -ForegroundColor DarkGray

  Test-CommandOnPath -Name 'npm' -InstallHint 'npm should ship with Node.js. Reinstall Node LTS from https://nodejs.org/' | Out-Null
  $npmVer = & npm -v 2>&1
  Write-Host "  npm $npmVer" -ForegroundColor DarkGray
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
    $hint = ''
    if ($GitArgs -contains 'fetch' -or ($GitArgs -join ' ') -match 'pull') {
      $hint = "`nCheck network/VPN and that origin is reachable: git -C `"$RepoRoot`" fetch origin"
    }
    throw "git $($GitArgs -join ' ') failed (exit $code): $text$hint"
  }
  if ($null -eq $out) { return '' }
  if ($out -is [System.Array]) { return ($out | ForEach-Object { "$_" }) -join "`n" }
  return "$out"
}

function Test-RefExists([string]$Ref) {
  & git -C $RepoRoot show-ref --verify --quiet $Ref 2>$null | Out-Null
  return ($LASTEXITCODE -eq 0)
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

  # Desktop always prefers PR #7 exterior when present: voice/UX + merged living-body.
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

  throw @"
No known web branch on origin. Expected: $($WebBranches -join ', ')
From repo root run: git remote -v
Then: git fetch origin $ExteriorBranch $LivingBranch
"@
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

function Install-DesktopShortcut {
  if (-not (Test-Path $LauncherCmd)) {
    throw "Missing launcher wrapper: $LauncherCmd"
  }
  $desktop = [Environment]::GetFolderPath('Desktop')
  $lnkPath = Join-Path $desktop $ShortcutName
  $shell = New-Object -ComObject WScript.Shell
  $shortcut = $shell.CreateShortcut($lnkPath)
  $shortcut.TargetPath = $LauncherCmd
  $shortcut.Arguments = ''
  $shortcut.WorkingDirectory = $RepoRoot
  $shortcut.WindowStyle = 1
  $shortcut.Description = 'Fetch newest How It Works Body web app and open in browser'
  $shortcut.Save()
  [System.Runtime.Interopservices.Marshal]::ReleaseComObject($shell) | Out-Null
  Write-Host "Desktop shortcut written:" -ForegroundColor Green
  Write-Host "  $lnkPath" -ForegroundColor DarkGray
  Write-Host "Target: $LauncherCmd" -ForegroundColor DarkGray
  Write-Host "Start in: $RepoRoot" -ForegroundColor DarkGray
}

function Main {
  if (-not (Test-Path (Join-Path $RepoRoot '.git'))) {
    throw "Not a git repo: $RepoRoot`nClone or open the howitworks_body folder that contains .git"
  }

  if ($InstallShortcut) {
    Install-DesktopShortcut
    return
  }

  Set-Location $RepoRoot
  Assert-LauncherPrerequisites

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
    throw "Missing apps\web under $RepoRoot - branch '$best' may not include the web app."
  }
  Set-Location $WebDir

  Write-Host "npm install (apps\web)..." -ForegroundColor Cyan
  try {
    Invoke-External -Label 'npm install' -Exe 'npm' -ToolArgs @('install')
  } catch {
    Write-LauncherHint 'Delete apps\web\node_modules and apps\web\package-lock.json, then run this launcher again.'
    throw
  }

  Write-Host "npm run build..." -ForegroundColor Cyan
  Invoke-External -Label 'npm run build' -Exe 'npm' -ToolArgs @('run', 'build')

  Stop-ListenerOnPort -Port $PreviewPort

  $url = "http://127.0.0.1:${PreviewPort}/"
  Write-Host "Starting preview at $url (branch $best)" -ForegroundColor Green
  Write-Host "Leave this window open while you use the app. Ctrl+C to stop." -ForegroundColor DarkGray
  Start-Process $url

  Invoke-External -Label 'vite preview' -Exe 'npx' -ToolArgs @(
    '--yes', 'vite', 'preview',
    '--host', '127.0.0.1',
    '--port', "$PreviewPort",
    '--strictPort',
    '--bypass-lock'
  )
}

try {
  Main
} catch {
  Write-LauncherError $_.Exception.Message
  if ($_.ScriptStackTrace) {
    Write-Host $_.ScriptStackTrace -ForegroundColor DarkGray
  }
  Write-Host ''
  Write-Host 'Press Enter to close...' -ForegroundColor Yellow
  Read-Host | Out-Null
  exit 1
}