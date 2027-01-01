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
try {
  [Console]::OutputEncoding = [System.Text.Encoding]::UTF8
  $OutputEncoding = [System.Text.Encoding]::UTF8
} catch { }

$os = Get-CimInstance Win32_OperatingSystem
if (-not $os) { $os = Get-WmiObject Win32_OperatingSystem }
$cs = Get-CimInstance Win32_ComputerSystem
if (-not $cs) { $cs = Get-WmiObject Win32_ComputerSystem }
$cpu = Get-CimInstance Win32_Processor | Select-Object -First 1
if (-not $cpu) { $cpu = Get-WmiObject Win32_Processor | Select-Object -First 1 }

$allGpus = @(Get-CimInstance Win32_VideoController)
if ($allGpus.Count -eq 0) { $allGpus = @(Get-WmiObject Win32_VideoController) }
$physicalGpus = @($allGpus | Where-Object { $_.Name -and ($_.Name -notmatch "Basic|Hyper-V|VMware|VirtualBox|Parsec|Citrix|Indirect|Remote|Mirage|Microsoft Remote") })
$gpu = if ($physicalGpus.Count -gt 0) {
  $preferred = $physicalGpus | Where-Object { $_.Name -match "NVIDIA|AMD|Radeon" } | Select-Object -First 1
  if ($preferred) { $preferred } else { $physicalGpus | Select-Object -First 1 }
} else {
  $allGpus | Select-Object -First 1
}

$sysDriveId = if ($env:SystemDrive) { $env:SystemDrive } else { "C:" }
$sysDrive = Get-CimInstance Win32_LogicalDisk -Filter "DeviceID='$sysDriveId'"
if (-not $sysDrive) { $sysDrive = Get-WmiObject Win32_LogicalDisk -Filter "DeviceID='$sysDriveId'" }
$psDrive = $null
if (-not $sysDrive) {
  $driveLetter = $sysDriveId.TrimEnd(':')
  $psDrive = Get-PSDrive -Name $driveLetter -PSProvider FileSystem 2>$null
}

$regCv = Get-ItemProperty "HKLM:\SOFTWARE\Microsoft\Windows NT\CurrentVersion" 2>$null
$buildNum = if ($os -and $os.BuildNumber) { [string]$os.BuildNumber } elseif ($regCv -and $regCv.CurrentBuildNumber) { [string]$regCv.CurrentBuildNumber } else { [string][Environment]::OSVersion.Version.Build }
$osVer = if ($os -and $os.Version) { [string]$os.Version } else { [string][Environment]::OSVersion.Version.ToString() }
$osCaption = if ($os -and $os.Caption) { ([string]$os.Caption).Trim() } elseif ($regCv -and $regCv.ProductName) {
  $pn = ([string]$regCv.ProductName).Trim()
  if ([int]$buildNum -ge 22000 -and $pn -match "Windows 10") { $pn -replace "Windows 10", "Windows 11" } else { $pn }
} else {
  "Windows ($osVer)"
}

$rawArch = if ($env:PROCESSOR_ARCHITEW6432) { $env:PROCESSOR_ARCHITEW6432 } else { $env:PROCESSOR_ARCHITECTURE }
$arch = if ($rawArch -eq "ARM64") { "arm64" } elseif ([Environment]::Is64BitOperatingSystem) { "x64" } else { "x86" }
$gpuName = if ($gpu -and $gpu.Name) { ([string]$gpu.Name).Trim() } else { "Unknown GPU" }
$gpuVendor = if ($gpuName -match "NVIDIA") { "nvidia" } elseif ($gpuName -match "AMD|Radeon") { "amd" } elseif ($gpuName -match "Intel") { "intel" } elseif ($gpuName -match "Basic|Hyper-V|VMware|VirtualBox|Parsec|Citrix|Remote") { "virtual" } else { "unknown" }
$cpuModel = if ($cpu -and $cpu.Name) { (([string]$cpu.Name).Trim() -replace '\s+', ' ') } else { "Unknown CPU" }
$diskFreeGB = if ($sysDrive -and $null -ne $sysDrive.FreeSpace) { [math]::Round($sysDrive.FreeSpace / 1GB, 1) } elseif ($psDrive -and $null -ne $psDrive.Free) { [math]::Round($psDrive.Free / 1GB, 1) } else { 0 }
$diskTotalGB = if ($sysDrive -and $null -ne $sysDrive.Size) { [math]::Round($sysDrive.Size / 1GB, 1) } elseif ($psDrive -and $null -ne $psDrive.Free -and $null -ne $psDrive.Used) { [math]::Round(($psDrive.Free + $psDrive.Used) / 1GB, 1) } else { 0 }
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
  "HKLM:\SOFTWARE\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall\*",
  "HKCU:\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall\*"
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

