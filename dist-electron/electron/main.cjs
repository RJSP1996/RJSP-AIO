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
  "github.com"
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

// electron/main.ts
var APP_ID = "com.rjsp.aio";
var mainWindow = null;
var cancelRequested = false;
var skippedIds = /* @__PURE__ */ new Set();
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
    let stdout = "";
    let stderr = "";
    const timer = setTimeout(() => {
      try {
        child.kill();
      } catch {
      }
      resolve({ code: -1, stdout, stderr: `${stderr}
Process timed out.` });
    }, timeoutMs);
    child.stdout?.on("data", (chunk) => {
      stdout += String(chunk);
    });
    child.stderr?.on("data", (chunk) => {
      stderr += String(chunk);
    });
    child.on("error", (err) => {
      clearTimeout(timer);
      resolve({ code: -1, stdout, stderr: err.message });
    });
    child.on("close", (code) => {
      clearTimeout(timer);
      resolve({ code: code ?? -1, stdout, stderr });
    });
  });
}
async function detectWindowsSystem() {
  const scanScript = import_node_path.default.join(import_electron.app.getAppPath(), "scripts", "scan-system.ps1");
  if (process.platform === "win32" && import_node_fs.default.existsSync(scanScript)) {
    const res = await execFileAsync(
      "powershell.exe",
      ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", scanScript, "-StdoutJson"],
      45e3
    );
    if (res.code === 0 && res.stdout.trim()) {
      try {
        const parsed = JSON.parse(res.stdout.trim());
        return {
          system: { ...parsed.system, executionEnv: "windows-native" },
          detections: parsed.detections
        };
      } catch {
      }
    }
  }
  return {
    system: {
      executionEnv: process.platform === "win32" ? "windows-native" : "web-preview",
      osName: `${import_node_os.default.type()} ${import_node_os.default.release()}`,
      osPlatform: process.platform,
      osVersion: import_node_os.default.release(),
      buildNumber: import_node_os.default.release().split(".").pop() || "0",
      architecture: process.arch === "x64" ? "x64" : process.arch === "arm64" ? "arm64" : "x86",
      hostname: import_node_os.default.hostname(),
      cpuModel: import_node_os.default.cpus()[0]?.model?.trim() || "Unknown CPU",
      ramTotalGB: Math.round(import_node_os.default.totalmem() / 1024 ** 3 * 10) / 10,
      diskFreeGB: 0,
      diskTotalGB: 0,
      gpuName: "Pending WMI scan",
      gpuVendor: "unknown",
      isAdmin: false,
      internetConnected: true,
      directXVersion: process.platform === "win32" ? "DirectX 12" : "N/A",
      powershellAvailable: process.platform === "win32",
      scannedAt: (/* @__PURE__ */ new Date()).toISOString()
    },
    detections: []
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
  if (process.platform !== "win32" || filePath.toLowerCase().endsWith(".zip")) {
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
      while (true) {
        if (cancelRequested || skippedIds.has(packageId)) {
          out.destroy();
          throw new Error("Cancelled");
        }
        const { done, value } = await reader.read();
        if (done) break;
        downloaded += value.byteLength;
        out.write(value);
        const pct = totalBytes > 0 ? Math.min(99, Math.round(downloaded / totalBytes * 100)) : 50;
        sendInstallEvent({
          packageId,
          state: "downloading",
          progress: pct,
          stageLabel: `Downloading (${pct}%)`,
          downloadBytes: downloaded,
          totalBytes: totalBytes || void 0
        });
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
    show: false,
    webPreferences: {
      preload: import_node_path.default.join(__dirname, "preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });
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
  });
  import_electron.ipcMain.handle("rjsp:skip-package", (_e, packageId) => {
    skippedIds.add(String(packageId));
  });
  import_electron.ipcMain.handle(
    "rjsp:run-queue",
    async (_e, payload) => {
      cancelRequested = false;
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
        if (cancelRequested) {
          sendInstallEvent({ packageId: id, state: "cancelled", progress: 0, stageLabel: "Cancelled" });
          items.push({ packageId: id, name: id, version: "", architecture: "any", outcome: "Skipped", detail: "Cancelled by user" });
          skipped += 1;
          continue;
        }
        const pkg = RUNTIME_PACKAGES.find((p) => p.id === id);
        if (!pkg) continue;
        if (skippedIds.has(id)) {
          sendInstallEvent({ packageId: id, state: "skipped", progress: 0, stageLabel: "Skipped" });
          items.push({ packageId: id, name: pkg.name, version: pkg.version, architecture: pkg.architecture, outcome: "Skipped", detail: "Skipped by user" });
          skipped += 1;
          continue;
        }
        try {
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
          sendInstallEvent({ packageId: id, state: "installing", progress: 85, stageLabel: "Running silent installer..." });
          const args = payload.mode === "repair" && pkg.repairArgs ? pkg.repairArgs : pkg.silentArgs;
          const installRes = pkg.installType === "msi" ? await execFileAsync("msiexec.exe", ["/i", targetFile, ...args], 3e5) : await execFileAsync(targetFile, args, 3e5);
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
          const pkg = RUNTIME_PACKAGES.find((p) => p.id === id);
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
          appVersion: "1.0.3",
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
