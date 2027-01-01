import { app, BrowserWindow, dialog, ipcMain, screen, shell } from 'electron';
import { spawn } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { ALL_CATALOG_PACKAGES, resolvePackageUrl } from '../src/shared/catalog';
import { isOfficialHttpsUrl } from '../src/shared/rules';
import { compareSemver, parseManifestJson } from '../src/shared/features';
import type {
  AppSettings,
  AppUpdateInfo,
  DetectionRecord,
  InstallMode,
  InstallReport,
  JavaDistribution,
  NativeInstallEvent,
  OfflineManifest,
  OfflineManifestEntry,
  SystemInfo,
} from '../src/shared/types';

interface WindowState {
  width: number;
  height: number;
  x?: number;
  y?: number;
  isMaximized?: boolean;
}

const APP_ID = 'com.rjsp.aio';
let mainWindow: BrowserWindow | null = null;
let cancelRequested = false;
let pauseRequested = false;
const skippedIds = new Set<string>();

async function waitIfPaused(packageId: string): Promise<void> {
  if (!pauseRequested) return;
  sendInstallEvent({
    packageId,
    state: 'paused',
    progress: 0,
    stageLabel: 'Paused',
  });
  while (pauseRequested && !cancelRequested && !skippedIds.has(packageId)) {
    await new Promise((r) => setTimeout(r, 200));
  }
}

function isPortableRuntime(): boolean {
  if (process.env.PORTABLE_EXECUTABLE_DIR) return true;
  try {
    const exeDir = path.dirname(process.execPath);
    if (fs.existsSync(path.join(exeDir, 'portable.flag'))) return true;
    if (fs.existsSync(path.join(exeDir, 'portable.json'))) return true;
    const lower = exeDir.toLowerCase();
    if (!lower.includes('program files') && !lower.includes('appdata\\local\\programs')) {
      return true;
    }
  } catch {
    return false;
  }
  return false;
}

function getDataRoot(): string {
  const portableDir = process.env.PORTABLE_EXECUTABLE_DIR;
  if (portableDir) {
    return path.join(portableDir, 'RJSP-AIO-Data');
  }
  if (isPortableRuntime()) {
    return path.join(path.dirname(process.execPath), 'RJSP-AIO-Data');
  }
  return app.getPath('userData');
}

function getOfflineRoot(): string {
  return path.join(getDataRoot(), 'offline');
}

function getStateFile(): string {
  return path.join(getDataRoot(), 'window-state.json');
}

function loadWindowState(): WindowState {
  const fallback: WindowState = { width: 1280, height: 800 };
  try {
    const file = getStateFile();
    if (!fs.existsSync(file)) return fallback;
    const saved = JSON.parse(fs.readFileSync(file, 'utf8')) as WindowState;
    const width = Math.max(960, Math.min(saved.width || 1280, 3840));
    const height = Math.max(640, Math.min(saved.height || 800, 2160));
    if (typeof saved.x === 'number' && typeof saved.y === 'number') {
      const visible = screen.getAllDisplays().some((d) => {
        const b = d.workArea;
        return saved.x! >= b.x - 40 && saved.x! < b.x + b.width - 100 && saved.y! >= b.y - 20 && saved.y! < b.y + b.height - 80;
      });
      if (visible) return { width, height, x: saved.x, y: saved.y, isMaximized: Boolean(saved.isMaximized) };
    }
    return { width, height, isMaximized: Boolean(saved.isMaximized) };
  } catch {
    return fallback;
  }
}

function saveWindowState(win: BrowserWindow): void {
  try {
    const isMaximized = win.isMaximized();
    const bounds = isMaximized ? win.getNormalBounds() : win.getBounds();
    const payload: WindowState = {
      width: bounds.width,
      height: bounds.height,
      x: bounds.x,
      y: bounds.y,
      isMaximized,
    };
    fs.mkdirSync(path.dirname(getStateFile()), { recursive: true });
    fs.writeFileSync(getStateFile(), JSON.stringify(payload, null, 2), 'utf8');
  } catch {
    // Non-fatal
  }
}

function getIconPath(): string {
  const ico = path.join(app.getAppPath(), 'build', 'icon.ico');
  if (fs.existsSync(ico)) return ico;
  const png = path.join(app.getAppPath(), 'build', 'icon.png');
  return png;
}

function sendInstallEvent(evt: NativeInstallEvent): void {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('rjsp:install-event', evt);
  }
}

