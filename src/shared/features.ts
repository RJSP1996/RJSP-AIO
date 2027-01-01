import { ALL_CATALOG_PACKAGES, SOFTWARE_GROUPS, getCategoryMeta } from './catalog';
import { isOfficialHttpsUrl } from './rules';
import type {
  InstallPreset,
  NavSection,
  OfflineManifest,
  OfflineManifestEntry,
  RuntimePackage,
  SystemInfo,
} from './types';

export const BUILT_IN_PRESETS: InstallPreset[] = [
  {
    id: 'preset-essentials',
    name: 'Fresh Windows Essentials',
    description: 'Core VC++ v14, .NET 4.8.1 & 8 Desktop, DirectX, WebView2, 7-Zip, SumatraPDF, Chrome, and VLC.',
    builtIn: true,
    packageIds: [
      'netfx-481',
      'vcpp-v14-x86',
      'vcpp-v14-x64',
      'dotnet-8-desktop-x64',
      'dx-june-2010',
      'ms-webview2',
      'sw-chrome-x64',
      'sw-7zip-x64',
      'sw-sumatrapdf-x64',
      'sw-vlc-x64',
    ],
  },
  {
    id: 'preset-gaming',
    name: 'Fresh Gaming PC',
    description: 'All gaming runtimes (VC++ v14, DirectX, OpenAL, Vulkan), Discord, OBS, ShareX, Chrome, 7-Zip, and your detected GPU driver.',
    builtIn: true,
    includeMatchingGpuDriver: true,
    packageIds: [
      'netfx-35',
      'netfx-481',
      'vcpp-2013-x86',
      'vcpp-2013-x64',
      'vcpp-v14-x86',
      'vcpp-v14-x64',
      'dotnet-8-desktop-x64',
      'dx-june-2010',
      'ms-webview2',
      'ms-xna-40',
      'game-openal',
      'game-vulkan',
      'sw-chrome-x64',
      'sw-7zip-x64',
      'sw-discord-x64',
      'sw-obs-x64',
      'sw-sharex-x64',
      'sw-vlc-x64',
    ],
  },
  {
    id: 'preset-office',
    name: 'Office Workstation',
    description: 'Productivity suite with Microsoft 365 ProPlus offline, Edge Enterprise, PDF24, Everything, 7-Zip, Zoom, and Thunderbird.',
    builtIn: true,
    packageIds: [
      'netfx-481',
      'vcpp-v14-x86',
      'vcpp-v14-x64',
      'ms-webview2',
      'm365-proplus-offline',
      'sw-edge-enterprise-x64',
      'sw-7zip-x64',
      'sw-pdf24-x64',
      'sw-everything-x64',
      'sw-zoom-x64',
      'sw-thunderbird-x64',
    ],
  },
  {
    id: 'preset-developer',
    name: 'Developer Rig',
    description: 'VC++ v14, .NET 8 SDK, Java 21, VS Code, Git, Node.js LTS, Python 3.13, PowerToys, Notepad++, DBeaver, and 7-Zip.',
    builtIn: true,
    packageIds: [
      'netfx-481',
      'vcpp-v14-x86',
      'vcpp-v14-x64',
      'dotnet-8-desktop-x64',
      'dotnet-8-sdk-x64',
      'java-21-x64',
      'ms-webview2',
      'sw-7zip-x64',
      'sw-everything-x64',
      'sw-powertoys-x64',
      'sw-notepadpp-x64',
      'sw-vscode-x64',
      'sw-git-x64',
      'sw-nodejs-lts-x64',
      'sw-python-313-x64',
      'sw-dbeaver-x64',
    ],
  },
];

const PACKAGE_BY_ID = new Map<string, RuntimePackage>(ALL_CATALOG_PACKAGES.map((p) => [p.id, p]));

export type DriverVendor = 'amd' | 'intel' | 'nvidia';

export function detectDriverVendor(pkg: RuntimePackage): DriverVendor | null {
  if (pkg.softwareGroup !== 'drivers') return null;
  if (pkg.id.startsWith('drv-amd-')) return 'amd';
  if (pkg.id.startsWith('drv-intel-')) return 'intel';
  if (pkg.id.startsWith('drv-nvidia-')) return 'nvidia';
  const v = pkg.vendor.toLowerCase();
  if (v.includes('amd')) return 'amd';
  if (v.includes('intel')) return 'intel';
  if (v.includes('nvidia')) return 'nvidia';
  return null;
}

