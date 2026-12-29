param(
  [string]$OutFile = "rjsp-aio-scan.json",
  [switch]$StdoutJson
)

<#
  RJSP AIO - Windows System & Runtime Scanner
  Made by: RJSP (Rodney Jan S. Parian)
  Exports live detected runtime state as JSON for RJSP AIO Desktop and Web Preview import.
#>

$ErrorActionPreference = "SilentlyContinue"

$os = Get-CimInstance Win32_OperatingSystem
$cs = Get-CimInstance Win32_ComputerSystem
$cpu = Get-CimInstance Win32_Processor | Select-Object -First 1
$gpu = Get-CimInstance Win32_VideoController | Select-Object -First 1
$sysDrive = Get-CimInstance Win32_LogicalDisk -Filter "DeviceID='$($env:SystemDrive)'"

$arch = if ($env:PROCESSOR_ARCHITECTURE -eq "ARM64") { "arm64" } elseif ([Environment]::Is64BitOperatingSystem) { "x64" } else { "x86" }
$gpuName = if ($gpu) { [string]$gpu.Name } else { "Unknown GPU" }
$gpuVendor = if ($gpuName -match "NVIDIA") { "nvidia" } elseif ($gpuName -match "AMD|Radeon") { "amd" } elseif ($gpuName -match "Intel") { "intel" } elseif ($gpuName -match "Basic|Hyper-V|VMware|VirtualBox") { "virtual" } else { "unknown" }
$isAdmin = ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)

$detections = New-Object System.Collections.Generic.List[object]
function Add-Det([string]$id, [string]$status, [string]$ver = "", [string]$details = "") {
  $detections.Add([pscustomobject]@{
    packageId = $id
    status = $status
    installedVersion = if ($ver) { $ver } else { $null }
    details = if ($details) { $details } else { $null }
    repairable = ($status -eq "Installed")
  })
}

# --- Visual C++ Redistributables ---
$uninstallKeys = @(
  "HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall\*",
  "HKLM:\SOFTWARE\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall\*"
)
$apps = Get-ItemProperty $uninstallKeys 2>$null

function Check-Vcpp([string]$id, [string]$pattern) {
  $m = $apps | Where-Object { $_.DisplayName -match $pattern } | Sort-Object DisplayVersion -Descending | Select-Object -First 1
  if ($m) { Add-Det $id "Installed" $m.DisplayVersion $m.DisplayName }
  else { Add-Det $id "Not Installed" }
}

Check-Vcpp "vcpp-2005-x86" "Visual C\+\+ 2005.*\(x86\)"
Check-Vcpp "vcpp-2005-x64" "Visual C\+\+ 2005.*\(x64\)"
Check-Vcpp "vcpp-2008-x86" "Visual C\+\+ 2008.*x86"
Check-Vcpp "vcpp-2008-x64" "Visual C\+\+ 2008.*x64"
Check-Vcpp "vcpp-2010-x86" "Visual C\+\+ 2010.*x86"
Check-Vcpp "vcpp-2010-x64" "Visual C\+\+ 2010.*x64"
Check-Vcpp "vcpp-2012-x86" "Visual C\+\+ 2012.*x86"
Check-Vcpp "vcpp-2012-x64" "Visual C\+\+ 2012.*x64"
Check-Vcpp "vcpp-2013-x86" "Visual C\+\+ 2013.*x86"
Check-Vcpp "vcpp-2013-x64" "Visual C\+\+ 2013.*x64"
Check-Vcpp "vcpp-v14-x86"  "Visual C\+\+ 2015-2022.*x86"
Check-Vcpp "vcpp-v14-x64"  "Visual C\+\+ 2015-2022.*x64"
Check-Vcpp "vcpp-v14-arm64" "Visual C\+\+ 2015-2022.*ARM64"

# --- .NET Framework ---
$net35 = Get-ItemProperty "HKLM:\SOFTWARE\Microsoft\NET Framework Setup\NDP\v3.5" 2>$null
if ($net35 -and $net35.Install -eq 1) { Add-Det "netfx-35" "Installed" "3.5 SP1" } else { Add-Det "netfx-35" "Not Installed" }

$net4 = Get-ItemProperty "HKLM:\SOFTWARE\Microsoft\NET Framework Setup\NDP\v4\Full" 2>$null
$rel = if ($net4) { [int]$net4.Release } else { 0 }
if ($rel -ge 533320) {
  Add-Det "netfx-481" "Installed" $net4.Version "Release $rel"
  Add-Det "netfx-48" "Installed" $net4.Version "Satisfied by 4.8.1"
} elseif ($rel -ge 528040) {
  Add-Det "netfx-48" "Installed" $net4.Version "Release $rel"
  Add-Det "netfx-481" "Update Available" $net4.Version "Release $rel"
} else {
  Add-Det "netfx-48" "Not Installed"
  Add-Det "netfx-481" "Not Installed"
}