# --- Softwares (Microsoft 365 & Daily-Use Applications) ---
function Check-Software([string]$id, [string]$pattern) {
  $m = $apps | Where-Object { $_.DisplayName -match $pattern } | Select-Object -First 1
  if ($m) { Add-Det $id "Installed" $m.DisplayVersion $m.DisplayName }
  else { Add-Det $id "Not Installed" }
}

$m365C2R = Get-ItemProperty "HKLM:\SOFTWARE\Microsoft\Office\ClickToRun\Configuration" 2>$null
if ($m365C2R -and $m365C2R.VersionToReport) {
  $pids = [string]$m365C2R.ProductReleaseIds
  if ($pids -match "O365ProPlus") { Add-Det "m365-proplus-offline" "Installed" $m365C2R.VersionToReport $pids }
  else { Add-Det "m365-proplus-offline" "Not Installed" }
  if ($pids -match "O365HomePrem") { Add-Det "m365-homeprem-offline" "Installed" $m365C2R.VersionToReport $pids }
  else { Add-Det "m365-homeprem-offline" "Not Installed" }
} else {
  Add-Det "m365-proplus-offline" "Not Installed"
  Add-Det "m365-homeprem-offline" "Not Installed"
}

Check-Software "sw-chrome-x64" "^Google Chrome$"
Check-Software "sw-firefox-x64" "^Mozilla Firefox(?!.*ESR)"
Check-Software "sw-firefox-esr-x64" "^Mozilla Firefox.*ESR"
Check-Software "sw-edge-enterprise-x64" "^Microsoft Edge$"
Check-Software "sw-brave-x64" "^Brave"
Check-Software "sw-vivaldi-x64" "^Vivaldi"
Check-Software "sw-7zip-x64" "^7-Zip "
Check-Software "sw-winrar-x64" "^WinRAR"
Check-Software "sw-sumatrapdf-x64" "^SumatraPDF"
Check-Software "sw-everything-x64" "^Everything "
Check-Software "sw-powertoys-x64" "PowerToys"
Check-Software "sw-adobe-reader-x64" "^Adobe Acrobat Reader|^Adobe Reader"
Check-Software "sw-pdf24-x64" "^PDF24 Creator"
Check-Software "sw-peazip-x64" "^PeaZip"
Check-Software "sw-keepassxc-x64" "^KeePassXC"
Check-Software "sw-sharex-x64" "^ShareX"
Check-Software "sw-greenshot-x64" "^Greenshot"
Check-Software "sw-wiztree-x64" "^WizTree"
Add-Det "sw-rufus-x64" "Not Installed" "" "Standalone portable executable"
Check-Software "sw-autohotkey-x64" "^AutoHotkey"
Check-Software "sw-localsend-x64" "^LocalSend"
Check-Software "sw-qbittorrent-x64" "^qBittorrent"
Check-Software "sw-thunderbird-x64" "^Mozilla Thunderbird"
Check-Software "sw-vlc-x64" "^VLC media player"
Check-Software "sw-zoom-x64" "^Zoom"
$msTeams = Get-AppxPackage -Name "MSTeams" 2>$null | Select-Object -First 1
if ($msTeams) { Add-Det "sw-teams-x64" "Installed" $msTeams.Version $msTeams.PackageFullName } else { Add-Det "sw-teams-x64" "Not Installed" }
Check-Software "sw-discord-x64" "^Discord"
Check-Software "sw-telegram-x64" "^Telegram Desktop"
Check-Software "sw-spotify-x64" "^Spotify"
Check-Software "sw-obs-x64" "^OBS Studio"
Check-Software "sw-audacity-x64" "^Audacity"
Check-Software "sw-handbrake-x64" "^HandBrake"
Check-Software "sw-mpchc-x64" "^MPC-HC"
Check-Software "sw-blender-x64" "^Blender"
Check-Software "sw-notepadpp-x64" "^Notepad\+\+"
Check-Software "sw-vscode-x64" "^Microsoft Visual Studio Code"
Check-Software "sw-git-x64" "^Git$"
Check-Software "sw-sublime-x64" "^Sublime Text"
Check-Software "sw-vscodium-x64" "^VSCodium"
Check-Software "sw-nodejs-lts-x64" "^Node\.js"
Check-Software "sw-python-313-x64" "^Python 3\.13"
Check-Software "sw-python-314-x64" "^Python 3\.14"
Check-Software "sw-go-x64" "^Go Programming Language"
Check-Software "sw-cmake-x64" "^CMake"
Check-Software "sw-innosetup-x64" "^Inno Setup"
Check-Software "sw-vs2022-buildtools" "Visual Studio Build Tools 2022"
Check-Software "sw-vs2022-community" "Visual Studio Community 2022"
Check-Software "sw-github-desktop-x64" "^GitHub Desktop"
Check-Software "sw-dbeaver-x64" "^DBeaver"
Check-Software "sw-sqlite-browser-x64" "^DB Browser for SQLite"
Check-Software "sw-postman-x64" "^Postman"
Check-Software "sw-docker-desktop-x64" "^Docker Desktop"
Check-Software "sw-arduino-ide-x64" "^Arduino IDE"
Check-Software "sw-intellij-idea-x64" "IntelliJ IDEA"
Check-Software "sw-pycharm-x64" "PyCharm"

