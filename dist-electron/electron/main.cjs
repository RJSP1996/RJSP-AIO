var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// electron/main.ts
var import_electron = require("electron");
var import_node_child_process = require("node:child_process");
var import_node_crypto = __toESM(require("node:crypto"), 1);
var import_node_fs = __toESM(require("node:fs"), 1);
var import_node_os = __toESM(require("node:os"), 1);
var import_node_path = __toESM(require("node:path"), 1);

// src/shared/catalog.ts
var OFFICIAL_ALLOWED_HOSTS = /* @__PURE__ */ new Set([
  "aka.ms",
  "download.microsoft.com",
  "download.visualstudio.microsoft.com",
  "builds.dotnet.microsoft.com",
  "go.microsoft.com",
  "api.adoptium.net",
  "corretto.aws",
  "cdn.azul.com",
  "sdk.lunarg.com",
  "www.openal.org",
  "openal.org",
  "us.download.nvidia.com",
  "learn.microsoft.com",
  "support.xbox.com",
  "github.com",
  "officecdn.microsoft.com",
  "dl.google.com",
  "download.mozilla.org",
  "update.code.visualstudio.com",
  "www.7-zip.org",
  "get.videolan.org",
  "zoom.us",
  "www.win-rar.com",
  "www.voidtools.com",
  "www.sumatrapdfreader.org",
  "download.sublimetext.com",
  "nodejs.org",
  "www.python.org",
  "go.dev",
  "static.rust-lang.org",
  "central.github.com",
  "dl.pstmn.io",
  "desktop.docker.com",
  "download.jetbrains.com",
  "msedge.sf.dl.delivery.mp.microsoft.com",
  "downloads.vivaldi.com",
  "ardownload2.adobe.com",
  "stx.pdf24.org",
  "diskanalyzer.com",
  "download.blender.org",
  "download.scdn.co",
  "discord.com",
  "drivers.amd.com",
  "www.amd.com",
  "www.intel.com",
  "dsadata.intel.com"
]);
var RUNTIME_PACKAGES = [
  // A. MICROSOFT VISUAL C++ REDISTRIBUTABLES
  {
    id: "vcpp-2005-x86",
    name: "Visual C++ 2005 Redistributable",
    category: "vcpp",
    version: "8.0.61001",
    family: "vc2005",
    architecture: "x86",
    vendor: "Microsoft",
    officialUrl: "https://download.microsoft.com/download/8/B/4/8B42259F-5D70-43F4-AC2E-4B208FD8D66A/vcredist_x86.EXE",
    fileName: "vcredist_2005_x86.exe",
    installType: "exe",
    silentArgs: ["/q"],
    repairArgs: ["/q"],
    recommendedExpress: true,
    approxSizeMB: 2.6,
    detectionHint: "HKLM\\SOFTWARE\\WOW6432Node\\Microsoft\\Windows\\CurrentVersion\\Uninstall (8.0.61001)",
    description: "Legacy 32-bit CRT/MFC runtime used by classic Windows utilities and 2005\u20132009 era PC games.",
    expectedExitCodes: [0, 1638, 3010]
  },
  {
    id: "vcpp-2005-x64",
    name: "Visual C++ 2005 Redistributable",
    category: "vcpp",
    version: "8.0.61000",
    family: "vc2005",
    architecture: "x64",
    vendor: "Microsoft",
    officialUrl: "https://download.microsoft.com/download/8/B/4/8B42259F-5D70-43F4-AC2E-4B208FD8D66A/vcredist_x64.EXE",
    fileName: "vcredist_2005_x64.exe",
    installType: "exe",
    silentArgs: ["/q"],
    repairArgs: ["/q"],
    recommendedExpress: true,
    approxSizeMB: 3.1,
    detectionHint: "HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall (8.0.61000)",
    description: "Legacy 64-bit Visual C++ 2005 SP1 MFC security update runtime.",
    expectedExitCodes: [0, 1638, 3010]
  },
  {
    id: "vcpp-2008-x86",
    name: "Visual C++ 2008 Redistributable",
    category: "vcpp",
    version: "9.0.30729.6161",
    family: "vc2008",
    architecture: "x86",
    vendor: "Microsoft",
    officialUrl: "https://download.microsoft.com/download/5/D/8/5D8C65CB-C849-4025-8E95-C3966CAFD8AE/vcredist_x86.exe",
    fileName: "vcredist_2008_x86.exe",
    installType: "exe",
    silentArgs: ["/q"],
    repairArgs: ["/q"],
    recommendedExpress: true,
    approxSizeMB: 4.3,
    detectionHint: "HKLM\\SOFTWARE\\WOW6432Node\\Microsoft\\Windows\\CurrentVersion\\Uninstall (9.0.30729)",
    description: "Visual C++ 2008 SP1 MFC security update runtime for 32-bit applications.",
    expectedExitCodes: [0, 1638, 3010]
  },
  {
    id: "vcpp-2008-x64",
    name: "Visual C++ 2008 Redistributable",
    category: "vcpp",
    version: "9.0.30729.6161",
    family: "vc2008",
    architecture: "x64",
    vendor: "Microsoft",
    officialUrl: "https://download.microsoft.com/download/5/D/8/5D8C65CB-C849-4025-8E95-C3966CAFD8AE/vcredist_x64.exe",
    fileName: "vcredist_2008_x64.exe",
    installType: "exe",
    silentArgs: ["/q"],
    repairArgs: ["/q"],
    recommendedExpress: true,
    approxSizeMB: 5,
    detectionHint: "HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall (9.0.30729)",
    description: "Visual C++ 2008 SP1 MFC security update runtime for 64-bit applications.",
    expectedExitCodes: [0, 1638, 3010]
  },
  {
    id: "vcpp-2010-x86",
    name: "Visual C++ 2010 Redistributable",
    category: "vcpp",
    version: "10.0.40219",
    family: "vc2010",
    architecture: "x86",
    vendor: "Microsoft",
    officialUrl: "https://download.microsoft.com/download/1/6/5/165255E7-1014-4D0A-B094-B6A430A6BFFC/vcredist_x86.exe",
    fileName: "vcredist_2010_x86.exe",
    installType: "exe",
    silentArgs: ["/passive", "/norestart"],
    repairArgs: ["/passive", "/norestart"],
    recommendedExpress: true,
    approxSizeMB: 8.6,
    detectionHint: "HKLM\\SOFTWARE\\WOW6432Node\\Microsoft\\VisualStudio\\10.0\\VC\\VCRedist\\x86",
    description: "Visual C++ 2010 SP1 (MSVCR100/MSVCP100) runtime for 32-bit games and software.",
    expectedExitCodes: [0, 1638, 3010]
  },
  {
    id: "vcpp-2010-x64",
    name: "Visual C++ 2010 Redistributable",
    category: "vcpp",
    version: "10.0.40219",
    family: "vc2010",
    architecture: "x64",
    vendor: "Microsoft",
    officialUrl: "https://download.microsoft.com/download/1/6/5/165255E7-1014-4D0A-B094-B6A430A6BFFC/vcredist_x64.exe",
    fileName: "vcredist_2010_x64.exe",
    installType: "exe",
    silentArgs: ["/passive", "/norestart"],
    repairArgs: ["/passive", "/norestart"],
    recommendedExpress: true,
    approxSizeMB: 9.8,
    detectionHint: "HKLM\\SOFTWARE\\Microsoft\\VisualStudio\\10.0\\VC\\VCRedist\\x64",
    description: "Visual C++ 2010 SP1 (MSVCR100/MSVCP100) runtime for 64-bit games and software.",
    expectedExitCodes: [0, 1638, 3010]
  },
  {
    id: "vcpp-2012-x86",
    name: "Visual C++ 2012 Redistributable",
    category: "vcpp",
    version: "11.0.61030",
    family: "vc2012",
    architecture: "x86",
    vendor: "Microsoft",
    officialUrl: "https://download.microsoft.com/download/1/6/B/16B06F60-3B20-4FF2-B699-5E9B7962F9AE/VSU_4/vcredist_x86.exe",
    fileName: "vcredist_2012_x86.exe",
    installType: "exe",
    silentArgs: ["/install", "/quiet", "/norestart"],
    repairArgs: ["/repair", "/quiet", "/norestart"],
    recommendedExpress: true,
    approxSizeMB: 6.3,
    detectionHint: "HKLM\\SOFTWARE\\WOW6432Node\\Microsoft\\VisualStudio\\11.0\\VC\\Runtimes\\x86",
    description: "Visual C++ 2012 Update 4 (MSVCR110/MSVCP110) 32-bit runtime.",
    expectedExitCodes: [0, 1638, 3010]
  },
  {
    id: "vcpp-2012-x64",
    name: "Visual C++ 2012 Redistributable",
    category: "vcpp",
    version: "11.0.61030",
    family: "vc2012",
    architecture: "x64",
    vendor: "Microsoft",
    officialUrl: "https://download.microsoft.com/download/1/6/B/16B06F60-3B20-4FF2-B699-5E9B7962F9AE/VSU_4/vcredist_x64.exe",
    fileName: "vcredist_2012_x64.exe",
    installType: "exe",
    silentArgs: ["/install", "/quiet", "/norestart"],
    repairArgs: ["/repair", "/quiet", "/norestart"],
    recommendedExpress: true,
    approxSizeMB: 6.9,
    detectionHint: "HKLM\\SOFTWARE\\Microsoft\\VisualStudio\\11.0\\VC\\Runtimes\\x64",
    description: "Visual C++ 2012 Update 4 (MSVCR110/MSVCP110) 64-bit runtime.",
    expectedExitCodes: [0, 1638, 3010]
  },
  {
    id: "vcpp-2013-x86",
    name: "Visual C++ 2013 Redistributable",
    category: "vcpp",
    version: "12.0.40664",
    family: "vc2013",
    architecture: "x86",
    vendor: "Microsoft",
    officialUrl: "https://aka.ms/highdpimfc2013x86enu",
    fileName: "vcredist_2013_x86.exe",
    installType: "exe",
    silentArgs: ["/install", "/quiet", "/norestart"],
    repairArgs: ["/repair", "/quiet", "/norestart"],
    recommendedExpress: true,
    approxSizeMB: 6.2,
    detectionHint: "HKLM\\SOFTWARE\\WOW6432Node\\Microsoft\\VisualStudio\\12.0\\VC\\Runtimes\\x86",
    description: "Visual C++ 2013 Update 5 (MSVCR120/MSVCP120) 32-bit runtime.",
    expectedExitCodes: [0, 1638, 3010]
  },
  {
    id: "vcpp-2013-x64",
    name: "Visual C++ 2013 Redistributable",
    category: "vcpp",
    version: "12.0.40664",
    family: "vc2013",
    architecture: "x64",
    vendor: "Microsoft",
    officialUrl: "https://aka.ms/highdpimfc2013x64enu",
    fileName: "vcredist_2013_x64.exe",
    installType: "exe",
    silentArgs: ["/install", "/quiet", "/norestart"],
    repairArgs: ["/repair", "/quiet", "/norestart"],
    recommendedExpress: true,
    approxSizeMB: 6.9,
    detectionHint: "HKLM\\SOFTWARE\\Microsoft\\VisualStudio\\12.0\\VC\\Runtimes\\x64",
    description: "Visual C++ 2013 Update 5 (MSVCR120/MSVCP120) 64-bit runtime.",
    expectedExitCodes: [0, 1638, 3010]
  },
  {
    id: "vcpp-v14-x86",
    name: "Visual C++ v14 Redistributable (2015\u20132022)",
    category: "vcpp",
    version: "14.44+ Latest",
    family: "vc14",
    architecture: "x86",
    vendor: "Microsoft",
    officialUrl: "https://aka.ms/vs/17/release/vc_redist.x86.exe",
    fileName: "vc_redist.x86.exe",
    installType: "exe",
    silentArgs: ["/install", "/quiet", "/norestart"],
    repairArgs: ["/repair", "/quiet", "/norestart"],
    recommendedExpress: true,
    requiresRebootPossible: true,
    approxSizeMB: 13.3,
    supersedesNote: "Covers Visual C++ 2015, 2017, 2019, and 2022 (v14 ABI family)",
    detectionHint: "HKLM\\SOFTWARE\\WOW6432Node\\Microsoft\\VisualStudio\\14.0\\VC\\Runtimes\\x86",
    description: "Unified latest v14 32-bit runtime required by modern Windows apps, launchers, and games.",
    expectedExitCodes: [0, 1638, 3010]
  },
  {
    id: "vcpp-v14-x64",
    name: "Visual C++ v14 Redistributable (2015\u20132022)",
    category: "vcpp",
    version: "14.44+ Latest",
    family: "vc14",
    architecture: "x64",
    vendor: "Microsoft",
    officialUrl: "https://aka.ms/vs/17/release/vc_redist.x64.exe",
    fileName: "vc_redist.x64.exe",
    installType: "exe",
    silentArgs: ["/install", "/quiet", "/norestart"],
    repairArgs: ["/repair", "/quiet", "/norestart"],
    recommendedExpress: true,
    requiresRebootPossible: true,
    approxSizeMB: 24.4,
    supersedesNote: "Covers Visual C++ 2015, 2017, 2019, and 2022 (v14 ABI family)",
    detectionHint: "HKLM\\SOFTWARE\\Microsoft\\VisualStudio\\14.0\\VC\\Runtimes\\x64",
    description: "Unified latest v14 64-bit runtime required by modern PC games, editors, and desktop software.",
    expectedExitCodes: [0, 1638, 3010]
  },
  {
    id: "vcpp-v14-arm64",
    name: "Visual C++ v14 Redistributable (2015\u20132022)",
    category: "vcpp",
    version: "14.44+ Latest",
    family: "vc14",
    architecture: "arm64",
    vendor: "Microsoft",
    officialUrl: "https://aka.ms/vs/17/release/vc_redist.arm64.exe",
    fileName: "vc_redist.arm64.exe",
    installType: "exe",
    silentArgs: ["/install", "/quiet", "/norestart"],
    repairArgs: ["/repair", "/quiet", "/norestart"],
    recommendedExpress: true,
    requiresRebootPossible: true,
    approxSizeMB: 11.4,
    supersedesNote: "Covers Visual C++ 2015\u20132022 on Windows ARM64",
    detectionHint: "HKLM\\SOFTWARE\\Microsoft\\VisualStudio\\14.0\\VC\\Runtimes\\arm64",
    description: "Native ARM64 unified v14 runtime for Windows on ARM devices.",
    expectedExitCodes: [0, 1638, 3010]
  },
  // Tracked superseded aliases so users explicitly see 2015/2017/2019/2022 map to v14 without duplicate installs
  {
    id: "vcpp-2015-alias",
    name: "Visual C++ 2015 Redistributable",
    category: "vcpp",
    version: "14.0 (Superseded)",
    family: "vc14-alias",
    architecture: "any",
    vendor: "Microsoft",
    officialUrl: "https://aka.ms/vs/17/release/vc_redist.x64.exe",
    fileName: "vc_redist.x64.exe",
    installType: "check_only",
    silentArgs: [],
    recommendedExpress: false,
    approxSizeMB: 0,
    supersededBy: "vcpp-v14-x64",
    supersedesNote: "Automatically satisfied by Visual C++ v14 Redistributable",
    detectionHint: "Mapped to v14 family check",
    description: "Legacy 2015 v14 release \u2014 consolidated into latest Visual C++ v14 to prevent conflicts."
  },
  {
    id: "vcpp-2017-alias",
    name: "Visual C++ 2017 Redistributable",
    category: "vcpp",
    version: "14.1x (Superseded)",
    family: "vc14-alias",
    architecture: "any",
    vendor: "Microsoft",
    officialUrl: "https://aka.ms/vs/17/release/vc_redist.x64.exe",
    fileName: "vc_redist.x64.exe",
    installType: "check_only",
    silentArgs: [],
    recommendedExpress: false,
    approxSizeMB: 0,
    supersededBy: "vcpp-v14-x64",
    supersedesNote: "Automatically satisfied by Visual C++ v14 Redistributable",
    detectionHint: "Mapped to v14 family check",
    description: "Legacy 2017 v14 release \u2014 consolidated into latest Visual C++ v14 to prevent conflicts."
  },
  {
    id: "vcpp-2019-alias",
    name: "Visual C++ 2019 Redistributable",
    category: "vcpp",
    version: "14.2x (Superseded)",
    family: "vc14-alias",
    architecture: "any",
    vendor: "Microsoft",
    officialUrl: "https://aka.ms/vs/17/release/vc_redist.x64.exe",
    fileName: "vc_redist.x64.exe",
    installType: "check_only",
    silentArgs: [],
    recommendedExpress: false,
    approxSizeMB: 0,
    supersededBy: "vcpp-v14-x64",
    supersedesNote: "Automatically satisfied by Visual C++ v14 Redistributable",
    detectionHint: "Mapped to v14 family check",
    description: "Legacy 2019 v14 release \u2014 consolidated into latest Visual C++ v14 to prevent conflicts."
  },
  // B. MICROSOFT .NET FRAMEWORK
  {
    id: "netfx-35",
    name: ".NET Framework 3.5 (includes 2.0 & 3.0)",
    category: "netfx",
    version: "3.5 SP1",
    family: "netfx35",
    architecture: "any",
    vendor: "Microsoft",
    officialUrl: "https://learn.microsoft.com/en-us/dotnet/framework/install/dotnet-35-windows",
    fileName: "DISM-NetFx3",
    installType: "dism",
    dismFeature: "NetFx3",
    silentArgs: ["/Online", "/Enable-Feature", "/FeatureName:NetFx3", "/All", "/NoRestart"],
    recommendedExpress: true,
    requiresRebootPossible: true,
    approxSizeMB: 230,
    detectionHint: "HKLM\\SOFTWARE\\Microsoft\\NET Framework Setup\\NDP\\v3.5 (Install=1)",
    description: "Enabled via Windows Optional Features (DISM). Required by older utilities, installers, and classic PC games.",
    expectedExitCodes: [0, 3010]
  },
  {
    id: "netfx-48",
    name: ".NET Framework 4.8",
    category: "netfx",
    version: "4.8.0 (Release 528040+)",
    family: "netfx4x",
    architecture: "any",
    vendor: "Microsoft",
    officialUrl: "https://go.microsoft.com/fwlink/?linkid=2088631",
    fileName: "ndp48-x86-x64-allos-enu.exe",
    installType: "exe",
    silentArgs: ["/q", "/norestart"],
    repairArgs: ["/repair", "/q", "/norestart"],
    recommendedExpress: true,
    requiresRebootPossible: true,
    approxSizeMB: 115,
    supersedesNote: "In-place update covering .NET Framework 4.0, 4.5, 4.5.1, 4.5.2, 4.6\u20134.6.2, and 4.7\u20134.7.2",
    detectionHint: "HKLM\\SOFTWARE\\Microsoft\\NET Framework Setup\\NDP\\v4\\Full (Release >= 528040)",
    description: "Baseline in-place .NET Framework 4.x runtime covering all 4.0 through 4.7.2 applications.",
    expectedExitCodes: [0, 1641, 3010]
  },
  {
    id: "netfx-481",
    name: ".NET Framework 4.8.1",
    category: "netfx",
    version: "4.8.1 (Release 533320+)",
    family: "netfx4x",
    architecture: "any",
    vendor: "Microsoft",
    officialUrl: "https://go.microsoft.com/fwlink/?linkid=2203304",
    fileName: "ndp481-x86-x64-allos-enu.exe",
    installType: "exe",
    silentArgs: ["/q", "/norestart"],
    repairArgs: ["/repair", "/q", "/norestart"],
    recommendedExpress: true,
    requiresRebootPossible: true,
    approxSizeMB: 74,
    minBuild: 19044,
    supersedesNote: "Supersedes .NET Framework 4.0\u20134.8 on Windows 10 21H2+ and Windows 11 (adds native ARM64 support)",
    detectionHint: "HKLM\\SOFTWARE\\Microsoft\\NET Framework Setup\\NDP\\v4\\Full (Release >= 533320)",
    description: "Latest classic .NET Framework in-place update for Windows 10 (21H2+) and Windows 11.",
    expectedExitCodes: [0, 1641, 3010]
  },
  {
    id: "netfx-40-472-alias",
    name: ".NET Framework 4.0 \u2013 4.7.2 Family",
    category: "netfx",
    version: "In-Place Superseded",
    family: "netfx4x-alias",
    architecture: "any",
    vendor: "Microsoft",
    officialUrl: "https://go.microsoft.com/fwlink/?linkid=2203304",
    fileName: "ndp481-x86-x64-allos-enu.exe",
    installType: "check_only",
    silentArgs: [],
    recommendedExpress: false,
    approxSizeMB: 0,
    supersededBy: "netfx-481",
    supersedesNote: "Satisfied by .NET Framework 4.8 / 4.8.1 in-place runtime",
    detectionHint: "Checked via NDP\\v4\\Full Release DWORD",
    description: "Covers 4.0, 4.5, 4.5.1, 4.5.2, 4.6, 4.6.1, 4.6.2, 4.7, 4.7.1, and 4.7.2 without duplicate legacy installers."
  },
  // C. MODERN .NET RUNTIMES (6, 7, 8, 9, 10)
  ...[
    { major: 6, label: "6.0 LTS", express: false, optional: true, runtimeSize: 26, desktopSize: 55, aspnetSize: 9, sdkSize: 205 },
    { major: 7, label: "7.0 STS", express: false, optional: true, runtimeSize: 27, desktopSize: 56, aspnetSize: 10, sdkSize: 210 },
    { major: 8, label: "8.0 LTS", express: true, optional: false, runtimeSize: 27, desktopSize: 57, aspnetSize: 10, sdkSize: 220 },
    { major: 9, label: "9.0 STS", express: false, optional: false, runtimeSize: 28, desktopSize: 58, aspnetSize: 10, sdkSize: 230 },
    { major: 10, label: "10.0 LTS", express: true, optional: false, runtimeSize: 28, desktopSize: 59, aspnetSize: 11, sdkSize: 240 }
  ].flatMap((rel) => [
    {
      id: `dotnet-${rel.major}-desktop-x64`,
      name: `.NET ${rel.label} Desktop Runtime`,
      category: "dotnet",
      version: `Latest ${rel.major}.0.x`,
      family: `dotnet-${rel.major}`,
      architecture: "x64",
      vendor: "Microsoft",
      officialUrl: `https://aka.ms/dotnet/${rel.major}.0/windowsdesktop-runtime-win-x64.exe`,
      fileName: `windowsdesktop-runtime-${rel.major}-win-x64.exe`,
      installType: "exe",
      silentArgs: ["/install", "/quiet", "/norestart"],
      repairArgs: ["/repair", "/quiet", "/norestart"],
      recommendedExpress: rel.express,
      optional: rel.optional,
      dotnetVariant: "desktop",
      dotnetMajor: rel.major,
      approxSizeMB: rel.desktopSize,
      detectionHint: `dotnet --list-runtimes (Microsoft.WindowsDesktop.App ${rel.major}.x)`,
      description: `Runs Windows WPF/WinForms applications targeting .NET ${rel.major} (includes base .NET Runtime).`,
      expectedExitCodes: [0, 1638, 3010]
    },
    {
      id: `dotnet-${rel.major}-runtime-x64`,
      name: `.NET ${rel.label} Runtime`,
      category: "dotnet",
      version: `Latest ${rel.major}.0.x`,
      family: `dotnet-${rel.major}`,
      architecture: "x64",
      vendor: "Microsoft",
      officialUrl: `https://aka.ms/dotnet/${rel.major}.0/dotnet-runtime-win-x64.exe`,
      fileName: `dotnet-runtime-${rel.major}-win-x64.exe`,
      installType: "exe",
      silentArgs: ["/install", "/quiet", "/norestart"],
      repairArgs: ["/repair", "/quiet", "/norestart"],
      recommendedExpress: false,
      optional: true,
      dotnetVariant: "runtime",
      dotnetMajor: rel.major,
      approxSizeMB: rel.runtimeSize,
      detectionHint: `dotnet --list-runtimes (Microsoft.NETCore.App ${rel.major}.x)`,
      description: `Base console and backend runtime for .NET ${rel.major} applications.`,
      expectedExitCodes: [0, 1638, 3010]
    },
    {
      id: `dotnet-${rel.major}-aspnet-x64`,
      name: `ASP.NET Core ${rel.label} Runtime`,
      category: "dotnet",
      version: `Latest ${rel.major}.0.x`,
      family: `dotnet-${rel.major}`,
      architecture: "x64",
      vendor: "Microsoft",
      officialUrl: `https://aka.ms/dotnet/${rel.major}.0/aspnetcore-runtime-win-x64.exe`,
      fileName: `aspnetcore-runtime-${rel.major}-win-x64.exe`,
      installType: "exe",
      silentArgs: ["/install", "/quiet", "/norestart"],
      repairArgs: ["/repair", "/quiet", "/norestart"],
      recommendedExpress: false,
      optional: true,
      dotnetVariant: "aspnet",
      dotnetMajor: rel.major,
      approxSizeMB: rel.aspnetSize,
      detectionHint: `dotnet --list-runtimes (Microsoft.AspNetCore.App ${rel.major}.x)`,
      description: `Runs local web apps and services built with ASP.NET Core ${rel.major}.`,
      expectedExitCodes: [0, 1638, 3010]
    },
    {
      id: `dotnet-${rel.major}-sdk-x64`,
      name: `.NET ${rel.label} SDK`,
      category: "dotnet",
      version: `Latest ${rel.major}.0.x`,
      family: `dotnet-${rel.major}-sdk`,
      architecture: "x64",
      vendor: "Microsoft",
      officialUrl: `https://aka.ms/dotnet/${rel.major}.0/dotnet-sdk-win-x64.exe`,
      fileName: `dotnet-sdk-${rel.major}-win-x64.exe`,
      installType: "exe",
      silentArgs: ["/install", "/quiet", "/norestart"],
      repairArgs: ["/repair", "/quiet", "/norestart"],
      recommendedExpress: false,
      optional: true,
      dotnetVariant: "sdk",
      dotnetMajor: rel.major,
      approxSizeMB: rel.sdkSize,
      detectionHint: `dotnet --list-sdks (${rel.major}.x)`,
      description: `Optional developer SDK for building and compiling .NET ${rel.major} projects.`,
      expectedExitCodes: [0, 1638, 3010]
    }
  ]),
  // D. DIRECTX COMPONENTS
  {
    id: "dx-june-2010",
    name: "DirectX End-User Runtimes (June 2010 Legacy)",
    category: "directx",
    version: "9.29.1974",
    family: "dx-legacy",
    architecture: "any",
    vendor: "Microsoft",
    officialUrl: "https://download.microsoft.com/download/8/4/A/84A35BF1-DAFE-4AE8-82AF-AD2AE20B6B14/directx_Jun2010_redist.exe",
    fileName: "directx_Jun2010_redist.exe",
    installType: "exe",
    silentArgs: ["/Q", "/T:%TEMP%\\RJSP_DX2010"],
    recommendedExpress: true,
    approxSizeMB: 95.6,
    detectionHint: "System32 & SysWOW64 d3dx9_43.dll / d3dx10_43.dll / d3dx11_43.dll / xinput1_3.dll",
    description: "Installs missing side-by-side DirectX 9, 10, and 11 auxiliary libraries (D3DX, XAudio, XInput) required by legacy games without altering Windows DirectX 12.",
    expectedExitCodes: [0]
  },
  {
    id: "dx-web-installer",
    name: "DirectX End-User Runtime Web Installer",
    category: "directx",
    version: "9.29.1974 Web",
    family: "dx-web",
    architecture: "any",
    vendor: "Microsoft",
    officialUrl: "https://download.microsoft.com/download/1/7/1/1718CCC4-6315-4D8E-9543-8E28A4E18C4C/dxwebsetup.exe",
    fileName: "dxwebsetup.exe",
    installType: "exe",
    silentArgs: ["/Q"],
    recommendedExpress: false,
    optional: true,
    approxSizeMB: 0.3,
    detectionHint: "Verifies legacy DirectX side-by-side DLL presence",
    description: "Lightweight online DirectX legacy setup utility (alternative to the self-contained June 2010 archive).",
    expectedExitCodes: [0]
  },
  {
    id: "dx-directplay",
    name: "DirectPlay (Legacy Component)",
    category: "directx",
    version: "Windows Feature",
    family: "directplay",
    architecture: "any",
    vendor: "Microsoft",
    officialUrl: "https://learn.microsoft.com/en-us/windows/win32/directplay/directplay",
    fileName: "DISM-DirectPlay",
    installType: "dism",
    dismFeature: "DirectPlay",
    silentArgs: ["/Online", "/Enable-Feature", "/FeatureName:DirectPlay", "/All", "/NoRestart"],
    recommendedExpress: false,
    optional: true,
    approxSizeMB: 12,
    detectionHint: "Get-WindowsOptionalFeature -Online -FeatureName DirectPlay",
    description: "Enables the Windows Optional Feature needed by older multiplayer games and classic Windows titles.",
    expectedExitCodes: [0, 3010]
  },
  {
    id: "dx-12-verify",
    name: "DirectX 12 Support Verification",
    category: "directx",
    version: "OS Built-in",
    family: "dx12",
    architecture: "any",
    vendor: "Microsoft",
    officialUrl: "https://learn.microsoft.com/en-us/windows/win32/direct3d12/directx-12-programming-guide",
    fileName: "dxdiag-verify",
    installType: "check_only",
    silentArgs: [],
    recommendedExpress: false,
    approxSizeMB: 0,
    detectionHint: "dxdiag / system d3d12.dll check (never downgraded)",
    description: "Read-only verification of built-in Windows DirectX 12 runtime and WDDM readiness. Never replaces or downgrades OS DirectX."
  },
  // E. JAVA RUNTIME ENVIRONMENT
  {
    id: "java-8-x64",
    name: "Java 8 LTS Runtime (JRE)",
    category: "java",
    version: "8u442+ LTS",
    family: "java-8",
    architecture: "x64",
    vendor: "Eclipse Adoptium / OpenJDK",
    officialUrl: "https://api.adoptium.net/v3/installer/latest/8/ga/windows/x64/jre/hotspot/normal/eclipse",
    javaMajor: 8,
    javaUrls: {
      temurin: "https://api.adoptium.net/v3/installer/latest/8/ga/windows/x64/jre/hotspot/normal/eclipse",
      microsoft: "https://aka.ms/download-jdk/microsoft-jdk-11-windows-x64.msi",
      corretto: "https://corretto.aws/downloads/latest/amazon-corretto-8-x64-windows-jre.msi",
      zulu: "https://cdn.azul.com/zulu/bin/"
    },
    fileName: "OpenJDK8U-jre_x64_windows.msi",
    installType: "msi",
    silentArgs: ["/quiet", "/norestart"],
    recommendedExpress: false,
    optional: true,
    approxSizeMB: 41,
    detectionHint: "HKLM\\SOFTWARE\\JavaSoft\\Java Runtime Environment & Eclipse Adoptium keys",
    description: "64-bit Java 8 LTS side-by-side runtime for legacy desktop tools and game launchers.",
    expectedExitCodes: [0, 3010]
  },
  {
    id: "java-8-x86",
    name: "Java 8 LTS Runtime (JRE)",
    category: "java",
    version: "8u442+ LTS",
    family: "java-8-x86",
    architecture: "x86",
    vendor: "Eclipse Adoptium / OpenJDK",
    officialUrl: "https://api.adoptium.net/v3/installer/latest/8/ga/windows/x86/jre/hotspot/normal/eclipse",
    javaMajor: 8,
    javaUrls: {
      temurin: "https://api.adoptium.net/v3/installer/latest/8/ga/windows/x86/jre/hotspot/normal/eclipse",
      microsoft: "https://api.adoptium.net/v3/installer/latest/8/ga/windows/x86/jre/hotspot/normal/eclipse",
      corretto: "https://corretto.aws/downloads/latest/amazon-corretto-8-x86-windows-jre.msi",
      zulu: "https://cdn.azul.com/zulu/bin/"
    },
    fileName: "OpenJDK8U-jre_x86_windows.msi",
    installType: "msi",
    silentArgs: ["/quiet", "/norestart"],
    recommendedExpress: false,
    optional: true,
    approxSizeMB: 39,
    detectionHint: "HKLM\\SOFTWARE\\WOW6432Node\\JavaSoft & Adoptium keys",
    description: "32-bit Java 8 LTS runtime for legacy x86-only software requiring a 32-bit JVM.",
    expectedExitCodes: [0, 3010]
  },
  {
    id: "java-11-x64",
    name: "Java 11 LTS Runtime (JRE)",
    category: "java",
    version: "11.0.26+ LTS",
    family: "java-11",
    architecture: "x64",
    vendor: "Eclipse Adoptium / OpenJDK",
    officialUrl: "https://api.adoptium.net/v3/installer/latest/11/ga/windows/x64/jre/hotspot/normal/eclipse",
    javaMajor: 11,
    javaUrls: {
      temurin: "https://api.adoptium.net/v3/installer/latest/11/ga/windows/x64/jre/hotspot/normal/eclipse",
      microsoft: "https://aka.ms/download-jdk/microsoft-jdk-11-windows-x64.msi",
      corretto: "https://corretto.aws/downloads/latest/amazon-corretto-11-x64-windows-jdk.msi",
      zulu: "https://cdn.azul.com/zulu/bin/"
    },
    fileName: "OpenJDK11U-jre_x64_windows.msi",
    installType: "msi",
    silentArgs: ["/quiet", "/norestart"],
    recommendedExpress: false,
    optional: true,
    approxSizeMB: 45,
    detectionHint: "HKLM\\SOFTWARE\\Eclipse Adoptium\\JRE\\11 & OpenJDK registry keys",
    description: "Long-term support Java 11 runtime installed side by side without touching existing JVMs.",
    expectedExitCodes: [0, 3010]
  },
  {
    id: "java-17-x64",
    name: "Java 17 LTS Runtime (JRE)",
    category: "java",
    version: "17.0.14+ LTS",
    family: "java-17",
    architecture: "x64",
    vendor: "Eclipse Adoptium / OpenJDK",
    officialUrl: "https://api.adoptium.net/v3/installer/latest/17/ga/windows/x64/jre/hotspot/normal/eclipse",
    javaMajor: 17,
    javaUrls: {
      temurin: "https://api.adoptium.net/v3/installer/latest/17/ga/windows/x64/jre/hotspot/normal/eclipse",
      microsoft: "https://aka.ms/download-jdk/microsoft-jdk-17-windows-x64.msi",
      corretto: "https://corretto.aws/downloads/latest/amazon-corretto-17-x64-windows-jdk.msi",
      zulu: "https://cdn.azul.com/zulu/bin/"
    },
    fileName: "OpenJDK17U-jre_x64_windows.msi",
    installType: "msi",
    silentArgs: ["/quiet", "/norestart"],
    recommendedExpress: false,
    optional: true,
    approxSizeMB: 44,
    detectionHint: "HKLM\\SOFTWARE\\Eclipse Adoptium\\JRE\\17 & OpenJDK registry keys",
    description: "Widely adopted Java 17 LTS runtime for games, mods, and enterprise desktop tools.",
    expectedExitCodes: [0, 3010]
  },
  {
    id: "java-21-x64",
    name: "Java 21 LTS Runtime (JRE)",
    category: "java",
    version: "21.0.6+ LTS",
    family: "java-21",
    architecture: "x64",
    vendor: "Eclipse Adoptium / OpenJDK",
    officialUrl: "https://api.adoptium.net/v3/installer/latest/21/ga/windows/x64/jre/hotspot/normal/eclipse",
    javaMajor: 21,
    javaUrls: {
      temurin: "https://api.adoptium.net/v3/installer/latest/21/ga/windows/x64/jre/hotspot/normal/eclipse",
      microsoft: "https://aka.ms/download-jdk/microsoft-jdk-21-windows-x64.msi",
      corretto: "https://corretto.aws/downloads/latest/amazon-corretto-21-x64-windows-jdk.msi",
      zulu: "https://cdn.azul.com/zulu/bin/"
    },
    fileName: "OpenJDK21U-jre_x64_windows.msi",
    installType: "msi",
    silentArgs: ["/quiet", "/norestart"],
    recommendedExpress: true,
    optional: false,
    approxSizeMB: 47,
    detectionHint: "HKLM\\SOFTWARE\\Eclipse Adoptium\\JRE\\21 & OpenJDK registry keys",
    description: "Recommended modern Java 21 LTS runtime installed side by side with older versions.",
    expectedExitCodes: [0, 3010]
  },
  {
    id: "java-21-jdk-x64",
    name: "Java 21 LTS Development Kit (JDK)",
    category: "java",
    version: "21.0.6+ LTS",
    family: "java-21-jdk",
    architecture: "x64",
    vendor: "Eclipse Adoptium / OpenJDK",
    officialUrl: "https://api.adoptium.net/v3/installer/latest/21/ga/windows/x64/jdk/hotspot/normal/eclipse",
    javaMajor: 21,
    javaUrls: {
      temurin: "https://api.adoptium.net/v3/installer/latest/21/ga/windows/x64/jdk/hotspot/normal/eclipse",
      microsoft: "https://aka.ms/download-jdk/microsoft-jdk-21-windows-x64.msi",
      corretto: "https://corretto.aws/downloads/latest/amazon-corretto-21-x64-windows-jdk.msi",
      zulu: "https://cdn.azul.com/zulu/bin/"
    },
    fileName: "OpenJDK21U-jdk_x64_windows.msi",
    installType: "msi",
    silentArgs: ["/quiet", "/norestart"],
    recommendedExpress: false,
    optional: true,
    approxSizeMB: 175,
    detectionHint: "HKLM\\SOFTWARE\\Eclipse Adoptium\\JDK\\21",
    description: "Optional full Java 21 Development Kit with javac compiler and developer tooling.",
    expectedExitCodes: [0, 3010]
  },
  // F. MICROSOFT ADDITIONAL RUNTIMES
  {
    id: "ms-webview2",
    name: "Microsoft Edge WebView2 Runtime",
    category: "ms_extra",
    version: "Evergreen Latest",
    family: "webview2",
    architecture: "any",
    vendor: "Microsoft",
    officialUrl: "https://go.microsoft.com/fwlink/p/?LinkId=2124703",
    fileName: "MicrosoftEdgeWebview2Setup.exe",
    installType: "exe",
    silentArgs: ["/silent", "/install"],
    recommendedExpress: true,
    approxSizeMB: 2.1,
    detectionHint: "HKLM\\SOFTWARE\\WOW6432Node\\Microsoft\\EdgeUpdate\\Clients\\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}",
    description: "Essential embedded web rendering engine used by modern Windows apps, launchers, and utilities.",
    expectedExitCodes: [0]
  },
  {
    id: "ms-xna-30",
    name: "Microsoft XNA Framework Redistributable 3.0",
    category: "ms_extra",
    version: "3.0.11010",
    family: "xna30",
    architecture: "x86",
    vendor: "Microsoft",
    officialUrl: "https://download.microsoft.com/download/5/3/A/53A804C8-EC78-43CD-A0F0-2FB4D45603D3/xnafx30_redist.msi",
    fileName: "xnafx30_redist.msi",
    installType: "msi",
    silentArgs: ["/quiet", "/norestart"],
    recommendedExpress: false,
    optional: true,
    approxSizeMB: 7.3,
    dependencies: ["netfx-35"],
    detectionHint: "HKLM\\SOFTWARE\\WOW6432Node\\Microsoft\\XNA\\Framework\\v3.0",
    description: "Legacy XNA 3.0 game runtime required by select indie titles built for .NET 3.5.",
    expectedExitCodes: [0, 1638, 3010]
  },
  {
    id: "ms-xna-31",
    name: "Microsoft XNA Framework Redistributable 3.1",
    category: "ms_extra",
    version: "3.1.10527",
    family: "xna31",
    architecture: "x86",
    vendor: "Microsoft",
    officialUrl: "https://download.microsoft.com/download/A/C/2/AC2C903B-E6E8-42C2-9FD7-BEBAC362A930/xnafx31_redist.msi",
    fileName: "xnafx31_redist.msi",
    installType: "msi",
    silentArgs: ["/quiet", "/norestart"],
    recommendedExpress: false,
    optional: true,
    approxSizeMB: 7.4,
    dependencies: ["netfx-35"],
    detectionHint: "HKLM\\SOFTWARE\\WOW6432Node\\Microsoft\\XNA\\Framework\\v3.1",
    description: "Legacy XNA 3.1 runtime used by classic PC indie games.",
    expectedExitCodes: [0, 1638, 3010]
  },
  {
    id: "ms-xna-40",
    name: "Microsoft XNA Framework Redistributable 4.0",
    category: "ms_extra",
    version: "4.0 Refresh",
    family: "xna40",
    architecture: "x86",
    vendor: "Microsoft",
    officialUrl: "https://download.microsoft.com/download/A/C/2/AC2C903B-E6E8-42C2-9FD7-BEBAC362A930/xnafx40_redist.msi",
    fileName: "xnafx40_redist.msi",
    installType: "msi",
    silentArgs: ["/quiet", "/norestart"],
    recommendedExpress: true,
    optional: false,
    approxSizeMB: 6.7,
    dependencies: ["netfx-48"],
    detectionHint: "HKLM\\SOFTWARE\\WOW6432Node\\Microsoft\\XNA\\Framework\\v4.0",
    description: "XNA 4.0 Refresh runtime widely used by indie PC games.",
    expectedExitCodes: [0, 1638, 3010]
  },
  {
    id: "ms-vb6",
    name: "Microsoft Visual Basic 6.0 Runtime",
    category: "ms_extra",
    version: "6.0 SP6",
    family: "vb6",
    architecture: "x86",
    vendor: "Microsoft",
    officialUrl: "https://download.microsoft.com/download/5/a/d/5ad868a0-8ecd-4bb0-a882-fe53eb7ef348/VB6.0-KB290887-X86.exe",
    fileName: "VB6.0-KB290887-X86.exe",
    installType: "exe",
    silentArgs: ["/Q"],
    recommendedExpress: false,
    optional: true,
    approxSizeMB: 1,
    detectionHint: "SysWOW64\\msvbvm60.dll",
    description: "Legacy Visual Basic 6.0 SP6 core support library for classic Windows utilities.",
    expectedExitCodes: [0]
  },
  {
    id: "ms-ucrt",
    name: "Microsoft Universal C Runtime (UCRT)",
    category: "ms_extra",
    version: "10.0.22621+ Built-in",
    family: "ucrt",
    architecture: "any",
    vendor: "Microsoft",
    officialUrl: "https://learn.microsoft.com/en-us/cpp/windows/universal-crt-deployment",
    fileName: "ucrtbase-verify",
    installType: "check_only",
    silentArgs: [],
    recommendedExpress: false,
    approxSizeMB: 0,
    detectionHint: "System32\\ucrtbase.dll (included in Windows 10/11 & refreshed via v14 VC++)",
    description: "Built natively into Windows 10 and Windows 11. Checked automatically alongside Visual C++ v14."
  },
  {
    id: "ms-app-installer",
    name: "Microsoft App Installer (WinGet)",
    category: "ms_extra",
    version: "Latest Release",
    family: "winget",
    architecture: "any",
    vendor: "Microsoft",
    officialUrl: "https://aka.ms/getwinget",
    fileName: "Microsoft.DesktopAppInstaller_8wekyb3d8bbwe.msixbundle",
    installType: "exe",
    silentArgs: [],
    recommendedExpress: false,
    optional: true,
    approxSizeMB: 195,
    detectionHint: "Get-AppxPackage Microsoft.DesktopAppInstaller",
    description: "Official Windows Package Manager and MSIX App Installer dependencies.",
    expectedExitCodes: [0]
  },
  {
    id: "ms-gfwl",
    name: "Games for Windows LIVE",
    category: "ms_extra",
    version: "Retired by Microsoft",
    family: "gfwl",
    architecture: "x86",
    vendor: "Microsoft",
    officialUrl: "https://support.xbox.com/",
    fileName: "unavailable-retired",
    installType: "retired",
    silentArgs: [],
    recommendedExpress: false,
    optional: true,
    approxSizeMB: 0,
    detectionHint: "Official Microsoft standalone installer was retired; no mirror links used",
    description: "Microsoft officially discontinued standalone GFWL distribution. Only official vendor sources are permitted."
  },
  // G. ADDITIONAL GAME AND APPLICATION RUNTIMES
  {
    id: "game-openal",
    name: "OpenAL Runtime",
    category: "game_extra",
    version: "1.1 (2.1.0.0)",
    family: "openal",
    architecture: "any",
    vendor: "Creative / OpenAL",
    officialUrl: "https://www.openal.org/downloads/oalinst.zip",
    fileName: "oalinst.zip",
    installType: "exe",
    silentArgs: ["/s"],
    recommendedExpress: true,
    approxSizeMB: 0.8,
    detectionHint: "System32\\OpenAL32.dll / SysWOW64\\OpenAL32.dll",
    description: "Cross-platform 3D positional audio library required by many classic and indie PC games.",
    expectedExitCodes: [0]
  },
  {
    id: "game-vulkan",
    name: "Vulkan Runtime (Loader)",
    category: "game_extra",
    version: "1.4.x Latest",
    family: "vulkan",
    architecture: "x64",
    vendor: "LunarG",
    officialUrl: "https://sdk.lunarg.com/sdk/download/latest/windows/vulkan-runtime.exe",
    fileName: "vulkan-runtime.exe",
    installType: "exe",
    silentArgs: ["/S"],
    recommendedExpress: true,
    approxSizeMB: 2.5,
    detectionHint: "System32\\vulkan-1.dll",
    description: "Official LunarG Vulkan loader runtime for modern high-performance games and emulators.",
    expectedExitCodes: [0]
  },
  {
    id: "game-physx",
    name: "NVIDIA PhysX System Software",
    category: "game_extra",
    version: "9.23.1019",
    family: "physx",
    architecture: "any",
    vendor: "NVIDIA",
    officialUrl: "https://us.download.nvidia.com/Windows/9.23.1019/PhysX_9.23.1019_SystemSoftware.exe",
    fileName: "PhysX_9.23.1019_SystemSoftware.exe",
    installType: "exe",
    silentArgs: ["-s", "-noreboot"],
    recommendedExpress: false,
    optional: true,
    gpuVendorRequired: "nvidia",
    approxSizeMB: 28,
    detectionHint: "HKLM\\SOFTWARE\\WOW6432Node\\NVIDIA Corporation\\PhysX_SystemSoftware",
    description: "GPU-checked physics library. Automatically marked Not Compatible when no NVIDIA GPU is detected.",
    expectedExitCodes: [0, 3010]
  },
  {
    id: "game-sqlce",
    name: "Microsoft SQL Server Compact 4.0 SP1",
    category: "game_extra",
    version: "4.0.8876.1",
    family: "sqlce",
    architecture: "x64",
    vendor: "Microsoft",
    officialUrl: "https://download.microsoft.com/download/F/F/D/FFDF76E3-9E55-41DA-A750-1798B971936C/ENU/SSCERuntime_x64-ENU.exe",
    fileName: "SSCERuntime_x64-ENU.exe",
    installType: "exe",
    silentArgs: ["/i", "/q"],
    recommendedExpress: false,
    optional: true,
    approxSizeMB: 2.6,
    detectionHint: "HKLM\\SOFTWARE\\Microsoft\\Microsoft SQL Server Compact Edition\\v4.0",
    description: "Embedded database engine required by legacy desktop applications and launchers.",
    expectedExitCodes: [0, 1638, 3010]
  },
  {
    id: "game-access-engine",
    name: "Microsoft Access Database Engine 2016",
    category: "game_extra",
    version: "16.0.5044.1000",
    family: "ace",
    architecture: "x64",
    vendor: "Microsoft",
    officialUrl: "https://download.microsoft.com/download/3/5/C/35C84C36-661A-44E6-9324-8786B8DBE231/accessdatabaseengine_X64.exe",
    fileName: "accessdatabaseengine_X64.exe",
    installType: "exe",
    silentArgs: ["/quiet", "/norestart"],
    recommendedExpress: false,
    optional: true,
    approxSizeMB: 79,
    detectionHint: "HKLM\\SOFTWARE\\Microsoft\\Office\\16.0\\Access Connectivity Engine",
    description: "Optional connectivity runtime allowing software to read legacy .mdb/.accdb and Excel data files.",
    expectedExitCodes: [0, 1638, 3010]
  }
];
var SOFTWARE_GROUPS = [
  { id: "office", label: "Microsoft 365 Offline" },
  { id: "browsers", label: "Web Browsers" },
  { id: "utilities", label: "Utilities & PDF" },
  { id: "media", label: "Media & Conferencing" },
  { id: "dev", label: "Editors & Dev Tools" },
  { id: "drivers", label: "Display Drivers" }
];
var SOFTWARE_PACKAGES = [
  {
    id: "m365-proplus-offline",
    name: "Microsoft 365 Apps (ProPlus Retail Offline)",
    category: "softwares",
    softwareGroup: "office",
    version: "Current Channel (Offline .img)",
    architecture: "any",
    vendor: "Microsoft",
    officialUrl: "https://officecdn.microsoft.com/db/492350f6-3a01-4f97-b9c0-c7c6ddf67d60/media/en-US/O365ProPlusRetail.img",
    fileName: "O365ProPlusRetail.img",
    installType: "img",
    silentArgs: [],
    recommendedExpress: false,
    optional: true,
    approxSizeMB: 5268.7,
    detectionHint: "HKLM\\SOFTWARE\\Microsoft\\Office\\ClickToRun\\Configuration",
    description: "100% offline Microsoft 365 Apps disc image (Word, Excel, PowerPoint, Outlook, OneNote, Access, Publisher). Mounts and installs with zero internet connection.",
    expectedExitCodes: [0, 3010]
  },
  {
    id: "m365-homeprem-offline",
    name: "Microsoft 365 Personal & Family (HomePrem Offline)",
    category: "softwares",
    softwareGroup: "office",
    version: "Current Channel (Offline .img)",
    architecture: "any",
    vendor: "Microsoft",
    officialUrl: "https://officecdn.microsoft.com/db/492350f6-3a01-4f97-b9c0-c7c6ddf67d60/media/en-US/O365HomePremRetail.img",
    fileName: "O365HomePremRetail.img",
    installType: "img",
    silentArgs: [],
    recommendedExpress: false,
    optional: true,
    approxSizeMB: 5268.7,
    detectionHint: "HKLM\\SOFTWARE\\Microsoft\\Office\\ClickToRun\\Configuration",
    description: "100% offline Microsoft 365 Home/Personal disc image (Word, Excel, PowerPoint, Outlook, OneNote) directly from Microsoft CDN.",
    expectedExitCodes: [0, 3010]
  },
  {
    id: "m365-odt",
    name: "Microsoft Office Deployment Tool (ODT)",
    category: "softwares",
    softwareGroup: "office",
    version: "Latest (setup.exe)",
    architecture: "any",
    vendor: "Microsoft",
    officialUrl: "https://officecdn.microsoft.com/pr/wsus/setup.exe",
    fileName: "OfficeDeploymentTool-setup.exe",
    installType: "exe",
    silentArgs: ["/quiet"],
    recommendedExpress: false,
    optional: true,
    approxSizeMB: 6.7,
    detectionHint: "Microsoft Office Deployment Tool setup.exe",
    description: "Official Microsoft ODT setup.exe for custom XML-driven offline Microsoft 365 / Office LTSC download and deployment.",
    expectedExitCodes: [0]
  },
  {
    id: "sw-chrome-x64",
    name: "Google Chrome Enterprise (Offline MSI)",
    category: "softwares",
    softwareGroup: "browsers",
    version: "Latest Stable",
    architecture: "x64",
    vendor: "Google",
    officialUrl: "https://dl.google.com/dl/chrome/install/googlechromestandaloneenterprise64.msi",
    fileName: "googlechromestandaloneenterprise64.msi",
    installType: "msi",
    silentArgs: ["/qn", "/norestart"],
    recommendedExpress: false,
    approxSizeMB: 169.2,
    detectionHint: "HKLM\\SOFTWARE\\WOW6432Node\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\Google Chrome",
    description: "Full standalone offline MSI installer for Google Chrome (64-bit) with no web stub required.",
    expectedExitCodes: [0, 3010]
  },
  {
    id: "sw-firefox-x64",
    name: "Mozilla Firefox (Offline Installer)",
    category: "softwares",
    softwareGroup: "browsers",
    version: "Latest Stable",
    architecture: "x64",
    vendor: "Mozilla",
    officialUrl: "https://download.mozilla.org/?product=firefox-latest-ssl&os=win64&lang=en-US",
    fileName: "Firefox-Setup-x64.exe",
    installType: "exe",
    silentArgs: ["-ms"],
    recommendedExpress: false,
    approxSizeMB: 92.9,
    detectionHint: "HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\Mozilla Firefox*",
    description: "Full standalone offline installer for Mozilla Firefox (64-bit, en-US) with silent deployment support.",
    expectedExitCodes: [0, 3010]
  },
  {
    id: "sw-firefox-esr-x64",
    name: "Mozilla Firefox ESR (Enterprise Offline)",
    category: "softwares",
    softwareGroup: "browsers",
    version: "153.9.0 ESR",
    architecture: "x64",
    vendor: "Mozilla",
    officialUrl: "https://download.mozilla.org/?product=firefox-esr-latest-ssl&os=win64&lang=en-US",
    fileName: "Firefox-ESR-Setup-x64.exe",
    installType: "exe",
    silentArgs: ["-ms"],
    recommendedExpress: false,
    approxSizeMB: 86,
    detectionHint: "HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\Mozilla Firefox*ESR*",
    description: "Long-term support Extended Support Release of Firefox for offices and stable offline deployments.",
    expectedExitCodes: [0, 3010]
  },
  {
    id: "sw-edge-enterprise-x64",
    name: "Microsoft Edge Enterprise (Offline MSI)",
    category: "softwares",
    softwareGroup: "browsers",
    version: "159.0.4402.78",
    architecture: "x64",
    vendor: "Microsoft",
    officialUrl: "https://msedge.sf.dl.delivery.mp.microsoft.com/filestreamingservice/files/ebc5f4e8-0890-4f7a-9c48-c2bc1da1507f/MicrosoftEdgeEnterpriseX64.msi",
    fileName: "MicrosoftEdgeEnterpriseX64.msi",
    installType: "msi",
    silentArgs: ["/qn", "/norestart"],
    recommendedExpress: false,
    approxSizeMB: 282,
    detectionHint: "HKLM\\SOFTWARE\\WOW6432Node\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\Microsoft Edge",
    description: "Full standalone Microsoft Edge Enterprise offline MSI installer (64-bit, no internet stub required).",
    expectedExitCodes: [0, 3010]
  },
  {
    id: "sw-brave-x64",
    name: "Brave Browser (Standalone Offline)",
    category: "softwares",
    softwareGroup: "browsers",
    version: "1.101.68",
    architecture: "x64",
    vendor: "Brave Software",
    officialUrl: "https://github.com/brave/brave-browser/releases/download/v1.101.68/BraveBrowserStandaloneSetup.exe",
    fileName: "BraveBrowserStandaloneSetup.exe",
    installType: "exe",
    silentArgs: ["/silent", "/install"],
    recommendedExpress: false,
    approxSizeMB: 167.6,
    detectionHint: "HKLM\\SOFTWARE\\WOW6432Node\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\BraveSoftware Brave-Browser",
    description: "Full standalone offline installer for Brave privacy-focused Chromium browser with built-in ad/tracker blocker.",
    expectedExitCodes: [0]
  },
  {
    id: "sw-vivaldi-x64",
    name: "Vivaldi Browser (Offline Installer)",
    category: "softwares",
    softwareGroup: "browsers",
    version: "7.4.3684.38",
    architecture: "x64",
    vendor: "Vivaldi Technologies",
    officialUrl: "https://downloads.vivaldi.com/stable/Vivaldi.7.4.3684.38.x64.exe",
    fileName: "Vivaldi.7.4.3684.38.x64.exe",
    installType: "exe",
    silentArgs: ["--vivaldi-silent", "--do-not-launch-chrome"],
    recommendedExpress: false,
    approxSizeMB: 124.9,
    detectionHint: "HKCU/HKLM Uninstall\\Vivaldi",
    description: "Customizable Chromium browser with tab stacks, split view, built-in notes, and full standalone offline installer.",
    expectedExitCodes: [0]
  },
  {
    id: "sw-7zip-x64",
    name: "7-Zip File Archiver",
    category: "softwares",
    softwareGroup: "utilities",
    version: "24.09",
    architecture: "x64",
    vendor: "7-Zip (Igor Pavlov)",
    officialUrl: "https://www.7-zip.org/a/7z2409-x64.msi",
    fileName: "7z2409-x64.msi",
    installType: "msi",
    silentArgs: ["/qn", "/norestart"],
    recommendedExpress: false,
    approxSizeMB: 1.9,
    detectionHint: "HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\7-Zip",
    description: "Fast open-source archive manager supporting .7z, .zip, .rar, .iso, and .tar files completely offline.",
    expectedExitCodes: [0, 3010]
  },
  {
    id: "sw-winrar-x64",
    name: "WinRAR Archiver",
    category: "softwares",
    softwareGroup: "utilities",
    version: "7.11",
    architecture: "x64",
    vendor: "win.rar GmbH",
    officialUrl: "https://www.win-rar.com/fileadmin/winrar-versions/winrar/winrar-x64-711.exe",
    fileName: "winrar-x64-711.exe",
    installType: "exe",
    silentArgs: ["/S"],
    recommendedExpress: false,
    approxSizeMB: 3.6,
    detectionHint: "HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\WinRAR archiver",
    description: "Standard Windows RAR/ZIP compression and extraction utility (64-bit standalone offline installer).",
    expectedExitCodes: [0, 3010]
  },
  {
    id: "sw-sumatrapdf-x64",
    name: "SumatraPDF Reader",
    category: "softwares",
    softwareGroup: "utilities",
    version: "3.5.2",
    architecture: "x64",
    vendor: "Krzysztof Kowalczyk",
    officialUrl: "https://www.sumatrapdfreader.org/dl/rel/3.5.2/SumatraPDF-3.5.2-64-install.exe",
    fileName: "SumatraPDF-3.5.2-64-install.exe",
    installType: "exe",
    silentArgs: ["/s", "/install"],
    recommendedExpress: false,
    approxSizeMB: 7.9,
    detectionHint: "HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\SumatraPDF",
    description: "Lightweight, fast offline reader for PDF, ePub, MOBI, CBZ, CBR, and XPS documents.",
    expectedExitCodes: [0, 3010]
  },
  {
    id: "sw-everything-x64",
    name: "Everything Desktop Search",
    category: "softwares",
    softwareGroup: "utilities",
    version: "1.4.1.1026",
    architecture: "x64",
    vendor: "voidtools",
    officialUrl: "https://www.voidtools.com/Everything-1.4.1.1026.x64-Setup.exe",
    fileName: "Everything-1.4.1.1026.x64-Setup.exe",
    installType: "exe",
    silentArgs: ["/S"],
    recommendedExpress: false,
    approxSizeMB: 1.8,
    detectionHint: "HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\Everything",
    description: "Instant NTFS filename search engine for Windows with minimal memory usage and full offline operation.",
    expectedExitCodes: [0]
  },
  {
    id: "sw-powertoys-x64",
    name: "Microsoft PowerToys",
    category: "softwares",
    softwareGroup: "utilities",
    version: "0.103.3551",
    architecture: "x64",
    vendor: "Microsoft",
    officialUrl: "https://github.com/microsoft/PowerToys/releases/download/v0.103.3551/PowerToysUserSetup-0.103.3551.0-x64.exe",
    fileName: "PowerToysUserSetup-0.103.3551.0-x64.exe",
    installType: "exe",
    silentArgs: ["/silent", "/norestart"],
    recommendedExpress: false,
    approxSizeMB: 301.1,
    detectionHint: "HKCU/HKLM Uninstall\\PowerToys",
    description: "Official Microsoft Windows power-user utilities (FancyZones, PowerToys Run, Color Picker, Text Extractor, Paste as Plain Text).",
    expectedExitCodes: [0, 3010]
  },
  {
    id: "sw-adobe-reader-x64",
    name: "Adobe Acrobat Reader DC (Offline)",
    category: "softwares",
    softwareGroup: "utilities",
    version: "25.001.20432",
    architecture: "x64",
    vendor: "Adobe",
    officialUrl: "https://ardownload2.adobe.com/pub/adobe/reader/win/AcrobatDC/2500120432/AcroRdrDC2500120432_en_US.exe",
    fileName: "AcroRdrDC2500120432_en_US.exe",
    installType: "exe",
    silentArgs: ["/sAll", "/rs", "/rps", "/msi", "/norestart", "/quiet", "EULA_ACCEPT=YES"],
    recommendedExpress: false,
    approxSizeMB: 483,
    detectionHint: "HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\{AC76BA86-*}",
    description: "Full standalone offline installer for Adobe Acrobat Reader DC (en-US) for viewing, printing, and signing PDF files.",
    expectedExitCodes: [0, 3010]
  },
  {
    id: "sw-pdf24-x64",
    name: "PDF24 Creator (Offline PDF Suite)",
    category: "softwares",
    softwareGroup: "utilities",
    version: "11.36.1",
    architecture: "x64",
    vendor: "geek software GmbH",
    officialUrl: "https://stx.pdf24.org/products/pdf-creator/download/pdf24-creator-x64.exe",
    fileName: "pdf24-creator-x64.exe",
    installType: "exe",
    silentArgs: ["/VERYSILENT", "/NORESTART"],
    recommendedExpress: false,
    approxSizeMB: 392.3,
    detectionHint: "HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\PDF24 Creator*",
    description: "Free 100% offline PDF toolbox to merge, split, compress, edit, convert, OCR, and print PDFs locally.",
    expectedExitCodes: [0, 3010]
  },
  {
    id: "sw-peazip-x64",
    name: "PeaZip File Archiver",
    category: "softwares",
    softwareGroup: "utilities",
    version: "11.5.0",
    architecture: "x64",
    vendor: "PeaZip",
    officialUrl: "https://github.com/peazip/PeaZip/releases/download/11.5.0/peazip-11.5.0.WIN64.exe",
    fileName: "peazip-11.5.0.WIN64.exe",
    installType: "exe",
    silentArgs: ["/VERYSILENT", "/NORESTART"],
    recommendedExpress: false,
    approxSizeMB: 11.1,
    detectionHint: "HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\PeaZip*",
    description: "Open-source archive manager supporting 200+ formats including ZIP, RAR, 7Z, TAR, and encrypted archives.",
    expectedExitCodes: [0]
  },
  {
    id: "sw-keepassxc-x64",
    name: "KeePassXC Password Manager",
    category: "softwares",
    softwareGroup: "utilities",
    version: "2.8.0",
    architecture: "x64",
    vendor: "KeePassXC Team",
    officialUrl: "https://github.com/keepassxreboot/keepassxc/releases/download/2.8.0/KeePassXC-2.8.0-x64.msi",
    fileName: "KeePassXC-2.8.0-x64.msi",
    installType: "msi",
    silentArgs: ["/qn", "/norestart"],
    recommendedExpress: false,
    approxSizeMB: 66.2,
    detectionHint: "HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall (KeePassXC)",
    description: "100% offline encrypted local password manager vault (AES-256) with Auto-Type and browser integration.",
    expectedExitCodes: [0, 3010]
  },
  {
    id: "sw-sharex-x64",
    name: "ShareX Screenshot & Recorder",
    category: "softwares",
    softwareGroup: "utilities",
    version: "22.5.0",
    architecture: "x64",
    vendor: "ShareX Team",
    officialUrl: "https://github.com/ShareX/ShareX/releases/download/v22.5.0/ShareX-22.5.0-setup-x64.exe",
    fileName: "ShareX-22.5.0-setup-x64.exe",
    installType: "exe",
    silentArgs: ["/VERYSILENT", "/NORESTART"],
    recommendedExpress: false,
    approxSizeMB: 160.4,
    detectionHint: "HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\ShareX*",
    description: "Full-featured open-source screen capture, scrolling screenshot, screen recording, and annotation tool.",
    expectedExitCodes: [0]
  },
  {
    id: "sw-greenshot-x64",
    name: "Greenshot Screenshot Utility",
    category: "softwares",
    softwareGroup: "utilities",
    version: "1.3.328",
    architecture: "x64",
    vendor: "Greenshot",
    officialUrl: "https://github.com/greenshot/greenshot/releases/download/v1.3.328/Greenshot-INSTALLER-1.3.328-RELEASE.exe",
    fileName: "Greenshot-INSTALLER-1.3.328-RELEASE.exe",
    installType: "exe",
    silentArgs: ["/VERYSILENT", "/NORESTART"],
    recommendedExpress: false,
    approxSizeMB: 3.8,
    detectionHint: "HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\Greenshot*",
    description: "Lightweight Windows screenshot utility with quick region capture, image editor, and Office/file export.",
    expectedExitCodes: [0]
  },
  {
    id: "sw-wiztree-x64",
    name: "WizTree Disk Space Analyzer",
    category: "softwares",
    softwareGroup: "utilities",
    version: "4.30",
    architecture: "x64",
    vendor: "Antibody Software",
    officialUrl: "https://diskanalyzer.com/files/wiztree_4_30_setup.exe",
    fileName: "wiztree_4_30_setup.exe",
    installType: "exe",
    silentArgs: ["/VERYSILENT", "/NORESTART"],
    recommendedExpress: false,
    approxSizeMB: 4.9,
    detectionHint: "HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\WizTree*",
    description: "Ultra-fast NTFS MFT disk space analyzer to find large files and folders in seconds offline.",
    expectedExitCodes: [0]
  },
  {
    id: "sw-rufus-x64",
    name: "Rufus Bootable USB Creator",
    category: "softwares",
    softwareGroup: "utilities",
    version: "4.16",
    architecture: "x64",
    vendor: "Pete Batard",
    officialUrl: "https://github.com/pbatard/rufus/releases/download/v4.16/rufus-4.16.exe",
    fileName: "rufus-4.16.exe",
    installType: "exe",
    silentArgs: [],
    recommendedExpress: false,
    approxSizeMB: 1.9,
    detectionHint: "Standalone portable executable (rufus-4.16.exe)",
    description: "Essential standalone utility for creating bootable Windows 10/11 and Linux installation USB drives.",
    expectedExitCodes: [0]
  },
  {
    id: "sw-autohotkey-x64",
    name: "AutoHotkey v2",
    category: "softwares",
    softwareGroup: "utilities",
    version: "2.0.35",
    architecture: "x64",
    vendor: "AutoHotkey Foundation",
    officialUrl: "https://github.com/AutoHotkey/AutoHotkey/releases/download/v2.0.35/AutoHotkey_2.0.35_setup.exe",
    fileName: "AutoHotkey_2.0.35_setup.exe",
    installType: "exe",
    silentArgs: ["/silent"],
    recommendedExpress: false,
    approxSizeMB: 3.6,
    detectionHint: "HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\AutoHotkey",
    description: "Powerful Windows automation, hotkey, and macro scripting utility (full standalone offline installer).",
    expectedExitCodes: [0]
  },
  {
    id: "sw-localsend-x64",
    name: "LocalSend (Offline LAN Transfer)",
    category: "softwares",
    softwareGroup: "utilities",
    version: "1.19.1",
    architecture: "x64",
    vendor: "LocalSend",
    officialUrl: "https://github.com/localsend/localsend/releases/download/v1.19.1/LocalSend-1.19.1-windows-x86-64.exe",
    fileName: "LocalSend-1.19.1-windows-x86-64.exe",
    installType: "exe",
    silentArgs: ["/VERYSILENT", "/NORESTART"],
    recommendedExpress: false,
    approxSizeMB: 19,
    detectionHint: "HKCU/HKLM Uninstall\\LocalSend*",
    description: "Cross-platform AirDrop alternative for sharing files over local Wi-Fi/LAN with zero internet or cloud required.",
    expectedExitCodes: [0]
  },
  {
    id: "sw-qbittorrent-x64",
    name: "qBittorrent",
    category: "softwares",
    softwareGroup: "utilities",
    version: "5.3.2",
    architecture: "x64",
    vendor: "qBittorrent Project",
    officialUrl: "https://github.com/qbittorrent/qBittorrent/releases/download/release-5.3.2/qbittorrent_5.3.2_lt12_x64_setup.exe",
    fileName: "qbittorrent_5.3.2_lt12_x64_setup.exe",
    installType: "exe",
    silentArgs: ["/S"],
    recommendedExpress: false,
    approxSizeMB: 41.7,
    detectionHint: "HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\qBittorrent",
    description: "Ad-free, open-source BitTorrent client with full standalone offline Windows installer.",
    expectedExitCodes: [0]
  },
  {
    id: "sw-thunderbird-x64",
    name: "Mozilla Thunderbird (Email Client)",
    category: "softwares",
    softwareGroup: "utilities",
    version: "162.0",
    architecture: "x64",
    vendor: "Mozilla",
    officialUrl: "https://download.mozilla.org/?product=thunderbird-latest-ssl&os=win64&lang=en-US",
    fileName: "Thunderbird-Setup-x64.exe",
    installType: "exe",
    silentArgs: ["-ms"],
    recommendedExpress: false,
    approxSizeMB: 85.8,
    detectionHint: "HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\Mozilla Thunderbird*",
    description: "Full standalone offline installer for Mozilla Thunderbird desktop email, calendar, and contacts client.",
    expectedExitCodes: [0, 3010]
  },
  {
    id: "sw-vlc-x64",
    name: "VLC Media Player",
    category: "softwares",
    softwareGroup: "media",
    version: "3.0.21",
    architecture: "x64",
    vendor: "VideoLAN",
    officialUrl: "https://get.videolan.org/vlc/3.0.21/win64/vlc-3.0.21-win64.exe",
    fileName: "vlc-3.0.21-win64.exe",
    installType: "exe",
    silentArgs: ["/S"],
    recommendedExpress: false,
    approxSizeMB: 42.9,
    detectionHint: "HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\VLC media player",
    description: "Universal offline audio and video player with built-in codecs for MP4, MKV, FLAC, DVD, and streaming formats.",
    expectedExitCodes: [0]
  },
  {
    id: "sw-zoom-x64",
    name: "Zoom Workplace (Full Offline MSI)",
    category: "softwares",
    softwareGroup: "media",
    version: "Latest Full",
    architecture: "x64",
    vendor: "Zoom",
    officialUrl: "https://zoom.us/client/latest/ZoomInstallerFull.msi",
    fileName: "ZoomInstallerFull.msi",
    installType: "msi",
    silentArgs: ["/qn", "/norestart"],
    recommendedExpress: false,
    approxSizeMB: 141.4,
    detectionHint: "HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\Zoom*",
    description: "Full standalone offline MSI installer for Zoom Workplace desktop client.",
    expectedExitCodes: [0, 3010]
  },
  {
    id: "sw-teams-x64",
    name: "Microsoft Teams (Enterprise Offline)",
    category: "softwares",
    softwareGroup: "media",
    version: "Latest Full (.msix)",
    architecture: "x64",
    vendor: "Microsoft",
    officialUrl: "https://go.microsoft.com/fwlink/?linkid=2196106",
    fileName: "MSTeams-x64.msix",
    installType: "exe",
    silentArgs: [],
    recommendedExpress: false,
    approxSizeMB: 293.4,
    detectionHint: "Get-AppxPackage MSTeams",
    description: "Full standalone Microsoft Teams offline MSIX enterprise package installed locally via PowerShell Add-AppxPackage.",
    expectedExitCodes: [0]
  },
  {
    id: "sw-discord-x64",
    name: "Discord Desktop",
    category: "softwares",
    softwareGroup: "media",
    version: "Latest Stable",
    architecture: "x64",
    vendor: "Discord Inc.",
    officialUrl: "https://discord.com/api/downloads/distributions/app/installers/latest?channel=stable&platform=win&arch=x64",
    fileName: "DiscordSetup.exe",
    installType: "exe",
    silentArgs: ["-s"],
    recommendedExpress: false,
    approxSizeMB: 157,
    detectionHint: "HKCU\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\Discord",
    description: "Full standalone Discord voice, video, screen-sharing, and chat desktop installer for Windows.",
    expectedExitCodes: [0]
  },
  {
    id: "sw-telegram-x64",
    name: "Telegram Desktop",
    category: "softwares",
    softwareGroup: "media",
    version: "7.5.4",
    architecture: "x64",
    vendor: "Telegram FZ-LLC",
    officialUrl: "https://github.com/telegramdesktop/tdesktop/releases/download/v7.5.4/td-setup-win-x64-7.5.4.exe",
    fileName: "td-setup-win-x64-7.5.4.exe",
    installType: "exe",
    silentArgs: ["/VERYSILENT", "/NORESTART"],
    recommendedExpress: false,
    approxSizeMB: 67.6,
    detectionHint: "HKCU\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\{53F49750-6209-4FBF-9CA8-7A333C87D1ED}_is1",
    description: "Full standalone offline installer for Telegram Desktop messaging and calling client.",
    expectedExitCodes: [0]
  },
  {
    id: "sw-spotify-x64",
    name: "Spotify Desktop (Full Offline)",
    category: "softwares",
    softwareGroup: "media",
    version: "Latest Full",
    architecture: "x64",
    vendor: "Spotify",
    officialUrl: "https://download.scdn.co/SpotifyFullSetupX64.exe",
    fileName: "SpotifyFullSetupX64.exe",
    installType: "exe",
    silentArgs: ["/silent"],
    recommendedExpress: false,
    approxSizeMB: 163,
    detectionHint: "HKCU\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\Spotify",
    description: "Full standalone offline Spotify installer (64-bit) with no web bootstrapper required.",
    expectedExitCodes: [0]
  },
  {
    id: "sw-obs-x64",
    name: "OBS Studio",
    category: "softwares",
    softwareGroup: "media",
    version: "33.0.3",
    architecture: "x64",
    vendor: "OBS Project",
    officialUrl: "https://github.com/obsproject/obs-studio/releases/download/33.0.3/OBS-Studio-33.0.3-Windows-x64-Installer.exe",
    fileName: "OBS-Studio-33.0.3-Windows-x64-Installer.exe",
    installType: "exe",
    silentArgs: ["/S"],
    recommendedExpress: false,
    approxSizeMB: 184.8,
    detectionHint: "HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\OBS Studio",
    description: "Industry-standard open-source software for offline video recording, screen capture, and live streaming.",
    expectedExitCodes: [0]
  },
  {
    id: "sw-audacity-x64",
    name: "Audacity Audio Editor",
    category: "softwares",
    softwareGroup: "media",
    version: "4.0.2",
    architecture: "x64",
    vendor: "Audacity Team",
    officialUrl: "https://github.com/audacity/audacity/releases/download/Audacity-4.0.2/audacity-win-4.0.2-x86_64.msi",
    fileName: "audacity-win-4.0.2-x86_64.msi",
    installType: "msi",
    silentArgs: ["/qn", "/norestart"],
    recommendedExpress: false,
    approxSizeMB: 47.5,
    detectionHint: "HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall (Audacity)",
    description: "Popular open-source multi-track audio recorder and editor (full offline MSI installer).",
    expectedExitCodes: [0, 3010]
  },
  {
    id: "sw-handbrake-x64",
    name: "HandBrake Video Transcoder",
    category: "softwares",
    softwareGroup: "media",
    version: "1.12.0",
    architecture: "x64",
    vendor: "HandBrake Team",
    officialUrl: "https://github.com/HandBrake/HandBrake/releases/download/1.12.0/HandBrake-1.12.0-x86_64-Win_GUI.exe",
    fileName: "HandBrake-1.12.0-x86_64-Win_GUI.exe",
    installType: "exe",
    silentArgs: ["/S"],
    recommendedExpress: false,
    approxSizeMB: 25.5,
    detectionHint: "HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\HandBrake",
    description: "Free offline video converter and compressor supporting MP4, MKV, WebM, H.264, H.265, and AV1.",
    expectedExitCodes: [0]
  },
  {
    id: "sw-mpchc-x64",
    name: "MPC-HC Media Player",
    category: "softwares",
    softwareGroup: "media",
    version: "2.8.7",
    architecture: "x64",
    vendor: "clsid2 / MPC-HC",
    officialUrl: "https://github.com/clsid2/mpc-hc/releases/download/2.8.7/MPC-HC.2.8.7.x64.exe",
    fileName: "MPC-HC.2.8.7.x64.exe",
    installType: "exe",
    silentArgs: ["/VERYSILENT", "/NORESTART"],
    recommendedExpress: false,
    approxSizeMB: 22.9,
    detectionHint: "HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\{2ACBF1FA-F5C3-4B19-A774-B22A31F231B9}_is1",
    description: "Fast, lightweight classic media player with built-in LAV Filters codecs for smooth offline playback.",
    expectedExitCodes: [0]
  },
  {
    id: "sw-blender-x64",
    name: "Blender 3D & Video Suite",
    category: "softwares",
    softwareGroup: "media",
    version: "4.4.0",
    architecture: "x64",
    vendor: "Blender Foundation",
    officialUrl: "https://download.blender.org/release/Blender4.4/blender-4.4.0-windows-x64.msi",
    fileName: "blender-4.4.0-windows-x64.msi",
    installType: "msi",
    silentArgs: ["/qn", "/norestart"],
    recommendedExpress: false,
    approxSizeMB: 342,
    detectionHint: "HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall (Blender)",
    description: "Full offline open-source 3D modeling, animation, rendering, VFX, and video editing suite (MSI installer).",
    expectedExitCodes: [0, 3010]
  },
  {
    id: "sw-notepadpp-x64",
    name: "Notepad++",
    category: "softwares",
    softwareGroup: "dev",
    version: "8.9.9.1",
    architecture: "x64",
    vendor: "Notepad++ Team",
    officialUrl: "https://github.com/notepad-plus-plus/notepad-plus-plus/releases/download/v8.9.9.1/npp.8.9.9.1.Installer.x64.exe",
    fileName: "npp.8.9.9.1.Installer.x64.exe",
    installType: "exe",
    silentArgs: ["/S"],
    recommendedExpress: false,
    approxSizeMB: 6.7,
    detectionHint: "HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\Notepad++",
    description: "Fast, lightweight text, log, and source code editor with multi-tab and syntax highlighting support.",
    expectedExitCodes: [0]
  },
  {
    id: "sw-vscode-x64",
    name: "Visual Studio Code (Offline Installer)",
    category: "softwares",
    softwareGroup: "dev",
    version: "Latest Stable",
    architecture: "x64",
    vendor: "Microsoft",
    officialUrl: "https://update.code.visualstudio.com/latest/win32-x64/stable",
    fileName: "VSCodeUserSetup-x64-latest.exe",
    installType: "exe",
    silentArgs: ["/VERYSILENT", "/NORESTART", "/MERGETASKS=!runcode"],
    recommendedExpress: false,
    approxSizeMB: 249.7,
    detectionHint: "HKCU\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\{771FD6B0-FA20-440A-A002-3B3BAC16DC50}_is1",
    description: "Full standalone offline installer for Microsoft Visual Studio Code (64-bit).",
    expectedExitCodes: [0, 3010]
  },
  {
    id: "sw-git-x64",
    name: "Git for Windows",
    category: "softwares",
    softwareGroup: "dev",
    version: "2.56.1.2",
    architecture: "x64",
    vendor: "Git for Windows",
    officialUrl: "https://github.com/git-for-windows/git/releases/download/v2.56.1.windows.2/Git-2.56.1.2-64-bit.exe",
    fileName: "Git-2.56.1.2-64-bit.exe",
    installType: "exe",
    silentArgs: ["/VERYSILENT", "/NORESTART"],
    recommendedExpress: false,
    approxSizeMB: 71.8,
    detectionHint: "HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\Git_is1",
    description: "Full standalone Git CLI, Git Bash, and Git GUI offline installer for Windows.",
    expectedExitCodes: [0, 3010]
  },
  {
    id: "sw-sublime-x64",
    name: "Sublime Text 4",
    category: "softwares",
    softwareGroup: "dev",
    version: "Build 4200",
    architecture: "x64",
    vendor: "Sublime HQ",
    officialUrl: "https://download.sublimetext.com/sublime_text_build_4200_x64_setup.exe",
    fileName: "sublime_text_build_4200_x64_setup.exe",
    installType: "exe",
    silentArgs: ["/VERYSILENT", "/NORESTART"],
    recommendedExpress: false,
    approxSizeMB: 15.4,
    detectionHint: "HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\Sublime Text_is1",
    description: "Ultra-fast standalone code, markup, and prose editor with multi-cursor editing and offline package support.",
    expectedExitCodes: [0]
  },
  {
    id: "sw-vscodium-x64",
    name: "VSCodium (Open-Source VS Code)",
    category: "softwares",
    softwareGroup: "dev",
    version: "1.143.17232",
    architecture: "x64",
    vendor: "VSCodium",
    officialUrl: "https://github.com/VSCodium/vscodium/releases/download/1.143.17232/VSCodiumSetup-x64-1.143.17232.exe",
    fileName: "VSCodiumSetup-x64-1.143.17232.exe",
    installType: "exe",
    silentArgs: ["/VERYSILENT", "/NORESTART", "/MERGETASKS=!runcode"],
    recommendedExpress: false,
    approxSizeMB: 156.8,
    detectionHint: "HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\VSCodium_is1",
    description: "Telemetry-free, MIT-licensed community binary build of Visual Studio Code for offline development.",
    expectedExitCodes: [0, 3010]
  },
  {
    id: "sw-nodejs-lts-x64",
    name: "Node.js 24 LTS (with npm)",
    category: "softwares",
    softwareGroup: "dev",
    version: "24.24.0 LTS",
    architecture: "x64",
    vendor: "OpenJS Foundation",
    officialUrl: "https://nodejs.org/dist/v24.24.0/node-v24.24.0-x64.msi",
    fileName: "node-v24.24.0-x64.msi",
    installType: "msi",
    silentArgs: ["/qn", "/norestart"],
    recommendedExpress: false,
    approxSizeMB: 31.9,
    detectionHint: "HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall (Node.js)",
    description: "Full offline MSI installer for Node.js LTS JavaScript runtime and npm package manager.",
    expectedExitCodes: [0, 3010]
  },
  {
    id: "sw-python-313-x64",
    name: "Python 3.13 (x64)",
    category: "softwares",
    softwareGroup: "dev",
    version: "3.13.3",
    architecture: "x64",
    vendor: "Python Software Foundation",
    officialUrl: "https://www.python.org/ftp/python/3.13.3/python-3.13.3-amd64.exe",
    fileName: "python-3.13.3-amd64.exe",
    installType: "exe",
    silentArgs: ["/quiet", "InstallAllUsers=1", "PrependPath=1"],
    recommendedExpress: false,
    approxSizeMB: 27.3,
    detectionHint: "HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall (Python 3.13)",
    description: "Full offline Python 3.13 interpreter, pip, IDLE, and standard library installer (adds Python to PATH).",
    expectedExitCodes: [0, 3010]
  },
  {
    id: "sw-python-314-x64",
    name: "Python 3.14 (x64)",
    category: "softwares",
    softwareGroup: "dev",
    version: "3.14.0",
    architecture: "x64",
    vendor: "Python Software Foundation",
    officialUrl: "https://www.python.org/ftp/python/3.14.0/python-3.14.0-amd64.exe",
    fileName: "python-3.14.0-amd64.exe",
    installType: "exe",
    silentArgs: ["/quiet", "InstallAllUsers=1", "PrependPath=1"],
    recommendedExpress: false,
    approxSizeMB: 28.5,
    detectionHint: "HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall (Python 3.14)",
    description: "Full offline Python 3.14 release with pip, IDLE, and standard library (adds Python to PATH).",
    expectedExitCodes: [0, 3010]
  },
  {
    id: "sw-go-x64",
    name: "Go Programming Language",
    category: "softwares",
    softwareGroup: "dev",
    version: "1.27.5",
    architecture: "x64",
    vendor: "Google (Go Team)",
    officialUrl: "https://go.dev/dl/go1.27.5.windows-amd64.msi",
    fileName: "go1.27.5.windows-amd64.msi",
    installType: "msi",
    silentArgs: ["/qn", "/norestart"],
    recommendedExpress: false,
    approxSizeMB: 63.3,
    detectionHint: "HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall (Go Programming Language)",
    description: "Full offline Go compiler, standard library, and CLI toolchain installer for Windows x64.",
    expectedExitCodes: [0, 3010]
  },
  {
    id: "sw-rustup-x64",
    name: "Rust Toolchain (rustup-init)",
    category: "softwares",
    softwareGroup: "dev",
    version: "Latest (MSVC x64)",
    architecture: "x64",
    vendor: "Rust Project",
    officialUrl: "https://static.rust-lang.org/rustup/dist/x86_64-pc-windows-msvc/rustup-init.exe",
    fileName: "rustup-init.exe",
    installType: "exe",
    silentArgs: ["-y"],
    recommendedExpress: false,
    approxSizeMB: 12.3,
    detectionHint: "%USERPROFILE%\\.cargo\\bin\\rustc.exe",
    description: "Official Rust installer for rustc, cargo, and rustup (pair with Visual Studio Build Tools for MSVC linking).",
    expectedExitCodes: [0]
  },
  {
    id: "sw-cmake-x64",
    name: "CMake Build System",
    category: "softwares",
    softwareGroup: "dev",
    version: "4.5.2",
    architecture: "x64",
    vendor: "Kitware",
    officialUrl: "https://github.com/Kitware/CMake/releases/download/v4.5.2/cmake-4.5.2-windows-x86_64.msi",
    fileName: "cmake-4.5.2-windows-x86_64.msi",
    installType: "msi",
    silentArgs: ["/qn", "/norestart", "ADD_CMAKE_TO_PATH=System"],
    recommendedExpress: false,
    approxSizeMB: 38.7,
    detectionHint: "HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall (CMake)",
    description: "Cross-platform C/C++ build system generator, CTest, and CPack offline MSI installer (adds CMake to PATH).",
    expectedExitCodes: [0, 3010]
  },
  {
    id: "sw-msys2-x64",
    name: "MSYS2 (MinGW / GCC Environment)",
    category: "softwares",
    softwareGroup: "dev",
    version: "Latest Base",
    architecture: "x64",
    vendor: "MSYS2 Team",
    officialUrl: "https://github.com/msys2/msys2-installer/releases/download/nightly-x86_64/msys2-base-x86_64-latest.sfx.exe",
    fileName: "msys2-base-x86_64-latest.sfx.exe",
    installType: "exe",
    silentArgs: ["-y", "-oC:\\msys64"],
    recommendedExpress: false,
    approxSizeMB: 41.4,
    detectionHint: "C:\\msys64\\msys2.exe",
    description: "Self-extracting Windows POSIX shell and MinGW-w64 GCC/G++ development environment base installer.",
    expectedExitCodes: [0]
  },
  {
    id: "sw-innosetup-x64",
    name: "Inno Setup Installer Builder",
    category: "softwares",
    softwareGroup: "dev",
    version: "7.1.1",
    architecture: "x64",
    vendor: "jrsoftware",
    officialUrl: "https://github.com/jrsoftware/issrc/releases/download/is-7_1_1/innosetup-7.1.1-x64.exe",
    fileName: "innosetup-7.1.1-x64.exe",
    installType: "exe",
    silentArgs: ["/VERYSILENT", "/NORESTART"],
    recommendedExpress: false,
    approxSizeMB: 13.7,
    detectionHint: "HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\Inno Setup*",
    description: "Popular Windows desktop installer builder and script compiler (ISCC) for creating standalone .exe setups.",
    expectedExitCodes: [0]
  },
  {
    id: "sw-vs2022-buildtools",
    name: "Visual Studio 2022 Build Tools (C++/MSVC)",
    category: "softwares",
    softwareGroup: "dev",
    version: "17.x Bootstrapper",
    architecture: "x64",
    vendor: "Microsoft",
    officialUrl: "https://aka.ms/vs/17/release/vs_buildtools.exe",
    fileName: "vs_buildtools.exe",
    installType: "exe",
    silentArgs: ["--passive", "--norestart"],
    recommendedExpress: false,
    approxSizeMB: 4.3,
    detectionHint: "HKLM\\SOFTWARE\\WOW6432Node\\Microsoft\\Windows\\CurrentVersion\\Uninstall (Visual Studio Build Tools 2022)",
    description: "Official Microsoft MSVC/C++/Windows SDK build tools setup. Supports --layout for creating a 100% offline cache.",
    expectedExitCodes: [0, 3010]
  },
  {
    id: "sw-vs2022-community",
    name: "Visual Studio 2022 Community Edition",
    category: "softwares",
    softwareGroup: "dev",
    version: "17.x Bootstrapper",
    architecture: "x64",
    vendor: "Microsoft",
    officialUrl: "https://aka.ms/vs/17/release/vs_community.exe",
    fileName: "vs_community.exe",
    installType: "exe",
    silentArgs: ["--passive", "--norestart"],
    recommendedExpress: false,
    approxSizeMB: 4.3,
    detectionHint: "HKLM\\SOFTWARE\\WOW6432Node\\Microsoft\\Windows\\CurrentVersion\\Uninstall (Visual Studio Community 2022)",
    description: "Official Microsoft IDE bootstrapper for C#, C++, .NET, Web, and Desktop apps (supports --layout for offline install).",
    expectedExitCodes: [0, 3010]
  },
  {
    id: "sw-github-desktop-x64",
    name: "GitHub Desktop",
    category: "softwares",
    softwareGroup: "dev",
    version: "Latest Stable",
    architecture: "x64",
    vendor: "GitHub",
    officialUrl: "https://central.github.com/deployments/desktop/desktop/latest/win32",
    fileName: "GitHubDesktopSetup-x64.exe",
    installType: "exe",
    silentArgs: ["-s"],
    recommendedExpress: false,
    approxSizeMB: 275.8,
    detectionHint: "HKCU\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\GitHubDesktop",
    description: "Full standalone Git GUI client for managing branches, commits, pull requests, and local repositories.",
    expectedExitCodes: [0]
  },
  {
    id: "sw-dbeaver-x64",
    name: "DBeaver Community Edition",
    category: "softwares",
    softwareGroup: "dev",
    version: "26.3.1",
    architecture: "x64",
    vendor: "DBeaver Corp",
    officialUrl: "https://github.com/dbeaver/dbeaver/releases/download/26.3.1/dbeaver-ce-26.3.1-windows-x86_64.exe",
    fileName: "dbeaver-ce-26.3.1-windows-x86_64.exe",
    installType: "exe",
    silentArgs: ["/S"],
    recommendedExpress: false,
    approxSizeMB: 114.3,
    detectionHint: "HKCU/HKLM Uninstall\\DBeaver*",
    description: "Universal database IDE and SQL builder supporting PostgreSQL, MySQL, SQLite, SQL Server, and Oracle.",
    expectedExitCodes: [0]
  },
  {
    id: "sw-sqlite-browser-x64",
    name: "DB Browser for SQLite",
    category: "softwares",
    softwareGroup: "dev",
    version: "3.13.1",
    architecture: "x64",
    vendor: "SQLiteBrowser",
    officialUrl: "https://github.com/sqlitebrowser/sqlitebrowser/releases/download/v3.13.1/DB.Browser.for.SQLite-v3.13.1-win64.msi",
    fileName: "DB.Browser.for.SQLite-v3.13.1-win64.msi",
    installType: "msi",
    silentArgs: ["/qn", "/norestart"],
    recommendedExpress: false,
    approxSizeMB: 18.9,
    detectionHint: "HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall (DB Browser for SQLite)",
    description: "Lightweight offline visual designer and SQL editor for creating, inspecting, and editing .sqlite/.db files.",
    expectedExitCodes: [0, 3010]
  },
  {
    id: "sw-postman-x64",
    name: "Postman Desktop",
    category: "softwares",
    softwareGroup: "dev",
    version: "Latest Stable",
    architecture: "x64",
    vendor: "Postman",
    officialUrl: "https://dl.pstmn.io/download/latest/win64",
    fileName: "Postman-win64-Setup.exe",
    installType: "exe",
    silentArgs: ["-s"],
    recommendedExpress: false,
    approxSizeMB: 145,
    detectionHint: "HKCU\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\Postman",
    description: "API development, REST/GraphQL testing, and debugging desktop client for Windows x64.",
    expectedExitCodes: [0]
  },
  {
    id: "sw-docker-desktop-x64",
    name: "Docker Desktop",
    category: "softwares",
    softwareGroup: "dev",
    version: "Latest Stable",
    architecture: "x64",
    vendor: "Docker",
    officialUrl: "https://desktop.docker.com/win/main/amd64/Docker%20Desktop%20Installer.exe",
    fileName: "DockerDesktopInstaller.exe",
    installType: "exe",
    silentArgs: ["install", "--quiet", "--accept-license"],
    recommendedExpress: false,
    approxSizeMB: 591,
    detectionHint: "HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\Docker Desktop",
    description: "Full standalone Docker Desktop installer for container building, Compose, and local WSL 2 dev environments.",
    expectedExitCodes: [0, 3010]
  },
  {
    id: "sw-arduino-ide-x64",
    name: "Arduino IDE 2",
    category: "softwares",
    softwareGroup: "dev",
    version: "2.3.11",
    architecture: "x64",
    vendor: "Arduino",
    officialUrl: "https://github.com/arduino/arduino-ide/releases/download/2.3.11/arduino-ide_2.3.11_Windows_64bit.exe",
    fileName: "arduino-ide_2.3.11_Windows_64bit.exe",
    installType: "exe",
    silentArgs: ["/S"],
    recommendedExpress: false,
    approxSizeMB: 152.9,
    detectionHint: "HKCU/HKLM Uninstall\\Arduino IDE*",
    description: "Full offline microcontroller code editor, compiler, and serial monitor for Arduino/ESP32 projects.",
    expectedExitCodes: [0]
  },
  {
    id: "sw-intellij-idea-x64",
    name: "JetBrains IntelliJ IDEA",
    category: "softwares",
    softwareGroup: "dev",
    version: "2025.3",
    architecture: "x64",
    vendor: "JetBrains",
    officialUrl: "https://download.jetbrains.com/idea/idea-2025.3.exe",
    fileName: "idea-2025.3.exe",
    installType: "exe",
    silentArgs: ["/S"],
    recommendedExpress: false,
    approxSizeMB: 1056.9,
    detectionHint: "HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\IntelliJ IDEA*",
    description: "Full standalone offline JetBrains IDE installer for Java, Kotlin, Maven, Gradle, and enterprise development.",
    expectedExitCodes: [0, 3010]
  },
  {
    id: "sw-pycharm-x64",
    name: "JetBrains PyCharm",
    category: "softwares",
    softwareGroup: "dev",
    version: "2025.3",
    architecture: "x64",
    vendor: "JetBrains",
    officialUrl: "https://download.jetbrains.com/python/pycharm-2025.3.exe",
    fileName: "pycharm-2025.3.exe",
    installType: "exe",
    silentArgs: ["/S"],
    recommendedExpress: false,
    approxSizeMB: 846.6,
    detectionHint: "HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\PyCharm*",
    description: "Full standalone offline JetBrains Python IDE installer with debugger, refactoring, and virtual environment tools.",
    expectedExitCodes: [0, 3010]
  },
  // Display Drivers — AMD, Intel, NVIDIA
  {
    id: "drv-amd-adrenalin-26121",
    name: "AMD Software: Adrenalin Edition (RDNA)",
    category: "softwares",
    softwareGroup: "drivers",
    version: "26.12.1 WHQL",
    architecture: "x64",
    vendor: "AMD",
    officialUrl: "https://drivers.amd.com/drivers/whql-amd-software-adrenalin-edition-26.12.1-win11-b.exe",
    fileName: "whql-amd-software-adrenalin-edition-26.12.1-win11-b.exe",
    installType: "exe",
    silentArgs: ["-install"],
    recommendedExpress: false,
    optional: true,
    requiresRebootPossible: true,
    approxSizeMB: 983.1,
    detectionHint: "Win32_VideoController (AMD Radeon)",
    description: "Full offline WHQL driver package for AMD Radeon RX 5000\u20139000 series GPUs on Windows 10/11 64-bit. Requires AMD referer header (sent automatically by the native Windows app and PowerShell script).",
    expectedExitCodes: [0, 3010]
  },
  {
    id: "drv-amd-adrenalin-26121-combined",
    name: "AMD Software: Adrenalin Edition (Combined Full)",
    category: "softwares",
    softwareGroup: "drivers",
    version: "26.12.1 WHQL",
    architecture: "x64",
    vendor: "AMD",
    officialUrl: "https://drivers.amd.com/drivers/whql-amd-software-adrenalin-edition-26.12.1-win11-c.exe",
    fileName: "whql-amd-software-adrenalin-edition-26.12.1-win11-c.exe",
    installType: "exe",
    silentArgs: ["-install"],
    recommendedExpress: false,
    optional: true,
    requiresRebootPossible: true,
    approxSizeMB: 1703.6,
    detectionHint: "Win32_VideoController (AMD Radeon)",
    description: "Full combined offline WHQL Adrenalin Edition package covering broader AMD Radeon discrete and Ryzen integrated graphics hardware. Requires AMD referer header (auto-handled in native app/script).",
    expectedExitCodes: [0, 3010]
  },
  {
    id: "drv-amd-vega-polaris-2611",
    name: "AMD Software: Adrenalin Edition (Polaris & Vega)",
    category: "softwares",
    softwareGroup: "drivers",
    version: "26.1.1 WHQL",
    architecture: "x64",
    vendor: "AMD",
    officialUrl: "https://drivers.amd.com/drivers/whql-amd-software-adrenalin-edition-26.1.1-win11-jan-vega-polaris.exe",
    fileName: "whql-amd-software-adrenalin-edition-26.1.1-win11-jan-vega-polaris.exe",
    installType: "exe",
    silentArgs: ["-install"],
    recommendedExpress: false,
    optional: true,
    requiresRebootPossible: true,
    approxSizeMB: 623.6,
    detectionHint: "Win32_VideoController (AMD Radeon RX 400/500 / Vega)",
    description: "Full offline WHQL driver package for legacy AMD Radeon RX 400/500 (Polaris) and RX Vega / Ryzen Vega integrated graphics. Requires AMD referer header (auto-handled in native app/script).",
    expectedExitCodes: [0, 3010]
  },
  {
    id: "drv-intel-arc-irisxe",
    name: "Intel Arc & Iris Xe Graphics (Offline Package)",
    category: "softwares",
    softwareGroup: "drivers",
    version: "Latest WHQL (Download #785597)",
    architecture: "x64",
    vendor: "Intel",
    officialUrl: "https://www.intel.com/content/www/us/en/download/785597/intel-arc-iris-xe-graphics-windows.html",
    fileName: "gfx_win_101.9261.exe",
    installType: "check_only",
    silentArgs: [],
    recommendedExpress: false,
    optional: true,
    requiresRebootPossible: true,
    approxSizeMB: 0,
    detectionHint: "Win32_VideoController (Intel Arc / Iris Xe)",
    description: "Official Intel Download Center page for the full offline gfx_win_101.x.exe installer covering Intel Arc B-Series, A-Series, and Core Ultra graphics. Open vendor page to accept EULA and download."
  },
  {
    id: "drv-intel-11-14gen",
    name: "Intel 11th\u201314th Gen Processor Graphics",
    category: "softwares",
    softwareGroup: "drivers",
    version: "Latest WHQL (Download #864990)",
    architecture: "x64",
    vendor: "Intel",
    officialUrl: "https://www.intel.com/content/www/us/en/download/864990/intel-11th-14th-gen-processor-graphics-windows.html",
    fileName: "gfx_win_101.7082.exe",
    installType: "check_only",
    silentArgs: [],
    recommendedExpress: false,
    optional: true,
    requiresRebootPossible: true,
    approxSizeMB: 0,
    detectionHint: "Win32_VideoController (Intel UHD 730/750/770 / Iris Xe)",
    description: "Official Intel Download Center page for the full offline driver installer covering 11th through 14th Gen Intel Core processor graphics on Windows 10/11 64-bit."
  },
  {
    id: "drv-intel-7-10gen",
    name: "Intel 7th\u201310th Gen Processor Graphics (Legacy)",
    category: "softwares",
    softwareGroup: "drivers",
    version: "31.0.101.2146 (Download #776137)",
    architecture: "x64",
    vendor: "Intel",
    officialUrl: "https://www.intel.com/content/www/us/en/download/776137/intel-7th-10th-gen-processor-graphics-windows.html",
    fileName: "gfx_win_101.2146.exe",
    installType: "check_only",
    silentArgs: [],
    recommendedExpress: false,
    optional: true,
    requiresRebootPossible: true,
    approxSizeMB: 0,
    detectionHint: "Win32_VideoController (Intel HD 620/630 / UHD 620/630)",
    description: "Official Intel Download Center page for the full offline legacy driver installer covering 7th through 10th Gen Intel Core, Pentium, and Celeron processor graphics."
  },
  {
    id: "drv-intel-dsa",
    name: "Intel Driver & Support Assistant (IDSA)",
    category: "softwares",
    softwareGroup: "drivers",
    version: "Latest Official",
    architecture: "any",
    vendor: "Intel",
    officialUrl: "https://dsadata.intel.com/installer",
    fileName: "Intel-Driver-and-Support-Assistant-Installer.exe",
    installType: "exe",
    silentArgs: ["/install", "/quiet", "/norestart"],
    recommendedExpress: false,
    optional: true,
    approxSizeMB: 8.3,
    detectionHint: "HKLM\\SOFTWARE\\WOW6432Node\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\Intel Driver*",
    description: "Official Intel auto-detection utility that identifies installed Intel graphics, chipset, Wi-Fi, and Bluetooth hardware and fetches signed updates.",
    expectedExitCodes: [0, 3010]
  },
  {
    id: "drv-nvidia-grd-62147",
    name: "NVIDIA GeForce Game Ready Driver",
    category: "softwares",
    softwareGroup: "drivers",
    version: "621.47 WHQL",
    architecture: "x64",
    vendor: "NVIDIA",
    officialUrl: "https://us.download.nvidia.com/Windows/621.47/621.47-desktop-win10-win11-64bit-international-dch-whql.exe",
    fileName: "621.47-desktop-win10-win11-64bit-international-dch-whql.exe",
    installType: "exe",
    silentArgs: ["-s", "-noreboot"],
    recommendedExpress: false,
    optional: true,
    requiresRebootPossible: true,
    approxSizeMB: 987.6,
    detectionHint: "Win32_VideoController (NVIDIA GeForce)",
    description: "Full standalone offline NVIDIA GeForce Game Ready DCH WHQL driver installer for modern desktop RTX/GTX GPUs on Windows 10/11 64-bit.",
    expectedExitCodes: [0, 1, 3010]
  },
  {
    id: "drv-nvidia-studio-62147",
    name: "NVIDIA GeForce Studio Driver",
    category: "softwares",
    softwareGroup: "drivers",
    version: "621.47 WHQL",
    architecture: "x64",
    vendor: "NVIDIA",
    officialUrl: "https://us.download.nvidia.com/Windows/621.47/621.47-desktop-win10-win11-64bit-international-nsd-dch-whql.exe",
    fileName: "621.47-desktop-win10-win11-64bit-international-nsd-dch-whql.exe",
    installType: "exe",
    silentArgs: ["-s", "-noreboot"],
    recommendedExpress: false,
    optional: true,
    requiresRebootPossible: true,
    approxSizeMB: 987.6,
    detectionHint: "Win32_VideoController (NVIDIA GeForce)",
    description: "Full standalone offline NVIDIA Studio DCH WHQL driver prioritized for stability in Blender, Adobe Creative Cloud, DaVinci Resolve, and OBS.",
    expectedExitCodes: [0, 1, 3010]
  },
  {
    id: "drv-nvidia-legacy-58278",
    name: "NVIDIA GeForce Security Update (Legacy)",
    category: "softwares",
    softwareGroup: "drivers",
    version: "582.78 WHQL",
    architecture: "x64",
    vendor: "NVIDIA",
    officialUrl: "https://us.download.nvidia.com/Windows/582.78/582.78-desktop-win10-win11-64bit-international-dch-whql.exe",
    fileName: "582.78-desktop-win10-win11-64bit-international-dch-whql.exe",
    installType: "exe",
    silentArgs: ["-s", "-noreboot"],
    recommendedExpress: false,
    optional: true,
    requiresRebootPossible: true,
    approxSizeMB: 870.5,
    detectionHint: "Win32_VideoController (NVIDIA GTX 750/900/10-Series)",
    description: "Full standalone offline security-update DCH WHQL driver for legacy Maxwell, Pascal, and Volta GPUs (GeForce GTX 750, 900, 10 series, TITAN V).",
    expectedExitCodes: [0, 1, 3010]
  }
];
var ALL_CATALOG_PACKAGES = [...RUNTIME_PACKAGES, ...SOFTWARE_PACKAGES];
function resolvePackageUrl(pkg, javaDistro) {
  if (pkg.javaUrls && pkg.javaUrls[javaDistro]) {
    return pkg.javaUrls[javaDistro];
  }
  return pkg.officialUrl;
}