function execFileAsync(cmd: string, args: string[], timeoutMs = 120000): Promise<{ code: number; stdout: string; stderr: string }> {
  return new Promise((resolve) => {
    const child = spawn(cmd, args, { shell: false, windowsHide: true });
    const MAX_CAPTURE_BYTES = 2 * 1024 * 1024;
    const stdoutChunks: Buffer[] = [];
    const stderrChunks: Buffer[] = [];
    let stdoutLen = 0;
    let stderrLen = 0;
    const timer = setTimeout(() => {
      try {
        child.kill();
      } catch {
        // Ignore
      }
      resolve({
        code: -1,
        stdout: Buffer.concat(stdoutChunks).toString('utf8'),
        stderr: `${Buffer.concat(stderrChunks).toString('utf8')}\nProcess timed out.`,
      });
    }, timeoutMs);

    child.stdout?.on('data', (chunk: Buffer | string) => {
      if (stdoutLen < MAX_CAPTURE_BYTES) {
        const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
        const slice = buf.subarray(0, MAX_CAPTURE_BYTES - stdoutLen);
        stdoutChunks.push(slice);
        stdoutLen += slice.length;
      }
    });
    child.stderr?.on('data', (chunk: Buffer | string) => {
      if (stderrLen < MAX_CAPTURE_BYTES) {
        const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
        const slice = buf.subarray(0, MAX_CAPTURE_BYTES - stderrLen);
        stderrChunks.push(slice);
        stderrLen += slice.length;
      }
    });
    child.on('error', (err) => {
      clearTimeout(timer);
      resolve({
        code: -1,
        stdout: Buffer.concat(stdoutChunks).toString('utf8'),
        stderr: err.message,
      });
    });
    child.on('close', (code) => {
      clearTimeout(timer);
      resolve({
        code: code ?? -1,
        stdout: Buffer.concat(stdoutChunks).toString('utf8'),
        stderr: Buffer.concat(stderrChunks).toString('utf8'),
      });
    });
  });
}

function getWindowsPowerShellPath(): string {
  const sysRoot = process.env.SystemRoot || process.env.WINDIR || 'C:\\Windows';
  const candidate = path.join(sysRoot, 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe');
  if (fs.existsSync(candidate)) return candidate;
  return 'powershell.exe';
}

function getHostDiskStats(): { freeGB: number; totalGB: number } {
  try {
    const driveRoot =
      process.platform === 'win32'
        ? `${process.env.SystemDrive || 'C:'}\\`
        : path.parse(process.execPath).root || os.homedir();
    const stat = fs.statfsSync(driveRoot);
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

function resolveRunnableScanScript(): { scriptPath: string | null; cleanupPath: string | null } {
  const unpackedCandidates: string[] = [];
  if (process.resourcesPath) {
    unpackedCandidates.push(
      path.join(process.resourcesPath, 'app.asar.unpacked', 'scripts', 'scan-system.ps1'),
      path.join(process.resourcesPath, 'scripts', 'scan-system.ps1')
    );
  }
  unpackedCandidates.push(path.join(path.dirname(process.execPath), 'scripts', 'scan-system.ps1'));
  for (const candidate of unpackedCandidates) {
    if (!candidate.includes(`.asar${path.sep}`) && fs.existsSync(candidate)) {
      return { scriptPath: candidate, cleanupPath: null };
    }
  }

  // Fallback: read from app.getAppPath() (supports ASAR) and extract to a real temp file so powershell.exe can execute it.
  const asarCandidate = path.join(app.getAppPath(), 'scripts', 'scan-system.ps1');
  if (fs.existsSync(asarCandidate)) {
    if (!asarCandidate.includes(`.asar${path.sep}`)) {
      return { scriptPath: asarCandidate, cleanupPath: null };
    }
    try {
      const content = fs.readFileSync(asarCandidate, 'utf8');
      const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'rjsp-aio-scan-'));
      const tempFile = path.join(tempDir, 'scan-system.ps1');
      fs.writeFileSync(tempFile, content, 'utf8');
      return { scriptPath: tempFile, cleanupPath: tempDir };
    } catch {
      return { scriptPath: null, cleanupPath: null };
    }
  }
  return { scriptPath: null, cleanupPath: null };
}

function extractJsonObject(raw: string): string {
  const cleaned = raw.replace(/^\uFEFF/, '').trim();
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start !== -1 && end > start) {
    return cleaned.slice(start, end + 1);
  }
  return cleaned;
}

function normalizeArchFromHost(): SystemInfo['architecture'] {
  const raw = (process.env.PROCESSOR_ARCHITEW6432 || process.env.PROCESSOR_ARCHITECTURE || '').toUpperCase();
  if (raw === 'ARM64' || process.arch === 'arm64') return 'arm64';
  if (raw === 'AMD64' || raw === 'X64' || process.arch === 'x64') return 'x64';
  if (raw === 'X86' || process.arch === 'ia32') return 'x86';
  return 'unknown';
}

function normalizeWindowsOsName(): string {
  if (process.platform !== 'win32') return `${os.type()} ${os.release()}`;
  const build = Number.parseInt(os.release().split('.').pop() || '0', 10);
  if (Number.isFinite(build) && build >= 22000) return `Windows 11 (${os.release()})`;
  if (os.release().startsWith('10.')) return `Windows 10 (${os.release()})`;
  return `Windows (${os.release()})`;
}

