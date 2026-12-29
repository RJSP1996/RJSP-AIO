<#
  RJSP AIO - Pre-build dependency & resource check (with resilient Node.js 22 LTS auto-setup)
  Made by: RJSP (Rodney Jan S. Parian)
#>
$ErrorActionPreference = "Stop"

# Enable TLS 1.2 (and TLS 1.3 where supported by .NET Framework 4.8+)
try {
  [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12 -bor 12288
} catch {
  [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
}

$Root = (Resolve-Path -LiteralPath (Join-Path $PSScriptRoot "..")).Path
$ToolsDir = Join-Path $Root ".tools"
$ToolsNodeDir = Join-Path $ToolsDir "node"
$NodeVersion = "v22.14.0"
$NodeArch = if ($env:PROCESSOR_ARCHITECTURE -eq "ARM64") { "arm64" } else { "x64" }
$ZipName = "node-$NodeVersion-win-$NodeArch.zip"
$ZipUrl = "https://nodejs.org/dist/$NodeVersion/$ZipName"
$ShaUrl = "https://nodejs.org/dist/$NodeVersion/SHASUMS256.txt"

function Add-ToSessionPath([string]$Dir) {
  if ($Dir -and (Test-Path -LiteralPath $Dir)) {
    $env:Path = "$Dir;$env:Path"
  }
}

function Get-NodeMajorIfReady {
  if (-not (Get-Command node -ErrorAction SilentlyContinue)) { return 0 }
  try {
    $raw = & node -v 2>$null
    if ($raw) {
      $v = ($raw | Out-String).Trim()
      if ($v -match "^v(\d+)\.") { return [int]$Matches[1] }
    }
  } catch { }
  return 0
}

function Download-FileResilient([string]$Url, [string]$OutFile) {
  # Method 1: Windows built-in curl.exe (handles TLS 1.3, IPv4/IPv6 fallback, proxies reliably)
  $curl = Get-Command "curl.exe" -ErrorAction SilentlyContinue
  if ($curl) {
    Write-Host "  Trying curl.exe..." -ForegroundColor Gray
    & curl.exe -fL --retry 3 --retry-delay 2 --connect-timeout 20 --max-time 180 -o $OutFile $Url
    if ($LASTEXITCODE -eq 0 -and (Test-Path -LiteralPath $OutFile) -and ((Get-Item -LiteralPath $OutFile).Length -gt 0)) {
      return $true
    }
    if (Test-Path -LiteralPath $OutFile) { Remove-Item -LiteralPath $OutFile -Force -ErrorAction SilentlyContinue }

    # Retry once with --ssl-no-revoke for restricted Windows Schannel environments
    Write-Host "  Retrying curl.exe with --ssl-no-revoke..." -ForegroundColor Gray
    & curl.exe -fL --ssl-no-revoke --retry 2 --retry-delay 2 --connect-timeout 20 --max-time 180 -o $OutFile $Url
    if ($LASTEXITCODE -eq 0 -and (Test-Path -LiteralPath $OutFile) -and ((Get-Item -LiteralPath $OutFile).Length -gt 0)) {
      return $true
    }
    if (Test-Path -LiteralPath $OutFile) { Remove-Item -LiteralPath $OutFile -Force -ErrorAction SilentlyContinue }
  }

  # Method 2: Invoke-WebRequest (only pass -Proxy when an actual proxy is configured)
  try {
    Write-Host "  Trying Invoke-WebRequest..." -ForegroundColor Gray
    $uri = [Uri]$Url
    $proxy = [System.Net.WebRequest]::GetSystemWebProxy()
    if ($proxy -and -not $proxy.IsBypassed($uri)) {
      $proxyUri = $proxy.GetProxy($uri)
      if ($proxyUri -and $proxyUri.AbsoluteUri -ne $uri.AbsoluteUri) {
        Invoke-WebRequest -Uri $Url -OutFile $OutFile -UseBasicParsing -TimeoutSec 90 -Proxy $proxyUri -ProxyUseDefaultCredentials
      } else {
        Invoke-WebRequest -Uri $Url -OutFile $OutFile -UseBasicParsing -TimeoutSec 90
      }
    } else {
      Invoke-WebRequest -Uri $Url -OutFile $OutFile -UseBasicParsing -TimeoutSec 90
    }
    if ((Test-Path -LiteralPath $OutFile) -and ((Get-Item -LiteralPath $OutFile).Length -gt 0)) { return $true }
  } catch {
    Write-Host "  Invoke-WebRequest failed: $($_.Exception.Message)" -ForegroundColor DarkYellow
    if (Test-Path -LiteralPath $OutFile) { Remove-Item -LiteralPath $OutFile -Force -ErrorAction SilentlyContinue }
  }

  # Method 3: Windows BITS transfer
  try {
    Write-Host "  Trying Windows BITS transfer..." -ForegroundColor Gray
    Start-BitsTransfer -Source $Url -Destination $OutFile -ErrorAction Stop
    if ((Test-Path -LiteralPath $OutFile) -and ((Get-Item -LiteralPath $OutFile).Length -gt 0)) { return $true }
  } catch {
    Write-Host "  BITS failed: $($_.Exception.Message)" -ForegroundColor DarkYellow
    if (Test-Path -LiteralPath $OutFile) { Remove-Item -LiteralPath $OutFile -Force -ErrorAction SilentlyContinue }
  }

  return $false
}

function Expand-And-Verify-NodeZip([string]$ZipPath, [string]$ShaFile) {
  if ($ShaFile -and (Test-Path -LiteralPath $ShaFile)) {
    $ShaContent = Get-Content -LiteralPath $ShaFile -Raw
    $ExpectedLine = ($ShaContent -split "`n") | Where-Object { $_ -match [regex]::Escape($ZipName) } | Select-Object -First 1
    if (-not $ExpectedLine) {
      throw "Could not find checksum for $ZipName in official SHASUMS256.txt."
    }
    $ExpectedHash = ($ExpectedLine.Trim() -split "\s+")[0].ToUpper()
    $ActualHash = (Get-FileHash -LiteralPath $ZipPath -Algorithm SHA256).Hash.ToUpper()
    if ($ActualHash -ne $ExpectedHash) {
      throw "SHA-256 mismatch for Node.js archive! Expected $ExpectedHash, got $ActualHash."
    }
    Write-Host "SHA-256 verified OK." -ForegroundColor Green
  }

  $TempExtract = Join-Path $ToolsDir "tmp-extract"
  if (Test-Path -LiteralPath $TempExtract) { Remove-Item -LiteralPath $TempExtract -Recurse -Force }
  if (Test-Path -LiteralPath $ToolsNodeDir) { Remove-Item -LiteralPath $ToolsNodeDir -Recurse -Force }
  New-Item -ItemType Directory -Force -Path $TempExtract | Out-Null
  Expand-Archive -LiteralPath $ZipPath -DestinationPath $TempExtract -Force
  $Inner = Get-ChildItem -LiteralPath $TempExtract -Directory | Select-Object -First 1
  if (-not $Inner -or -not (Test-Path -LiteralPath (Join-Path $Inner.FullName "node.exe"))) {
    throw "Extracted archive does not contain node.exe."
  }
  Move-Item -LiteralPath $Inner.FullName -Destination $ToolsNodeDir -Force
  Remove-Item -LiteralPath $TempExtract -Recurse -Force -ErrorAction SilentlyContinue
  Add-ToSessionPath $ToolsNodeDir
  Write-Host "Portable Node.js ready at: $ToolsNodeDir" -ForegroundColor Green
}

Write-Host "Checking RJSP AIO Windows Build Kit requirements..." -ForegroundColor Cyan

# 1. Check existing Node.js installations across common Windows locations (guard nullable env vars)
if ((Get-NodeMajorIfReady) -lt 20) {
  $candidates = New-Object System.Collections.Generic.List[string]
  $candidates.Add($ToolsNodeDir)
  if ($env:ProgramFiles) { $candidates.Add((Join-Path $env:ProgramFiles "nodejs")) }
  $pf86 = ${env:ProgramFiles(x86)}
  if ($pf86) { $candidates.Add((Join-Path $pf86 "nodejs")) }
  if ($env:LOCALAPPDATA) { $candidates.Add((Join-Path $env:LOCALAPPDATA "Programs\nodejs")) }
  if ($env:USERPROFILE) {
    $candidates.Add((Join-Path $env:USERPROFILE "scoop\apps\nodejs-lts\current"))
    $candidates.Add((Join-Path $env:USERPROFILE "scoop\apps\nodejs\current"))
  }
  $candidates.Add("C:\ProgramData\chocolatey\lib\nodejs\tools\nodejs")
  if ($env:APPDATA) { $candidates.Add((Join-Path $env:APPDATA "nvm")) }

  $origPath = $env:Path
  foreach ($dir in $candidates) {
    if ($dir -and (Test-Path -LiteralPath (Join-Path $dir "node.exe"))) {
      $env:Path = "$dir;$origPath"
      if ((Get-NodeMajorIfReady) -ge 20) {
        Write-Host "Found existing Node.js at: $dir" -ForegroundColor Gray
        break
      }
      $env:Path = $origPath
    }
  }
}

# 2. Check if user already placed a portable Node.js zip locally (offline support)
if ((Get-NodeMajorIfReady) -lt 20) {
  New-Item -ItemType Directory -Force -Path $ToolsDir | Out-Null
  $localZipCandidates = @(
    (Join-Path $ToolsDir $ZipName),
    (Join-Path $Root $ZipName)
  )
  if ($env:USERPROFILE) {
    $localZipCandidates += (Join-Path $env:USERPROFILE "Downloads\$ZipName")
  }
  foreach ($lz in $localZipCandidates) {
    if (Test-Path -LiteralPath $lz) {
      Write-Host "Found local Node.js archive: $lz" -ForegroundColor Green
      Expand-And-Verify-NodeZip -ZipPath $lz -ShaFile ""
      break
    }
  }
}

# 3. Auto-download official Node.js 22 LTS using multi-method fallback
if ((Get-NodeMajorIfReady) -lt 20) {
  Write-Host "Node.js 20+ not found. Attempting automatic download of official Node.js $NodeVersion ($NodeArch)..." -ForegroundColor Yellow
  $TempDir = Join-Path $ToolsDir "tmp"
  New-Item -ItemType Directory -Force -Path $TempDir | Out-Null
  $ZipPath = Join-Path $TempDir $ZipName
  $ShaPath = Join-Path $TempDir "SHASUMS256.txt"

  $gotZip = Download-FileResilient -Url $ZipUrl -OutFile $ZipPath
  $gotSha = if ($gotZip) { Download-FileResilient -Url $ShaUrl -OutFile $ShaPath } else { $false }

  if ($gotZip -and $gotSha) {
    Expand-And-Verify-NodeZip -ZipPath $ZipPath -ShaFile $ShaPath
    Remove-Item -LiteralPath $TempDir -Recurse -Force -ErrorAction SilentlyContinue
  } elseif ($gotZip -and -not $gotSha) {
    Remove-Item -LiteralPath $TempDir -Recurse -Force -ErrorAction SilentlyContinue
    throw "Downloaded $ZipName but could not fetch official SHASUMS256.txt to verify integrity."
  } else {
    Remove-Item -LiteralPath $TempDir -Recurse -Force -ErrorAction SilentlyContinue
    $winget = Get-Command "winget.exe" -ErrorAction SilentlyContinue
    if ($winget) {
      Write-Host "Direct download failed. Trying winget install OpenJS.NodeJS.LTS..." -ForegroundColor Yellow
      & winget.exe install --id OpenJS.NodeJS.LTS --exact --accept-source-agreements --accept-package-agreements
      if ($env:ProgramFiles) { Add-ToSessionPath (Join-Path $env:ProgramFiles "nodejs") }
      if ($env:LOCALAPPDATA) { Add-ToSessionPath (Join-Path $env:LOCALAPPDATA "Programs\nodejs") }
    }
  }
}

if ((Get-NodeMajorIfReady) -lt 20) {
  Write-Host ""
  Write-Host "Could not connect to nodejs.org automatically from this PC." -ForegroundColor Red
  Write-Host "Quick fix (choose either one):" -ForegroundColor Yellow
  Write-Host "  1. Download and install Node.js 22 LTS in your browser: https://nodejs.org/" -ForegroundColor White
  Write-Host "     (Then close and re-run scripts\build-portable.bat)" -ForegroundColor Gray
  Write-Host "  2. OR download this zip in your browser:" -ForegroundColor White
  Write-Host "     $ZipUrl" -ForegroundColor Cyan
  Write-Host "     and save it into your Downloads folder or into: $ToolsDir" -ForegroundColor Gray
  Write-Host "     (Then re-run scripts\build-portable.bat - it will extract automatically.)" -ForegroundColor Gray
  Write-Host ""
  Write-Host "Note: An internet connection is also needed once for npm to download Electron & electron-builder." -ForegroundColor DarkGray
  throw "Node.js 20+ could not be reached automatically."
}

$required = @(
  "package.json",
  "tsconfig.json",
  "vite.config.ts",
  "index.html",
  "electron/main.ts",
  "electron/preload.ts",
  "electron/tsconfig.electron.json",
  "electron-builder.yml",
  "build/icon.ico",
  "build/icon.png",
  "build/installer.nsh",
  "scripts/build-windows.ps1",
  "scripts/build-installer.bat",
  "scripts/build-portable.bat",
  "scripts/build-all.bat",
  "scripts/scan-system.ps1"
)

foreach ($path in $required) {
  if (-not (Test-Path -LiteralPath (Join-Path $Root $path))) {
    throw "Missing required Build Kit asset: $path"
  }
}

$icoBytes = (Get-Item -LiteralPath (Join-Path $Root "build/icon.ico")).Length
if ($icoBytes -lt 10000) {
  throw "build/icon.ico appears incomplete ($icoBytes bytes)."
}

$npmCmd = Get-Command "npm.cmd" -ErrorAction SilentlyContinue
if (-not $npmCmd) {
  throw "npm.cmd was not found next to Node.js. Please reinstall Node.js 22 LTS or delete .tools\node and retry."
}

Write-Host "Node: $(& node -v) | npm: $(& npm.cmd -v)" -ForegroundColor Green
Write-Host "Icon verified: build/icon.ico ($icoBytes bytes)" -ForegroundColor Green
Write-Host "All required source files, scripts, and Windows assets are present." -ForegroundColor Green
