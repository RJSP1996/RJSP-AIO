export type RuntimeCategoryId =
  | 'vcpp'
  | 'netfx'
  | 'dotnet'
  | 'directx'
  | 'java'
  | 'ms_extra'
  | 'game_extra';

export type PackageCategoryId = RuntimeCategoryId | 'softwares';

export type SoftwareGroup = 'office' | 'browsers' | 'utilities' | 'media' | 'dev' | 'drivers';

export type Architecture = 'x86' | 'x64' | 'arm64' | 'any';

export type RuntimeStatus =
  | 'Installed'
  | 'Not Installed'
  | 'Outdated'
  | 'Update Available'
  | 'Repair Recommended'
  | 'Not Compatible'
  | 'Installation Required'
  | 'Not Scanned';

export type InstallMode = 'express' | 'full' | 'custom' | 'repair' | 'offline';

export type DotNetVariant = 'runtime' | 'desktop' | 'aspnet' | 'sdk';

export type JavaDistribution = 'temurin' | 'microsoft' | 'corretto' | 'zulu';

export type AccentTheme = 'blue' | 'teal' | 'amber' | 'indigo';

export type LogLevel = 'info' | 'success' | 'warn' | 'error';

export type NavSection =
  | 'dashboard'
  | RuntimeCategoryId
  | 'softwares'
  | 'queue'
  | 'offline'
  | 'reports'
  | 'settings';

export type QueueItemState =
  | 'pending'
  | 'checking'
  | 'downloading'
  | 'verifying'
  | 'installing'
  | 'completed'
  | 'skipped'
  | 'failed'
  | 'cancelled'
  | 'reboot_required'
  | 'paused'
  | 'planned';

export interface RuntimeCategoryMeta {
  id: RuntimeCategoryId;
  title: string;
  shortTitle: string;
  description: string;
  order: number;
  guidance: string;
}

export interface RuntimePackage {
  id: string;
  name: string;
  category: PackageCategoryId;
  softwareGroup?: SoftwareGroup;
  version: string;
  family?: string;
  architecture: Architecture;
  vendor: string;
  officialUrl: string;
  fileName: string;
  installType: 'exe' | 'msi' | 'img' | 'dism' | 'check_only' | 'retired';
  silentArgs: string[];
  repairArgs?: string[];
  dismFeature?: string;
  recommendedExpress: boolean;
  optional?: boolean;
  requiresRebootPossible?: boolean;
  approxSizeMB: number;
  dependencies?: string[];
  supersededBy?: string;
  supersedesNote?: string;
  gpuVendorRequired?: 'nvidia';
  dotnetVariant?: DotNetVariant;
  dotnetMajor?: number;
  javaMajor?: number;
  javaUrls?: Record<JavaDistribution, string>;
  detectionHint: string;
  description: string;
  expectedExitCodes?: number[];
  sha256?: string;
  requiresWindows10?: boolean;
  minBuild?: number;
}

export interface DetectionRecord {
  packageId: string;
  status: RuntimeStatus;
  installedVersion?: string;
  details?: string;
  repairable?: boolean;
}

export interface SystemInfo {
  executionEnv: 'windows-native' | 'web-preview';
  osName: string;
  osPlatform: string;
  osVersion: string;
  buildNumber: string;
  architecture: 'x64' | 'x86' | 'arm64' | 'unknown';
  hostname: string;
  cpuModel: string;
  ramTotalGB: number;
  diskFreeGB: number;
  diskTotalGB: number;
  gpuName: string;
  gpuVendor: 'nvidia' | 'amd' | 'intel' | 'virtual' | 'unknown';
  isAdmin: boolean;
  internetConnected: boolean;
  directXVersion: string;
  powershellAvailable: boolean;
  windowsUpdateReady?: boolean;
  importedScanSource?: string;
  scannedAt: string;
}

export interface LogEntry {
  id: string;
  timestamp: string;
  level: LogLevel;
  packageId?: string;
  message: string;
}

export interface QueueItem {
  packageId: string;
  name: string;
  category: PackageCategoryId;
  architecture: Architecture;
  version: string;
  state: QueueItemState;
  progress: number;
  stageLabel: string;
  downloadBytes?: number;
  totalBytes?: number;
  exitCode?: number;
  message?: string;
  rebootRequired?: boolean;
  startedAt?: string;
  finishedAt?: string;
  isRepair?: boolean;
}

export interface UrlProbeResult {
  packageId: string;
  url: string;
  reachable: boolean;
  statusCode?: number;
  finalUrl?: string;
  contentLength?: number;
  contentType?: string;
  error?: string;
  checkedAt: string;
}