if (Test-Path "$env:USERPROFILE\.cargo\bin\rustc.exe") { Add-Det "sw-rustup-x64" "Installed" "rustup" } else { Add-Det "sw-rustup-x64" "Not Installed" }
if (Test-Path "C:\msys64\msys2.exe") { Add-Det "sw-msys2-x64" "Installed" "MSYS2" } else { Add-Det "sw-msys2-x64" "Not Installed" }

# --- Display Drivers (AMD, Intel, NVIDIA) ---
$gpuDriverVer = if ($gpu -and $gpu.DriverVersion) { [string]$gpu.DriverVersion } else { "" }
if ($gpuVendor -eq "amd") {
  Add-Det "drv-amd-adrenalin-26121" "Installed" $gpuDriverVer $gpuName
  Add-Det "drv-amd-adrenalin-26121-combined" "Installed" $gpuDriverVer $gpuName
  Add-Det "drv-amd-vega-polaris-2611" "Installed" $gpuDriverVer $gpuName
} else {
  Add-Det "drv-amd-adrenalin-26121" "Not Compatible" "" "Non-AMD GPU detected"
  Add-Det "drv-amd-adrenalin-26121-combined" "Not Compatible" "" "Non-AMD GPU detected"
  Add-Det "drv-amd-vega-polaris-2611" "Not Compatible" "" "Non-AMD GPU detected"
}
if ($gpuVendor -eq "intel") {
  Add-Det "drv-intel-arc-irisxe" "Installed" $gpuDriverVer $gpuName
  Add-Det "drv-intel-11-14gen" "Installed" $gpuDriverVer $gpuName
  Add-Det "drv-intel-7-10gen" "Installed" $gpuDriverVer $gpuName
} else {
  Add-Det "drv-intel-arc-irisxe" "Not Compatible" "" "Non-Intel GPU detected"
  Add-Det "drv-intel-11-14gen" "Not Compatible" "" "Non-Intel GPU detected"
  Add-Det "drv-intel-7-10gen" "Not Compatible" "" "Non-Intel GPU detected"
}
Check-Software "drv-intel-dsa" "^Intel Driver & Support Assistant"
if ($gpuVendor -eq "nvidia") {
  Add-Det "drv-nvidia-grd-62147" "Installed" $gpuDriverVer $gpuName
  Add-Det "drv-nvidia-studio-62147" "Installed" $gpuDriverVer $gpuName
  Add-Det "drv-nvidia-legacy-58278" "Installed" $gpuDriverVer $gpuName
} else {
  Add-Det "drv-nvidia-grd-62147" "Not Compatible" "" "Non-NVIDIA GPU detected"
  Add-Det "drv-nvidia-studio-62147" "Not Compatible" "" "Non-NVIDIA GPU detected"
  Add-Det "drv-nvidia-legacy-58278" "Not Compatible" "" "Non-NVIDIA GPU detected"
}

$ramTotalGB = if ($cs -and $cs.TotalPhysicalMemory) { [math]::Round($cs.TotalPhysicalMemory / 1GB, 1) } else { 0 }

$result = [pscustomobject]@{
  system = [pscustomobject]@{
    executionEnv = "windows-native"
    osName = $osCaption
    osPlatform = "win32"
    osVersion = $osVer
    buildNumber = $buildNum
    architecture = $arch
    hostname = $env:COMPUTERNAME
    cpuModel = $cpuModel
    ramTotalGB = $ramTotalGB
    diskFreeGB = $diskFreeGB
    diskTotalGB = $diskTotalGB
    gpuName = $gpuName
    gpuVendor = $gpuVendor
    isAdmin = $isAdmin
    internetConnected = $true
    directXVersion = if (Test-Path "$env:WINDIR\System32\d3d12.dll") { "DirectX 12" } else { "DirectX 11" }
    powershellAvailable = $true
    scannedAt = (Get-Date).ToUniversalTime().ToString("o")
  }
  detections = @($detections)
}

$json = $result | ConvertTo-Json -Depth 6
if ($StdoutJson) {
  Write-Output $json
} else {
  Set-Content -Path $OutFile -Value $json -Encoding UTF8
  Write-Host "RJSP AIO scan exported to: $OutFile"
}
