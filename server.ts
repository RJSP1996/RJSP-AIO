import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { type Request, type Response } from 'express';
import { ALL_CATALOG_PACKAGES, RUNTIME_PACKAGES, resolvePackageUrl } from './src/shared/catalog.ts';
import {
  buildInstallQueue,
  generatePowerShellScript,
  isOfficialHttpsUrl,
} from './src/shared/rules.ts';
import { compareSemver, parseManifestJson } from './src/shared/features.ts';
import type {
  AppSettings,
  AppUpdateInfo,
  BuildKitFileInfo,
  InstallMode,
  JavaDistribution,
  OfflineManifest,
  OfflineManifestEntry,
  SystemInfo,
  UrlProbeResult,
} from './src/shared/types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = __dirname;
const APP_VERSION: string = (() => {
  try {
    const pkg = JSON.parse(fs.readFileSync(path.resolve(ROOT_DIR, 'package.json'), 'utf8')) as { version?: string };
    return pkg.version || '1.0.8';
  } catch {
    return '1.0.8';
  }
})();
const OFFLINE_BASE_DIR = path.resolve(ROOT_DIR, 'offline-cache');
const MANIFEST_PATH = path.resolve(OFFLINE_BASE_DIR, 'offline-manifest.json');
const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

fs.mkdirSync(OFFLINE_BASE_DIR, { recursive: true });

function safeOfflinePath(fileName: string): string | null {
  const baseName = path.basename(fileName);
  if (!baseName || baseName === '.' || baseName === '..') return null;
  const resolved = path.resolve(OFFLINE_BASE_DIR, baseName);
  if (!resolved.startsWith(OFFLINE_BASE_DIR + path.sep)) return null;
  return resolved;
}

function getHostDiskStats(): { freeGB: number; totalGB: number } {
  try {
    const stat = fs.statfsSync(ROOT_DIR);
    const totalBytes = Number(stat.bsize) * Number(stat.blocks);
    const freeBytes = Number(stat.bsize) * Number(stat.bavail);
    return {
      totalGB: Math.round((totalBytes / 1024 ** 3) * 10) / 10,
      freeGB: Math.round((freeBytes / 1024 ** 3) * 10) / 10,
    };
  } catch {
    return { freeGB: 0, totalGB: 0 };
  }
}

async function checkInternetConnectivity(): Promise<boolean> {
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 3000);
    const res = await fetch('https://aka.ms/vs/17/release/vc_redist.x64.exe', {
      method: 'HEAD',
      redirect: 'manual',
      signal: ctrl.signal,
    });
    clearTimeout(timer);
    return res.status > 0;
  } catch {
    return false;
  }
}

function normalizeArch(): SystemInfo['architecture'] {
  if (process.arch === 'x64') return 'x64';
  if (process.arch === 'ia32') return 'x86';
  if (process.arch === 'arm64') return 'arm64';
  return 'unknown';
}

function readManifest(): OfflineManifest {
  if (fs.existsSync(MANIFEST_PATH)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8')) as OfflineManifest;
      if (Array.isArray(parsed.packages)) {
        return parsed;
      }
    } catch {
      // Fall through to clean manifest
    }
  }
  return {
    schemaVersion: 1,
    appName: 'RJSP AIO',
    appVersion: APP_VERSION,
    createdAt: new Date().toISOString(),
    directory: OFFLINE_BASE_DIR,
    packages: [],
  };
}

function writeManifest(manifest: OfflineManifest): void {
  fs.mkdirSync(OFFLINE_BASE_DIR, { recursive: true });
  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2), 'utf8');
}

async function computeFileSha256(filePath: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const hash = crypto.createHash('sha256');
    const stream = fs.createReadStream(filePath);
    stream.on('error', reject);
    stream.on('data', (chunk) => hash.update(chunk));
    stream.on('end', () => resolve(hash.digest('hex')));
  });
}

