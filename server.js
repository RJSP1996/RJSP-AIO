// server.ts
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";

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
var CATEGORY_INSTALL_ORDER = {
  netfx: 1,
  vcpp: 2,
  directx: 3,
  dotnet: 4,
  java: 5,
  ms_extra: 6,
  game_extra: 7
};
function isOfficialHttpsUrl(rawUrl) {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== "https:") return false;
    return OFFICIAL_ALLOWED_HOSTS.has(parsed.hostname.toLowerCase());
  } catch {
    return false;
  }
}
function isPackageCompatible(pkg, system) {
  if (pkg.installType === "retired") {
    return {
      compatible: false,
      reason: "Official standalone Microsoft installer was retired; unofficial mirrors are blocked."
    };
  }
  if (system.architecture === "x86" && pkg.architecture === "x64") {
    return { compatible: false, reason: "64-bit package cannot run on 32-bit Windows." };
  }
  if (system.architecture === "x64" && pkg.architecture === "arm64") {
    return { compatible: false, reason: "ARM64 package is only applicable on Windows ARM64 systems." };
  }
  if (system.architecture === "x86" && pkg.architecture === "arm64") {
    return { compatible: false, reason: "ARM64 package is incompatible with x86 Windows." };
  }
  if (pkg.gpuVendorRequired === "nvidia" && system.gpuVendor !== "nvidia") {
    return {
      compatible: false,
      reason: system.gpuVendor === "unknown" ? "No NVIDIA GPU confirmed on this system." : `Detected GPU vendor (${system.gpuVendor.toUpperCase()}) does not require NVIDIA PhysX.`
    };
  }
  if (pkg.minBuild && system.executionEnv === "windows-native") {
    const numericBuild = Number.parseInt(system.buildNumber, 10);
    if (Number.isFinite(numericBuild) && numericBuild > 0 && numericBuild < pkg.minBuild) {
      return {
        compatible: false,
        reason: `Requires Windows build ${pkg.minBuild} or newer (detected ${numericBuild}).`
      };
    }
  }
  return { compatible: true };
}
function buildInstallQueue(options) {
  const catalog = options.catalog ?? RUNTIME_PACKAGES;
  const byId = new Map(catalog.map((p) => [p.id, p]));
  const selectedSet = new Set(options.selectedIds);
  const candidates = [];
  const skipped = [];
  for (const pkg of catalog) {
    if (options.mode === "express") {
      if (!pkg.recommendedExpress) continue;
    } else if (options.mode === "full") {
      if (pkg.installType === "check_only" || pkg.installType === "retired") continue;
      if (pkg.optional && options.includeOptionalInFull === false) continue;
    } else if (options.mode === "custom" || options.mode === "offline") {
      if (!selectedSet.has(pkg.id)) continue;
    } else if (options.mode === "repair") {
      const det = options.detectionMap[pkg.id];
      const repairable = pkg.installType === "exe" || pkg.installType === "msi" || pkg.installType === "dism";
      if (!repairable) continue;
      if (selectedSet.size > 0 && !selectedSet.has(pkg.id)) continue;
      if (selectedSet.size === 0 && det && det.status !== "Installed" && det.status !== "Repair Recommended" && det.status !== "Outdated" && det.status !== "Update Available") {
        continue;
      }
    }
    if (pkg.supersededBy) {
      const replacement = byId.get(pkg.supersededBy);
      skipped.push({
        pkg,
        reason: replacement ? `Superseded by ${replacement.name} (${replacement.architecture}).` : "Superseded by newer unified runtime."
      });
      continue;
    }
    if (pkg.installType === "check_only") {
      skipped.push({ pkg, reason: "Verification-only entry; no installer executed." });
      continue;
    }
    const compat = isPackageCompatible(pkg, options.system);
    if (!compat.compatible) {
      skipped.push({ pkg, reason: compat.reason ?? "Not compatible with this system." });
      continue;
    }
    if (options.mode !== "repair" && options.mode !== "offline") {
      const status = options.detectionMap[pkg.id]?.status;
      if (status === "Installed") {
        skipped.push({ pkg, reason: "Already installed and up to date." });
        continue;
      }
    }
    candidates.push(pkg);
  }
  const hasNetfx481 = candidates.some((p) => p.id === "netfx-481");
  const dedupedCandidates = candidates.filter((pkg) => {
    if (pkg.id === "netfx-48" && hasNetfx481) {
      skipped.push({
        pkg,
        reason: "Superseded by .NET Framework 4.8.1 in-place update in this queue."
      });
      return false;
    }
    return true;
  });
  const includedIds = new Set(dedupedCandidates.map((p) => p.id));
  const withDeps = [...dedupedCandidates];
  const visitDeps = (pkg) => {
    for (const depId of pkg.dependencies ?? []) {
      if (includedIds.has(depId)) continue;
      const dep = byId.get(depId);
      if (!dep) continue;
      if (dep.id === "netfx-48" && includedIds.has("netfx-481")) continue;
      const status = options.detectionMap[dep.id]?.status;
      if (status === "Installed") continue;
      if (!isPackageCompatible(dep, options.system).compatible) continue;
      includedIds.add(dep.id);
      withDeps.push(dep);
      visitDeps(dep);
    }
  };
  for (const pkg of dedupedCandidates) {
    visitDeps(pkg);
  }
  const ordered = [];
  const tempMark = /* @__PURE__ */ new Set();
  const permMark = /* @__PURE__ */ new Set();
  const pool = new Map(withDeps.map((p) => [p.id, p]));
  const sortedIds = [...withDeps].sort((a, b) => {
    const catDiff = CATEGORY_INSTALL_ORDER[a.category] - CATEGORY_INSTALL_ORDER[b.category];
    if (catDiff !== 0) return catDiff;
    if (a.architecture !== b.architecture) {
      const archRank = (arch) => arch === "x86" ? 0 : arch === "x64" ? 1 : 2;
      return archRank(a.architecture) - archRank(b.architecture);
    }
    return a.name.localeCompare(b.name);
  }).map((p) => p.id);
  const visit = (id) => {
    if (permMark.has(id) || tempMark.has(id)) return;
    const pkg = pool.get(id);
    if (!pkg) return;
    tempMark.add(id);
    for (const depId of pkg.dependencies ?? []) {
      if (pool.has(depId)) visit(depId);
    }
    tempMark.delete(id);
    permMark.add(id);
    ordered.push(pkg);
  };
  for (const id of sortedIds) {
    visit(id);
  }
  return { queue: ordered, skipped };
}
function escapePowerShellSingleQuoted(str) {
  return str.replaceAll("'", "''");
}
function generatePowerShellScript(options) {
  const { packages, javaDistribution, settings, mode } = options;
  const lines = [
    "#Requires -RunAsAdministrator",
    "<#",
    "  RJSP AIO - All-in-One Runtime Installer (Windows Execution Script)",
    "  Made by: RJSP (Rodney Jan S. Parian)",
    `  Mode: ${mode.toUpperCase()} | Java Distribution: ${javaDistribution}`,
    `  Packages: ${packages.length} | Generated: ${(/* @__PURE__ */ new Date()).toISOString()}`,
    "  Only official vendor HTTPS URLs are used. Signatures are checked before execution.",
    "#>",
    '$ErrorActionPreference = "Continue"',
    "[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12",
    '$CacheDir = Join-Path $env:ProgramData "RJSP-Runtime-Installer\\cache"',
    '$LogFile  = Join-Path $env:ProgramData "RJSP-Runtime-Installer\\install-$(Get-Date -Format yyyyMMdd-HHmmss).log"',
    "New-Item -ItemType Directory -Force -Path $CacheDir | Out-Null",
    "function Write-Log([string]$msg) {",
    '  $line = "[$(Get-Date -Format o)] $msg"',
    "  Write-Host $line",
    "  Add-Content -Path $LogFile -Value $line",
    "}",
    "$RebootRequired = $false",
    ""
  ];
  if (settings.createRestorePoint) {
    lines.push(
      'Write-Log "Creating Windows System Restore Point..."',
      'try { Checkpoint-Computer -Description "RJSP Runtime Installer" -RestorePointType "APPLICATION_INSTALL" -ErrorAction Stop; Write-Log "Restore point created." }',
      'catch { Write-Log "WARN: Could not create restore point: $($_.Exception.Message)" }',
      ""
    );
  }
  for (const pkg of packages) {
    const safeName = escapePowerShellSingleQuoted(pkg.name);
    const safeFile = escapePowerShellSingleQuoted(pkg.fileName);
    const safeUrl = escapePowerShellSingleQuoted(resolvePackageUrl(pkg, javaDistribution));
    lines.push(`# --- ${pkg.name} (${pkg.architecture}) ---`);
    lines.push(`Write-Log "Processing: ${safeName} (${pkg.architecture})"`);
    if (pkg.installType === "dism" && pkg.dismFeature) {
      const safeFeature = escapePowerShellSingleQuoted(pkg.dismFeature);
      lines.push(
        `& dism.exe /Online /Enable-Feature /FeatureName:${safeFeature} /All /NoRestart`,
        'if ($LASTEXITCODE -eq 3010) { $RebootRequired = $true; Write-Log "Reboot required after enabling feature." }',
        'elseif ($LASTEXITCODE -ne 0) { Write-Log "ERROR: DISM exit code $LASTEXITCODE" }',
        'else { Write-Log "OK: Feature enabled." }',
        ""
      );
      continue;
    }
    const argsList = (mode === "repair" && pkg.repairArgs ? pkg.repairArgs : pkg.silentArgs).map((a) => `'${escapePowerShellSingleQuoted(a)}'`).join(", ");
    lines.push(
      `$Target = Join-Path $CacheDir '${safeFile}'`,
      `if (-not (Test-Path $Target)) {`,
      `  Write-Log "Downloading from official source: ${safeUrl}"`,
      `  try { Invoke-WebRequest -Uri '${safeUrl}' -OutFile $Target -UseBasicParsing -MaximumRedirection 10 }`,
      `  catch { Write-Log "ERROR: Download failed for ${safeName}: $($_.Exception.Message)"; $Target = $null }`,
      `}`,
      `if ($Target -and (Test-Path $Target)) {`,
      `  $Hash = (Get-FileHash -Path $Target -Algorithm SHA256).Hash`,
      `  Write-Log "SHA-256: $Hash"`
    );
    if (settings.requireAuthenticode) {
      lines.push(
        `  $Sig = Get-AuthenticodeSignature -FilePath $Target`,
        `  if ($Sig.Status -ne 'Valid' -and '${pkg.fileName}' -notlike '*.zip') {`,
        `    Write-Log "ERROR: Digital signature check failed ($($Sig.Status)). Skipping execution for safety."`,
        `    $Target = $null`,
        `  }`
      );
    }
    if (pkg.fileName.endsWith(".zip")) {
      lines.push(
        `  if ($Target) {`,
        `    $ExtractDir = Join-Path $CacheDir 'extract-${escapePowerShellSingleQuoted(pkg.id)}'`,
        `    Expand-Archive -Path $Target -DestinationPath $ExtractDir -Force`,
        `    $Exe = Get-ChildItem -Path $ExtractDir -Filter '*.exe' | Select-Object -First 1`,
        `    if ($Exe) { $Proc = Start-Process -FilePath $Exe.FullName -ArgumentList @(${argsList}) -Wait -PassThru; Write-Log "Exit code: $($Proc.ExitCode)" }`,
        `  }`
      );
    } else if (pkg.installType === "msi") {
      lines.push(
        `  if ($Target) {`,
        `    $MsiArgs = @('/i', $Target${argsList ? `, ${argsList}` : ""})`,
        `    $Proc = Start-Process -FilePath 'msiexec.exe' -ArgumentList $MsiArgs -Wait -PassThru`,
        `    if ($Proc.ExitCode -eq 3010) { $RebootRequired = $true }`,
        `    Write-Log "MSI exit code: $($Proc.ExitCode)"`,
        `  }`
      );
    } else {
      lines.push(
        `  if ($Target) {`,
        `    $Proc = Start-Process -FilePath $Target -ArgumentList @(${argsList}) -Wait -PassThru`,
        `    if ($Proc.ExitCode -eq 3010 -or $Proc.ExitCode -eq 1641) { $RebootRequired = $true }`,
        `    Write-Log "EXE exit code: $($Proc.ExitCode)"`,
        `  }`
      );
    }
    lines.push("}", "");
  }
  lines.push(
    'if ($RebootRequired) { Write-Log "NOTICE: A system restart is required to complete runtime installation. No automatic reboot was performed." }',
    'else { Write-Log "All queued operations completed. Review log: $LogFile" }'
  );
  return lines.join("\n");
}