export function inferGpuVendor(gpuVendor?: SystemInfo['gpuVendor'], gpuName?: string): DriverVendor | null {
  if (gpuVendor === 'amd' || gpuVendor === 'intel' || gpuVendor === 'nvidia') {
    return gpuVendor;
  }
  const n = (gpuName || '').toLowerCase();
  if (n.includes('nvidia') || n.includes('geforce') || n.includes('rtx') || n.includes('gtx') || n.includes('quadro')) {
    return 'nvidia';
  }
  if (n.includes('amd') || n.includes('radeon') || n.includes('rx ') || n.includes('vega') || n.includes('polaris')) {
    return 'amd';
  }
  if (n.includes('intel') || n.includes('arc ') || n.includes('iris') || n.includes('uhd graphics') || n.includes('hd graphics')) {
    return 'intel';
  }
  return null;
}

export function getDriverMatchLevel(
  pkg: RuntimePackage,
  gpuVendor?: SystemInfo['gpuVendor'],
  gpuName?: string
): 'primary' | 'secondary' | null {
  const pkgVendor = detectDriverVendor(pkg);
  const sysVendor = inferGpuVendor(gpuVendor, gpuName);
  if (!pkgVendor || !sysVendor || pkgVendor !== sysVendor) return null;

  const name = (gpuName || '').toLowerCase();
  if (sysVendor === 'nvidia') {
    const isLegacy = /gt\s*(6|7|8|9|10)\d\d|gtx\s*(7|8|9|10)\d\d|pascal|maxwell|volta/.test(name);
    if (isLegacy && pkg.id === 'drv-nvidia-legacy-58278') return 'primary';
    if (!isLegacy && pkg.id === 'drv-nvidia-grd-62147') return 'primary';
    return 'secondary';
  }
  if (sysVendor === 'amd') {
    const isLegacy = /rx\s*(4|5)\d\d|vega|polaris|radeon vii/.test(name);
    if (isLegacy && pkg.id === 'drv-amd-vega-polaris-2611') return 'primary';
    if (!isLegacy && pkg.id === 'drv-amd-adrenalin-26121') return 'primary';
    return 'secondary';
  }
  if (sysVendor === 'intel') {
    if ((name.includes('arc') || name.includes('iris')) && pkg.id === 'drv-intel-arc-irisxe') return 'primary';
    if (/(uhd|hd)\s*graphics\s*(6|5)\d\d/.test(name) && pkg.id === 'drv-intel-7-10gen') return 'primary';
    if ((name.includes('uhd 7') || name.includes('uhd 6')) && pkg.id === 'drv-intel-11-14gen') return 'primary';
    if (pkg.id === 'drv-intel-arc-irisxe') return 'primary';
    return 'secondary';
  }
  return 'secondary';
}

export function getRecommendedGpuDriverId(
  gpuVendor?: SystemInfo['gpuVendor'],
  gpuName?: string
): string | null {
  const drivers = ALL_CATALOG_PACKAGES.filter((p) => p.softwareGroup === 'drivers');
  const primary = drivers.find((p) => getDriverMatchLevel(p, gpuVendor, gpuName) === 'primary');
  if (primary) return primary.id;
  const secondary = drivers.find(
    (p) => getDriverMatchLevel(p, gpuVendor, gpuName) === 'secondary' && p.installType !== 'check_only'
  );
  return secondary?.id ?? null;
}

export function resolvePresetPackageIds(
  preset: InstallPreset,
  system: SystemInfo | null
): string[] {
  const valid = new Set<string>();
  for (const id of preset.packageIds) {
    if (PACKAGE_BY_ID.has(id)) valid.add(id);
  }
  if (preset.includeMatchingGpuDriver && system) {
    const recDriver = getRecommendedGpuDriverId(system.gpuVendor, system.gpuName);
    if (recDriver) valid.add(recDriver);
  }
  return Array.from(valid);
}