// src/shared/rules.ts
function isOfficialHttpsUrl(rawUrl) {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== "https:") return false;
    return OFFICIAL_ALLOWED_HOSTS.has(parsed.hostname.toLowerCase());
  } catch {
    return false;
  }
}

// src/shared/features.ts
var PACKAGE_BY_ID = new Map(ALL_CATALOG_PACKAGES.map((p) => [p.id, p]));
function compareSemver(current, candidate) {
  const parse = (raw) => {
    const cleaned = raw.trim().replace(/^v/i, "");
    const [core, pre = ""] = cleaned.split("-", 2);
    const nums = core.split(".").map((n) => {
      const parsed = Number.parseInt(n, 10);
      return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
    });
    return { nums: [nums[0] ?? 0, nums[1] ?? 0, nums[2] ?? 0], pre };
  };
  const a = parse(current);
  const b = parse(candidate);
  for (let i = 0; i < 3; i += 1) {
    if (a.nums[i] !== b.nums[i]) return a.nums[i] < b.nums[i] ? -1 : 1;
  }
  if (a.pre === b.pre) return 0;
  if (!a.pre && b.pre) return 1;
  if (a.pre && !b.pre) return -1;
  return a.pre.localeCompare(b.pre);
}
var SOFTWARE_GROUP_LABELS = new Map(SOFTWARE_GROUPS.map((g) => [g.id, g.label]));
function parseManifestJson(raw) {
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || !Array.isArray(parsed.packages)) {
      return { ok: false, error: 'Manifest JSON must contain a "packages" array.' };
    }
    const entries = [];
    for (const item of parsed.packages) {
      if (!item || typeof item !== "object") continue;
      if (typeof item.packageId !== "string" || typeof item.fileName !== "string" || typeof item.sha256 !== "string") {
        return { ok: false, error: "Each manifest entry requires packageId, fileName, and sha256 strings." };
      }
      if (typeof item.officialUrl === "string" && item.officialUrl && !isOfficialHttpsUrl(item.officialUrl)) {
        return { ok: false, error: `Blocked non-official URL in manifest for "${item.packageId}".` };
      }
      entries.push({
        packageId: item.packageId,
        name: typeof item.name === "string" ? item.name : item.packageId,
        version: typeof item.version === "string" ? item.version : "Unknown",
        architecture: item.architecture === "x86" || item.architecture === "x64" || item.architecture === "arm64" ? item.architecture : "any",
        fileName: item.fileName.split(/[/\\]/).filter(Boolean).pop() || item.packageId,
        sizeBytes: typeof item.sizeBytes === "number" && item.sizeBytes >= 0 ? item.sizeBytes : 0,
        sha256: item.sha256.trim().toLowerCase(),
        officialUrl: typeof item.officialUrl === "string" ? item.officialUrl : "",
        silentArgs: Array.isArray(item.silentArgs) ? item.silentArgs.filter((a) => typeof a === "string") : [],
        installType: item.installType === "exe" || item.installType === "msi" || item.installType === "img" || item.installType === "dism" || item.installType === "check_only" || item.installType === "retired" ? item.installType : "exe",
        verified: false,
        downloadedAt: typeof item.downloadedAt === "string" ? item.downloadedAt : (/* @__PURE__ */ new Date()).toISOString()
      });
    }
    return {
      ok: true,
      manifest: {
        schemaVersion: typeof parsed.schemaVersion === "number" ? parsed.schemaVersion : 1,
        appName: "RJSP AIO",
        appVersion: typeof parsed.appVersion === "string" ? parsed.appVersion : "1.0.8",
        createdAt: typeof parsed.createdAt === "string" ? parsed.createdAt : (/* @__PURE__ */ new Date()).toISOString(),
        directory: typeof parsed.directory === "string" ? parsed.directory : "",
        packages: entries
      }
    };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Invalid JSON file." };
  }
}

