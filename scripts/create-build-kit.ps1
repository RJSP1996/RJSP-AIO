<#
  RJSP AIO - Export Self-Contained Windows Build Kit Archive (.zip)
  Made by: RJSP (Rodney Jan S. Parian)
#>
$ErrorActionPreference = "Stop"
$Root = (Resolve-Path -LiteralPath (Join-Path $PSScriptRoot "..")).Path
Set-Location -LiteralPath $Root

$PkgJson = Get-Content -LiteralPath (Join-Path $Root "package.json") -Raw | ConvertFrom-Json
$AppVersion = if ($PkgJson.version) { [string]$PkgJson.version } else { "1.0.2" }

$OutDir = Join-Path $Root "dist-kit"
New-Item -ItemType Directory -Force -Path $OutDir | Out-Null
$ZipName = "RJSP-AIO-BuildKit-$AppVersion.zip"
$ZipPath = Join-Path $OutDir $ZipName
if (Test-Path -LiteralPath $ZipPath) { Remove-Item -LiteralPath $ZipPath -Force }

$StageDir = Join-Path $OutDir "staging"
if (Test-Path -LiteralPath $StageDir) { Remove-Item -LiteralPath $StageDir -Recurse -Force }
New-Item -ItemType Directory -Force -Path $StageDir | Out-Null

$Items = @(
  "src",
  "public",
  "electron",
  "build",
  "scripts",
  "dist",
  "dist-electron",
  "index.html",
  "metadata.json",
  "package.json",
  "tsconfig.json",
  "vite.config.ts",
  "server.ts",
  "electron-builder.yml",
  "WINDOWS_BUILD_KIT.md",
  ".env.example"
)

foreach ($item in $Items) {
  $srcPath = Join-Path $Root $item
  if (Test-Path -LiteralPath $srcPath) {
    Copy-Item -LiteralPath $srcPath -Destination (Join-Path $StageDir $item) -Recurse -Force
  }
}

$StageChildren = Get-ChildItem -LiteralPath $StageDir | Select-Object -ExpandProperty FullName
Compress-Archive -LiteralPath $StageChildren -DestinationPath $ZipPath -Force
Remove-Item -LiteralPath $StageDir -Recurse -Force

$Hash = (Get-FileHash -LiteralPath $ZipPath -Algorithm SHA256).Hash
Set-Content -LiteralPath "$ZipPath.sha256" -Value "$Hash  $ZipName" -Encoding UTF8
Write-Host "Build Kit packaged: $ZipPath" -ForegroundColor Green
Write-Host "SHA-256: $Hash" -ForegroundColor Gray