export interface OfflineManifestEntry {
  packageId: string;
  name: string;
  version: string;
  architecture: Architecture;
  fileName: string;
  sizeBytes: number;
  sha256: string;
  officialUrl: string;
  silentArgs: string[];
  installType: RuntimePackage['installType'];
  verified: boolean;
  downloadedAt: string;
}

export interface OfflineManifest {
  schemaVersion: number;
  appName: string;
  appVersion: string;
  createdAt: string;
  directory: string;
  packages: OfflineManifestEntry[];
}

export type CatalogViewMode = 'table' | 'grid';

export interface InstallPreset {
  id: string;
  name: string;
  description: string;
  builtIn: boolean;
  packageIds: string[];
  includeMatchingGpuDriver?: boolean;
  createdAt?: string;
}

export interface AppUpdateInfo {
  currentVersion: string;
  latestVersion?: string;
  updateAvailable: boolean;
  releaseUrl?: string;
  releaseName?: string;
  publishedAt?: string;
  releaseNotes?: string;
  checkedAt: string;
  error?: string;
}

export interface AppSettings {
  accentTheme: AccentTheme;
  javaDistribution: JavaDistribution;
  createRestorePoint: boolean;
  verifySha256: boolean;
  requireAuthenticode: boolean;
  autoRebootAllowed: boolean;
  offlineDirectory: string;
  includeOptionalInFull: boolean;
  catalogViewMode?: CatalogViewMode;
}

export interface InstallReport {
  generatedAt: string;
  system: SystemInfo;
  mode: InstallMode;
  summary: {
    installed: number;
    alreadyInstalled: number;
    updated: number;
    failed: number;
    skipped: number;
    rebootRequired: number;
  };
  items: Array<{
    packageId: string;
    name: string;
    version: string;
    architecture: Architecture;
    outcome: string;
    detail?: string;
    rebootRequired?: boolean;
  }>;
}

export interface BuildKitFileInfo {
  path: string;
  role: string;
  exists: boolean;
  sizeBytes: number;
}

export interface NativeInstallEvent {
  packageId: string;
  state: QueueItemState;
  progress: number;
  stageLabel: string;
  downloadBytes?: number;
  totalBytes?: number;
  exitCode?: number;
  message?: string;
  rebootRequired?: boolean;
  logLevel?: LogLevel;
}

export interface RJSPNativeAPI {
  platform: string;
  isNative: boolean;
  minimizeWindow: () => Promise<void>;
  toggleMaximizeWindow: () => Promise<boolean>;
  closeWindow: () => Promise<void>;
  isWindowMaximized: () => Promise<boolean>;
  onMaximizedChange: (cb: (maximized: boolean) => void) => () => void;
  detectSystem: () => Promise<{
    system: SystemInfo;
    detections: DetectionRecord[];
    defaultOfflineDir?: string;
    isPortable?: boolean;
    dataDir?: string;
    scanWarning?: string;
  }>;
  createRestorePoint: (description: string) => Promise<{ ok: boolean; message: string }>;
  requestAdminRelaunch: () => Promise<{ ok: boolean; message: string }>;
  selectDirectory: () => Promise<string | null>;
  runQueue: (payload: {
    packageIds: string[];
    mode: InstallMode;
    settings: AppSettings;
    javaDistribution: JavaDistribution;
  }) => Promise<{ ok: boolean; report: InstallReport }>;
  cancelQueue: () => Promise<void>;
  pauseQueue: () => Promise<void>;
  resumeQueue: () => Promise<void>;
  skipCurrentPackage: (packageId: string) => Promise<void>;
  onInstallEvent: (cb: (event: NativeInstallEvent) => void) => () => void;
  downloadOfflineCollection: (payload: {
    packageIds: string[];
    directory?: string;
    javaDistribution: JavaDistribution;
  }) => Promise<{ ok: boolean; manifest?: OfflineManifest; targetDirectory?: string; error?: string }>;
  verifyOfflineDirectory: (directory: string) => Promise<{
    ok: boolean;
    manifest?: OfflineManifest;
    missing: string[];
    corrupted: string[];
    error?: string;
  }>;
  importOfflineManifest: (payload: { directory: string; raw: string }) => Promise<{
    ok: boolean;
    importedCount?: number;
    manifest?: OfflineManifest;
    error?: string;
  }>;
  saveTextFile: (payload: { defaultName: string; content: string; filters: Array<{ name: string; extensions: string[] }> }) => Promise<{ ok: boolean; path?: string }>;
  openTextFile: (payload: { filters: Array<{ name: string; extensions: string[] }> }) => Promise<{ ok: boolean; content?: string; path?: string }>;
  checkForUpdates: () => Promise<AppUpdateInfo>;
  openPath: (targetPath: string) => Promise<void>;
}

declare global {
  const __APP_VERSION__: string | undefined;
  interface Window {
    rjspNative?: RJSPNativeAPI;
  }
}
