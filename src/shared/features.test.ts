import test from 'node:test';
import assert from 'node:assert/strict';
import { ALL_CATALOG_PACKAGES, SOFTWARE_PACKAGES } from './catalog';
import {
  BUILT_IN_PRESETS,
  compareSemver,
  filterCatalogGlobally,
  getDriverMatchLevel,
  getRecommendedGpuDriverId,
  inferGpuVendor,
  parseManifestJson,
  parsePresetsJson,
  resolvePresetPackageIds,
} from './features';
import type { SystemInfo } from './types';

const winSystem = (gpuVendor: SystemInfo['gpuVendor'], gpuName: string): SystemInfo => ({
  executionEnv: 'windows-native',
  osName: 'Windows 11 Pro',
  osPlatform: 'win32',
  osVersion: '10.0.22631',
  buildNumber: '22631',
  architecture: 'x64',
  hostname: 'TEST-PC',
  cpuModel: 'Test CPU',
  ramTotalGB: 16,
  diskFreeGB: 100,
  diskTotalGB: 500,
  gpuName,
  gpuVendor,
  isAdmin: true,
  internetConnected: true,
  directXVersion: 'DirectX 12',
  powershellAvailable: true,
  scannedAt: '2027-01-01T00:00:00.000Z',
});

test('all built-in presets reference valid catalog package IDs', () => {
  const validIds = new Set(ALL_CATALOG_PACKAGES.map((p) => p.id));
  assert.ok(BUILT_IN_PRESETS.length >= 4);
  for (const preset of BUILT_IN_PRESETS) {
    assert.ok(preset.packageIds.length > 0, `Preset ${preset.id} should not be empty`);
    for (const id of preset.packageIds) {
      assert.ok(validIds.has(id), `Preset ${preset.id} references unknown package ${id}`);
    }
  }
});

test('resolvePresetPackageIds appends recommended GPU driver when enabled', () => {
  const gaming = BUILT_IN_PRESETS.find((p) => p.id === 'preset-gaming')!;
  const resolved = resolvePresetPackageIds(gaming, winSystem('nvidia', 'NVIDIA GeForce RTX 4070'));
  assert.ok(resolved.includes('drv-nvidia-grd-62147'));
});

test('GPU vendor inference and driver matching highlights correct packages', () => {
  assert.equal(inferGpuVendor('unknown', 'NVIDIA GeForce RTX 3080'), 'nvidia');
  assert.equal(inferGpuVendor('unknown', 'AMD Radeon RX 7800 XT'), 'amd');
  assert.equal(inferGpuVendor('unknown', 'Intel(R) Arc(TM) A770'), 'intel');
  assert.equal(inferGpuVendor('virtual', 'Microsoft Basic Display Adapter'), null);

  const amdMain = SOFTWARE_PACKAGES.find((p) => p.id === 'drv-amd-adrenalin-26121')!;
  const amdLegacy = SOFTWARE_PACKAGES.find((p) => p.id === 'drv-amd-vega-polaris-2611')!;
  const nvMain = SOFTWARE_PACKAGES.find((p) => p.id === 'drv-nvidia-grd-62147')!;
  assert.equal(getDriverMatchLevel(amdMain, 'amd', 'Radeon RX 7900 XTX'), 'primary');
  assert.equal(getDriverMatchLevel(amdLegacy, 'amd', 'Radeon RX 580'), 'primary');
  assert.equal(getDriverMatchLevel(nvMain, 'amd', 'Radeon RX 7900 XTX'), null);
  assert.equal(getRecommendedGpuDriverId('nvidia', 'GeForce RTX 4090'), 'drv-nvidia-grd-62147');
});

test('compareSemver compares release versions accurately', () => {
  assert.equal(compareSemver('1.0.7', 'v1.0.8'), -1);
  assert.equal(compareSemver('1.0.8', '1.0.8'), 0);
  assert.equal(compareSemver('2.0.0', '1.9.9'), 1);
  assert.equal(compareSemver('1.0.8-beta', '1.0.8'), -1);
});

test('filterCatalogGlobally finds both runtimes and softwares across categories', () => {
  const results = filterCatalogGlobally('microsoft 365');
  assert.ok(results.some((r) => r.pkg.id === 'm365-proplus-offline' && r.section === 'softwares'));
  const vc = filterCatalogGlobally('v14 x64');
  assert.ok(vc.some((r) => r.pkg.id === 'vcpp-v14-x64' && r.section === 'vcpp'));
});

test('parseManifestJson validates structure and blocks untrusted URLs', () => {
  const ok = parseManifestJson(
    JSON.stringify({
      schemaVersion: 1,
      packages: [
        {
          packageId: 'vcpp-v14-x64',
          name: 'VC++ v14',
          version: '14.44',
          architecture: 'x64',
          fileName: '../vc_redist.x64.exe',
          sizeBytes: 1000,
          sha256: 'ABCDEF',
          officialUrl: 'https://aka.ms/vs/17/release/vc_redist.x64.exe',
          silentArgs: ['/install', '/quiet'],
          installType: 'exe',
        },
      ],
    })
  );
  assert.equal(ok.ok, true);
  if (ok.ok) {
    assert.equal(ok.manifest.packages[0].fileName, 'vc_redist.x64.exe');
    assert.equal(ok.manifest.packages[0].sha256, 'abcdef');
    assert.equal(ok.manifest.packages[0].verified, false);
  }

  const badUrl = parseManifestJson(
    JSON.stringify({
      packages: [
        {
          packageId: 'x',
          fileName: 'x.exe',
          sha256: 'abc',
          officialUrl: 'https://evil.example.com/x.exe',
        },
      ],
    })
  );
  assert.equal(badUrl.ok, false);
});

test('parsePresetsJson accepts valid custom presets and filters unknown IDs', () => {
  const res = parsePresetsJson(
    JSON.stringify([{ name: 'Lab PC', description: 'My bundle', packageIds: ['sw-7zip-x64', 'does-not-exist'] }])
  );
  assert.equal(res.ok, true);
  if (res.ok) {
    assert.equal(res.presets[0].name, 'Lab PC');
    assert.deepEqual(res.presets[0].packageIds, ['sw-7zip-x64']);
  }
  assert.equal(parsePresetsJson('not json').ok, false);
});