function getVendorHeaders(url: string): Record<string, string> {
  const headers: Record<string, string> = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 RJSP-AIO/1.0',
    'Accept': '*/*',
  };
  try {
    if (new URL(url).hostname === 'drivers.amd.com') {
      headers.Referer = 'https://www.amd.com/';
    }
  } catch {
    // Ignore malformed URL; isOfficialHttpsUrl validates below
  }
  return headers;
}

async function fetchOfficialHead(url: string): Promise<UrlProbeResult & { internalUrl: string }> {
  const checkedAt = new Date().toISOString();
  if (!isOfficialHttpsUrl(url)) {
    return {
      packageId: '',
      url,
      internalUrl: url,
      reachable: false,
      error: 'Blocked non-HTTPS or non-official vendor domain.',
      checkedAt,
    };
  }
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 8000);
  try {
    const res = await fetch(url, {
      method: 'HEAD',
      redirect: 'follow',
      signal: ctrl.signal,
      headers: getVendorHeaders(url),
    });
    clearTimeout(timer);
    const len = res.headers.get('content-length');
    const finalUrl = res.url || url;
    const isBlockedRedirect = finalUrl.includes('Download-Incomplete');
    return {
      packageId: '',
      url,
      internalUrl: finalUrl,
      reachable: !isBlockedRedirect && (res.ok || res.status === 405 || res.status === 403),
      statusCode: res.status,
      finalUrl,
      contentLength: len ? Number.parseInt(len, 10) : undefined,
      contentType: res.headers.get('content-type') ?? undefined,
      error: isBlockedRedirect ? 'Vendor CDN rejected redirect (missing referer).' : undefined,
      checkedAt,
    };
  } catch (err) {
    clearTimeout(timer);
    return {
      packageId: '',
      url,
      internalUrl: url,
      reachable: false,
      error: err instanceof Error ? err.message : 'Network error',
      checkedAt,
    };
  }
}

const VALID_JAVA_DISTROS: ReadonlySet<string> = new Set(['temurin', 'microsoft', 'corretto', 'zulu']);
function parseJavaDistro(input: unknown): JavaDistribution {
  if (typeof input === 'string' && VALID_JAVA_DISTROS.has(input)) {
    return input as JavaDistribution;
  }
  return 'temurin';
}

const VALID_MODES: ReadonlySet<string> = new Set(['express', 'full', 'custom', 'repair', 'offline']);
function parseMode(input: unknown): InstallMode {
  if (typeof input === 'string' && VALID_MODES.has(input)) {
    return input as InstallMode;
  }
  return 'custom';
}

const BUILD_KIT_DIR = path.resolve(ROOT_DIR, 'dist-kit');
const BUILD_KIT_ZIP_NAME = `RJSP-AIO-BuildKit-${APP_VERSION}.zip`;
const BUILD_KIT_ZIP_PATH = path.resolve(BUILD_KIT_DIR, BUILD_KIT_ZIP_NAME);

const BUILD_KIT_PATHS: Array<{ path: string; role: string }> = [
  { path: 'electron/main.ts', role: 'Native Electron main process (installer + portable mode, PowerShell engine)' },
  { path: 'electron/preload.ts', role: 'Secure contextBridge API exposed to shared React UI' },
  { path: 'electron/tsconfig.electron.json', role: 'TypeScript config compiling Electron main/preload' },
  { path: 'electron-builder.yml', role: 'NSIS installer (.exe) + Portable (.exe) + icons + UAC config' },
  { path: 'build/icon.ico', role: 'Multi-resolution Windows ICO (16–256px, transparent corners)' },
  { path: 'build/icon.png', role: 'Master 512×512 PNG application icon' },
  { path: 'build/installer.nsh', role: 'Custom NSIS hooks (preserve data, refresh shell icon cache)' },
  { path: 'scripts/build-windows.ps1', role: 'Unified Windows builder (-Target all | installer | portable | dir)' },
  { path: 'scripts/build-all.bat', role: 'One-click launcher: Installer + Portable + SHA256SUMS.txt' },
  { path: 'scripts/build-installer.bat', role: 'One-click launcher: Windows Installer (.exe) only' },
  { path: 'scripts/build-portable.bat', role: 'One-click launcher: Portable executable (.exe) only' },
  { path: 'scripts/create-build-kit.ps1', role: 'Re-exports self-contained Build Kit .zip archive' },
  { path: 'scripts/scan-system.ps1', role: 'Standalone Windows detector exporting JSON for preview import' },
  { path: 'scripts/check-dependencies.ps1', role: 'Pre-build toolchain & asset validator' },
  { path: 'WINDOWS_BUILD_KIT.md', role: 'Installer, Portable, and clean-VM validation guide' },
];

