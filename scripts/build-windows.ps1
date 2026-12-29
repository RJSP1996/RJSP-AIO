param(
  [ValidateSet("all", "installer", "portable", "dir")]
  [string]$Target = "all",
  [ValidateSet("x64", "arm64", "both")]
  [string]$Arch = "x64",
  [switch]$SkipInstall,
  [switch]$ForceInstall
)

<#
  RJSP AIO - Automated Windows Installer & Portable Build Script
  Made by: RJSP (Rodney Jan S. Parian)

  Automatically acquires portable Node.js 22 LTS if Node.js is not installed.
  Reuses local node_modules\electron\dist (with SHA-256 verified curl.exe download
  fallback) and retries transient GitHub DNS errors during packaging.
  Saves the complete build transcript to release\build-log.txt.

  Examples:
    .\scripts\build-windows.ps1                          # Installer + Portable (x64)
    .\scripts\build-windows.ps1 -Target installer        # NSIS Installer only (x64)
    .\scripts\build-windows.ps1 -Target portable         # Portable .exe only (x64)
    .\scripts\build-windows.ps1 -Target all -Arch both   # Installer + Portable (x64 + arm64)
    .\scripts\build-windows.ps1 -Target portable -ForceInstall
#>
$ErrorActionPreference = "Stop"
$Root = (Resolve-Path -LiteralPath (Join-Path $PSScriptRoot "..")).Path
Set-Location -LiteralPath $Root

$ReleaseDir = Join-Path $Root "release"
New-Item -ItemType Directory -Force -Path $ReleaseDir | Out-Null
$LogPath = Join-Path $ReleaseDir "build-log.txt"

$transcriptStarted = $false
try {
  Start-Transcript -Path $LogPath -Force | Out-Null
  $transcriptStarted = $true
} catch { }

function Download-OfficialAsset([string]$Url, [string]$OutFile) {
  $curl = Get-Command "curl.exe" -ErrorAction SilentlyContinue
  if ($curl) {
    Write-Host "  Downloading via curl.exe: $Url" -ForegroundColor Gray
    & curl.exe -fL --retry 4 --retry-delay 3 --connect-timeout 20 --max-time 300 -o $OutFile $Url
    if ($LASTEXITCODE -eq 0 -and (Test-Path -LiteralPath $OutFile) -and ((Get-Item -LiteralPath $OutFile).Length -gt 0)) {
      return $true
    }
    if (Test-Path -LiteralPath $OutFile) { Remove-Item -LiteralPath $OutFile -Force -ErrorAction SilentlyContinue }

    Write-Host "  Retrying curl.exe with --ssl-no-revoke..." -ForegroundColor Gray
    & curl.exe -fL --ssl-no-revoke --retry 3 --retry-delay 3 --connect-timeout 20 --max-time 300 -o $OutFile $Url
    if ($LASTEXITCODE -eq 0 -and (Test-Path -LiteralPath $OutFile) -and ((Get-Item -LiteralPath $OutFile).Length -gt 0)) {
      return $true
    }
    if (Test-Path -LiteralPath $OutFile) { Remove-Item -LiteralPath $OutFile -Force -ErrorAction SilentlyContinue }
  }

  try {
    Write-Host "  Downloading via Invoke-WebRequest: $Url" -ForegroundColor Gray
    Invoke-WebRequest -Uri $Url -OutFile $OutFile -UseBasicParsing -TimeoutSec 180
    if ((Test-Path -LiteralPath $OutFile) -and ((Get-Item -LiteralPath $OutFile).Length -gt 0)) { return $true }
  } catch {
    Write-Host "  Invoke-WebRequest failed: $($_.Exception.Message)" -ForegroundColor DarkYellow
    if (Test-Path -LiteralPath $OutFile) { Remove-Item -LiteralPath $OutFile -Force -ErrorAction SilentlyContinue }
  }

  return $false
}