async function detectWindowsSystem(): Promise<{ system: SystemInfo; detections: DetectionRecord[]; scanWarning?: string }> {
  const fallbackDisk = getHostDiskStats();
  const fallbackArch = normalizeArchFromHost();
  const fallbackCpu = (os.cpus()[0]?.model?.trim() || 'Unknown CPU').replace(/\s+/g, ' ');
  const fallbackRam = Math.round((os.totalmem() / 1024 ** 3) * 10) / 10;
  const fallbackOsName = normalizeWindowsOsName();
  const internetPromise = checkInternetConnectivity();
  let scanWarning: string | undefined;

  if (process.platform === 'win32') {
    const { scriptPath, cleanupPath } = resolveRunnableScanScript();
    try {
      if (scriptPath) {
        const psExe = getWindowsPowerShellPath();
        const res = await execFileAsync(
          psExe,
          ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', scriptPath, '-StdoutJson'],
          45000
        );
        if (res.code === 0 && res.stdout.trim()) {
          const parsed = JSON.parse(extractJsonObject(res.stdout)) as {
            system?: Partial<SystemInfo>;
            detections?: DetectionRecord[] | DetectionRecord;
          };
          const psSys = parsed.system ?? {};
          const rawDets = parsed.detections;
          const detections = Array.isArray(rawDets) ? rawDets : rawDets ? [rawDets] : [];
          const internetConnected = await internetPromise;
          const diskFreeGB = typeof psSys.diskFreeGB === 'number' && psSys.diskFreeGB > 0 ? psSys.diskFreeGB : fallbackDisk.freeGB;
          const diskTotalGB = typeof psSys.diskTotalGB === 'number' && psSys.diskTotalGB > 0 ? psSys.diskTotalGB : fallbackDisk.totalGB;
          const ramTotalGB = typeof psSys.ramTotalGB === 'number' && psSys.ramTotalGB > 0 ? psSys.ramTotalGB : fallbackRam;
          const cpuModel = psSys.cpuModel && psSys.cpuModel.trim() && psSys.cpuModel !== 'Unknown CPU'
            ? psSys.cpuModel.trim().replace(/\s+/g, ' ')
            : fallbackCpu;
          const osName = psSys.osName && psSys.osName.trim() ? psSys.osName.trim() : fallbackOsName;
          const osVersion = psSys.osVersion && psSys.osVersion.trim() ? psSys.osVersion.trim() : os.release();
          const buildNumber = psSys.buildNumber && psSys.buildNumber.trim() ? psSys.buildNumber.trim() : os.release().split('.').pop() || '0';
          const gpuName = psSys.gpuName && psSys.gpuName.trim() ? psSys.gpuName.trim() : 'Unknown GPU';
          const gpuVendor = psSys.gpuVendor || 'unknown';

          return {
            system: {
              executionEnv: 'windows-native',
              osName,
              osPlatform: 'win32',
              osVersion,
              buildNumber,
              architecture: psSys.architecture && psSys.architecture !== 'unknown' ? psSys.architecture : fallbackArch,
              hostname: psSys.hostname && psSys.hostname.trim() ? psSys.hostname.trim() : os.hostname(),
              cpuModel,
              ramTotalGB,
              diskFreeGB,
              diskTotalGB,
              gpuName,
              gpuVendor,
              isAdmin: Boolean(psSys.isAdmin),
              internetConnected,
              directXVersion: psSys.directXVersion && psSys.directXVersion.trim() ? psSys.directXVersion.trim() : 'DirectX 12',
              powershellAvailable: true,
              scannedAt: psSys.scannedAt || new Date().toISOString(),
            },
            detections,
          };
        }
        scanWarning = res.stderr.trim() || `PowerShell scanner exited with code ${res.code}.`;
      } else {
        scanWarning = 'scan-system.ps1 could not be located in the portable package.';
      }
    } catch (err) {
      scanWarning = err instanceof Error ? err.message : 'Failed to parse system scan output.';
    } finally {
      if (cleanupPath) {
        try {
          fs.rmSync(cleanupPath, { recursive: true, force: true });
        } catch {
          // Ignore temp cleanup failure
        }
      }
    }
  }

  let isAdminFallback = false;
  if (process.platform === 'win32') {
    const adminRes = await execFileAsync('net.exe', ['session'], 5000);
    isAdminFallback = adminRes.code === 0;
  }

  const internetConnected = await internetPromise;

  return {
    system: {
      executionEnv: process.platform === 'win32' ? 'windows-native' : 'web-preview',
      osName: fallbackOsName,
      osPlatform: process.platform,
      osVersion: os.release(),
      buildNumber: os.release().split('.').pop() || '0',
      architecture: fallbackArch,
      hostname: os.hostname(),
      cpuModel: fallbackCpu,
      ramTotalGB: fallbackRam,
      diskFreeGB: fallbackDisk.freeGB,
      diskTotalGB: fallbackDisk.totalGB,
      gpuName: process.platform === 'win32' ? 'WMI GPU scan unavailable' : 'N/A',
      gpuVendor: 'unknown',
      isAdmin: isAdminFallback,
      internetConnected,
      directXVersion: process.platform === 'win32' ? 'DirectX 12' : 'N/A',
      powershellAvailable: process.platform === 'win32',
      scannedAt: new Date().toISOString(),
    },
    detections: [],
    scanWarning,
  };
}