# --- Modern .NET ---
$dotnetList = & dotnet --list-runtimes 2>$null
$sdkList = & dotnet --list-sdks 2>$null
foreach ($major in 6, 7, 8, 9, 10) {
  $rt = ($dotnetList | Where-Object { $_ -match "^Microsoft\.NETCore\.App $major\." } | Select-Object -Last 1)
  $dk = ($dotnetList | Where-Object { $_ -match "^Microsoft\.WindowsDesktop\.App $major\." } | Select-Object -Last 1)
  $as = ($dotnetList | Where-Object { $_ -match "^Microsoft\.AspNetCore\.App $major\." } | Select-Object -Last 1)
  $sk = ($sdkList | Where-Object { $_ -match "^$major\." } | Select-Object -Last 1)
  if ($rt) { Add-Det "dotnet-$major-runtime-x64" "Installed" ($rt -split ' ')[1] } else { Add-Det "dotnet-$major-runtime-x64" "Not Installed" }
  if ($dk) { Add-Det "dotnet-$major-desktop-x64" "Installed" ($dk -split ' ')[1] } else { Add-Det "dotnet-$major-desktop-x64" "Not Installed" }
  if ($as) { Add-Det "dotnet-$major-aspnet-x64" "Installed" ($as -split ' ')[1] } else { Add-Det "dotnet-$major-aspnet-x64" "Not Installed" }
  if ($sk) { Add-Det "dotnet-$major-sdk-x64" "Installed" ($sk -split ' ')[0] } else { Add-Det "dotnet-$major-sdk-x64" "Not Installed" }
}

# --- DirectX ---
if ((Test-Path "$env:WINDIR\System32\d3dx9_43.dll") -and (Test-Path "$env:WINDIR\System32\d3dx11_43.dll")) {
  Add-Det "dx-june-2010" "Installed" "9.29.1974" "D3DX auxiliary DLLs found"
} else {
  Add-Det "dx-june-2010" "Not Installed"
}
if (Test-Path "$env:WINDIR\System32\d3d12.dll") { Add-Det "dx-12-verify" "Installed" "DirectX 12" "Built-in OS d3d12.dll present" } else { Add-Det "dx-12-verify" "Not Compatible" }

# --- WebView2, UCRT, OpenAL, Vulkan, PhysX ---
$wv2 = Get-ItemProperty "HKLM:\SOFTWARE\WOW6432Node\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}" 2>$null
if ($wv2 -and $wv2.pv) { Add-Det "ms-webview2" "Installed" $wv2.pv } else { Add-Det "ms-webview2" "Not Installed" }

if (Test-Path "$env:WINDIR\System32\ucrtbase.dll") {
  $ucrtVer = (Get-Item "$env:WINDIR\System32\ucrtbase.dll").VersionInfo.FileVersion
  Add-Det "ms-ucrt" "Installed" $ucrtVer
}

if ((Test-Path "$env:WINDIR\System32\OpenAL32.dll") -or (Test-Path "$env:WINDIR\SysWOW64\OpenAL32.dll")) {
  Add-Det "game-openal" "Installed" "Present"
} else {
  Add-Det "game-openal" "Not Installed"
}

if (Test-Path "$env:WINDIR\System32\vulkan-1.dll") {
  $vkVer = (Get-Item "$env:WINDIR\System32\vulkan-1.dll").VersionInfo.FileVersion
  Add-Det "game-vulkan" "Installed" $vkVer
} else {
  Add-Det "game-vulkan" "Not Installed"
}

if ($gpuVendor -eq "nvidia") {
  $px = $apps | Where-Object { $_.DisplayName -match "NVIDIA PhysX System Software" } | Select-Object -First 1
  if ($px) { Add-Det "game-physx" "Installed" $px.DisplayVersion } else { Add-Det "game-physx" "Not Installed" }
} else {
  Add-Det "game-physx" "Not Compatible" "" "Non-NVIDIA GPU detected"
}

$result = [pscustomobject]@{
  system = [pscustomobject]@{
    executionEnv = "windows-native"
    osName = [string]$os.Caption
    osPlatform = "win32"
    osVersion = [string]$os.Version
    buildNumber = [string]$os.BuildNumber
    architecture = $arch
    hostname = $env:COMPUTERNAME
    cpuModel = if ($cpu) { ([string]$cpu.Name).Trim() } else { "Unknown CPU" }
    ramTotalGB = if ($cs) { [math]::Round($cs.TotalPhysicalMemory / 1GB, 1) } else { 0 }
    diskFreeGB = if ($sysDrive) { [math]::Round($sysDrive.FreeSpace / 1GB, 1) } else { 0 }
    diskTotalGB = if ($sysDrive) { [math]::Round($sysDrive.Size / 1GB, 1) } else { 0 }
    gpuName = $gpuName
    gpuVendor = $gpuVendor
    isAdmin = $isAdmin
    internetConnected = $true
    directXVersion = if (Test-Path "$env:WINDIR\System32\d3d12.dll") { "DirectX 12" } else { "DirectX 11" }
    powershellAvailable = $true
    scannedAt = (Get-Date).ToUniversalTime().ToString("o")
  }
  detections = $detections
}

$json = $result | ConvertTo-Json -Depth 6
if ($StdoutJson) {
  Write-Output $json
} else {
  Set-Content -Path $OutFile -Value $json -Encoding UTF8
  Write-Host "RJSP AIO scan exported to: $OutFile"
}