export function compareSemver(current: string, candidate: string): number {
  const parse = (raw: string) => {
    const cleaned = raw.trim().replace(/^v/i, '');
    const [core, pre = ''] = cleaned.split('-', 2);
    const nums = core.split('.').map((n) => {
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

export interface GlobalSearchResult {
  pkg: RuntimePackage;
  section: NavSection;
  sectionLabel: string;
}

const SOFTWARE_GROUP_LABELS = new Map<string, string>(SOFTWARE_GROUPS.map((g) => [g.id, g.label]));

export function getPackageSectionLabel(pkg: RuntimePackage): string {
  if (pkg.category === 'softwares') {
    const g = pkg.softwareGroup ? SOFTWARE_GROUP_LABELS.get(pkg.softwareGroup) : undefined;
    return g ? `Softwares · ${g}` : 'Softwares';
  }
  return getCategoryMeta(pkg.category).shortTitle;
}

export function filterCatalogGlobally(query: string, limit = 40): GlobalSearchResult[] {
  const tokens = query
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);

  const results: GlobalSearchResult[] = [];
  for (const pkg of ALL_CATALOG_PACKAGES) {
    const sectionLabel = getPackageSectionLabel(pkg);
    if (tokens.length > 0) {
      const hay = `${pkg.name} ${pkg.vendor} ${pkg.version} ${pkg.id} ${pkg.fileName} ${pkg.description} ${sectionLabel} ${pkg.architecture}`.toLowerCase();
      if (!tokens.every((t) => hay.includes(t))) continue;
    }
    results.push({
      pkg,
      section: pkg.category === 'softwares' ? 'softwares' : pkg.category,
      sectionLabel,
    });
    if (results.length >= limit) break;
  }
  return results;
}

export function parseManifestJson(raw: string): { ok: true; manifest: OfflineManifest } | { ok: false; error: string } {
  try {
    const parsed = JSON.parse(raw) as Partial<OfflineManifest>;
    if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.packages)) {
      return { ok: false, error: 'Manifest JSON must contain a "packages" array.' };
    }
    const entries: OfflineManifestEntry[] = [];
    for (const item of parsed.packages) {
      if (!item || typeof item !== 'object') continue;
      if (typeof item.packageId !== 'string' || typeof item.fileName !== 'string' || typeof item.sha256 !== 'string') {
        return { ok: false, error: 'Each manifest entry requires packageId, fileName, and sha256 strings.' };
      }
      if (typeof item.officialUrl === 'string' && item.officialUrl && !isOfficialHttpsUrl(item.officialUrl)) {
        return { ok: false, error: `Blocked non-official URL in manifest for "${item.packageId}".` };
      }
      entries.push({
        packageId: item.packageId,
        name: typeof item.name === 'string' ? item.name : item.packageId,
        version: typeof item.version === 'string' ? item.version : 'Unknown',
        architecture:
          item.architecture === 'x86' || item.architecture === 'x64' || item.architecture === 'arm64'
            ? item.architecture
            : 'any',
        fileName: item.fileName.split(/[/\\]/).filter(Boolean).pop() || item.packageId,
        sizeBytes: typeof item.sizeBytes === 'number' && item.sizeBytes >= 0 ? item.sizeBytes : 0,
        sha256: item.sha256.trim().toLowerCase(),
        officialUrl: typeof item.officialUrl === 'string' ? item.officialUrl : '',
        silentArgs: Array.isArray(item.silentArgs) ? item.silentArgs.filter((a): a is string => typeof a === 'string') : [],
        installType:
          item.installType === 'exe' ||
          item.installType === 'msi' ||
          item.installType === 'img' ||
          item.installType === 'dism' ||
          item.installType === 'check_only' ||
          item.installType === 'retired'
            ? item.installType
            : 'exe',
        verified: false,
        downloadedAt: typeof item.downloadedAt === 'string' ? item.downloadedAt : new Date().toISOString(),
      });
    }
    return {
      ok: true,
      manifest: {
        schemaVersion: typeof parsed.schemaVersion === 'number' ? parsed.schemaVersion : 1,
        appName: 'RJSP AIO',
        appVersion: typeof parsed.appVersion === 'string' ? parsed.appVersion : '1.0.8',
        createdAt: typeof parsed.createdAt === 'string' ? parsed.createdAt : new Date().toISOString(),
        directory: typeof parsed.directory === 'string' ? parsed.directory : '',
        packages: entries,
      },
    };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Invalid JSON file.' };
  }
}

export function parsePresetsJson(raw: string): { ok: true; presets: InstallPreset[] } | { ok: false; error: string } {
  try {
    const parsed = JSON.parse(raw) as unknown;
    const list = Array.isArray(parsed)
      ? parsed
      : parsed && typeof parsed === 'object' && Array.isArray((parsed as { presets?: unknown[] }).presets)
      ? (parsed as { presets: unknown[] }).presets
      : parsed && typeof parsed === 'object' && 'packageIds' in parsed
      ? [parsed]
      : null;
    if (!list) {
      return { ok: false, error: 'Expected a preset object or array of presets containing packageIds.' };
    }
    const clean: InstallPreset[] = [];
    for (const item of list) {
      if (!item || typeof item !== 'object') continue;
      const p = item as Partial<InstallPreset>;
      if (typeof p.name !== 'string' || !p.name.trim() || !Array.isArray(p.packageIds)) continue;
      const validIds = p.packageIds.filter((id): id is string => typeof id === 'string' && PACKAGE_BY_ID.has(id));
      if (validIds.length === 0) continue;
      clean.push({
        id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: p.name.trim().slice(0, 64),
        description: typeof p.description === 'string' ? p.description.trim().slice(0, 180) : `${validIds.length} saved packages`,
        builtIn: false,
        packageIds: Array.from(new Set(validIds)),
        includeMatchingGpuDriver: Boolean(p.includeMatchingGpuDriver),
        createdAt: new Date().toISOString(),
      });
    }
    if (clean.length === 0) {
      return { ok: false, error: 'No valid presets with known catalog package IDs were found.' };
    }
    return { ok: true, presets: clean };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Invalid JSON file.' };
  }
}