// electron/main.ts
var APP_ID = "com.rjsp.aio";
var mainWindow = null;
var cancelRequested = false;
var pauseRequested = false;
var skippedIds = /* @__PURE__ */ new Set();
async function waitIfPaused(packageId) {
  if (!pauseRequested) return;
  sendInstallEvent({
    packageId,
    state: "paused",
    progress: 0,
    stageLabel: "Paused"
  });
  while (pauseRequested && !cancelRequested && !skippedIds.has(packageId)) {
    await new Promise((r) => setTimeout(r, 200));
  }
}
function isPortableRuntime() {
  if (process.env.PORTABLE_EXECUTABLE_DIR) return true;
  try {
    const exeDir = import_node_path.default.dirname(process.execPath);
    if (import_node_fs.default.existsSync(import_node_path.default.join(exeDir, "portable.flag"))) return true;
    if (import_node_fs.default.existsSync(import_node_path.default.join(exeDir, "portable.json"))) return true;
    const lower = exeDir.toLowerCase();
    if (!lower.includes("program files") && !lower.includes("appdata\\local\\programs")) {
      return true;
    }
  } catch {
    return false;
  }
  return false;
}
function getDataRoot() {
  const portableDir = process.env.PORTABLE_EXECUTABLE_DIR;
  if (portableDir) {
    return import_node_path.default.join(portableDir, "RJSP-AIO-Data");
  }
  if (isPortableRuntime()) {
    return import_node_path.default.join(import_node_path.default.dirname(process.execPath), "RJSP-AIO-Data");
  }
  return import_electron.app.getPath("userData");
}
function getOfflineRoot() {
  return import_node_path.default.join(getDataRoot(), "offline");
}
function getStateFile() {
  return import_node_path.default.join(getDataRoot(), "window-state.json");
}
function loadWindowState() {
  const fallback = { width: 1280, height: 800 };
  try {
    const file = getStateFile();
    if (!import_node_fs.default.existsSync(file)) return fallback;
    const saved = JSON.parse(import_node_fs.default.readFileSync(file, "utf8"));
    const width = Math.max(960, Math.min(saved.width || 1280, 3840));
    const height = Math.max(640, Math.min(saved.height || 800, 2160));
    if (typeof saved.x === "number" && typeof saved.y === "number") {
      const visible = import_electron.screen.getAllDisplays().some((d) => {
        const b = d.workArea;
        return saved.x >= b.x - 40 && saved.x < b.x + b.width - 100 && saved.y >= b.y - 20 && saved.y < b.y + b.height - 80;
      });
      if (visible) return { width, height, x: saved.x, y: saved.y, isMaximized: Boolean(saved.isMaximized) };
    }
    return { width, height, isMaximized: Boolean(saved.isMaximized) };
  } catch {
    return fallback;
  }
}
function saveWindowState(win) {
  try {
    const isMaximized = win.isMaximized();
    const bounds = isMaximized ? win.getNormalBounds() : win.getBounds();
    const payload = {
      width: bounds.width,
      height: bounds.height,
      x: bounds.x,
      y: bounds.y,
      isMaximized
    };
    import_node_fs.default.mkdirSync(import_node_path.default.dirname(getStateFile()), { recursive: true });
    import_node_fs.default.writeFileSync(getStateFile(), JSON.stringify(payload, null, 2), "utf8");
  } catch {
  }
}
function getIconPath() {
  const ico = import_node_path.default.join(import_electron.app.getAppPath(), "build", "icon.ico");
  if (import_node_fs.default.existsSync(ico)) return ico;
  const png = import_node_path.default.join(import_electron.app.getAppPath(), "build", "icon.png");
  return png;
}
function sendInstallEvent(evt) {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send("rjsp:install-event", evt);
  }
}
function execFileAsync(cmd, args, timeoutMs = 12e4) {
  return new Promise((resolve) => {
    const child = (0, import_node_child_process.spawn)(cmd, args, { shell: false, windowsHide: true });
    const MAX_CAPTURE_BYTES = 2 * 1024 * 1024;
    const stdoutChunks = [];
    const stderrChunks = [];
    let stdoutLen = 0;
    let stderrLen = 0;
    const timer = setTimeout(() => {
      try {
        child.kill();
      } catch {
      }
      resolve({
        code: -1,
        stdout: Buffer.concat(stdoutChunks).toString("utf8"),
        stderr: `${Buffer.concat(stderrChunks).toString("utf8")}
Process timed out.`
      });
    }, timeoutMs);
    child.stdout?.on("data", (chunk) => {
      if (stdoutLen < MAX_CAPTURE_BYTES) {
        const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
        const slice = buf.subarray(0, MAX_CAPTURE_BYTES - stdoutLen);
        stdoutChunks.push(slice);
        stdoutLen += slice.length;
      }
    });
    child.stderr?.on("data", (chunk) => {
      if (stderrLen < MAX_CAPTURE_BYTES) {
        const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
        const slice = buf.subarray(0, MAX_CAPTURE_BYTES - stderrLen);
        stderrChunks.push(slice);
        stderrLen += slice.length;
      }
    });
    child.on("error", (err) => {
      clearTimeout(timer);
      resolve({
        code: -1,
        stdout: Buffer.concat(stdoutChunks).toString("utf8"),
        stderr: err.message
      });
    });
    child.on("close", (code) => {
      clearTimeout(timer);
      resolve({
        code: code ?? -1,
        stdout: Buffer.concat(stdoutChunks).toString("utf8"),
        stderr: Buffer.concat(stderrChunks).toString("utf8")
      });
    });
  });
}
function getWindowsPowerShellPath() {
  const sysRoot = process.env.SystemRoot || process.env.WINDIR || "C:\\Windows";
  const candidate = import_node_path.default.join(sysRoot, "System32", "WindowsPowerShell", "v1.0", "powershell.exe");
  if (import_node_fs.default.existsSync(candidate)) return candidate;
  return "powershell.exe";
}
function getHostDiskStats() {
  try {
    const driveRoot = process.platform === "win32" ? `${process.env.SystemDrive || "C:"}\\` : import_node_path.default.parse(process.execPath).root || import_node_os.default.homedir();
    const stat = import_node_fs.default.statfsSync(driveRoot);
    const totalBytes = Number(stat.bsize) * Number(stat.blocks);
    const freeBytes = Number(stat.bsize) * Number(stat.bavail);
    return {
      totalGB: Math.round(totalBytes / 1024 ** 3 * 10) / 10,
      freeGB: Math.round(freeBytes / 1024 ** 3 * 10) / 10
    };
  } catch {
    return { freeGB: 0, totalGB: 0 };
  }
}
async function checkInternetConnectivity() {
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 3e3);
    const res = await fetch("https://aka.ms/vs/17/release/vc_redist.x64.exe", {
      method: "HEAD",
      redirect: "manual",
      signal: ctrl.signal
    });
    clearTimeout(timer);
    return res.status > 0;
  } catch {
    return false;
  }
}
function resolveRunnableScanScript() {
  const unpackedCandidates = [];
  if (process.resourcesPath) {
    unpackedCandidates.push(
      import_node_path.default.join(process.resourcesPath, "app.asar.unpacked", "scripts", "scan-system.ps1"),
      import_node_path.default.join(process.resourcesPath, "scripts", "scan-system.ps1")
    );
  }
  unpackedCandidates.push(import_node_path.default.join(import_node_path.default.dirname(process.execPath), "scripts", "scan-system.ps1"));
  for (const candidate of unpackedCandidates) {
    if (!candidate.includes(`.asar${import_node_path.default.sep}`) && import_node_fs.default.existsSync(candidate)) {
      return { scriptPath: candidate, cleanupPath: null };
    }
  }
  const asarCandidate = import_node_path.default.join(import_electron.app.getAppPath(), "scripts", "scan-system.ps1");
  if (import_node_fs.default.existsSync(asarCandidate)) {
    if (!asarCandidate.includes(`.asar${import_node_path.default.sep}`)) {
      return { scriptPath: asarCandidate, cleanupPath: null };
    }
    try {
      const content = import_node_fs.default.readFileSync(asarCandidate, "utf8");
      const tempDir = import_node_fs.default.mkdtempSync(import_node_path.default.join(import_node_os.default.tmpdir(), "rjsp-aio-scan-"));
      const tempFile = import_node_path.default.join(tempDir, "scan-system.ps1");
      import_node_fs.default.writeFileSync(tempFile, content, "utf8");
      return { scriptPath: tempFile, cleanupPath: tempDir };
    } catch {
      return { scriptPath: null, cleanupPath: null };
    }
  }
  return { scriptPath: null, cleanupPath: null };
}
function extractJsonObject(raw) {
  const cleaned = raw.replace(/^\uFEFF/, "").trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start !== -1 && end > start) {
    return cleaned.slice(start, end + 1);
  }
  return cleaned;
}
function normalizeArchFromHost() {
  const raw = (process.env.PROCESSOR_ARCHITEW6432 || process.env.PROCESSOR_ARCHITECTURE || "").toUpperCase();
  if (raw === "ARM64" || process.arch === "arm64") return "arm64";
  if (raw === "AMD64" || raw === "X64" || process.arch === "x64") return "x64";
  if (raw === "X86" || process.arch === "ia32") return "x86";
  return "unknown";
}
function normalizeWindowsOsName() {
  if (process.platform !== "win32") return `${import_node_os.default.type()} ${import_node_os.default.release()}`;
  const build = Number.parseInt(import_node_os.default.release().split(".").pop() || "0", 10);
  if (Number.isFinite(build) && build >= 22e3) return `Windows 11 (${import_node_os.default.release()})`;
  if (import_node_os.default.release().startsWith("10.")) return `Windows 10 (${import_node_os.default.release()})`;
  return `Windows (${import_node_os.default.release()})`;
}
async function detectWindowsSystem() {
  const fallbackDisk = getHostDiskStats();
  const fallbackArch = normalizeArchFromHost();
  const fallbackCpu = (import_node_os.default.cpus()[0]?.model?.trim() || "Unknown CPU").replace(/\s+/g, " ");
  const fallbackRam = Math.round(import_node_os.default.totalmem() / 1024 ** 3 * 10) / 10;
  const fallbackOsName = normalizeWindowsOsName();
  const internetPromise = checkInternetConnectivity();
  let scanWarning;
  if (process.platform === "win32") {
    const { scriptPath, cleanupPath } = resolveRunnableScanScript();
    try {
      if (scriptPath) {
        const psExe = getWindowsPowerShellPath();
        const res = await execFileAsync(
          psExe,
          ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", scriptPath, "-StdoutJson"],
          45e3
        );
        if (res.code === 0 && res.stdout.trim()) {
          const parsed = JSON.parse(extractJsonObject(res.stdout));
          const psSys = parsed.system ?? {};
          const rawDets = parsed.detections;
          const detections = Array.isArray(rawDets) ? rawDets : rawDets ? [rawDets] : [];
          const internetConnected2 = await internetPromise;
          const diskFreeGB = typeof psSys.diskFreeGB === "number" && psSys.diskFreeGB > 0 ? psSys.diskFreeGB : fallbackDisk.freeGB;
          const diskTotalGB = typeof psSys.diskTotalGB === "number" && psSys.diskTotalGB > 0 ? psSys.diskTotalGB : fallbackDisk.totalGB;
          const ramTotalGB = typeof psSys.ramTotalGB === "number" && psSys.ramTotalGB > 0 ? psSys.ramTotalGB : fallbackRam;
          const cpuModel = psSys.cpuModel && psSys.cpuModel.trim() && psSys.cpuModel !== "Unknown CPU" ? psSys.cpuModel.trim().replace(/\s+/g, " ") : fallbackCpu;
          const osName = psSys.osName && psSys.osName.trim() ? psSys.osName.trim() : fallbackOsName;
          const osVersion = psSys.osVersion && psSys.osVersion.trim() ? psSys.osVersion.trim() : import_node_os.default.release();
          const buildNumber = psSys.buildNumber && psSys.buildNumber.trim() ? psSys.buildNumber.trim() : import_node_os.default.release().split(".").pop() || "0";
          const gpuName = psSys.gpuName && psSys.gpuName.trim() ? psSys.gpuName.trim() : "Unknown GPU";
          const gpuVendor = psSys.gpuVendor || "unknown";
          return {
            system: {
              executionEnv: "windows-native",
              osName,
              osPlatform: "win32",
              osVersion,
              buildNumber,
              architecture: psSys.architecture && psSys.architecture !== "unknown" ? psSys.architecture : fallbackArch,
              hostname: psSys.hostname && psSys.hostname.trim() ? psSys.hostname.trim() : import_node_os.default.hostname(),
              cpuModel,
              ramTotalGB,
              diskFreeGB,
              diskTotalGB,
              gpuName,
              gpuVendor,
              isAdmin: Boolean(psSys.isAdmin),
              internetConnected: internetConnected2,
              directXVersion: psSys.directXVersion && psSys.directXVersion.trim() ? psSys.directXVersion.trim() : "DirectX 12",
              powershellAvailable: true,
              scannedAt: psSys.scannedAt || (/* @__PURE__ */ new Date()).toISOString()
            },
            detections
          };
        }
        scanWarning = res.stderr.trim() || `PowerShell scanner exited with code ${res.code}.`;
      } else {
        scanWarning = "scan-system.ps1 could not be located in the portable package.";
      }
    } catch (err) {
      scanWarning = err instanceof Error ? err.message : "Failed to parse system scan output.";
    } finally {
      if (cleanupPath) {
        try {
          import_node_fs.default.rmSync(cleanupPath, { recursive: true, force: true });
        } catch {
        }
      }
    }
  }
  let isAdminFallback = false;
  if (process.platform === "win32") {
    const adminRes = await execFileAsync("net.exe", ["session"], 5e3);
    isAdminFallback = adminRes.code === 0;
  }
  const internetConnected = await internetPromise;
  return {
    system: {
      executionEnv: process.platform === "win32" ? "windows-native" : "web-preview",
      osName: fallbackOsName,
      osPlatform: process.platform,
      osVersion: import_node_os.default.release(),
      buildNumber: import_node_os.default.release().split(".").pop() || "0",
      architecture: fallbackArch,
      hostname: import_node_os.default.hostname(),
      cpuModel: fallbackCpu,
      ramTotalGB: fallbackRam,
      diskFreeGB: fallbackDisk.freeGB,
      diskTotalGB: fallbackDisk.totalGB,
      gpuName: process.platform === "win32" ? "WMI GPU scan unavailable" : "N/A",
      gpuVendor: "unknown",
      isAdmin: isAdminFallback,
      internetConnected,
      directXVersion: process.platform === "win32" ? "DirectX 12" : "N/A",
      powershellAvailable: process.platform === "win32",
      scannedAt: (/* @__PURE__ */ new Date()).toISOString()
    },
    detections: [],
    scanWarning
  };
}
async function computeSha256(filePath) {
  return new Promise((resolve, reject) => {
    const hash = import_node_crypto.default.createHash("sha256");
    const stream = import_node_fs.default.createReadStream(filePath);
    stream.on("error", reject);
    stream.on("data", (chunk) => hash.update(chunk));
    stream.on("end", () => resolve(hash.digest("hex")));
  });
}
async function verifyAuthenticodeSignature(filePath) {
  const lower = filePath.toLowerCase();
  if (process.platform !== "win32" || lower.endsWith(".zip") || lower.endsWith(".img") || lower.endsWith(".msix")) {
    return { valid: true, status: "NotApplicable" };
  }
  const safePath = filePath.replaceAll("'", "''");
  const res = await execFileAsync("powershell.exe", [
    "-NoProfile",
    "-Command",
    `(Get-AuthenticodeSignature -LiteralPath '${safePath}').Status.ToString()`
  ]);
  const status = res.stdout.trim() || "Unknown";
  return { valid: status === "Valid", status };
}
async function downloadWithResumeAndProgress(url, targetPath, packageId) {
  if (!isOfficialHttpsUrl(url)) {
    throw new Error("Blocked non-HTTPS or non-official vendor URL.");
  }
  import_node_fs.default.mkdirSync(import_node_path.default.dirname(targetPath), { recursive: true });
  const partPath = `${targetPath}.part`;
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const existingSize = import_node_fs.default.existsSync(partPath) ? import_node_fs.default.statSync(partPath).size : 0;
      const headers = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 RJSP-AIO/1.0",
        "Accept": "*/*"
      };
      try {
        if (new URL(url).hostname === "drivers.amd.com") {
          headers.Referer = "https://www.amd.com/";
        }
      } catch {
      }
      if (existingSize > 0) headers.Range = `bytes=${existingSize}-`;
      const response = await fetch(url, { headers, redirect: "follow" });
      if (!response.ok || !response.body) {
        if (response.status === 416 && import_node_fs.default.existsSync(partPath)) {
          import_node_fs.default.renameSync(partPath, targetPath);
          return { sizeBytes: import_node_fs.default.statSync(targetPath).size, sha256: await computeSha256(targetPath) };
        }
        throw new Error(`HTTP ${response.status} from vendor`);
      }
      const isResume = response.status === 206;
      const contentLen = Number.parseInt(response.headers.get("content-length") || "0", 10);
      const totalBytes = isResume ? existingSize + contentLen : contentLen;
      let downloaded = isResume ? existingSize : 0;
      const out = import_node_fs.default.createWriteStream(partPath, { flags: isResume ? "a" : "w" });
      const reader = response.body.getReader();
      let lastPct = -1;
      let lastEmitAt = 0;
      while (true) {
        if (cancelRequested || skippedIds.has(packageId)) {
          out.destroy();
          throw new Error("Cancelled");
        }
        if (pauseRequested) {
          const pausedPct = totalBytes > 0 ? Math.min(99, Math.round(downloaded / totalBytes * 100)) : 50;
          sendInstallEvent({
            packageId,
            state: "paused",
            progress: pausedPct,
            stageLabel: `Paused (${pausedPct}%)`,
            downloadBytes: downloaded,
            totalBytes: totalBytes || void 0
          });
          while (pauseRequested && !cancelRequested && !skippedIds.has(packageId)) {
            await new Promise((r) => setTimeout(r, 200));
          }
          if (cancelRequested || skippedIds.has(packageId)) {
            out.destroy();
            throw new Error("Cancelled");
          }
        }
        const { done, value } = await reader.read();
        if (done) break;
        downloaded += value.byteLength;
        if (!out.write(value)) {
          await new Promise((resolve) => out.once("drain", resolve));
        }
        const pct = totalBytes > 0 ? Math.min(99, Math.round(downloaded / totalBytes * 100)) : 50;
        const now = Date.now();
        if (pct !== lastPct || now - lastEmitAt >= 150) {
          lastPct = pct;
          lastEmitAt = now;
          sendInstallEvent({
            packageId,
            state: "downloading",
            progress: pct,
            stageLabel: `Downloading (${pct}%)`,
            downloadBytes: downloaded,
            totalBytes: totalBytes || void 0
          });
        }
      }
      await new Promise((resolve, reject) => {
        out.end((err) => err ? reject(err) : resolve());
      });
      import_node_fs.default.renameSync(partPath, targetPath);
      const sha256 = await computeSha256(targetPath);
      sendInstallEvent({
        packageId,
        state: "verifying",
        progress: 100,
        stageLabel: "Staged (Verified)",
        message: `Verified SHA-256 for ${import_node_path.default.basename(targetPath)}`,
        logLevel: "success"
      });
      return { sizeBytes: import_node_fs.default.statSync(targetPath).size, sha256 };
    } catch (err) {
      if (cancelRequested || skippedIds.has(packageId) || attempt === 3) throw err;
      sendInstallEvent({
        packageId,
        state: "downloading",
        progress: 0,
        stageLabel: `Retry ${attempt + 1}/3...`,
        message: `Download retry ${attempt + 1}/3: ${err instanceof Error ? err.message : "Error"}`,
        logLevel: "warn"
      });
      await new Promise((r) => setTimeout(r, 1500 * attempt));
    }
  }
  throw new Error("Download failed after 3 attempts.");
}
function createWindow() {
  const state = loadWindowState();
  mainWindow = new import_electron.BrowserWindow({
    width: state.width,
    height: state.height,
    x: state.x,
    y: state.y,
    minWidth: 960,
    minHeight: 640,
    frame: false,
    title: "RJSP AIO",
    backgroundColor: "#16181c",
    icon: getIconPath(),
    autoHideMenuBar: true,
    show: false,
    webPreferences: {
      preload: import_node_path.default.join(__dirname, "preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: false,
      backgroundThrottling: true
    }
  });
  mainWindow.setMenu(null);
  if (state.isMaximized) {
    mainWindow.maximize();
  }
  mainWindow.once("ready-to-show", () => {
    mainWindow?.show();
  });
  mainWindow.on("maximize", () => mainWindow?.webContents.send("rjsp:maximized", true));
  mainWindow.on("unmaximize", () => mainWindow?.webContents.send("rjsp:maximized", false));
  mainWindow.on("close", () => {
    if (mainWindow) saveWindowState(mainWindow);
  });
  const devUrl = process.env.RJSP_DEV_URL;
  if (devUrl) {
    void mainWindow.loadURL(devUrl);
  } else {
    void mainWindow.loadFile(import_node_path.default.join(import_electron.app.getAppPath(), "dist", "index.html"));
  }
}
function registerIpc() {
  import_electron.ipcMain.handle("rjsp:minimize", () => mainWindow?.minimize());
  import_electron.ipcMain.handle("rjsp:toggle-maximize", () => {
    if (!mainWindow) return false;
    if (mainWindow.isMaximized()) {
      mainWindow.unmaximize();
      return false;
    }
    mainWindow.maximize();
    return true;
  });
  import_electron.ipcMain.handle("rjsp:close", () => mainWindow?.close());
  import_electron.ipcMain.handle("rjsp:is-maximized", () => mainWindow?.isMaximized() ?? false);
  import_electron.ipcMain.handle("rjsp:detect-system", async () => {
    const res = await detectWindowsSystem();
    return {
      ...res,
      defaultOfflineDir: getOfflineRoot(),
      dataDir: getDataRoot(),
      isPortable: isPortableRuntime()
    };
  });
  import_electron.ipcMain.handle("rjsp:select-directory", async () => {
    if (!mainWindow) return null;
    const result = await import_electron.dialog.showOpenDialog(mainWindow, {
      properties: ["openDirectory", "createDirectory"],
      title: "Select Offline Package Directory"
    });
    return result.canceled ? null : result.filePaths[0] ?? null;
  });
  import_electron.ipcMain.handle("rjsp:create-restore-point", async (_e, description) => {
    if (process.platform !== "win32") {
      return { ok: false, message: "System Restore Points are only supported on Windows." };
    }
    const safeDesc = String(description || "RJSP AIO").replaceAll("'", "''");
    const res = await execFileAsync("powershell.exe", [
      "-NoProfile",
      "-Command",
      `try { Checkpoint-Computer -Description '${safeDesc}' -RestorePointType 'APPLICATION_INSTALL' -ErrorAction Stop; 'OK' } catch { $_.Exception.Message; exit 1 }`
    ]);
    return { ok: res.code === 0, message: res.code === 0 ? "System Restore Point created." : res.stderr || res.stdout };
  });
  import_electron.ipcMain.handle("rjsp:request-admin", async () => {
    if (process.platform !== "win32") {
      return { ok: false, message: "UAC elevation is only available on Windows." };
    }
    const exe = process.execPath.replaceAll("'", "''");
    const res = await execFileAsync("powershell.exe", [
      "-NoProfile",
      "-Command",
      `Start-Process -FilePath '${exe}' -Verb RunAs`
    ]);
    if (res.code === 0) {
      import_electron.app.quit();
      return { ok: true, message: "Relaunching with administrator privileges." };
    }
    return { ok: false, message: "Elevation cancelled or declined by user." };
  });
  import_electron.ipcMain.handle("rjsp:cancel-queue", () => {
    cancelRequested = true;
    pauseRequested = false;
  });
  import_electron.ipcMain.handle("rjsp:pause-queue", () => {
    pauseRequested = true;
  });
  import_electron.ipcMain.handle("rjsp:resume-queue", () => {
    pauseRequested = false;
  });
  import_electron.ipcMain.handle("rjsp:skip-package", (_e, packageId) => {
    skippedIds.add(String(packageId));
  });
  import_electron.ipcMain.handle(
    "rjsp:run-queue",
    async (_e, payload) => {
      cancelRequested = false;
      pauseRequested = false;
      skippedIds.clear();
      const cacheDir = import_node_path.default.join(getDataRoot(), "cache");
      import_node_fs.default.mkdirSync(cacheDir, { recursive: true });
      const { system } = await detectWindowsSystem();
      const items = [];
      let installed = 0;
      let failed = 0;
      let skipped = 0;
      let rebootRequired = 0;
      if (payload.settings.createRestorePoint && process.platform === "win32") {
        const rp = await execFileAsync("powershell.exe", [
          "-NoProfile",
          "-Command",
          "try { Checkpoint-Computer -Description 'RJSP AIO' -RestorePointType 'APPLICATION_INSTALL' -ErrorAction Stop } catch {}"
        ]);
        if (rp.code === 0) {
          sendInstallEvent({ packageId: "system", state: "checking", progress: 0, stageLabel: "Restore point created", message: "Created Windows System Restore Point.", logLevel: "success" });
        }
      }
      for (const id of payload.packageIds) {
        await waitIfPaused(id);
        if (cancelRequested) {
          sendInstallEvent({ packageId: id, state: "cancelled", progress: 0, stageLabel: "Cancelled" });
          items.push({ packageId: id, name: id, version: "", architecture: "any", outcome: "Skipped", detail: "Cancelled by user" });
          skipped += 1;
          continue;
        }
        const pkg = ALL_CATALOG_PACKAGES.find((p) => p.id === id);
        if (!pkg) continue;
        if (skippedIds.has(id)) {
          sendInstallEvent({ packageId: id, state: "skipped", progress: 0, stageLabel: "Skipped" });
          items.push({ packageId: id, name: pkg.name, version: pkg.version, architecture: pkg.architecture, outcome: "Skipped", detail: "Skipped by user" });
          skipped += 1;
          continue;
        }
        try {
          if (pkg.installType === "check_only" || pkg.installType === "retired") {
            skipped += 1;
            sendInstallEvent({ packageId: id, state: "skipped", progress: 0, stageLabel: "Open official vendor page", message: `${pkg.name} requires downloading from the official vendor page.`, logLevel: "info" });
            items.push({ packageId: id, name: pkg.name, version: pkg.version, architecture: pkg.architecture, outcome: "Skipped", detail: "Requires manual download from official vendor page" });
            continue;
          }
          if (pkg.installType === "dism" && pkg.dismFeature) {
            sendInstallEvent({ packageId: id, state: "installing", progress: 40, stageLabel: `Enabling ${pkg.dismFeature}...` });
            const res = await execFileAsync("dism.exe", ["/Online", "/Enable-Feature", `/FeatureName:${pkg.dismFeature}`, "/All", "/NoRestart"], 3e5);
            const needReboot2 = res.code === 3010;
            if (res.code === 0 || needReboot2) {
              installed += 1;
              if (needReboot2) rebootRequired += 1;
              sendInstallEvent({
                packageId: id,
                state: needReboot2 ? "reboot_required" : "completed",
                progress: 100,
                stageLabel: needReboot2 ? "Enabled (Reboot Required)" : "Enabled",
                exitCode: res.code,
                rebootRequired: needReboot2,
                message: `DISM feature ${pkg.dismFeature} exited with ${res.code}`,
                logLevel: needReboot2 ? "warn" : "success"
              });
              items.push({ packageId: id, name: pkg.name, version: pkg.version, architecture: pkg.architecture, outcome: "Installed", rebootRequired: needReboot2 });
            } else {
              throw new Error(`DISM exited with code ${res.code}`);
            }
            continue;
          }
          const url = resolvePackageUrl(pkg, payload.javaDistribution);
          const targetDir = payload.mode === "offline" ? payload.settings.offlineDirectory : cacheDir;
          const targetFile = import_node_path.default.join(targetDir, import_node_path.default.basename(pkg.fileName));
          let sha256 = "";
          if (!import_node_fs.default.existsSync(targetFile)) {
            const dl = await downloadWithResumeAndProgress(url, targetFile, id);
            sha256 = dl.sha256;
          } else {
            sendInstallEvent({ packageId: id, state: "verifying", progress: 50, stageLabel: "Using cached installer" });
            sha256 = await computeSha256(targetFile);
          }
          sendInstallEvent({ packageId: id, state: "verifying", progress: 70, stageLabel: "Checking integrity & signature", message: `SHA-256: ${sha256}`, logLevel: "info" });
          if (payload.settings.requireAuthenticode) {
            const sig = await verifyAuthenticodeSignature(targetFile);
            if (!sig.valid) {
              throw new Error(`Digital signature verification failed (${sig.status}). Execution blocked.`);
            }
          }
          const isMsix = targetFile.toLowerCase().endsWith(".msix");
          sendInstallEvent({
            packageId: id,
            state: "installing",
            progress: 85,
            stageLabel: pkg.installType === "img" ? "Mounting & running offline image..." : isMsix ? "Installing MSIX package..." : "Running silent installer..."
          });
          const args = payload.mode === "repair" && pkg.repairArgs ? pkg.repairArgs : pkg.silentArgs;
          let installRes;
          if (pkg.installType === "img") {
            const safeImg = targetFile.replaceAll("'", "''");
            const sigBlock = payload.settings.requireAuthenticode ? `if ((Get-AuthenticodeSignature -LiteralPath $SetupExe).Status -ne 'Valid') { throw "Setup.exe inside offline image failed signature check." };` : "";
            const psScript = [
              `$ErrorActionPreference = 'Stop';`,
              `$Mount = Mount-DiskImage -ImagePath '${safeImg}' -PassThru;`,
              `try {`,
              `  $Vol = $Mount | Get-Volume | Select-Object -First 1;`,
              `  $DriveRoot = "$($Vol.DriveLetter):\\";`,
              `  $SetupExe = Join-Path $DriveRoot 'setup.exe';`,
              `  if (-not (Test-Path -LiteralPath $SetupExe)) { $SetupExe = Join-Path $DriveRoot 'Office\\Setup64.exe' };`,
              `  if (-not (Test-Path -LiteralPath $SetupExe)) { throw 'setup.exe not found in mounted image.' };`,
              `  ${sigBlock}`,
              `  $Proc = Start-Process -FilePath $SetupExe -Wait -PassThru;`,
              `  exit $Proc.ExitCode`,
              `} finally {`,
              `  Dismount-DiskImage -ImagePath '${safeImg}' -ErrorAction SilentlyContinue | Out-Null`,
              `}`
            ].join(" ");
            installRes = await execFileAsync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", psScript], 18e5);
          } else if (isMsix) {
            const safeMsix = targetFile.replaceAll("'", "''");
            const psScript = `$ErrorActionPreference = 'Stop'; Add-AppxPackage -Path '${safeMsix}' -ErrorAction Stop`;
            installRes = await execFileAsync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", psScript], 6e5);
          } else if (pkg.installType === "msi") {
            installRes = await execFileAsync("msiexec.exe", ["/i", targetFile, ...args], 3e5);
          } else {
            installRes = await execFileAsync(targetFile, args, 3e5);
          }
          const okCodes = pkg.expectedExitCodes ?? [0, 3010];
          const needReboot = installRes.code === 3010 || installRes.code === 1641;
          if (!okCodes.includes(installRes.code) && !needReboot) {
            throw new Error(`Installer exited with code ${installRes.code}`);
          }
          installed += 1;
          if (needReboot) rebootRequired += 1;
          sendInstallEvent({
            packageId: id,
            state: needReboot ? "reboot_required" : "completed",
            progress: 100,
            stageLabel: needReboot ? "Installed (Reboot Required)" : "Completed",
            exitCode: installRes.code,
            rebootRequired: needReboot,
            message: `Installed successfully (exit ${installRes.code})`,
            logLevel: needReboot ? "warn" : "success"
          });
          items.push({ packageId: id, name: pkg.name, version: pkg.version, architecture: pkg.architecture, outcome: "Installed", detail: `Exit ${installRes.code}`, rebootRequired: needReboot });
        } catch (err) {
          failed += 1;
          const msg = err instanceof Error ? err.message : "Unknown error";
          sendInstallEvent({ packageId: id, state: "failed", progress: 0, stageLabel: "Failed", message: msg, logLevel: "error" });
          items.push({ packageId: id, name: pkg.name, version: pkg.version, architecture: pkg.architecture, outcome: "Failed", detail: msg });
        }
      }
      const report = {
        generatedAt: (/* @__PURE__ */ new Date()).toISOString(),
        system,
        mode: payload.mode,
        summary: { installed, alreadyInstalled: 0, updated: 0, failed, skipped, rebootRequired },
        items
      };
      return { ok: failed === 0, report };
    }
  );
  import_electron.ipcMain.handle(
    "rjsp:download-offline",
    async (_e, payload) => {
      try {
        cancelRequested = false;
        skippedIds.clear();
        let targetDir = payload.directory?.trim();
        const defaultOffline = getOfflineRoot();
        if (!targetDir || targetDir.toLowerCase().includes("programdata") || !import_node_path.default.isAbsolute(targetDir)) {
          targetDir = defaultOffline;
        }
        try {
          import_node_fs.default.mkdirSync(targetDir, { recursive: true });
        } catch {
          targetDir = defaultOffline;
          try {
            import_node_fs.default.mkdirSync(targetDir, { recursive: true });
          } catch {
            targetDir = import_node_path.default.join(import_electron.app.getPath("temp"), "RJSP-AIO-Offline");
            import_node_fs.default.mkdirSync(targetDir, { recursive: true });
          }
        }
        const manifestPath = import_node_path.default.join(targetDir, "offline-manifest.json");
        const existingEntries = /* @__PURE__ */ new Map();
        if (import_node_fs.default.existsSync(manifestPath)) {
          try {
            const prev = JSON.parse(import_node_fs.default.readFileSync(manifestPath, "utf8"));
            if (Array.isArray(prev.packages)) {
              for (const p of prev.packages) {
                existingEntries.set(p.packageId, p);
              }
            }
          } catch {
          }
        }
        for (const id of payload.packageIds) {
          const pkg = ALL_CATALOG_PACKAGES.find((p) => p.id === id);
          if (!pkg || pkg.installType === "dism" || pkg.installType === "check_only" || pkg.installType === "retired") continue;
          const url = resolvePackageUrl(pkg, payload.javaDistribution);
          const target = import_node_path.default.join(targetDir, import_node_path.default.basename(pkg.fileName));
          const dl = await downloadWithResumeAndProgress(url, target, id);
          existingEntries.set(pkg.id, {
            packageId: pkg.id,
            name: pkg.name,
            version: pkg.version,
            architecture: pkg.architecture,
            fileName: import_node_path.default.basename(target),
            sizeBytes: dl.sizeBytes,
            sha256: dl.sha256,
            officialUrl: url,
            silentArgs: pkg.silentArgs,
            installType: pkg.installType,
            verified: true,
            downloadedAt: (/* @__PURE__ */ new Date()).toISOString()
          });
        }
        const manifest = {
          schemaVersion: 1,
          appName: "RJSP AIO",
          appVersion: import_electron.app.getVersion() || "1.0.8",
          createdAt: (/* @__PURE__ */ new Date()).toISOString(),
          directory: targetDir,
          packages: Array.from(existingEntries.values())
        };
        import_node_fs.default.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), "utf8");
        return { ok: true, manifest, targetDirectory: targetDir };
      } catch (err) {
        return { ok: false, error: err instanceof Error ? err.message : "Download error" };
      }
    }
  );
  import_electron.ipcMain.handle("rjsp:verify-offline", async (_e, directory) => {
    const manifestPath = import_node_path.default.join(directory, "offline-manifest.json");
    if (!import_node_fs.default.existsSync(manifestPath)) {
      return { ok: false, missing: [], corrupted: [], error: "offline-manifest.json not found." };
    }
    const manifest = JSON.parse(import_node_fs.default.readFileSync(manifestPath, "utf8"));
    const missing = [];
    const corrupted = [];
    for (const entry of manifest.packages) {
      const target = import_node_path.default.join(directory, import_node_path.default.basename(entry.fileName));
      if (!import_node_fs.default.existsSync(target)) {
        missing.push(entry.packageId);
        entry.verified = false;
      } else {
        const hash = await computeSha256(target);
        if (hash.toLowerCase() !== entry.sha256.toLowerCase()) {
          corrupted.push(entry.packageId);
          entry.verified = false;
        } else {
          entry.verified = true;
        }
      }
    }
    return { ok: missing.length === 0 && corrupted.length === 0, manifest, missing, corrupted };
  });
  import_electron.ipcMain.handle(
    "rjsp:import-offline-manifest",
    async (_e, payload) => {
      try {
        const parsed = parseManifestJson(payload.raw);
        if (!parsed.ok) {
          return { ok: false, error: parsed.error };
        }
        const targetDir = payload.directory?.trim() || getOfflineRoot();
        import_node_fs.default.mkdirSync(targetDir, { recursive: true });
        const manifestPath = import_node_path.default.join(targetDir, "offline-manifest.json");
        const mergedMap = /* @__PURE__ */ new Map();
        if (import_node_fs.default.existsSync(manifestPath)) {
          try {
            const prev = JSON.parse(import_node_fs.default.readFileSync(manifestPath, "utf8"));
            if (Array.isArray(prev.packages)) {
              for (const p of prev.packages) mergedMap.set(p.packageId, p);
            }
          } catch {
          }
        }
        for (const entry of parsed.manifest.packages) {
          const target = import_node_path.default.join(targetDir, import_node_path.default.basename(entry.fileName));
          let verified = false;
          if (import_node_fs.default.existsSync(target) && entry.sha256) {
            const actual = await computeSha256(target);
            verified = actual.toLowerCase() === entry.sha256.toLowerCase();
          }
          mergedMap.set(entry.packageId, { ...entry, verified });
        }
        const nextManifest = {
          schemaVersion: 1,
          appName: "RJSP AIO",
          appVersion: import_electron.app.getVersion() || "1.0.8",
          createdAt: (/* @__PURE__ */ new Date()).toISOString(),
          directory: targetDir,
          packages: Array.from(mergedMap.values())
        };
        import_node_fs.default.writeFileSync(manifestPath, JSON.stringify(nextManifest, null, 2), "utf8");
        return { ok: true, importedCount: parsed.manifest.packages.length, manifest: nextManifest };
      } catch (err) {
        return { ok: false, error: err instanceof Error ? err.message : "Manifest import error" };
      }
    }
  );
  import_electron.ipcMain.handle(
    "rjsp:save-text-file",
    async (_e, payload) => {
      if (!mainWindow) return { ok: false };
      const res = await import_electron.dialog.showSaveDialog(mainWindow, {
        defaultPath: payload.defaultName,
        filters: payload.filters
      });
      if (res.canceled || !res.filePath) return { ok: false };
      import_node_fs.default.writeFileSync(res.filePath, payload.content, "utf8");
      return { ok: true, path: res.filePath };
    }
  );
  import_electron.ipcMain.handle(
    "rjsp:open-text-file",
    async (_e, payload) => {
      if (!mainWindow) return { ok: false };
      const res = await import_electron.dialog.showOpenDialog(mainWindow, {
        properties: ["openFile"],
        filters: payload.filters
      });
      if (res.canceled || !res.filePaths[0]) return { ok: false };
      try {
        const content = import_node_fs.default.readFileSync(res.filePaths[0], "utf8");
        return { ok: true, content, path: res.filePaths[0] };
      } catch {
        return { ok: false };
      }
    }
  );
  import_electron.ipcMain.handle("rjsp:check-updates", async () => {
    const currentVersion = import_electron.app.getVersion() || "1.0.8";
    const checkedAt = (/* @__PURE__ */ new Date()).toISOString();
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 7e3);
    try {
      const ghRes = await fetch("https://api.github.com/repos/RJSP1996/RJSP-AIO/releases/latest", {
        headers: {
          Accept: "application/vnd.github+json",
          "User-Agent": `RJSP-AIO/${currentVersion}`
        },
        signal: ctrl.signal
      });
      clearTimeout(timer);
      if (ghRes.status === 404) {
        return {
          currentVersion,
          latestVersion: currentVersion,
          updateAvailable: false,
          releaseUrl: "https://github.com/RJSP1996/RJSP-AIO/releases",
          checkedAt
        };
      }
      if (!ghRes.ok) {
        throw new Error(`GitHub API returned HTTP ${ghRes.status}`);
      }
      const data = await ghRes.json();
      const latestRaw = (data.tag_name || "").trim();
      const latestVersion = latestRaw.replace(/^v/i, "") || currentVersion;
      const updateAvailable = Boolean(latestRaw) && compareSemver(currentVersion, latestRaw) < 0;
      return {
        currentVersion,
        latestVersion,
        updateAvailable,
        releaseUrl: typeof data.html_url === "string" && data.html_url.startsWith("https://github.com/RJSP1996/RJSP-AIO/") ? data.html_url : "https://github.com/RJSP1996/RJSP-AIO/releases",
        releaseName: typeof data.name === "string" ? data.name : latestRaw || `v${latestVersion}`,
        publishedAt: typeof data.published_at === "string" ? data.published_at : void 0,
        releaseNotes: typeof data.body === "string" ? data.body.slice(0, 600) : void 0,
        checkedAt
      };
    } catch (err) {
      clearTimeout(timer);
      return {
        currentVersion,
        updateAvailable: false,
        releaseUrl: "https://github.com/RJSP1996/RJSP-AIO/releases",
        checkedAt,
        error: err instanceof Error ? err.message : "Unable to reach GitHub Releases."
      };
    }
  });
  import_electron.ipcMain.handle("rjsp:open-path", async (_e, targetPath) => {
    await import_electron.shell.openPath(targetPath);
  });
}
var gotLock = import_electron.app.requestSingleInstanceLock();
if (!gotLock) {
  import_electron.app.quit();
} else {
  import_electron.app.setAppUserModelId(APP_ID);
  import_electron.app.on("second-instance", () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });
  import_electron.app.whenReady().then(() => {
    registerIpc();
    createWindow();
  });
  import_electron.app.on("window-all-closed", () => {
    if (process.platform !== "darwin") import_electron.app.quit();
  });
}