async function createApp() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, app: 'RJSP AIO', author: 'RJSP (Rodney Jan S. Parian)' });
  });

  app.get('/api/system/info', async (_req: Request, res: Response) => {
    const disk = getHostDiskStats();
    const cpus = os.cpus();
    const isWindows = process.platform === 'win32';
    const internetConnected = await checkInternetConnectivity();

    const info: SystemInfo = {
      executionEnv: isWindows ? 'windows-native' : 'web-preview',
      osName: isWindows
        ? `Windows (${os.release()})`
        : `Web Preview Host (${os.type()} ${os.release()})`,
      osPlatform: process.platform,
      osVersion: os.release(),
      buildNumber: os.release().split('.').pop() || '0',
      architecture: normalizeArch(),
      hostname: os.hostname(),
      cpuModel: (() => {
        const raw = cpus[0]?.model?.trim();
        if (!raw || raw.toLowerCase() === 'unknown') {
          return isWindows ? 'x64 Processor' : `${cpus.length || 1}-vCPU Preview Container`;
        }
        return raw;
      })(),
      ramTotalGB: Math.round((os.totalmem() / 1024 ** 3) * 10) / 10,
      diskFreeGB: disk.freeGB,
      diskTotalGB: disk.totalGB,
      gpuName: isWindows ? 'Pending native WMI query' : 'Browser preview sandbox (GPU scan runs on Windows)',
      gpuVendor: 'unknown',
      isAdmin: isWindows ? false : typeof process.getuid === 'function' ? process.getuid() === 0 : false,
      internetConnected,
      directXVersion: isWindows ? 'Pending dxdiag check' : 'Requires Windows 10/11',
      powershellAvailable: isWindows,
      scannedAt: new Date().toISOString(),
    };

    res.json({ system: info });
  });

  app.post('/api/catalog/verify', async (req: Request, res: Response) => {
    const rawIds = Array.isArray(req.body?.packageIds) ? req.body.packageIds : [];
    const javaDistribution = parseJavaDistro(req.body?.javaDistribution);
    const ids = rawIds.filter((id: unknown): id is string => typeof id === 'string').slice(0, 40);

    const targets = ids.length > 0
      ? ALL_CATALOG_PACKAGES.filter((p) => ids.includes(p.id))
      : RUNTIME_PACKAGES.filter((p) => p.recommendedExpress);

    const results: UrlProbeResult[] = [];
    for (const pkg of targets) {
      if (pkg.installType === 'check_only' || pkg.installType === 'retired') {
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
        checkedAt: probed.checkedAt,
      });
    }

    res.json({ results });
  });

  app.get('/api/offline/status', (_req: Request, res: Response) => {
    const manifest = readManifest();
    const enriched = manifest.packages.map((entry) => {
      const target = safeOfflinePath(entry.fileName);
      const exists = Boolean(target && fs.existsSync(target));
      return {
        ...entry,
        verified: entry.verified && exists,
      };
    });
    res.json({
      directory: OFFLINE_BASE_DIR,
      manifest: { ...manifest, packages: enriched },
    });
  });

  app.post('/api/offline/stage', async (req: Request, res: Response) => {
    const rawIds = Array.isArray(req.body?.packageIds) ? req.body.packageIds : [];
    const javaDistribution = parseJavaDistro(req.body?.javaDistribution);
    const ids = rawIds.filter((id: unknown): id is string => typeof id === 'string').slice(0, 8);
    if (ids.length === 0) {
      res.status(400).json({ ok: false, error: 'Select at least one package to stage offline.' });
      return;
    }

    const manifest = readManifest();
    const staged: OfflineManifestEntry[] = [];
    const errors: Array<{ packageId: string; error: string }> = [];

    for (const id of ids) {
      const pkg = ALL_CATALOG_PACKAGES.find((p) => p.id === id);
      if (!pkg) {
        errors.push({ packageId: id, error: 'Unknown package ID.' });
        continue;
      }
      if (pkg.installType === 'dism' || pkg.installType === 'check_only' || pkg.installType === 'retired') {
        errors.push({ packageId: id, error: 'Feature/verification entry has no downloadable installer binary.' });
        continue;
      }
      const url = resolvePackageUrl(pkg, javaDistribution);
      if (!isOfficialHttpsUrl(url)) {
        errors.push({ packageId: id, error: 'Official vendor HTTPS URL validation failed.' });
        continue;
      }
      const target = safeOfflinePath(pkg.fileName);
      if (!target) {
        errors.push({ packageId: id, error: 'Invalid target filename.' });
        continue;
      }

      const tempTarget = `${target}.part`;
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 30000);
      try {
        const response = await fetch(url, {
          method: 'GET',
          redirect: 'follow',
          signal: ctrl.signal,
          headers: getVendorHeaders(url),
        });
        clearTimeout(timer);
        if (!response.ok || !response.body) {
          throw new Error(`HTTP ${response.status} from official vendor.`);
        }

        const MAX_BYTES = 120 * 1024 * 1024;
        const hash = crypto.createHash('sha256');
        const out = fs.createWriteStream(tempTarget);
        const reader = response.body.getReader();
        let totalBytes = 0;

        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            totalBytes += value.byteLength;
            if (totalBytes > MAX_BYTES) {
              throw new Error('File exceeds 120 MB preview staging limit; download directly via the Windows app.');
            }
            hash.update(value);
            if (!out.write(value)) {
              await new Promise<void>((resolve) => out.once('drain', resolve));
            }
          }
          await new Promise<void>((resolve, reject) => {
            out.end((err?: Error | null) => (err ? reject(err) : resolve()));
          });
        } catch (streamErr) {
          out.destroy();
          if (fs.existsSync(tempTarget)) fs.unlinkSync(tempTarget);
          throw streamErr;
        }

        fs.renameSync(tempTarget, target);
        const sha256 = hash.digest('hex');

        const entry: OfflineManifestEntry = {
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
          downloadedAt: new Date().toISOString(),
        };

        manifest.packages = manifest.packages.filter((m) => m.packageId !== pkg.id);
        manifest.packages.push(entry);
        manifest.createdAt = new Date().toISOString();
        writeManifest(manifest);
        staged.push(entry);
      } catch (err) {
        clearTimeout(timer);
        if (fs.existsSync(tempTarget)) fs.unlinkSync(tempTarget);
        errors.push({
          packageId: id,
          error: err instanceof Error ? err.message : 'Download failed.',
        });
      }
    }

    res.json({ ok: errors.length === 0 || staged.length > 0, staged, errors, manifest });
  });

  app.post('/api/offline/verify', async (_req: Request, res: Response) => {
    const manifest = readManifest();
    const missing: string[] = [];
    const corrupted: string[] = [];
    const valid: string[] = [];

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

  app.delete('/api/offline/package/:packageId', (req: Request, res: Response) => {
    const pkgId = String(req.params.packageId || '');
    const manifest = readManifest();
    const entry = manifest.packages.find((m) => m.packageId === pkgId);
    if (!entry) {
      res.status(404).json({ ok: false, error: 'Package not found in offline cache.' });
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

  app.get('/api/offline/manifest/download', (_req: Request, res: Response) => {
    const manifest = readManifest();
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="rjsp-aio-offline-manifest.json"');
    res.send(JSON.stringify(manifest, null, 2));
  });

  app.post('/api/offline/manifest/import', (req: Request, res: Response) => {
    const raw = typeof req.body?.raw === 'string' ? req.body.raw : JSON.stringify(req.body?.manifest ?? '');
    const parsed = parseManifestJson(raw);
    if (!parsed.ok) {
      res.status(400).json({ ok: false, error: parsed.error });
      return;
    }
    const current = readManifest();
    const mergedMap = new Map<string, OfflineManifestEntry>();
    for (const entry of current.packages) mergedMap.set(entry.packageId, entry);
    for (const entry of parsed.manifest.packages) {
      const target = safeOfflinePath(entry.fileName);
      const exists = Boolean(target && fs.existsSync(target));
      mergedMap.set(entry.packageId, {
        ...entry,
        verified: exists ? (mergedMap.get(entry.packageId)?.verified ?? false) : false,
      });
    }
    const nextManifest: OfflineManifest = {
      schemaVersion: 1,
      appName: 'RJSP AIO',
      appVersion: APP_VERSION,
      createdAt: new Date().toISOString(),
      directory: OFFLINE_BASE_DIR,
      packages: Array.from(mergedMap.values()),
    };
    writeManifest(nextManifest);
    res.json({ ok: true, importedCount: parsed.manifest.packages.length, manifest: nextManifest });
  });

  app.get('/api/updates/check', async (_req: Request, res: Response) => {
    const checkedAt = new Date().toISOString();
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 7000);
    try {
      const ghRes = await fetch('https://api.github.com/repos/RJSP1996/RJSP-AIO/releases/latest', {
        headers: {
          Accept: 'application/vnd.github+json',
          'User-Agent': `RJSP-AIO/${APP_VERSION}`,
        },
        signal: ctrl.signal,
      });
      clearTimeout(timer);
      if (ghRes.status === 404) {
        const info: AppUpdateInfo = {
          currentVersion: APP_VERSION,
          latestVersion: APP_VERSION,
          updateAvailable: false,
          releaseUrl: 'https://github.com/RJSP1996/RJSP-AIO/releases',
          checkedAt,
        };
        res.json(info);
        return;
      }
      if (!ghRes.ok) {
        throw new Error(`GitHub API returned HTTP ${ghRes.status}`);
      }
      const data = (await ghRes.json()) as {
        tag_name?: string;
        name?: string;
        html_url?: string;
        published_at?: string;
        body?: string;
      };
      const latestRaw = (data.tag_name || '').trim();
      const latestVersion = latestRaw.replace(/^v/i, '') || APP_VERSION;
      const updateAvailable = Boolean(latestRaw) && compareSemver(APP_VERSION, latestRaw) < 0;
      const info: AppUpdateInfo = {
        currentVersion: APP_VERSION,
        latestVersion,
        updateAvailable,
        releaseUrl:
          typeof data.html_url === 'string' && data.html_url.startsWith('https://github.com/RJSP1996/RJSP-AIO/')
            ? data.html_url
            : 'https://github.com/RJSP1996/RJSP-AIO/releases',
        releaseName: typeof data.name === 'string' ? data.name : latestRaw || `v${latestVersion}`,
        publishedAt: typeof data.published_at === 'string' ? data.published_at : undefined,
        releaseNotes: typeof data.body === 'string' ? data.body.slice(0, 600) : undefined,
        checkedAt,
      };
      res.json(info);
    } catch (err) {
      clearTimeout(timer);
      const info: AppUpdateInfo = {
        currentVersion: APP_VERSION,
        updateAvailable: false,
        releaseUrl: 'https://github.com/RJSP1996/RJSP-AIO/releases',
        checkedAt,
        error: err instanceof Error ? err.message : 'Unable to reach GitHub Releases.',
      };
      res.json(info);
    }
  });

  app.get('/api/build-kit/status', (_req: Request, res: Response) => {
    const files: BuildKitFileInfo[] = BUILD_KIT_PATHS.map((item) => {
      const resolved = path.resolve(ROOT_DIR, item.path);
      const exists = resolved.startsWith(ROOT_DIR + path.sep) && fs.existsSync(resolved);
      const sizeBytes = exists ? fs.statSync(resolved).size : 0;
      return { path: item.path, role: item.role, exists, sizeBytes };
    });
    const zipSafe = BUILD_KIT_ZIP_PATH.startsWith(BUILD_KIT_DIR + path.sep) && fs.existsSync(BUILD_KIT_ZIP_PATH);
    const zipSizeBytes = zipSafe ? fs.statSync(BUILD_KIT_ZIP_PATH).size : 0;
    res.json({ files, zipReady: zipSafe, zipName: BUILD_KIT_ZIP_NAME, zipSizeBytes });
  });

  app.get('/api/build-kit/download', (_req: Request, res: Response) => {
    if (!BUILD_KIT_ZIP_PATH.startsWith(BUILD_KIT_DIR + path.sep) || !fs.existsSync(BUILD_KIT_ZIP_PATH)) {
      res.status(404).json({ ok: false, error: 'Build Kit archive has not been generated yet.' });
      return;
    }
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', `attachment; filename="${BUILD_KIT_ZIP_NAME}"`);
    res.sendFile(BUILD_KIT_ZIP_PATH);
  });

  app.post('/api/scripts/install', (req: Request, res: Response) => {
    const mode = parseMode(req.body?.mode);
    const javaDistribution = parseJavaDistro(req.body?.javaDistribution);
    const rawIds = Array.isArray(req.body?.packageIds) ? req.body.packageIds : [];
    const selectedIds = rawIds.filter((id: unknown): id is string => typeof id === 'string');

    const system: SystemInfo = {
      executionEnv: 'windows-native',
      osName: 'Windows 10/11',
      osPlatform: 'win32',
      osVersion: '10.0.22631',
      buildNumber: '22631',
      architecture: req.body?.architecture === 'arm64' ? 'arm64' : req.body?.architecture === 'x86' ? 'x86' : 'x64',
      hostname: 'TARGET-PC',
      cpuModel: 'Unknown',
      ramTotalGB: 0,
      diskFreeGB: 0,
      diskTotalGB: 0,
      gpuName: 'Target GPU',
      gpuVendor: req.body?.gpuVendor === 'nvidia' ? 'nvidia' : 'amd',
      isAdmin: true,
      internetConnected: true,
      directXVersion: 'DirectX 12',
      powershellAvailable: true,
      scannedAt: new Date().toISOString(),
    };

    const settings: AppSettings = {
      accentTheme: 'blue',
      javaDistribution,
      createRestorePoint: req.body?.createRestorePoint !== false,
      verifySha256: true,
      requireAuthenticode: req.body?.requireAuthenticode !== false,
      autoRebootAllowed: false,
      offlineDirectory: 'C:\\ProgramData\\RJSP-AIO\\offline',
      includeOptionalInFull: req.body?.includeOptionalInFull !== false,
    };

    const { queue } = buildInstallQueue({
      mode,
      selectedIds,
      system,
      detectionMap: {},
      includeOptionalInFull: settings.includeOptionalInFull,
    });

    const script = generatePowerShellScript({
      packages: queue,
      javaDistribution,
      settings,
      mode,
    });

    res.json({ script, count: queue.length });
  });

  app.get('/api/scripts/scan', (_req: Request, res: Response) => {
    const scanPath = path.resolve(ROOT_DIR, 'scripts', 'scan-system.ps1');
    if (!fs.existsSync(scanPath)) {
      res.status(404).send('scan-system.ps1 not found');
      return;
    }
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="rjsp-aio-scan-system.ps1"');
    res.sendFile(scanPath);
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(ROOT_DIR, 'dist');
    app.use(
      express.static(distDir, {
        maxAge: '1d',
        setHeaders(res, filePath) {
          if (filePath.includes(`${path.sep}assets${path.sep}`)) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          }
        },
      })
    );
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`RJSP AIO server listening on http://localhost:${PORT}`);
  });
}

createApp().catch((err) => {
  console.error('Failed to start RJSP AIO server:', err);
  process.exit(1);
});
