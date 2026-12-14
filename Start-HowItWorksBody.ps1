#Requires -Version 5.1
# Fetch latest web app, build, and open in browser (Windows desktop launcher).
# Use Install-DesktopShortcut.cmd for the Desktop icon.
# ASCII-only file for Windows PowerShell 5.1.

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

$InstallShortcut = $false
foreach ($arg in $args) {
  if ("$arg" -eq '-InstallShortcut' -or "$arg" -eq '--InstallShortcut') {
    $InstallShortcut = $true
  }
}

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
  $prev = $ErrorActionPreference
  $ErrorActionPreference = 'Continue'
  & git -C $RepoRoot show-ref --verify --quiet $Ref 2>$null | Out-Null
  $ok = ($LASTEXITCODE -eq 0)
  $ErrorActionPreference = $prev
  return $ok
}

function Test-IsShallowRepo {
  $prev = $ErrorActionPreference
  $ErrorActionPreference = 'Continue'
  $raw = & git -C $RepoRoot rev-parse --is-shallow-repository 2>$null
  $code = $LASTEXITCODE
  $ErrorActionPreference = $prev
  if ($code -ne 0) { return $false }
  return ("$raw".Trim() -eq 'true')
}

function Ensure-OriginDepth {
  if (-not (Test-IsShallowRepo)) { return }
  Write-Host '  Shallow clone detected; deepening history...' -ForegroundColor DarkYellow
  try {
    $null = Invoke-Git fetch --unshallow origin
  } catch {
    Write-LauncherHint 'Unshallow failed; trying fetch --depth 200 instead.'
    $null = Invoke-Git fetch --depth 200 origin
  }
}

function Update-OriginRemoteBranch([string]$Branch) {
  # Explicit refspec so remote-tracking refs are created (plain "git fetch origin br"
  # only updates FETCH_HEAD and can leave origin/br missing).
  $refspec = "+refs/heads/${Branch}:refs/remotes/origin/${Branch}"
  $null = Invoke-Git fetch --prune origin $refspec
  if (-not (Test-RefExists "refs/remotes/origin/$Branch")) {
    throw @"
Remote-tracking ref origin/$Branch is still missing after fetch.
Tried: git fetch origin $refspec
Check: git -C "$RepoRoot" remote -v
       git -C "$RepoRoot" ls-remote --heads origin $Branch
       git -C "$RepoRoot" show-ref
"@
  }
}

function Get-OriginBranchShortSha([string]$Branch) {
  $ref = "refs/remotes/origin/$Branch"
  if (-not (Test-RefExists $ref)) {
    throw "Missing $ref. Run: git fetch origin +refs/heads/${Branch}:refs/remotes/origin/${Branch}"
  }
  $prev = $ErrorActionPreference
  $ErrorActionPreference = 'Continue'
  $short = & git -C $RepoRoot rev-parse --short "origin/${Branch}^{commit}" 2>&1
  $code = $LASTEXITCODE
  $ErrorActionPreference = $prev
  if ($code -ne 0) {
    $text = ($short | Out-String).Trim()
    throw @"
git rev-parse --short origin/${Branch}^{commit} failed (exit $code): $text
Ref exists check: git show-ref --verify $ref
"@
  }
  return ("$short").Trim()
}

function Ensure-LocalBranchFromOrigin([string]$Branch) {
  if (-not (Test-RefExists "refs/remotes/origin/$Branch")) {
    Update-OriginRemoteBranch $Branch
  }

  $prev = $ErrorActionPreference
  $ErrorActionPreference = 'Continue'
  & git -C $RepoRoot show-ref --verify --quiet "refs/heads/$Branch" 2>$null | Out-Null
  $haveLocal = ($LASTEXITCODE -eq 0)
  $ErrorActionPreference = $prev

  if (-not $haveLocal) {
    Write-Host "  Creating local branch $Branch from origin/$Branch..." -ForegroundColor DarkGray
    $null = Invoke-Git fetch origin "${Branch}:${Branch}"
    $null = Invoke-Git checkout $Branch
  } else {
    $null = Invoke-Git checkout $Branch
  }

  $null = Invoke-Git pull --ff-only origin $Branch
}