// server.ts
var __filename = fileURLToPath(import.meta.url);
var __dirname = path.dirname(__filename);
var ROOT_DIR = __dirname;
var OFFLINE_BASE_DIR = path.resolve(ROOT_DIR, "offline-cache");
var MANIFEST_PATH = path.resolve(OFFLINE_BASE_DIR, "offline-manifest.json");
var PORT = Number(process.env.PORT || 3e3);
var IS_PROD = process.env.NODE_ENV === "production";
fs.mkdirSync(OFFLINE_BASE_DIR, { recursive: true });
function safeOfflinePath(fileName) {
  const baseName = path.basename(fileName);
  if (!baseName || baseName === "." || baseName === "..") return null;
  const resolved = path.resolve(OFFLINE_BASE_DIR, baseName);
  if (!resolved.startsWith(OFFLINE_BASE_DIR + path.sep)) return null;
  return resolved;
}
function getHostDiskStats() {
  try {
    const stat = fs.statfsSync(ROOT_DIR);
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
function normalizeArch() {
  if (process.arch === "x64") return "x64";
  if (process.arch === "ia32") return "x86";
  if (process.arch === "arm64") return "arm64";
  return "unknown";
}
function readManifest() {
  if (fs.existsSync(MANIFEST_PATH)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(MANIFEST_PATH, "utf8"));
      if (Array.isArray(parsed.packages)) {
        return parsed;
      }
    } catch {
    }
  }
  return {
    schemaVersion: 1,
    appName: "RJSP AIO",
    appVersion: "1.0.2",
    createdAt: (/* @__PURE__ */ new Date()).toISOString(),
    directory: OFFLINE_BASE_DIR,
    packages: []
  };
}
function writeManifest(manifest) {
  fs.mkdirSync(OFFLINE_BASE_DIR, { recursive: true });
  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2), "utf8");
}
async function computeFileSha256(filePath) {
  return new Promise((resolve, reject) => {
    const hash = crypto.createHash("sha256");
    const stream = fs.createReadStream(filePath);
    stream.on("error", reject);
    stream.on("data", (chunk) => hash.update(chunk));
    stream.on("end", () => resolve(hash.digest("hex")));
  });
}
async function fetchOfficialHead(url) {
  const checkedAt = (/* @__PURE__ */ new Date()).toISOString();
  if (!isOfficialHttpsUrl(url)) {
    return {
      packageId: "",
      url,
      internalUrl: url,
      reachable: false,
      error: "Blocked non-HTTPS or non-official vendor domain.",
      checkedAt
    };
  }
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 8e3);
  try {
    const res = await fetch(url, {
      method: "HEAD",
      redirect: "follow",
      signal: ctrl.signal,
      headers: { "User-Agent": "RJSP-AIO/1.0" }
    });
    clearTimeout(timer);
    const len = res.headers.get("content-length");
    return {
      packageId: "",
      url,
      internalUrl: res.url || url,
      reachable: res.ok || res.status === 405 || res.status === 403,
      statusCode: res.status,
      finalUrl: res.url,
      contentLength: len ? Number.parseInt(len, 10) : void 0,
      contentType: res.headers.get("content-type") ?? void 0,
      checkedAt
    };
  } catch (err) {
    clearTimeout(timer);
    return {
      packageId: "",
      url,
      internalUrl: url,
      reachable: false,
      error: err instanceof Error ? err.message : "Network error",
      checkedAt
    };
  }
}
var VALID_JAVA_DISTROS = /* @__PURE__ */ new Set(["temurin", "microsoft", "corretto", "zulu"]);
function parseJavaDistro(input) {
  if (typeof input === "string" && VALID_JAVA_DISTROS.has(input)) {
    return input;
  }
  return "temurin";
}
var VALID_MODES = /* @__PURE__ */ new Set(["express", "full", "custom", "repair", "offline"]);
function parseMode(input) {
  if (typeof input === "string" && VALID_MODES.has(input)) {
    return input;
  }
  return "custom";
}
var BUILD_KIT_DIR = path.resolve(ROOT_DIR, "dist-kit");
var BUILD_KIT_ZIP_NAME = "RJSP-AIO-BuildKit-1.0.2.zip";
var BUILD_KIT_ZIP_PATH = path.resolve(BUILD_KIT_DIR, BUILD_KIT_ZIP_NAME);
var BUILD_KIT_PATHS = [
  { path: "electron/main.ts", role: "Native Electron main process (installer + portable mode, PowerShell engine)" },
  { path: "electron/preload.ts", role: "Secure contextBridge API exposed to shared React UI" },
  { path: "electron/tsconfig.electron.json", role: "TypeScript config compiling Electron main/preload" },
  { path: "electron-builder.yml", role: "NSIS installer (.exe) + Portable (.exe) + icons + UAC config" },
  { path: "build/icon.ico", role: "Multi-resolution Windows ICO (16\u2013256px, transparent corners)" },
  { path: "build/icon.png", role: "Master 512\xD7512 PNG application icon" },
  { path: "build/installer.nsh", role: "Custom NSIS hooks (preserve data, refresh shell icon cache)" },
  { path: "scripts/build-windows.ps1", role: "Unified Windows builder (-Target all | installer | portable | dir)" },
  { path: "scripts/build-all.bat", role: "One-click launcher: Installer + Portable + SHA256SUMS.txt" },
  { path: "scripts/build-installer.bat", role: "One-click launcher: Windows Installer (.exe) only" },
  { path: "scripts/build-portable.bat", role: "One-click launcher: Portable executable (.exe) only" },
  { path: "scripts/create-build-kit.ps1", role: "Re-exports self-contained Build Kit .zip archive" },
  { path: "scripts/scan-system.ps1", role: "Standalone Windows detector exporting JSON for preview import" },
  { path: "scripts/check-dependencies.ps1", role: "Pre-build toolchain & asset validator" },
  { path: "WINDOWS_BUILD_KIT.md", role: "Installer, Portable, and clean-VM validation guide" }
];
async function createApp() {
  const app = express();
  app.use(express.json({ limit: "2mb" }));
  app.get("/api/health", (_req, res) => {
    res.json({ ok: true, app: "RJSP AIO", author: "RJSP (Rodney Jan S. Parian)" });
  });
  app.get("/api/system/info", async (_req, res) => {
    const disk = getHostDiskStats();
    const cpus = os.cpus();
    const isWindows = process.platform === "win32";
    const internetConnected = await checkInternetConnectivity();
    const info = {
      executionEnv: isWindows ? "windows-native" : "web-preview",
      osName: isWindows ? `Windows (${os.release()})` : `Web Preview Host (${os.type()} ${os.release()})`,
      osPlatform: process.platform,
      osVersion: os.release(),
      buildNumber: os.release().split(".").pop() || "0",
      architecture: normalizeArch(),
      hostname: os.hostname(),
      cpuModel: (() => {
        const raw = cpus[0]?.model?.trim();
        if (!raw || raw.toLowerCase() === "unknown") {
          return isWindows ? "x64 Processor" : `${cpus.length || 1}-vCPU Preview Container`;
        }
        return raw;
      })(),
      ramTotalGB: Math.round(os.totalmem() / 1024 ** 3 * 10) / 10,
      diskFreeGB: disk.freeGB,
      diskTotalGB: disk.totalGB,
      gpuName: isWindows ? "Pending native WMI query" : "Browser preview sandbox (GPU scan runs on Windows)",
      gpuVendor: "unknown",
      isAdmin: isWindows ? false : typeof process.getuid === "function" ? process.getuid() === 0 : false,
      internetConnected,
      directXVersion: isWindows ? "Pending dxdiag check" : "Requires Windows 10/11",
      powershellAvailable: isWindows,
      scannedAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    res.json({ system: info });
  });
  app.post("/api/catalog/verify", async (req, res) => {
    const rawIds = Array.isArray(req.body?.packageIds) ? req.body.packageIds : [];
    const javaDistribution = parseJavaDistro(req.body?.javaDistribution);
    const ids = rawIds.filter((id) => typeof id === "string").slice(0, 40);
    const targets = ids.length > 0 ? RUNTIME_PACKAGES.filter((p) => ids.includes(p.id)) : RUNTIME_PACKAGES.filter((p) => p.recommendedExpress);
    const results = [];
    for (const pkg of targets) {
      if (pkg.installType === "check_only" || pkg.installType === "retired") {
        continue;
      }
      const url = resolvePackageUrl(pkg, javaDistribution);
      const probed = await fetchOfficialHead(url);
      results.push({
        packageId: pkg.id,
        url: probed.url,
        reachable: probed.reachable,
        statusCode: probed.statusCode,
        finalUrl: probed.finalUrl,
        contentLength: probed.contentLength,
        contentType: probed.contentType,
        error: probed.error,
        checkedAt: probed.checkedAt
      });
    }
    res.json({ results });
  });
  app.get("/api/offline/status", (_req, res) => {
    const manifest = readManifest();
    const enriched = manifest.packages.map((entry) => {
      const target = safeOfflinePath(entry.fileName);
      const exists = Boolean(target && fs.existsSync(target));
      return {
        ...entry,
        verified: entry.verified && exists
      };
    });
    res.json({
      directory: OFFLINE_BASE_DIR,
      manifest: { ...manifest, packages: enriched }
    });
  });
  app.post("/api/offline/stage", async (req, res) => {
    const rawIds = Array.isArray(req.body?.packageIds) ? req.body.packageIds : [];
    const javaDistribution = parseJavaDistro(req.body?.javaDistribution);
    const ids = rawIds.filter((id) => typeof id === "string").slice(0, 8);
    if (ids.length === 0) {
      res.status(400).json({ ok: false, error: "Select at least one package to stage offline." });
      return;
    }
    const manifest = readManifest();
    const staged = [];
    const errors = [];
    for (const id of ids) {
      const pkg = RUNTIME_PACKAGES.find((p) => p.id === id);
      if (!pkg) {
        errors.push({ packageId: id, error: "Unknown package ID." });
        continue;
      }
      if (pkg.installType === "dism" || pkg.installType === "check_only" || pkg.installType === "retired") {
        errors.push({ packageId: id, error: "Feature/verification entry has no downloadable installer binary." });
        continue;
      }
      const url = resolvePackageUrl(pkg, javaDistribution);
      if (!isOfficialHttpsUrl(url)) {
        errors.push({ packageId: id, error: "Official vendor HTTPS URL validation failed." });
        continue;
      }
      const target = safeOfflinePath(pkg.fileName);
      if (!target) {
        errors.push({ packageId: id, error: "Invalid target filename." });
        continue;
      }
      const tempTarget = `${target}.part`;
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 3e4);
      try {
        const response = await fetch(url, {
          method: "GET",
          redirect: "follow",
          signal: ctrl.signal,
          headers: { "User-Agent": "RJSP-AIO/1.0" }
        });
        clearTimeout(timer);
        if (!response.ok || !response.body) {
          throw new Error(`HTTP ${response.status} from official vendor.`);
        }
        const MAX_BYTES = 120 * 1024 * 1024;
        const hash = crypto.createHash("sha256");
        const out = fs.createWriteStream(tempTarget);
        const reader = response.body.getReader();
        let totalBytes = 0;
        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            totalBytes += value.byteLength;
            if (totalBytes > MAX_BYTES) {
              throw new Error("File exceeds 120 MB preview staging limit; download directly via the Windows app.");
            }
            hash.update(value);
            out.write(value);
          }
          await new Promise((resolve, reject) => {
            out.end((err) => err ? reject(err) : resolve());
          });
        } catch (streamErr) {
          out.destroy();
          if (fs.existsSync(tempTarget)) fs.unlinkSync(tempTarget);
          throw streamErr;
        }
        fs.renameSync(tempTarget, target);
        const sha256 = hash.digest("hex");
        const entry = {
          packageId: pkg.id,
          name: pkg.name,
          version: pkg.version,
          architecture: pkg.architecture,
          fileName: path.basename(target),
          sizeBytes: totalBytes,
          sha256,
          officialUrl: url,
          silentArgs: pkg.silentArgs,
          installType: pkg.installType,
          verified: true,
          downloadedAt: (/* @__PURE__ */ new Date()).toISOString()
        };
        manifest.packages = manifest.packages.filter((m) => m.packageId !== pkg.id);
        manifest.packages.push(entry);
        manifest.createdAt = (/* @__PURE__ */ new Date()).toISOString();
        writeManifest(manifest);
        staged.push(entry);
      } catch (err) {
        clearTimeout(timer);
        if (fs.existsSync(tempTarget)) fs.unlinkSync(tempTarget);
        errors.push({
          packageId: id,
          error: err instanceof Error ? err.message : "Download failed."
        });
      }
    }
    res.json({ ok: errors.length === 0 || staged.length > 0, staged, errors, manifest });
  });
  app.post("/api/offline/verify", async (_req, res) => {
    const manifest = readManifest();
    const missing = [];
    const corrupted = [];
    const valid = [];
    for (const entry of manifest.packages) {
      const target = safeOfflinePath(entry.fileName);
      if (!target || !fs.existsSync(target)) {
        missing.push(entry.packageId);
        entry.verified = false;
        continue;
      }
      const actualHash = await computeFileSha256(target);
      if (actualHash.toLowerCase() !== entry.sha256.toLowerCase()) {
        corrupted.push(entry.packageId);
        entry.verified = false;
      } else {
        valid.push(entry.packageId);
        entry.verified = true;
      }
    }
    writeManifest(manifest);
    res.json({ ok: missing.length === 0 && corrupted.length === 0, valid, missing, corrupted, manifest });
  });
  app.delete("/api/offline/package/:packageId", (req, res) => {
    const pkgId = String(req.params.packageId || "");
    const manifest = readManifest();
    const entry = manifest.packages.find((m) => m.packageId === pkgId);
    if (!entry) {
      res.status(404).json({ ok: false, error: "Package not found in offline cache." });
      return;
    }
    const target = safeOfflinePath(entry.fileName);
    if (target && fs.existsSync(target)) {
      fs.unlinkSync(target);
    }
    manifest.packages = manifest.packages.filter((m) => m.packageId !== pkgId);
    writeManifest(manifest);
    res.json({ ok: true, manifest });
  });
  app.get("/api/offline/manifest/download", (_req, res) => {
    const manifest = readManifest();
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.setHeader("Content-Disposition", 'attachment; filename="rjsp-aio-offline-manifest.json"');
    res.send(JSON.stringify(manifest, null, 2));
  });
  app.get("/api/build-kit/status", (_req, res) => {
    const files = BUILD_KIT_PATHS.map((item) => {
      const resolved = path.resolve(ROOT_DIR, item.path);
      const exists = resolved.startsWith(ROOT_DIR + path.sep) && fs.existsSync(resolved);
      const sizeBytes = exists ? fs.statSync(resolved).size : 0;
      return { path: item.path, role: item.role, exists, sizeBytes };
    });
    const zipSafe = BUILD_KIT_ZIP_PATH.startsWith(BUILD_KIT_DIR + path.sep) && fs.existsSync(BUILD_KIT_ZIP_PATH);
    const zipSizeBytes = zipSafe ? fs.statSync(BUILD_KIT_ZIP_PATH).size : 0;
    res.json({ files, zipReady: zipSafe, zipName: BUILD_KIT_ZIP_NAME, zipSizeBytes });
  });
  app.get("/api/build-kit/download", (_req, res) => {
    if (!BUILD_KIT_ZIP_PATH.startsWith(BUILD_KIT_DIR + path.sep) || !fs.existsSync(BUILD_KIT_ZIP_PATH)) {
      res.status(404).json({ ok: false, error: "Build Kit archive has not been generated yet." });
      return;
    }
    res.setHeader("Content-Type", "application/zip");
    res.setHeader("Content-Disposition", `attachment; filename="${BUILD_KIT_ZIP_NAME}"`);
    res.sendFile(BUILD_KIT_ZIP_PATH);
  });
  app.post("/api/scripts/install", (req, res) => {
    const mode = parseMode(req.body?.mode);
    const javaDistribution = parseJavaDistro(req.body?.javaDistribution);
    const rawIds = Array.isArray(req.body?.packageIds) ? req.body.packageIds : [];
    const selectedIds = rawIds.filter((id) => typeof id === "string");
    const system = {
      executionEnv: "windows-native",
      osName: "Windows 10/11",
      osPlatform: "win32",
      osVersion: "10.0.22631",
      buildNumber: "22631",
      architecture: req.body?.architecture === "arm64" ? "arm64" : req.body?.architecture === "x86" ? "x86" : "x64",
      hostname: "TARGET-PC",
      cpuModel: "Unknown",
      ramTotalGB: 0,
      diskFreeGB: 0,
      diskTotalGB: 0,
      gpuName: "Target GPU",
      gpuVendor: req.body?.gpuVendor === "nvidia" ? "nvidia" : "amd",
      isAdmin: true,
      internetConnected: true,
      directXVersion: "DirectX 12",
      powershellAvailable: true,
      scannedAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    const settings = {
      accentTheme: "blue",
      javaDistribution,
      createRestorePoint: req.body?.createRestorePoint !== false,
      verifySha256: true,
      requireAuthenticode: req.body?.requireAuthenticode !== false,
      autoRebootAllowed: false,
      offlineDirectory: "C:\\ProgramData\\RJSP-AIO\\offline",
      includeOptionalInFull: req.body?.includeOptionalInFull !== false
    };
    const { queue } = buildInstallQueue({
      mode,
      selectedIds,
      system,
      detectionMap: {},
      includeOptionalInFull: settings.includeOptionalInFull
    });
    const script = generatePowerShellScript({
      packages: queue,
      javaDistribution,
      settings,
      mode
    });
    res.json({ script, count: queue.length });
  });
  app.get("/api/scripts/scan", (_req, res) => {
    const scanPath = path.resolve(ROOT_DIR, "scripts", "scan-system.ps1");
    if (!fs.existsSync(scanPath)) {
      res.status(404).send("scan-system.ps1 not found");
      return;
    }
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.setHeader("Content-Disposition", 'attachment; filename="rjsp-aio-scan-system.ps1"');
    res.sendFile(scanPath);
  });
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(ROOT_DIR, "dist");
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      res.sendFile(path.resolve(distDir, "index.html"));
    });
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`RJSP AIO server listening on http://localhost:${PORT}`);
  });
}
createApp().catch((err) => {
  console.error("Failed to start RJSP AIO server:", err);
  process.exit(1);
});