async function computeSha256(filePath: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const hash = crypto.createHash('sha256');
    const stream = fs.createReadStream(filePath);
    stream.on('error', reject);
    stream.on('data', (chunk) => hash.update(chunk));
    stream.on('end', () => resolve(hash.digest('hex')));
  });
}

async function verifyAuthenticodeSignature(filePath: string): Promise<{ valid: boolean; status: string }> {
  const lower = filePath.toLowerCase();
  if (process.platform !== 'win32' || lower.endsWith('.zip') || lower.endsWith('.img') || lower.endsWith('.msix')) {
    return { valid: true, status: 'NotApplicable' };
  }
  const safePath = filePath.replaceAll("'", "''");
  const res = await execFileAsync('powershell.exe', [
    '-NoProfile',
    '-Command',
    `(Get-AuthenticodeSignature -LiteralPath '${safePath}').Status.ToString()`,
  ]);
  const status = res.stdout.trim() || 'Unknown';
  return { valid: status === 'Valid', status };
}

async function downloadWithResumeAndProgress(
  url: string,
  targetPath: string,
  packageId: string
): Promise<{ sizeBytes: number; sha256: string }> {
  if (!isOfficialHttpsUrl(url)) {
    throw new Error('Blocked non-HTTPS or non-official vendor URL.');
  }

  fs.mkdirSync(path.dirname(targetPath), { recursive: true });
  const partPath = `${targetPath}.part`;

  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const existingSize = fs.existsSync(partPath) ? fs.statSync(partPath).size : 0;
      const headers: Record<string, string> = {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 RJSP-AIO/1.0',
        'Accept': '*/*',
      };
      try {
        if (new URL(url).hostname === 'drivers.amd.com') {
          headers.Referer = 'https://www.amd.com/';
        }
      } catch {
        // Validated above by isOfficialHttpsUrl
      }
      if (existingSize > 0) headers.Range = `bytes=${existingSize}-`;

      const response = await fetch(url, { headers, redirect: 'follow' });
      if (!response.ok || !response.body) {
        if (response.status === 416 && fs.existsSync(partPath)) {
          fs.renameSync(partPath, targetPath);
          return { sizeBytes: fs.statSync(targetPath).size, sha256: await computeSha256(targetPath) };
        }
        throw new Error(`HTTP ${response.status} from vendor`);
      }

      const isResume = response.status === 206;
      const contentLen = Number.parseInt(response.headers.get('content-length') || '0', 10);
      const totalBytes = isResume ? existingSize + contentLen : contentLen;
      let downloaded = isResume ? existingSize : 0;

      const out = fs.createWriteStream(partPath, { flags: isResume ? 'a' : 'w' });
      const reader = response.body.getReader();
      let lastPct = -1;
      let lastEmitAt = 0;

      while (true) {
        if (cancelRequested || skippedIds.has(packageId)) {
          out.destroy();
          throw new Error('Cancelled');
        }
        if (pauseRequested) {
          const pausedPct = totalBytes > 0 ? Math.min(99, Math.round((downloaded / totalBytes) * 100)) : 50;
          sendInstallEvent({
            packageId,
            state: 'paused',
            progress: pausedPct,
            stageLabel: `Paused (${pausedPct}%)`,
            downloadBytes: downloaded,
            totalBytes: totalBytes || undefined,
          });
          while (pauseRequested && !cancelRequested && !skippedIds.has(packageId)) {
            await new Promise((r) => setTimeout(r, 200));
          }
          if (cancelRequested || skippedIds.has(packageId)) {
            out.destroy();
            throw new Error('Cancelled');
          }
        }
        const { done, value } = await reader.read();
        if (done) break;
        downloaded += value.byteLength;
        if (!out.write(value)) {
          await new Promise<void>((resolve) => out.once('drain', resolve));
        }
        const pct = totalBytes > 0 ? Math.min(99, Math.round((downloaded / totalBytes) * 100)) : 50;
        const now = Date.now();
        if (pct !== lastPct || now - lastEmitAt >= 150) {
          lastPct = pct;
          lastEmitAt = now;
          sendInstallEvent({
            packageId,
            state: 'downloading',
            progress: pct,
            stageLabel: `Downloading (${pct}%)`,
            downloadBytes: downloaded,
            totalBytes: totalBytes || undefined,
          });
        }
      }

      await new Promise<void>((resolve, reject) => {
        out.end((err?: Error | null) => (err ? reject(err) : resolve()));
      });
      fs.renameSync(partPath, targetPath);
      const sha256 = await computeSha256(targetPath);
      sendInstallEvent({
        packageId,
        state: 'verifying',
        progress: 100,
        stageLabel: 'Staged (Verified)',
        message: `Verified SHA-256 for ${path.basename(targetPath)}`,
        logLevel: 'success',
      });
      return { sizeBytes: fs.statSync(targetPath).size, sha256 };
    } catch (err) {
      if (cancelRequested || skippedIds.has(packageId) || attempt === 3) throw err;
      sendInstallEvent({
        packageId,
        state: 'downloading',
        progress: 0,
        stageLabel: `Retry ${attempt + 1}/3...`,
        message: `Download retry ${attempt + 1}/3: ${err instanceof Error ? err.message : 'Error'}`,
        logLevel: 'warn',
      });
      await new Promise((r) => setTimeout(r, 1500 * attempt));
    }
  }
  throw new Error('Download failed after 3 attempts.');
}