function Test-IsAncestor([string]$MaybeAncestor, [string]$Descendant) {
  if (-not (Test-RefExists "refs/remotes/origin/$MaybeAncestor")) { return $false }
  if (-not (Test-RefExists "refs/remotes/origin/$Descendant")) { return $false }
  $prev = $ErrorActionPreference
  $ErrorActionPreference = 'Continue'
  & git -C $RepoRoot merge-base --is-ancestor "origin/$MaybeAncestor" "origin/$Descendant" 2>$null | Out-Null
  $ok = ($LASTEXITCODE -eq 0)
  $ErrorActionPreference = $prev
  return $ok
}

function Select-NewestWebBranch {
  Write-Host "Fetching origin ($($WebBranches -join ', '))..." -ForegroundColor Cyan
  Ensure-OriginDepth
  Update-OriginRemoteBranch $ExteriorBranch
  try {
    Update-OriginRemoteBranch $LivingBranch
  } catch {
    Write-LauncherHint "Living-body branch fetch skipped: $($_.Exception.Message)"
  }

  $haveExterior = Test-RefExists "refs/remotes/origin/$ExteriorBranch"
  $haveLiving = Test-RefExists "refs/remotes/origin/$LivingBranch"

  # Important: discard any pipeline output from helpers so caller gets ONLY the branch name.
  if ($haveExterior) {
    if ($haveLiving -and -not (Test-IsAncestor $LivingBranch $ExteriorBranch)) {
      Write-Host "  Note: living-body tip is ahead of exterior; still using $ExteriorBranch for full UX. Merge living into PR #7 later if needed." -ForegroundColor DarkYellow
    } else {
      Write-Host "  Using $ExteriorBranch (desktop product tip)." -ForegroundColor DarkGray
    }
    Write-Output $ExteriorBranch
    return
  }

  if ($haveLiving) {
    Write-Host "  Using $LivingBranch (exterior branch missing on origin)." -ForegroundColor DarkGray
    Write-Output $LivingBranch
    return
  }

  throw @"
No known web branch on origin. Expected: $($WebBranches -join ', ')
From repo root run: git remote -v
Then: git fetch origin +refs/heads/$ExteriorBranch:refs/remotes/origin/$ExteriorBranch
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

  # Capture only the last pipeline object (branch name). Helpers must not leak git text.
  $best = @(Select-NewestWebBranch)[-1]
  if ([string]::IsNullOrWhiteSpace("$best") -or ("$best" -match '\s')) {
    throw "Select-NewestWebBranch returned an invalid branch name: '$best'"
  }

  $short = Get-OriginBranchShortSha $best
  Write-Host "Checking out $best @ $short (origin/$best)" -ForegroundColor Green

  $dirty = Invoke-Git status --porcelain
  if (("$dirty").Trim().Length -gt 0) {
    Write-Host "Stashing local changes so checkout can proceed..." -ForegroundColor Yellow
    $stashMsg = "Start-HowItWorksBody auto-stash $(Get-Date -Format 'yyyy-MM-dd HH:mm')"
    try {
      $null = Invoke-Git stash push -u -m $stashMsg
    } catch {
      # git stash -u can exit 1 when an untracked file is locked (Windows) even after
      # saving the stash. Retry tracked-only; if still dirty, surface a clear error.
      Write-LauncherHint "stash -u failed ($($_.Exception.Message.Split([char]10)[0])); retrying without untracked files."
      try {
        $null = Invoke-Git stash push -m $stashMsg
      } catch {
        Write-LauncherHint 'Close other programs using files in this folder, then re-run.'
        throw
      }
      $still = Invoke-Git status --porcelain
      if (("$still").Trim().Length -gt 0) {
        Write-LauncherHint 'Untracked/locked files remain; checkout may still work if they do not conflict.'
      }
    }
  }

  Ensure-LocalBranchFromOrigin $best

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
