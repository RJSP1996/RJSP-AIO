import test from 'node:test';
import assert from 'node:assert/strict';
import { ALL_CATALOG_PACKAGES, RUNTIME_PACKAGES, SOFTWARE_PACKAGES } from './catalog';
import {
  buildInstallQueue,
  escapeHtml,
  formatReportHtml,
  formatReportText,
  generatePowerShellScript,
  isOfficialHttpsUrl,
  isPackageCompatible,
} from './rules';
import type { AppSettings, SystemInfo } from './types';

const baseWinX64: SystemInfo = {
  executionEnv: 'windows-native',
  osName: 'Windows 11 Pro',
  osPlatform: 'win32',
  osVersion: '10.0.22631',
  buildNumber: '22631',
  architecture: 'x64',
  hostname: 'WORKSTATION-01',
  cpuModel: 'AMD Ryzen 7',
  ramTotalGB: 32,
  diskFreeGB: 180,
  diskTotalGB: 512,
  gpuName: 'AMD Radeon RX 7800 XT',
  gpuVendor: 'amd',
  isAdmin: true,
  internetConnected: true,
  directXVersion: 'DirectX 12',
  powershellAvailable: true,
  scannedAt: '2026-12-28T00:00:00.000Z',
};

const defaultSettings: AppSettings = {
  accentTheme: 'blue',
  javaDistribution: 'temurin',
  createRestorePoint: true,
  verifySha256: true,
  requireAuthenticode: true,
  autoRebootAllowed: false,
  offlineDirectory: 'C:\\RJSP-Offline',
  includeOptionalInFull: true,
};

test('all catalog URLs use official HTTPS vendor domains', () => {
  for (const pkg of ALL_CATALOG_PACKAGES) {
    assert.equal(
      isOfficialHttpsUrl(pkg.officialUrl),
      true,
      `Package ${pkg.id} has disallowed or non-HTTPS URL: ${pkg.officialUrl}`
    );
  }
  assert.equal(isOfficialHttpsUrl('http://aka.ms/vs/17/release/vc_redist.x64.exe'), false);
  assert.equal(isOfficialHttpsUrl('https://evil-mirror.example.com/vcredist.exe'), false);
});

test('compatibility checks block ARM64 on x64 and gate NVIDIA PhysX on GPU vendor', () => {
  const arm64 = RUNTIME_PACKAGES.find((p) => p.id === 'vcpp-v14-arm64')!;
  const physx = RUNTIME_PACKAGES.find((p) => p.id === 'game-physx')!;
  const gfwl = RUNTIME_PACKAGES.find((p) => p.id === 'ms-gfwl')!;

  assert.equal(isPackageCompatible(arm64, baseWinX64).compatible, false);
  assert.equal(isPackageCompatible(physx, baseWinX64).compatible, false);
  assert.equal(isPackageCompatible(physx, { ...baseWinX64, gpuVendor: 'nvidia' }).compatible, true);
  assert.equal(isPackageCompatible(gfwl, baseWinX64).compatible, false);
});

test('express queue prevents duplicate VC++ v14 and .NET 4.x installs and orders categories properly', () => {
  const { queue, skipped } = buildInstallQueue({
    mode: 'express',
    selectedIds: [],
    system: baseWinX64,
    detectionMap: {},
  });

  const ids = queue.map((p) => p.id);
  assert.ok(ids.includes('vcpp-v14-x86'));
  assert.ok(ids.includes('vcpp-v14-x64'));
  assert.ok(!ids.includes('vcpp-v14-arm64'));
  assert.ok(!ids.includes('vcpp-2015-alias'));
  assert.ok(ids.includes('netfx-481'));
  assert.ok(!ids.includes('netfx-48'), 'netfx-48 should be superseded by netfx-481');
  assert.ok(skipped.some((s) => s.pkg.id === 'netfx-48'));

  // .NET Framework runs before Visual C++, which runs before DirectX
  assert.ok(ids.indexOf('netfx-35') < ids.indexOf('vcpp-v14-x64'));
  assert.ok(ids.indexOf('vcpp-v14-x64') < ids.indexOf('dx-june-2010'));
});

test('already installed packages are skipped in express mode but included in repair mode', () => {
  const express = buildInstallQueue({
    mode: 'express',
    selectedIds: [],
    system: baseWinX64,
    detectionMap: {
      'vcpp-v14-x64': { packageId: 'vcpp-v14-x64', status: 'Installed', installedVersion: '14.44' },
    },
  });
  assert.ok(!express.queue.some((p) => p.id === 'vcpp-v14-x64'));

  const repair = buildInstallQueue({
    mode: 'repair',
    selectedIds: ['vcpp-v14-x64'],
    system: baseWinX64,
    detectionMap: {
      'vcpp-v14-x64': { packageId: 'vcpp-v14-x64', status: 'Installed', installedVersion: '14.44' },
    },
  });
  assert.ok(repair.queue.some((p) => p.id === 'vcpp-v14-x64'));
});