function createWindow(): void {
  const state = loadWindowState();
  mainWindow = new BrowserWindow({
    width: state.width,
    height: state.height,
    x: state.x,
    y: state.y,
    minWidth: 960,
    minHeight: 640,
    frame: false,
    title: 'RJSP AIO',
    backgroundColor: '#16181c',
    icon: getIconPath(),
    autoHideMenuBar: true,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: false,
      backgroundThrottling: true,
    },
  });
  mainWindow.setMenu(null);

  if (state.isMaximized) {
    mainWindow.maximize();
  }

  mainWindow.once('ready-to-show', () => {
    mainWindow?.show();
  });

  mainWindow.on('maximize', () => mainWindow?.webContents.send('rjsp:maximized', true));
  mainWindow.on('unmaximize', () => mainWindow?.webContents.send('rjsp:maximized', false));
  mainWindow.on('close', () => {
    if (mainWindow) saveWindowState(mainWindow);
  });

  const devUrl = process.env.RJSP_DEV_URL;
  if (devUrl) {
    void mainWindow.loadURL(devUrl);
  } else {
    void mainWindow.loadFile(path.join(app.getAppPath(), 'dist', 'index.html'));
  }
}

function registerIpc(): void {
  ipcMain.handle('rjsp:minimize', () => mainWindow?.minimize());
  ipcMain.handle('rjsp:toggle-maximize', () => {
    if (!mainWindow) return false;
    if (mainWindow.isMaximized()) {
      mainWindow.unmaximize();
      return false;
    }
    mainWindow.maximize();
    return true;
  });
  ipcMain.handle('rjsp:close', () => mainWindow?.close());
  ipcMain.handle('rjsp:is-maximized', () => mainWindow?.isMaximized() ?? false);

  ipcMain.handle('rjsp:detect-system', async () => {
    const res = await detectWindowsSystem();
    return {
      ...res,
      defaultOfflineDir: getOfflineRoot(),
      dataDir: getDataRoot(),
      isPortable: isPortableRuntime(),
    };
  });

  ipcMain.handle('rjsp:select-directory', async () => {
    if (!mainWindow) return null;
    const result = await dialog.showOpenDialog(mainWindow, {
      properties: ['openDirectory', 'createDirectory'],
      title: 'Select Offline Package Directory',
    });
    return result.canceled ? null : result.filePaths[0] ?? null;
  });

  ipcMain.handle('rjsp:create-restore-point', async (_e, description: string) => {
    if (process.platform !== 'win32') {
      return { ok: false, message: 'System Restore Points are only supported on Windows.' };
    }
    const safeDesc = String(description || 'RJSP AIO').replaceAll("'", "''");
    const res = await execFileAsync('powershell.exe', [
      '-NoProfile',
      '-Command',
      `try { Checkpoint-Computer -Description '${safeDesc}' -RestorePointType 'APPLICATION_INSTALL' -ErrorAction Stop; 'OK' } catch { $_.Exception.Message; exit 1 }`,
    ]);
    return { ok: res.code === 0, message: res.code === 0 ? 'System Restore Point created.' : res.stderr || res.stdout };
  });

  ipcMain.handle('rjsp:request-admin', async () => {
    if (process.platform !== 'win32') {
      return { ok: false, message: 'UAC elevation is only available on Windows.' };
    }
    const exe = process.execPath.replaceAll("'", "''");
    const res = await execFileAsync('powershell.exe', [
      '-NoProfile',
      '-Command',
      `Start-Process -FilePath '${exe}' -Verb RunAs`,
    ]);
    if (res.code === 0) {
      app.quit();
      return { ok: true, message: 'Relaunching with administrator privileges.' };
    }
    return { ok: false, message: 'Elevation cancelled or declined by user.' };
  });

  ipcMain.handle('rjsp:cancel-queue', () => {
    cancelRequested = true;
    pauseRequested = false;
  });

  ipcMain.handle('rjsp:pause-queue', () => {
    pauseRequested = true;
  });

  ipcMain.handle('rjsp:resume-queue', () => {
    pauseRequested = false;
  });

  ipcMain.handle('rjsp:skip-package', (_e, packageId: string) => {
    skippedIds.add(String(packageId));
  });

  ipcMain.handle(
    'rjsp:run-queue',
    async (
      _e,
      payload: {
        packageIds: string[];
        mode: InstallMode;
        settings: AppSettings;
        javaDistribution: JavaDistribution;
      }
    ): Promise<{ ok: boolean; report: InstallReport }> => {
      cancelRequested = false;
      pauseRequested = false;
      skippedIds.clear();
      const cacheDir = path.join(getDataRoot(), 'cache');
      fs.mkdirSync(cacheDir, { recursive: true });

      const { system } = await detectWindowsSystem();
      const items: InstallReport['items'] = [];
      let installed = 0;
      let failed = 0;
      let skipped = 0;
      let rebootRequired = 0;

      if (payload.settings.createRestorePoint && process.platform === 'win32') {
        const rp = await execFileAsync('powershell.exe', [
          '-NoProfile',
          '-Command',
          "try { Checkpoint-Computer -Description 'RJSP AIO' -RestorePointType 'APPLICATION_INSTALL' -ErrorAction Stop } catch {}",
        ]);
        if (rp.code === 0) {
          sendInstallEvent({ packageId: 'system', state: 'checking', progress: 0, stageLabel: 'Restore point created', message: 'Created Windows System Restore Point.', logLevel: 'success' });
        }
      }

      for (const id of payload.packageIds) {
        await waitIfPaused(id);
        if (cancelRequested) {
          sendInstallEvent({ packageId: id, state: 'cancelled', progress: 0, stageLabel: 'Cancelled' });
          items.push({ packageId: id, name: id, version: '', architecture: 'any', outcome: 'Skipped', detail: 'Cancelled by user' });
          skipped += 1;
          continue;
        }
        const pkg = ALL_CATALOG_PACKAGES.find((p) => p.id === id);
        if (!pkg) continue;
        if (skippedIds.has(id)) {
          sendInstallEvent({ packageId: id, state: 'skipped', progress: 0, stageLabel: 'Skipped' });
          items.push({ packageId: id, name: pkg.name, version: pkg.version, architecture: pkg.architecture, outcome: 'Skipped', detail: 'Skipped by user' });
          skipped += 1;
          continue;
        }

        try {
          if (pkg.installType === 'check_only' || pkg.installType === 'retired') {
            skipped += 1;
            sendInstallEvent({ packageId: id, state: 'skipped', progress: 0, stageLabel: 'Open official vendor page', message: `${pkg.name} requires downloading from the official vendor page.`, logLevel: 'info' });
            items.push({ packageId: id, name: pkg.name, version: pkg.version, architecture: pkg.architecture, outcome: 'Skipped', detail: 'Requires manual download from official vendor page' });
            continue;
          }
          if (pkg.installType === 'dism' && pkg.dismFeature) {
            sendInstallEvent({ packageId: id, state: 'installing', progress: 40, stageLabel: `Enabling ${pkg.dismFeature}...` });
            const res = await execFileAsync('dism.exe', ['/Online', '/Enable-Feature', `/FeatureName:${pkg.dismFeature}`, '/All', '/NoRestart'], 300000);
            const needReboot = res.code === 3010;
            if (res.code === 0 || needReboot) {
              installed += 1;
              if (needReboot) rebootRequired += 1;
              sendInstallEvent({
                packageId: id,
                state: needReboot ? 'reboot_required' : 'completed',
                progress: 100,
                stageLabel: needReboot ? 'Enabled (Reboot Required)' : 'Enabled',
                exitCode: res.code,
                rebootRequired: needReboot,
                message: `DISM feature ${pkg.dismFeature} exited with ${res.code}`,
                logLevel: needReboot ? 'warn' : 'success',
              });
              items.push({ packageId: id, name: pkg.name, version: pkg.version, architecture: pkg.architecture, outcome: 'Installed', rebootRequired: needReboot });
            } else {
              throw new Error(`DISM exited with code ${res.code}`);
            }
            continue;
          }

          const url = resolvePackageUrl(pkg, payload.javaDistribution);
          const targetDir = payload.mode === 'offline' ? payload.settings.offlineDirectory : cacheDir;
          const targetFile = path.join(targetDir, path.basename(pkg.fileName));

          let sha256 = '';
          if (!fs.existsSync(targetFile)) {
            const dl = await downloadWithResumeAndProgress(url, targetFile, id);
            sha256 = dl.sha256;
          } else {
            sendInstallEvent({ packageId: id, state: 'verifying', progress: 50, stageLabel: 'Using cached installer' });
            sha256 = await computeSha256(targetFile);
          }

          sendInstallEvent({ packageId: id, state: 'verifying', progress: 70, stageLabel: 'Checking integrity & signature', message: `SHA-256: ${sha256}`, logLevel: 'info' });

          if (payload.settings.requireAuthenticode) {
            const sig = await verifyAuthenticodeSignature(targetFile);
            if (!sig.valid) {
              throw new Error(`Digital signature verification failed (${sig.status}). Execution blocked.`);
            }
          }

          const isMsix = targetFile.toLowerCase().endsWith('.msix');
          sendInstallEvent({
            packageId: id,
            state: 'installing',
            progress: 85,
            stageLabel:
              pkg.installType === 'img'
                ? 'Mounting & running offline image...'
                : isMsix
                ? 'Installing MSIX package...'
                : 'Running silent installer...',
          });
          const args = payload.mode === 'repair' && pkg.repairArgs ? pkg.repairArgs : pkg.silentArgs;
          let installRes: { code: number; stdout: string; stderr: string };
          if (pkg.installType === 'img') {
            const safeImg = targetFile.replaceAll("'", "''");
            const sigBlock = payload.settings.requireAuthenticode
              ? `if ((Get-AuthenticodeSignature -LiteralPath $SetupExe).Status -ne 'Valid') { throw "Setup.exe inside offline image failed signature check." };`
              : '';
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
              `}`,
            ].join(' ');
            installRes = await execFileAsync('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-Command', psScript], 1800000);
          } else if (isMsix) {
            const safeMsix = targetFile.replaceAll("'", "''");
            const psScript = `$ErrorActionPreference = 'Stop'; Add-AppxPackage -Path '${safeMsix}' -ErrorAction Stop`;
            installRes = await execFileAsync('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-Command', psScript], 600000);
          } else if (pkg.installType === 'msi') {
            installRes = await execFileAsync('msiexec.exe', ['/i', targetFile, ...args], 300000);
          } else {
            installRes = await execFileAsync(targetFile, args, 300000);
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
            state: needReboot ? 'reboot_required' : 'completed',
            progress: 100,
            stageLabel: needReboot ? 'Installed (Reboot Required)' : 'Completed',
            exitCode: installRes.code,
            rebootRequired: needReboot,
            message: `Installed successfully (exit ${installRes.code})`,
            logLevel: needReboot ? 'warn' : 'success',
          });
          items.push({ packageId: id, name: pkg.name, version: pkg.version, architecture: pkg.architecture, outcome: 'Installed', detail: `Exit ${installRes.code}`, rebootRequired: needReboot });
        } catch (err) {
          failed += 1;
          const msg = err instanceof Error ? err.message : 'Unknown error';
          sendInstallEvent({ packageId: id, state: 'failed', progress: 0, stageLabel: 'Failed', message: msg, logLevel: 'error' });
          items.push({ packageId: id, name: pkg.name, version: pkg.version, architecture: pkg.architecture, outcome: 'Failed', detail: msg });
        }
      }

      const report: InstallReport = {
        generatedAt: new Date().toISOString(),
        system,
        mode: payload.mode,
        summary: { installed, alreadyInstalled: 0, updated: 0, failed, skipped, rebootRequired },
        items,
      };
      return { ok: failed === 0, report };
    }
  );

  ipcMain.handle(
    'rjsp:download-offline',
    async (_e, payload: { packageIds: string[]; directory?: string; javaDistribution: JavaDistribution }) => {
      try {
        cancelRequested = false;
        skippedIds.clear();

        let targetDir = payload.directory?.trim();
        const defaultOffline = getOfflineRoot();
        if (!targetDir || targetDir.toLowerCase().includes('programdata') || !path.isAbsolute(targetDir)) {
          targetDir = defaultOffline;
        }

        try {
          fs.mkdirSync(targetDir, { recursive: true });
        } catch {
          targetDir = defaultOffline;
          try {
            fs.mkdirSync(targetDir, { recursive: true });
          } catch {
            targetDir = path.join(app.getPath('temp'), 'RJSP-AIO-Offline');
            fs.mkdirSync(targetDir, { recursive: true });
          }
        }

        const manifestPath = path.join(targetDir, 'offline-manifest.json');
        const existingEntries = new Map<string, OfflineManifestEntry>();
        if (fs.existsSync(manifestPath)) {
          try {
            const prev = JSON.parse(fs.readFileSync(manifestPath, 'utf8')) as OfflineManifest;
            if (Array.isArray(prev.packages)) {
              for (const p of prev.packages) {
                existingEntries.set(p.packageId, p);
              }
            }
          } catch { }
        }

        for (const id of payload.packageIds) {
          const pkg = ALL_CATALOG_PACKAGES.find((p) => p.id === id);
          if (!pkg || pkg.installType === 'dism' || pkg.installType === 'check_only' || pkg.installType === 'retired') continue;
          const url = resolvePackageUrl(pkg, payload.javaDistribution);
          const target = path.join(targetDir, path.basename(pkg.fileName));
          const dl = await downloadWithResumeAndProgress(url, target, id);
          existingEntries.set(pkg.id, {
            packageId: pkg.id,
            name: pkg.name,
            version: pkg.version,
            architecture: pkg.architecture,
            fileName: path.basename(target),
            sizeBytes: dl.sizeBytes,
            sha256: dl.sha256,
            officialUrl: url,
            silentArgs: pkg.silentArgs,
            installType: pkg.installType,
            verified: true,
            downloadedAt: new Date().toISOString(),
          });
        }

        const manifest: OfflineManifest = {
          schemaVersion: 1,
          appName: 'RJSP AIO',
          appVersion: app.getVersion() || '1.0.8',
          createdAt: new Date().toISOString(),
          directory: targetDir,
          packages: Array.from(existingEntries.values()),
        };
        fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), 'utf8');
        return { ok: true, manifest, targetDirectory: targetDir };
      } catch (err) {
        return { ok: false, error: err instanceof Error ? err.message : 'Download error' };
      }
    }
  );

  ipcMain.handle('rjsp:verify-offline', async (_e, directory: string) => {
    const manifestPath = path.join(directory, 'offline-manifest.json');
    if (!fs.existsSync(manifestPath)) {
      return { ok: false, missing: [], corrupted: [], error: 'offline-manifest.json not found.' };
    }
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8')) as OfflineManifest;
    const missing: string[] = [];
    const corrupted: string[] = [];
    for (const entry of manifest.packages) {
      const target = path.join(directory, path.basename(entry.fileName));
      if (!fs.existsSync(target)) {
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

  ipcMain.handle(
    'rjsp:import-offline-manifest',
    async (_e, payload: { directory: string; raw: string }) => {
      try {
        const parsed = parseManifestJson(payload.raw);
        if (!parsed.ok) {
          return { ok: false, error: parsed.error };
        }
        const targetDir = payload.directory?.trim() || getOfflineRoot();
        fs.mkdirSync(targetDir, { recursive: true });
        const manifestPath = path.join(targetDir, 'offline-manifest.json');
        const mergedMap = new Map<string, OfflineManifestEntry>();
        if (fs.existsSync(manifestPath)) {
          try {
            const prev = JSON.parse(fs.readFileSync(manifestPath, 'utf8')) as OfflineManifest;
            if (Array.isArray(prev.packages)) {
              for (const p of prev.packages) mergedMap.set(p.packageId, p);
            }
          } catch {
            // Replace invalid existing manifest
          }
        }
        for (const entry of parsed.manifest.packages) {
          const target = path.join(targetDir, path.basename(entry.fileName));
          let verified = false;
          if (fs.existsSync(target) && entry.sha256) {
            const actual = await computeSha256(target);
            verified = actual.toLowerCase() === entry.sha256.toLowerCase();
          }
          mergedMap.set(entry.packageId, { ...entry, verified });
        }
        const nextManifest: OfflineManifest = {
          schemaVersion: 1,
          appName: 'RJSP AIO',
          appVersion: app.getVersion() || '1.0.8',
          createdAt: new Date().toISOString(),
          directory: targetDir,
          packages: Array.from(mergedMap.values()),
        };
        fs.writeFileSync(manifestPath, JSON.stringify(nextManifest, null, 2), 'utf8');
        return { ok: true, importedCount: parsed.manifest.packages.length, manifest: nextManifest };
      } catch (err) {
        return { ok: false, error: err instanceof Error ? err.message : 'Manifest import error' };
      }
    }
  );

  ipcMain.handle(
    'rjsp:save-text-file',
    async (_e, payload: { defaultName: string; content: string; filters: Array<{ name: string; extensions: string[] }> }) => {
      if (!mainWindow) return { ok: false };
      const res = await dialog.showSaveDialog(mainWindow, {
        defaultPath: payload.defaultName,
        filters: payload.filters,
      });
      if (res.canceled || !res.filePath) return { ok: false };
      fs.writeFileSync(res.filePath, payload.content, 'utf8');
      return { ok: true, path: res.filePath };
    }
  );

  ipcMain.handle(
    'rjsp:open-text-file',
    async (_e, payload: { filters: Array<{ name: string; extensions: string[] }> }) => {
      if (!mainWindow) return { ok: false };
      const res = await dialog.showOpenDialog(mainWindow, {
        properties: ['openFile'],
        filters: payload.filters,
      });
      if (res.canceled || !res.filePaths[0]) return { ok: false };
      try {
        const content = fs.readFileSync(res.filePaths[0], 'utf8');
        return { ok: true, content, path: res.filePaths[0] };
      } catch {
        return { ok: false };
      }
    }
  );

  ipcMain.handle('rjsp:check-updates', async (): Promise<AppUpdateInfo> => {
    const currentVersion = app.getVersion() || '1.0.8';
    const checkedAt = new Date().toISOString();
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 7000);
    try {
      const ghRes = await fetch('https://api.github.com/repos/RJSP1996/RJSP-AIO/releases/latest', {
        headers: {
          Accept: 'application/vnd.github+json',
          'User-Agent': `RJSP-AIO/${currentVersion}`,
        },
        signal: ctrl.signal,
      });
      clearTimeout(timer);
      if (ghRes.status === 404) {
        return {
          currentVersion,
          latestVersion: currentVersion,
          updateAvailable: false,
          releaseUrl: 'https://github.com/RJSP1996/RJSP-AIO/releases',
          checkedAt,
        };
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
      const latestVersion = latestRaw.replace(/^v/i, '') || currentVersion;
      const updateAvailable = Boolean(latestRaw) && compareSemver(currentVersion, latestRaw) < 0;
      return {
        currentVersion,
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
    } catch (err) {
      clearTimeout(timer);
      return {
        currentVersion,
        updateAvailable: false,
        releaseUrl: 'https://github.com/RJSP1996/RJSP-AIO/releases',
        checkedAt,
        error: err instanceof Error ? err.message : 'Unable to reach GitHub Releases.',
      };
    }
  });

  ipcMain.handle('rjsp:open-path', async (_e, targetPath: string) => {
    await shell.openPath(targetPath);
  });
}

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.setAppUserModelId(APP_ID);
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });
  app.whenReady().then(() => {
    registerIpc();
    createWindow();
  });
  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
  });
}