function Ensure-LocalElectronDist([string]$ProjectRoot, [string]$TargetArch) {
  $ElectronPkgPath = Join-Path $ProjectRoot "node_modules\electron\package.json"
  $ElectronDistDir = Join-Path $ProjectRoot "node_modules\electron\dist"
  $ElectronExe = Join-Path $ElectronDistDir "electron.exe"

  if (Test-Path -LiteralPath $ElectronExe) {
    Write-Host "  Using existing local Electron binary: $ElectronDistDir" -ForegroundColor Green
    return $true
  }

  if (-not (Test-Path -LiteralPath $ElectronPkgPath)) {
    return $false
  }

  $ep = Get-Content -LiteralPath $ElectronPkgPath -Raw | ConvertFrom-Json
  $eVer = [string]$ep.version
  if (-not $eVer) { return $false }

  $zipName = "electron-v$eVer-win32-$TargetArch.zip"
  $baseUrl = "https://github.com/electron/electron/releases/download/v$eVer"
  $tmpDir = Join-Path $ProjectRoot ".tools\electron-tmp"
  New-Item -ItemType Directory -Force -Path $tmpDir | Out-Null
  $zipPath = Join-Path $tmpDir $zipName
  $shaPath = Join-Path $tmpDir "SHASUMS256.txt"

  Write-Host "  Local electron.exe missing; pre-fetching official $zipName via resilient downloader..." -ForegroundColor Yellow
  $gotZip = Download-OfficialAsset -Url "$baseUrl/$zipName" -OutFile $zipPath
  $gotSha = if ($gotZip) { Download-OfficialAsset -Url "$baseUrl/SHASUMS256.txt" -OutFile $shaPath } else { $false }

  if ($gotZip -and $gotSha) {
    $shaText = Get-Content -LiteralPath $shaPath -Raw
    $expectedLine = ($shaText -split "`n") | Where-Object { $_ -match [regex]::Escape($zipName) } | Select-Object -First 1
    if (-not $expectedLine) {
      Remove-Item -LiteralPath $tmpDir -Recurse -Force -ErrorAction SilentlyContinue
      throw "Could not find SHA-256 checksum for $zipName in official Electron SHASUMS256.txt."
    }
    $expectedHash = ($expectedLine.Trim() -split "\s+")[0].ToUpper()
    $actualHash = (Get-FileHash -LiteralPath $zipPath -Algorithm SHA256).Hash.ToUpper()
    if ($actualHash -ne $expectedHash) {
      Remove-Item -LiteralPath $tmpDir -Recurse -Force -ErrorAction SilentlyContinue
      throw "SHA-256 mismatch for $zipName! Expected $expectedHash, got $actualHash."
    }
    Write-Host "  Electron SHA-256 verified OK." -ForegroundColor Green

    if (Test-Path -LiteralPath $ElectronDistDir) { Remove-Item -LiteralPath $ElectronDistDir -Recurse -Force }
    New-Item -ItemType Directory -Force -Path $ElectronDistDir | Out-Null
    Expand-Archive -LiteralPath $zipPath -DestinationPath $ElectronDistDir -Force
    Remove-Item -LiteralPath $tmpDir -Recurse -Force -ErrorAction SilentlyContinue

    if (Test-Path -LiteralPath $ElectronExe) {
      Set-Content -LiteralPath (Join-Path $ProjectRoot "node_modules\electron\path.txt") -Value "electron.exe" -NoNewline -Encoding ASCII
      Write-Host "  Local Electron binary ready at: $ElectronDistDir" -ForegroundColor Green
      return $true
    }
  } else {
    Remove-Item -LiteralPath $tmpDir -Recurse -Force -ErrorAction SilentlyContinue
  }

  return $false
}