test('HTML and TXT report formatters safely escape untrusted strings', () => {
  assert.equal(escapeHtml('<script>alert("x")</script>'), '&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;');
  const html = formatReportHtml({
    generatedAt: '2026-12-28T00:00:00Z',
    system: { ...baseWinX64, hostname: 'PC<1>' },
    mode: 'express',
    summary: { installed: 1, alreadyInstalled: 0, updated: 0, failed: 0, skipped: 0, rebootRequired: 1 },
    items: [{ packageId: 'x', name: '<b>Pkg</b>', version: '1.0', architecture: 'x64', outcome: 'Installed', rebootRequired: true }],
  });
  assert.ok(html.includes('PC&lt;1&gt;'));
  assert.ok(html.includes('&lt;b&gt;Pkg&lt;/b&gt;'));
  assert.ok(!html.includes('<b>Pkg</b>'));

  const txt = formatReportText({
    generatedAt: '2026-12-28T00:00:00Z',
    system: baseWinX64,
    mode: 'express',
    summary: { installed: 1, alreadyInstalled: 0, updated: 0, failed: 0, skipped: 0, rebootRequired: 0 },
    items: [{ packageId: 'x', name: 'VC++ v14', version: '14.44', architecture: 'x64', outcome: 'Installed' }],
  });
  assert.ok(txt.includes('VC++ v14'));
});

test('PowerShell script generator includes restore point, authenticode check, and official URLs', () => {
  const pkg = RUNTIME_PACKAGES.find((p) => p.id === 'vcpp-v14-x64')!;
  const script = generatePowerShellScript({
    packages: [pkg],
    javaDistribution: 'temurin',
    settings: defaultSettings,
    mode: 'express',
  });
  assert.ok(script.includes('#Requires -RunAsAdministrator'));
  assert.ok(script.includes('Checkpoint-Computer'));
  assert.ok(script.includes('Get-AuthenticodeSignature'));
  assert.ok(script.includes(pkg.officialUrl));
});

test('softwares catalog is excluded from express/full runtime modes but supports custom offline queuing and .img PowerShell mounting', () => {
  const express = buildInstallQueue({ mode: 'express', selectedIds: [], system: baseWinX64, detectionMap: {} });
  const full = buildInstallQueue({ mode: 'full', selectedIds: [], system: baseWinX64, detectionMap: {} });
  assert.ok(!express.queue.some((p) => p.category === 'softwares'));
  assert.ok(!full.queue.some((p) => p.category === 'softwares'));

  const m365 = SOFTWARE_PACKAGES.find((p) => p.id === 'm365-proplus-offline')!;
  const custom = buildInstallQueue({
    mode: 'custom',
    selectedIds: [m365.id, 'sw-7zip-x64'],
    system: baseWinX64,
    detectionMap: {},
  });
  assert.equal(custom.queue.length, 2);

  const script = generatePowerShellScript({
    packages: custom.queue,
    javaDistribution: 'temurin',
    settings: defaultSettings,
    mode: 'custom',
  });
  assert.ok(script.includes('Mount-DiskImage'));
  assert.ok(script.includes('Dismount-DiskImage'));
  assert.ok(script.includes(m365.officialUrl));
});

test('MSIX software packages generate Add-AppxPackage install command and skip pre-check signature rejection', () => {
  const teams = SOFTWARE_PACKAGES.find((p) => p.id === 'sw-teams-x64')!;
  const script = generatePowerShellScript({
    packages: [teams],
    javaDistribution: 'temurin',
    settings: defaultSettings,
    mode: 'custom',
  });
  assert.ok(script.includes('Add-AppxPackage -Path $Target'));
  assert.ok(script.includes("-notlike '*.msix'"));
  assert.ok(script.includes(teams.officialUrl));
});

test('Display Drivers tab includes AMD, Intel, and NVIDIA packages with safe referer and check_only handling', () => {
  const amd = SOFTWARE_PACKAGES.find((p) => p.id === 'drv-amd-adrenalin-26121')!;
  const intelPage = SOFTWARE_PACKAGES.find((p) => p.id === 'drv-intel-arc-irisxe')!;
  const nvidia = SOFTWARE_PACKAGES.find((p) => p.id === 'drv-nvidia-grd-62147')!;
  assert.equal(amd.softwareGroup, 'drivers');
  assert.equal(intelPage.softwareGroup, 'drivers');
  assert.equal(nvidia.softwareGroup, 'drivers');

  const script = generatePowerShellScript({
    packages: [amd, intelPage, nvidia],
    javaDistribution: 'temurin',
    settings: defaultSettings,
    mode: 'custom',
  });
  assert.ok(script.includes("-Headers @{ Referer = 'https://www.amd.com/' }"));
  assert.ok(script.includes(nvidia.officialUrl));
  assert.ok(script.includes('interactive vendor download page'));
  assert.ok(!script.includes(`-Uri '${intelPage.officialUrl}'`));
});