$ExitCode = 0
try {
  $PkgJson = Get-Content -LiteralPath (Join-Path $Root "package.json") -Raw | ConvertFrom-Json
  $AppVersion = if ($PkgJson.version) { [string]$PkgJson.version } else { "1.0.2" }

  Write-Host "==========================================================" -ForegroundColor Cyan
  Write-Host "  RJSP AIO v$AppVersion - Windows Build Kit ($Target / $Arch)" -ForegroundColor White
  Write-Host "  Made by: RJSP (Rodney Jan S. Parian)" -ForegroundColor Gray
  Write-Host "  Log file: $LogPath" -ForegroundColor DarkGray
  Write-Host "==========================================================" -ForegroundColor Cyan

  # Skip cert auto-discovery for unsigned local builds while keeping resedit icon & metadata injection intact
  $env:CSC_IDENTITY_AUTO_DISCOVERY = "false"

  & (Join-Path $PSScriptRoot "check-dependencies.ps1")

  $HasNodeModules = (Test-Path -LiteralPath (Join-Path $Root "node_modules\vite\bin\vite.js")) -and (Test-Path -LiteralPath (Join-Path $Root "node_modules\.bin\esbuild.cmd"))
  $EbCmd = Join-Path $Root "node_modules\.bin\electron-builder.cmd"
  $ElectronPkg = Join-Path $Root "node_modules\electron\package.json"
  $HasElectronTooling = (Test-Path -LiteralPath $EbCmd) -and (Test-Path -LiteralPath $ElectronPkg)

  if (-not $SkipInstall) {
    if ($ForceInstall -or -not $HasNodeModules) {
      Write-Host "`n[1/5] Installing project dependencies..." -ForegroundColor Yellow
      & npm.cmd install --legacy-peer-deps
      if ($LASTEXITCODE -ne 0) { throw "npm install failed with exit code $LASTEXITCODE" }
    } else {
      Write-Host "`n[1/5] Project dependencies already installed (use -ForceInstall to reinstall)." -ForegroundColor Green
    }

    if ($ForceInstall -or -not $HasElectronTooling) {
      Write-Host "`n[2/5] Installing Electron & electron-builder tooling..." -ForegroundColor Yellow
      & npm.cmd install --no-save --legacy-peer-deps electron electron-builder
      if ($LASTEXITCODE -ne 0) { throw "Electron tooling install failed with exit code $LASTEXITCODE" }
    } else {
      Write-Host "`n[2/5] Electron & electron-builder already installed (use -ForceInstall to reinstall)." -ForegroundColor Green
    }
  } else {
    Write-Host "`n[1-2/5] Skipping npm install (-SkipInstall specified)..." -ForegroundColor Gray
  }

  Write-Host "`n[3/5] Building shared React UI and Electron wrapper..." -ForegroundColor Yellow
  & npm.cmd run build:ui
  if ($LASTEXITCODE -ne 0) { throw "UI build failed with exit code $LASTEXITCODE" }
  & npm.cmd run build:electron
  if ($LASTEXITCODE -ne 0) { throw "Electron build failed with exit code $LASTEXITCODE" }

  foreach ($builtFile in @("dist\index.html", "dist-electron\electron\main.cjs", "dist-electron\electron\preload.cjs")) {
    $fullBuilt = Join-Path $Root $builtFile
    if (-not (Test-Path -LiteralPath $fullBuilt)) {
      throw "Expected build output missing: $builtFile"
    }
  }

  # Avoid re-downloading Electron from release-assets.githubusercontent.com when target arch matches host arch
  $HostArch = if ($env:PROCESSOR_ARCHITECTURE -eq "ARM64") { "arm64" } else { "x64" }
  $UseLocalElectronDist = $false
  if ($Arch -eq $HostArch) {
    $UseLocalElectronDist = Ensure-LocalElectronDist -ProjectRoot $Root -TargetArch $Arch
  }

  $EbArgs = New-Object System.Collections.Generic.List[string]
  $EbArgs.Add("--config")
  $EbArgs.Add("electron-builder.yml")
  $EbArgs.Add("--win")
  switch ($Target) {
    "installer" { $EbArgs.Add("nsis") }
    "portable"  { $EbArgs.Add("portable") }
    "dir"       { $EbArgs.Add("dir") }
    "all"       { $EbArgs.Add("nsis"); $EbArgs.Add("portable") }
  }
  switch ($Arch) {
    "x64"   { $EbArgs.Add("--x64") }
    "arm64" { $EbArgs.Add("--arm64") }
    "both"  { $EbArgs.Add("--x64"); $EbArgs.Add("--arm64") }
  }
  if ($UseLocalElectronDist) {
    $EbArgs.Add("-c.electronDist=node_modules/electron/dist")
  }
  $EbArgs.Add("--publish")
  $EbArgs.Add("never")

  Write-Host "`n[4/5] Packaging Windows executable(s)..." -ForegroundColor Yellow
  $MaxAttempts = 3
  $Packaged = $false
  for ($attempt = 1; $attempt -le $MaxAttempts; $attempt++) {
    if ($attempt -gt 1) {
      $waitSec = $attempt * 5
      Write-Host "  Retrying packaging (attempt $attempt/$MaxAttempts) in ${waitSec}s..." -ForegroundColor Yellow
      Start-Sleep -Seconds $waitSec
    }
    if (Test-Path -LiteralPath $EbCmd) {
      Write-Host ("  Running: electron-builder.cmd " + ($EbArgs -join " ")) -ForegroundColor Gray
      & $EbCmd $EbArgs.ToArray()
    } else {
      Write-Host ("  Running: npx.cmd --no-install electron-builder " + ($EbArgs -join " ")) -ForegroundColor Gray
      & npx.cmd --no-install electron-builder $EbArgs.ToArray()
    }
    if ($LASTEXITCODE -eq 0) {
      $Packaged = $true
      break
    }
    Write-Host "  Attempt $attempt failed with exit code $LASTEXITCODE." -ForegroundColor DarkYellow
  }

  if (-not $Packaged) {
    Write-Host ""
    Write-Host "Tip: If the log above shows 'ENOTFOUND release-assets.githubusercontent.com'," -ForegroundColor Yellow
    Write-Host "your PC's DNS or firewall is blocking GitHub Releases downloads." -ForegroundColor Gray
    Write-Host "Try switching DNS to 1.1.1.1 or 8.8.8.8 (or disabling VPN/ad-blocker), then re-run scripts\build-portable.bat." -ForegroundColor Gray
    throw "electron-builder failed after $MaxAttempts attempts (last exit code $LASTEXITCODE)"
  }

  # Generate unpacked Portable ZIP if target is 'dir' or 'all'
  if (Test-Path -LiteralPath $ReleaseDir) {
    if ($Target -eq "dir" -or $Target -eq "all") {
      $archPairs = @()
      if ($Arch -eq "x64" -or $Arch -eq "both") { $archPairs += @{ label = "x64"; dir = "win-unpacked" } }
      if ($Arch -eq "arm64" -or $Arch -eq "both") { $archPairs += @{ label = "arm64"; dir = "win-arm64-unpacked" } }
      foreach ($pair in $archPairs) {
        $UnpackedDir = Join-Path $ReleaseDir $pair.dir
        if (Test-Path -LiteralPath $UnpackedDir) {
          Set-Content -LiteralPath (Join-Path $UnpackedDir "portable.flag") -Value "RJSP AIO Portable Mode" -Encoding UTF8
          $ZipOut = Join-Path $ReleaseDir "RJSP-AIO-Portable-Folder-$AppVersion-$($pair.label).zip"
          if (Test-Path -LiteralPath $ZipOut) { Remove-Item -LiteralPath $ZipOut -Force }
          $ChildItems = Get-ChildItem -LiteralPath $UnpackedDir | Select-Object -ExpandProperty FullName
          Compress-Archive -LiteralPath $ChildItems -DestinationPath $ZipOut -Force
          Write-Host "Created unpacked portable archive: $ZipOut" -ForegroundColor Green
        }
      }
    }

    Write-Host "`n[5/5] Generating SHA256SUMS.txt..." -ForegroundColor Yellow
    $Artifacts = Get-ChildItem -LiteralPath $ReleaseDir -File | Where-Object { $_.Extension -in @(".exe", ".zip") }
    if ($Artifacts.Count -gt 0) {
      $Lines = foreach ($f in $Artifacts) {
        $h = (Get-FileHash -LiteralPath $f.FullName -Algorithm SHA256).Hash
        "$h  $($f.Name)"
      }
      Set-Content -LiteralPath (Join-Path $ReleaseDir "SHA256SUMS.txt") -Value $Lines -Encoding UTF8
      Write-Host "`nGenerated artifacts in 'release\':" -ForegroundColor Green
      $Lines | ForEach-Object { Write-Host "  $_" -ForegroundColor Gray }
    } else {
      Write-Host "Warning: No .exe or .zip artifacts found in release\." -ForegroundColor DarkYellow
    }
  }

  Write-Host "`nBuild completed successfully." -ForegroundColor Green
} catch {
  $ExitCode = 1
  Write-Host ""
  Write-Host "==========================================================" -ForegroundColor Red
  Write-Host "  BUILD ERROR: $($_.Exception.Message)" -ForegroundColor Red
  Write-Host "  Full log saved to: $LogPath" -ForegroundColor Yellow
  Write-Host "==========================================================" -ForegroundColor Red
} finally {
  if ($transcriptStarted) {
    try { Stop-Transcript | Out-Null } catch { }
  }
}

exit $ExitCode
