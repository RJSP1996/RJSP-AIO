import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ALL_CATALOG_PACKAGES, RUNTIME_PACKAGES } from '../shared/catalog';
import {
  buildInstallQueue,
  generatePowerShellScript,
  getEffectiveStatus,
} from '../shared/rules';
import {
  BUILT_IN_PRESETS,
  parseManifestJson,
  parsePresetsJson,
  resolvePresetPackageIds,
} from '../shared/features';
import type {
  AppSettings,
  AppUpdateInfo,
  BuildKitFileInfo,
  DetectionRecord,
  InstallMode,
  InstallPreset,
  InstallReport,
  LogEntry,
  LogLevel,
  OfflineManifest,
  QueueItem,
  RuntimeCategoryId,
  SystemInfo,
  UrlProbeResult,
} from '../shared/types';

const SETTINGS_KEY = 'rjsp_aio_settings_v1';
const PRESETS_KEY = 'rjsp_aio_presets_v1';

const DEFAULT_SETTINGS: AppSettings = {
  accentTheme: 'blue',
  javaDistribution: 'temurin',
  createRestorePoint: true,
  verifySha256: true,
  requireAuthenticode: true,
  autoRebootAllowed: false,
  offlineDirectory: 'C:\\ProgramData\\RJSP-AIO\\offline',
  includeOptionalInFull: true,
  catalogViewMode: 'table',
};

function loadCustomPresets(): InstallPreset[] {
  try {
    const raw = localStorage.getItem(PRESETS_KEY);
    if (!raw) return [];
    const parsed = parsePresetsJson(raw);
    return parsed.ok ? parsed.presets : [];
  } catch {
    return [];
  }
}

function saveCustomPresets(presets: InstallPreset[]): void {
  try {
    localStorage.setItem(PRESETS_KEY, JSON.stringify(presets));
  } catch {
    // Ignore storage quota errors
  }
}

function nowTime(): string {
  return new Date().toTimeString().slice(0, 8);
}

function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...(JSON.parse(raw) as Partial<AppSettings>) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function triggerBrowserDownload(filename: string, content: string, mime = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function useAppState() {
  const [settings, setSettingsState] = useState<AppSettings>(() => loadSettings());
  const [system, setSystem] = useState<SystemInfo | null>(null);
  const [loadingSystem, setLoadingSystem] = useState(true);
  const [detections, setDetections] = useState<Record<string, DetectionRecord>>({});
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => {
    return new Set(RUNTIME_PACKAGES.filter((p) => p.recommendedExpress).map((p) => p.id));
  });
  const [activeMode, setActiveMode] = useState<InstallMode>('express');
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [skippedNotes, setSkippedNotes] = useState<Array<{ id: string; name: string; reason: string }>>([]);
  const [isRunningQueue, setIsRunningQueue] = useState(false);
  const [isPausedQueue, setIsPausedQueue] = useState(false);
  const [customPresets, setCustomPresets] = useState<InstallPreset[]>(() => loadCustomPresets());
  const [updateInfo, setUpdateInfo] = useState<AppUpdateInfo | null>(null);
  const [checkingUpdate, setCheckingUpdate] = useState(false);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [probeResults, setProbeResults] = useState<Record<string, UrlProbeResult>>({});
  const [probing, setProbing] = useState(false);
  const [offlineManifest, setOfflineManifest] = useState<OfflineManifest | null>(null);
  const [offlineDir, setOfflineDir] = useState<string>('');
  const [stagingOffline, setStagingOffline] = useState(false);
  const [stagingPackageIds, setStagingPackageIds] = useState<Set<string>>(new Set());
  const [toastMessage, setToastMessage] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);
  const [buildKitFiles, setBuildKitFiles] = useState<BuildKitFileInfo[]>([]);
  const [lastReport, setLastReport] = useState<InstallReport | null>(null);
  const [generatedScript, setGeneratedScript] = useState<string>('');
  const logSeq = useRef(0);

  const allPresets = useMemo(() => [...BUILT_IN_PRESETS, ...customPresets], [customPresets]);

  const stagedPackageIds = useMemo(() => {
    if (!offlineManifest?.packages) return new Set<string>();
    return new Set(offlineManifest.packages.filter((p) => p.verified).map((p) => p.packageId));
  }, [offlineManifest]);

  const addLog = useCallback((level: LogLevel, message: string, packageId?: string) => {
    logSeq.current += 1;
    const entry: LogEntry = {
      id: `log-${logSeq.current}-${Date.now()}`,
      timestamp: nowTime(),
      level,
      message,
      packageId,
    };
    setLogs((prev) => [entry, ...prev].slice(0, 400));
  }, []);

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettingsState((prev) => {
      const next = { ...prev, ...patch };
      try {
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-accent', settings.accentTheme);
  }, [settings.accentTheme]);

  const refreshSystem = useCallback(async () => {
    setLoadingSystem(true);
    try {
      if (window.rjspNative) {
        const res = await window.rjspNative.detectSystem();
        setSystem(res.system);
        const map: Record<string, DetectionRecord> = {};
        for (const d of res.detections) map[d.packageId] = d;
        setDetections(map);
        if (res.defaultOfflineDir) {
          setOfflineDir(res.defaultOfflineDir);
          setSettingsState((prev) => {
            const isProgramData = !prev.offlineDirectory || prev.offlineDirectory.toLowerCase().includes('programdata');
            if (isProgramData || res.isPortable) {
              return { ...prev, offlineDirectory: res.defaultOfflineDir! };
            }
            return prev;
          });
        }
        if (res.scanWarning) {
          addLog('warn', `Native Windows scan completed with fallback info (${res.detections.length} checks): ${res.scanWarning}`);
        } else {
          addLog('success', `Native Windows scan complete: ${res.system.osName} (${res.system.architecture}), ${res.detections.length} checks recorded.`);
        }
      } else {
        const res = await fetch('/api/system/info');
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = (await res.json()) as { system: SystemInfo };
        setSystem(data.system);
        addLog('info', `Preview host detected (${data.system.osName}, ${data.system.architecture}). Import a Windows scan JSON or run the native desktop app for live registry detection.`);
      }
    } catch (err) {
      addLog('error', `System detection failed: ${err instanceof Error ? err.message : 'Unknown error'}`);
    } finally {
      setLoadingSystem(false);
    }
  }, [addLog]);

  const refreshOfflineStatus = useCallback(async () => {
    if (window.rjspNative) {
      const res = await window.rjspNative.verifyOfflineDirectory(settings.offlineDirectory);
      setOfflineDir(settings.offlineDirectory);
      if (res.manifest) setOfflineManifest(res.manifest);
      return;
    }
    try {
      const res = await fetch('/api/offline/status');
      if (!res.ok) return;
      const data = (await res.json()) as { directory: string; manifest: OfflineManifest };
      setOfflineDir(data.directory);
      setOfflineManifest(data.manifest);
    } catch {
      // Non-fatal
    }
  }, [settings.offlineDirectory]);

  const refreshBuildKit = useCallback(async () => {
    if (window.rjspNative) return;
    try {
      const res = await fetch('/api/build-kit/status');
      if (!res.ok) return;
      const data = (await res.json()) as { files: BuildKitFileInfo[] };
      setBuildKitFiles(data.files);
    } catch {
      // Non-fatal
    }
  }, []);

  const checkForAppUpdates = useCallback(
    async (silent = false) => {
      setCheckingUpdate(true);
      try {
        let info: AppUpdateInfo;
        if (window.rjspNative?.checkForUpdates) {
          info = await window.rjspNative.checkForUpdates();
        } else {
          const res = await fetch('/api/updates/check');
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          info = (await res.json()) as AppUpdateInfo;
        }
        setUpdateInfo(info);
        if (!silent) {
          if (info.error) {
            addLog('warn', `Update check failed: ${info.error}`);
            setToastMessage({ type: 'error', text: `Update check failed: ${info.error}` });
          } else if (info.updateAvailable) {
            addLog('success', `Update available: RJSP AIO v${info.latestVersion} (current v${info.currentVersion}).`);
            setToastMessage({ type: 'info', text: `RJSP AIO v${info.latestVersion} is available on GitHub Releases.` });
          } else {
            addLog('info', `RJSP AIO v${info.currentVersion} is up to date.`);
            setToastMessage({ type: 'success', text: `You are on the latest version (v${info.currentVersion}).` });
          }
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Unable to check for updates.';
        setUpdateInfo({
          currentVersion: typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '1.0.8',
          updateAvailable: false,
          checkedAt: new Date().toISOString(),
          error: msg,
        });
        if (!silent) {
          addLog('warn', `Update check failed: ${msg}`);
          setToastMessage({ type: 'error', text: msg });
        }
      } finally {
        setCheckingUpdate(false);
      }
    },
    [addLog]
  );

  useEffect(() => {
    void refreshSystem();
    void refreshBuildKit();
    void checkForAppUpdates(true);
  }, [refreshSystem, refreshBuildKit, checkForAppUpdates]);

  useEffect(() => {
    void refreshOfflineStatus();
  }, [refreshOfflineStatus]);

  useEffect(() => {
    if (!window.rjspNative) return;
    return window.rjspNative.onInstallEvent((evt) => {
      setQueue((prev) => {
        const idx = prev.findIndex((item) => item.packageId === evt.packageId);
        if (idx === -1) return prev;
        const curr = prev[idx];
        const nextItem = {
          ...curr,
          state: evt.state,
          progress: evt.progress,
          stageLabel: evt.stageLabel,
          downloadBytes: evt.downloadBytes ?? curr.downloadBytes,
          totalBytes: evt.totalBytes ?? curr.totalBytes,
          exitCode: evt.exitCode ?? curr.exitCode,
          message: evt.message ?? curr.message,
          rebootRequired: evt.rebootRequired ?? curr.rebootRequired,
        };
        const copy = prev.slice();
        copy[idx] = nextItem;
        return copy;
      });
      if (evt.message) {
        addLog(evt.logLevel ?? 'info', `[${evt.packageId}] ${evt.message}`, evt.packageId);
      }
    });
  }, [addLog]);

  const togglePackageSelection = useCallback((id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const setCategorySelection = useCallback((category: RuntimeCategoryId, select: boolean) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      for (const pkg of RUNTIME_PACKAGES) {
        if (pkg.category !== category) continue;
        if (pkg.installType === 'check_only' || pkg.installType === 'retired') continue;
        if (select) next.add(pkg.id);
        else next.delete(pkg.id);
      }
      return next;
    });
  }, []);

  const setIdsSelection = useCallback((ids: string[], select: boolean) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      for (const id of ids) {
        if (select) next.add(id);
        else next.delete(id);
      }
      return next;
    });
  }, []);

  const planMode = useCallback(
    (mode: InstallMode, overrideIds?: string[]) => {
      if (!system) return { queued: [] as QueueItem[], skippedCount: 0 };
      setActiveMode(mode);
      const effectiveSystem: SystemInfo =
        system.executionEnv === 'web-preview' && !system.importedScanSource
          ? { ...system, architecture: 'x64' }
          : system;

      const { queue: resolved, skipped } = buildInstallQueue({
        mode,
        selectedIds: overrideIds ?? Array.from(selectedIds),
        system: effectiveSystem,
        detectionMap: detections,
        includeOptionalInFull: settings.includeOptionalInFull,
      });

      const items: QueueItem[] = resolved.map((pkg) => ({
        packageId: pkg.id,
        name: pkg.name,
        category: pkg.category,
        architecture: pkg.architecture,
        version: pkg.version,
        state: window.rjspNative ? 'pending' : 'planned',
        progress: 0,
        stageLabel: window.rjspNative ? 'Queued' : 'Planned (Windows script / native run ready)',
        isRepair: mode === 'repair',
      }));

      setQueue(items);
      setSkippedNotes(skipped.map((s) => ({ id: s.pkg.id, name: s.pkg.name, reason: s.reason })));

      const script = generatePowerShellScript({
        packages: resolved,
        javaDistribution: settings.javaDistribution,
        settings,
        mode,
      });
      setGeneratedScript(script);

      const reportItems = [
        ...resolved.map((pkg) => ({
          packageId: pkg.id,
          name: pkg.name,
          version: pkg.version,
          architecture: pkg.architecture,
          outcome: window.rjspNative ? 'Queued' : 'Planned',
          detail: pkg.officialUrl,
        })),
        ...skipped.map((s) => ({
          packageId: s.pkg.id,
          name: s.pkg.name,
          version: s.pkg.version,
          architecture: s.pkg.architecture,
          outcome: s.reason.includes('Already installed') ? 'Already Installed' : 'Skipped',
          detail: s.reason,
        })),
      ];

      setLastReport({
        generatedAt: new Date().toISOString(),
        system: effectiveSystem,
        mode,
        summary: {
          installed: 0,
          alreadyInstalled: skipped.filter((s) => s.reason.includes('Already installed')).length,
          updated: 0,
          failed: 0,
          skipped: skipped.filter((s) => !s.reason.includes('Already installed')).length,
          rebootRequired: 0,
        },
        items: reportItems,
      });

      addLog(
        'info',
        `Prepared ${mode.toUpperCase()} queue: ${resolved.length} packages ordered, ${skipped.length} superseded/incompatible/already present skipped.`
      );
      return { queued: items, skippedCount: skipped.length };
    },
    [system, selectedIds, detections, settings, addLog]
  );

  const executeNativeQueue = useCallback(
    async (mode: InstallMode, overrideIds?: string[]) => {
      if (!window.rjspNative) {
        return planMode(mode, overrideIds);
      }
      const { queued } = planMode(mode, overrideIds);
      if (queued.length === 0) return { queued, skippedCount: 0 };
      setIsRunningQueue(true);
      try {
        const res = await window.rjspNative.runQueue({
          packageIds: queued.map((q) => q.packageId),
          mode,
          settings,
          javaDistribution: settings.javaDistribution,
        });
        setLastReport(res.report);
        addLog('success', `Installation sequence finished for ${mode.toUpperCase()} mode.`);
        await refreshSystem();
      } catch (err) {
        addLog('error', `Installation engine error: ${err instanceof Error ? err.message : 'Unknown error'}`);
      } finally {
        setIsRunningQueue(false);
      }
      return { queued, skippedCount: 0 };
    },
    [planMode, settings, addLog, refreshSystem]
  );

  const cancelQueue = useCallback(async () => {
    if (window.rjspNative && isRunningQueue) {
      await window.rjspNative.cancelQueue();
      addLog('warn', 'Cancellation requested for active installation queue.');
    }
    setQueue((prev) =>
      prev.map((q) =>
        q.state === 'pending' || q.state === 'planned' || q.state === 'paused'
          ? { ...q, state: 'cancelled', stageLabel: 'Cancelled' }
          : q
      )
    );
    setIsRunningQueue(false);
    setIsPausedQueue(false);
  }, [isRunningQueue, addLog]);

  const pauseQueue = useCallback(async () => {
    if (window.rjspNative) {
      await window.rjspNative.pauseQueue();
    }
    setIsPausedQueue(true);
    setQueue((prev) =>
      prev.map((q) =>
        q.state === 'downloading' || q.state === 'pending' || q.state === 'planned'
          ? { ...q, state: 'paused', stageLabel: q.progress > 0 ? `Paused (${q.progress}%)` : 'Paused' }
          : q
      )
    );
    addLog('info', 'Queue paused.');
  }, [addLog]);

  const resumeQueue = useCallback(async () => {
    if (window.rjspNative) {
      await window.rjspNative.resumeQueue();
    }
    setIsPausedQueue(false);
    setQueue((prev) =>
      prev.map((q) =>
        q.state === 'paused'
          ? {
              ...q,
              state: window.rjspNative ? 'pending' : 'planned',
              stageLabel: window.rjspNative ? 'Resuming...' : 'Planned (Windows script / native run ready)',
            }
          : q
      )
    );
    addLog('info', 'Queue resumed.');
  }, [addLog]);

  const skipQueueItem = useCallback(
    async (packageId: string) => {
      if (window.rjspNative && isRunningQueue) {
        await window.rjspNative.skipCurrentPackage(packageId);
      }
      setQueue((prev) =>
        prev.map((q) => (q.packageId === packageId ? { ...q, state: 'skipped', stageLabel: 'Skipped by user' } : q))
      );
      addLog('warn', `Skipped package: ${packageId}`, packageId);
    },
    [isRunningQueue, addLog]
  );

  const removeQueueItem = useCallback(
    (packageId: string) => {
      setQueue((prev) => {
        const next = prev.filter((q) => q.packageId !== packageId);
        const pkgs = next
          .map((q) => ALL_CATALOG_PACKAGES.find((p) => p.id === q.packageId))
          .filter((p): p is NonNullable<typeof p> => Boolean(p));
        setGeneratedScript(
          generatePowerShellScript({
            packages: pkgs,
            javaDistribution: settings.javaDistribution,
            settings,
            mode: activeMode,
          })
        );
        return next;
      });
      addLog('info', `Removed ${packageId} from queue.`, packageId);
    },
    [settings, activeMode, addLog]
  );

  const clearCompletedQueue = useCallback(() => {
    setQueue((prev) => {
      const next = prev.filter((q) => q.state !== 'completed' && q.state !== 'skipped' && q.state !== 'cancelled');
      const pkgs = next
        .map((q) => ALL_CATALOG_PACKAGES.find((p) => p.id === q.packageId))
        .filter((p): p is NonNullable<typeof p> => Boolean(p));
      setGeneratedScript(
        generatePowerShellScript({
          packages: pkgs,
          javaDistribution: settings.javaDistribution,
          settings,
          mode: activeMode,
        })
      );
      return next;
    });
    addLog('info', 'Cleared completed, skipped, and cancelled items from queue.');
  }, [settings, activeMode, addLog]);

  const retryQueueItems = useCallback(
    async (packageIds: string[]) => {
      if (packageIds.length === 0) return;
      const targetSet = new Set(packageIds);
      setQueue((prev) =>
        prev.map((q) =>
          targetSet.has(q.packageId)
            ? {
                ...q,
                state: window.rjspNative ? 'pending' : 'planned',
                progress: 0,
                stageLabel: window.rjspNative ? 'Queued for retry' : 'Planned for retry',
                message: undefined,
                exitCode: undefined,
              }
            : q
        )
      );
      addLog('info', `Queued ${packageIds.length} item(s) for retry.`);
      if (window.rjspNative && !isRunningQueue) {
        setIsRunningQueue(true);
        setIsPausedQueue(false);
        try {
          const res = await window.rjspNative.runQueue({
            packageIds,
            mode: activeMode,
            settings,
            javaDistribution: settings.javaDistribution,
          });
          setLastReport(res.report);
          await refreshSystem();
        } catch (err) {
          addLog('error', `Retry error: ${err instanceof Error ? err.message : 'Unknown error'}`);
        } finally {
          setIsRunningQueue(false);
        }
      }
    },
    [isRunningQueue, activeMode, settings, addLog, refreshSystem]
  );

  const savePreset = useCallback(
    (input: { name: string; description: string; packageIds: string[]; includeMatchingGpuDriver?: boolean }) => {
      const cleanName = input.name.trim();
      const validIds = Array.from(new Set(input.packageIds));
      if (!cleanName || validIds.length === 0) {
        setToastMessage({ type: 'error', text: 'Enter a preset name and select at least one package.' });
        return null;
      }
      const preset: InstallPreset = {
        id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: cleanName.slice(0, 64),
        description: input.description.trim().slice(0, 180) || `${validIds.length} saved package(s)`,
        builtIn: false,
        packageIds: validIds,
        includeMatchingGpuDriver: Boolean(input.includeMatchingGpuDriver),
        createdAt: new Date().toISOString(),
      };
      setCustomPresets((prev) => {
        const next = [...prev, preset];
        saveCustomPresets(next);
        return next;
      });
      addLog('success', `Saved preset "${preset.name}" (${validIds.length} packages).`);
      setToastMessage({ type: 'success', text: `Saved preset "${preset.name}".` });
      return preset;
    },
    [addLog]
  );

  const deletePreset = useCallback(
    (presetId: string) => {
      setCustomPresets((prev) => {
        const next = prev.filter((p) => p.id !== presetId);
        saveCustomPresets(next);
        return next;
      });
      addLog('info', `Deleted custom preset ${presetId}.`);
    },
    [addLog]
  );

  const renamePreset = useCallback(
    (presetId: string, nextName: string) => {
      const trimmed = nextName.trim();
      if (!trimmed) return;
      setCustomPresets((prev) => {
        const next = prev.map((p) => (p.id === presetId ? { ...p, name: trimmed.slice(0, 64) } : p));
        saveCustomPresets(next);
        return next;
      });
    },
    []
  );

  const exportPresets = useCallback(async () => {
    const content = JSON.stringify(customPresets, null, 2);
    if (window.rjspNative) {
      const res = await window.rjspNative.saveTextFile({
        defaultName: 'rjsp-aio-presets.json',
        content,
        filters: [{ name: 'JSON Presets', extensions: ['json'] }],
      });
      if (res.ok) setToastMessage({ type: 'success', text: 'Exported custom presets.' });
      return;
    }
    triggerBrowserDownload('rjsp-aio-presets.json', content, 'application/json;charset=utf-8');
    setToastMessage({ type: 'success', text: 'Downloaded rjsp-aio-presets.json.' });
  }, [customPresets]);

  const importPresets = useCallback(
    (raw: string) => {
      const parsed = parsePresetsJson(raw);
      if (!parsed.ok) {
        setToastMessage({ type: 'error', text: parsed.error });
        addLog('error', `Preset import failed: ${parsed.error}`);
        return { ok: false, error: parsed.error };
      }
      setCustomPresets((prev) => {
        const next = [...prev, ...parsed.presets];
        saveCustomPresets(next);
        return next;
      });
      addLog('success', `Imported ${parsed.presets.length} custom preset(s).`);
      setToastMessage({ type: 'success', text: `Imported ${parsed.presets.length} preset(s).` });
      return { ok: true, count: parsed.presets.length };
    },
    [addLog]
  );

  const loadPresetSelection = useCallback(
    (preset: InstallPreset) => {
      const ids = resolvePresetPackageIds(preset, system);
      setSelectedIds(new Set(ids));
      addLog('info', `Loaded preset "${preset.name}" (${ids.length} packages selected).`);
      setToastMessage({ type: 'success', text: `Loaded "${preset.name}" (${ids.length} selected).` });
      return ids;
    },
    [system, addLog]
  );

  const verifyOfficialUrls = useCallback(
    async (packageIds: string[]) => {
      if (packageIds.length === 0) return;
      setProbing(true);
      addLog('info', `Verifying HTTPS reachability for ${packageIds.length} official vendor URLs...`);
      try {
        const res = await fetch('/api/catalog/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            packageIds,
            javaDistribution: settings.javaDistribution,
          }),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = (await res.json()) as { results: UrlProbeResult[] };
        setProbeResults((prev) => {
          const next = { ...prev };
          for (const r of data.results) next[r.packageId] = r;
          return next;
        });
        const okCount = data.results.filter((r) => r.reachable).length;
        addLog(
          okCount === data.results.length ? 'success' : 'warn',
          `URL verification complete: ${okCount}/${data.results.length} official vendor endpoints responded.`
        );
      } catch (err) {
        addLog('error', `URL verification failed: ${err instanceof Error ? err.message : 'Network error'}`);
      } finally {
        setProbing(false);
      }
    },
    [settings.javaDistribution, addLog]
  );

  const stageOfflinePackages = useCallback(
    async (packageIds: string[]) => {
      if (packageIds.length === 0) return;
      setStagingOffline(true);
      setStagingPackageIds((prev) => new Set([...prev, ...packageIds]));
      try {
        if (window.rjspNative) {
          const dir = settings.offlineDirectory || offlineDir || 'offline';
          addLog('info', `Downloading ${packageIds.length} package(s) into offline cache (${dir})...`);
          const res = await window.rjspNative.downloadOfflineCollection({
            packageIds,
            directory: dir,
            javaDistribution: settings.javaDistribution,
          });
          if (res.manifest) setOfflineManifest(res.manifest);
          if (res.targetDirectory) {
            setOfflineDir(res.targetDirectory);
            setSettingsState((prev) => ({ ...prev, offlineDirectory: res.targetDirectory! }));
          }
          if (res.ok) {
            const count = packageIds.length;
            const names = packageIds
              .map((id) => ALL_CATALOG_PACKAGES.find((p) => p.id === id)?.name || id)
              .slice(0, 2)
              .join(', ') + (count > 2 ? ` and ${count - 2} more` : '');
            addLog('success', `Offline staging complete for ${names}.`);
            setToastMessage({ type: 'success', text: `Staged ${names} into offline storage.` });
          } else {
            addLog('error', res.error ?? 'Offline download reported errors.');
            setToastMessage({ type: 'error', text: res.error ?? 'Offline download reported errors.' });
          }
          return;
        }

        addLog('info', `Staging ${Math.min(packageIds.length, 8)} packages on preview server with SHA-256 verification...`);
        const res = await fetch('/api/offline/stage', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            packageIds: packageIds.slice(0, 8),
            javaDistribution: settings.javaDistribution,
          }),
        });
        const data = (await res.json()) as {
          ok: boolean;
          staged?: Array<{ name: string }>;
          errors?: Array<{ packageId: string; error: string }>;
          manifest?: OfflineManifest;
          error?: string;
        };
        if (data.manifest) setOfflineManifest(data.manifest);
        if (data.staged && data.staged.length > 0) {
          addLog('success', `Staged ${data.staged.length} real package(s) into offline cache with SHA-256 hashes.`);
          setToastMessage({ type: 'success', text: `Staged ${data.staged.length} package(s) into offline cache.` });
        }
        if (data.errors && data.errors.length > 0) {
          for (const e of data.errors) {
            addLog('warn', `Offline stage [${e.packageId}]: ${e.error}`, e.packageId);
          }
          setToastMessage({ type: 'error', text: data.errors[0]?.error ?? 'Staging error' });
        }
        if (!data.ok && data.error) {
          addLog('error', data.error);
          setToastMessage({ type: 'error', text: data.error });
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Network error';
        addLog('error', `Offline staging failed: ${msg}`);
        setToastMessage({ type: 'error', text: `Offline staging failed: ${msg}` });
      } finally {
        setStagingOffline(false);
        setStagingPackageIds((prev) => {
          const next = new Set(prev);
          for (const id of packageIds) next.delete(id);
          return next;
        });
      }
    },
    [settings.offlineDirectory, offlineDir, settings.javaDistribution, addLog]
  );

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 4500);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const verifyOfflineCollection = useCallback(async () => {
    try {
      if (window.rjspNative) {
        const res = await window.rjspNative.verifyOfflineDirectory(settings.offlineDirectory);
        if (res.manifest) setOfflineManifest(res.manifest);
        addLog(
          res.ok ? 'success' : 'warn',
          `Offline verification complete: ${res.missing.length} missing, ${res.corrupted.length} checksum mismatch.`
        );
        return;
      }
      const res = await fetch('/api/offline/verify', { method: 'POST' });
      const data = (await res.json()) as {
        ok: boolean;
        valid: string[];
        missing: string[];
        corrupted: string[];
        manifest: OfflineManifest;
      };
      setOfflineManifest(data.manifest);
      addLog(
        data.ok ? 'success' : 'warn',
        `Offline manifest verified: ${data.valid.length} valid, ${data.missing.length} missing, ${data.corrupted.length} corrupted.`
      );
    } catch (err) {
      addLog('error', `Offline verification failed: ${err instanceof Error ? err.message : 'Error'}`);
    }
  }, [settings.offlineDirectory, addLog]);

  const removeOfflinePackage = useCallback(
    async (packageId: string) => {
      try {
        const res = await fetch(`/api/offline/package/${encodeURIComponent(packageId)}`, {
          method: 'DELETE',
        });
        const data = (await res.json()) as { ok: boolean; manifest?: OfflineManifest };
        if (data.manifest) setOfflineManifest(data.manifest);
        if (data.ok) addLog('info', `Removed ${packageId} from offline cache.`);
      } catch (err) {
        addLog('error', `Could not remove offline package: ${err instanceof Error ? err.message : 'Error'}`);
      }
    },
    [addLog]
  );

  const exportOfflineManifest = useCallback(async () => {
    const manifestToSave: OfflineManifest = offlineManifest ?? {
      schemaVersion: 1,
      appName: 'RJSP AIO',
      appVersion: typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '1.0.8',
      createdAt: new Date().toISOString(),
      directory: settings.offlineDirectory || offlineDir,
      packages: [],
    };
    const jsonText = JSON.stringify(manifestToSave, null, 2);
    if (window.rjspNative) {
      const res = await window.rjspNative.saveTextFile({
        defaultName: 'rjsp-aio-offline-manifest.json',
        content: jsonText,
        filters: [{ name: 'Offline Manifest JSON', extensions: ['json'] }],
      });
      if (res.ok) {
        addLog('success', `Exported offline manifest to ${res.path ?? 'selected file'}.`);
        setToastMessage({ type: 'success', text: 'Offline manifest exported.' });
      }
      return;
    }
    triggerBrowserDownload('rjsp-aio-offline-manifest.json', jsonText, 'application/json;charset=utf-8');
    addLog('success', 'Exported rjsp-aio-offline-manifest.json.');
    setToastMessage({ type: 'success', text: 'Downloaded rjsp-aio-offline-manifest.json.' });
  }, [offlineManifest, settings.offlineDirectory, offlineDir, addLog]);

  const importOfflineManifest = useCallback(
    async (raw: string) => {
      try {
        if (window.rjspNative?.importOfflineManifest) {
          const res = await window.rjspNative.importOfflineManifest({
            directory: settings.offlineDirectory || offlineDir,
            raw,
          });
          if (!res.ok) {
            setToastMessage({ type: 'error', text: res.error ?? 'Failed to import manifest.' });
            return { ok: false, error: res.error };
          }
          if (res.manifest) setOfflineManifest(res.manifest);
          addLog('success', `Imported ${res.importedCount ?? 0} entry/entries from offline manifest.`);
          setToastMessage({ type: 'success', text: `Imported ${res.importedCount ?? 0} manifest package(s).` });
          return { ok: true, count: res.importedCount ?? 0 };
        }

        const res = await fetch('/api/offline/manifest/import', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ raw }),
        });
        const data = (await res.json()) as {
          ok: boolean;
          importedCount?: number;
          manifest?: OfflineManifest;
          error?: string;
        };
        if (!res.ok || !data.ok) {
          const msg = data.error ?? `HTTP ${res.status}`;
          setToastMessage({ type: 'error', text: msg });
          addLog('error', `Manifest import failed: ${msg}`);
          return { ok: false, error: msg };
        }
        if (data.manifest) setOfflineManifest(data.manifest);
        addLog('success', `Imported ${data.importedCount ?? 0} entry/entries from offline manifest.`);
        setToastMessage({ type: 'success', text: `Imported ${data.importedCount ?? 0} manifest package(s).` });
        return { ok: true, count: data.importedCount ?? 0 };
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Invalid manifest JSON.';
        setToastMessage({ type: 'error', text: msg });
        addLog('error', `Manifest import failed: ${msg}`);
        return { ok: false, error: msg };
      }
    },
    [settings.offlineDirectory, offlineDir, addLog]
  );

  const importSystemScanJson = useCallback(
    (jsonText: string) => {
      try {
        const parsed = JSON.parse(jsonText) as {
          system?: Partial<SystemInfo>;
          detections?: DetectionRecord[];
        };
        if (!parsed.system || !Array.isArray(parsed.detections)) {
          throw new Error('Expected JSON containing "system" object and "detections" array from scan-system.ps1.');
        }
        setSystem((prev) => ({
          executionEnv: 'web-preview',
          osName: parsed.system?.osName ?? prev?.osName ?? 'Windows 10/11',
          osPlatform: 'win32',
          osVersion: parsed.system?.osVersion ?? prev?.osVersion ?? 'Unknown',
          buildNumber: parsed.system?.buildNumber ?? '0',
          architecture: parsed.system?.architecture ?? 'x64',
          hostname: parsed.system?.hostname ?? 'IMPORTED-PC',
          cpuModel: parsed.system?.cpuModel ?? prev?.cpuModel ?? 'Unknown',
          ramTotalGB: parsed.system?.ramTotalGB ?? 0,
          diskFreeGB: parsed.system?.diskFreeGB ?? 0,
          diskTotalGB: parsed.system?.diskTotalGB ?? 0,
          gpuName: parsed.system?.gpuName ?? 'Unknown',
          gpuVendor: parsed.system?.gpuVendor ?? 'unknown',
          isAdmin: Boolean(parsed.system?.isAdmin),
          internetConnected: true,
          directXVersion: parsed.system?.directXVersion ?? 'Unknown',
          powershellAvailable: true,
          importedScanSource: parsed.system?.hostname ?? 'Uploaded scan',
          scannedAt: parsed.system?.scannedAt ?? new Date().toISOString(),
        }));
        const map: Record<string, DetectionRecord> = {};
        for (const d of parsed.detections) {
          if (d.packageId && d.status) map[d.packageId] = d;
        }
        setDetections(map);
        addLog('success', `Imported Windows scan from ${parsed.system?.hostname ?? 'file'} (${parsed.detections.length} runtime checks).`);
        return { ok: true };
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Invalid JSON file.';
        addLog('error', `Failed to import scan: ${msg}`);
        return { ok: false, error: msg };
      }
    },
    [addLog]
  );

  const categoryCounts = useMemo(() => {
    const counts: Record<RuntimeCategoryId, number> = {
      vcpp: 0,
      netfx: 0,
      dotnet: 0,
      directx: 0,
      java: 0,
      ms_extra: 0,
      game_extra: 0,
    };
    for (const pkg of RUNTIME_PACKAGES) {
      if (pkg.category !== 'softwares') counts[pkg.category] += 1;
    }
    return counts;
  }, []);

  const summaryStats = useMemo(() => {
    let installed = 0;
    let missing = 0;
    let updates = 0;
    let incompatible = 0;
    if (!system) return { installed, missing, updates, incompatible, total: RUNTIME_PACKAGES.length };
    for (const pkg of RUNTIME_PACKAGES) {
      if (pkg.supersededBy || pkg.installType === 'check_only') continue;
      const status = getEffectiveStatus(pkg, system, detections);
      if (status === 'Installed') installed += 1;
      else if (status === 'Update Available' || status === 'Outdated' || status === 'Repair Recommended') updates += 1;
      else if (status === 'Not Compatible') incompatible += 1;
      else missing += 1;
    }
    return { installed, missing, updates, incompatible, total: installed + missing + updates + incompatible };
  }, [system, detections]);

  const clearLogs = useCallback(() => setLogs([]), []);
  const dismissToast = useCallback(() => setToastMessage(null), []);

  return {
    settings,
    updateSettings,
    system,
    loadingSystem,
    detections,
    selectedIds,
    togglePackageSelection,
    setCategorySelection,
    setIdsSelection,
    activeMode,
    queue,
    skippedNotes,
    isRunningQueue,
    isPausedQueue,
    planMode,
    executeNativeQueue,
    cancelQueue,
    pauseQueue,
    resumeQueue,
    skipQueueItem,
    removeQueueItem,
    clearCompletedQueue,
    retryQueueItems,
    allPresets,
    customPresets,
    savePreset,
    deletePreset,
    renamePreset,
    exportPresets,
    importPresets,
    loadPresetSelection,
    updateInfo,
    checkingUpdate,
    checkForAppUpdates,
    logs,
    addLog,
    clearLogs,
    probeResults,
    probing,
    verifyOfficialUrls,
    offlineManifest,
    offlineDir,
    stagingOffline,
    stagingPackageIds,
    stagedPackageIds,
    toastMessage,
    dismissToast,
    stageOfflinePackages,
    verifyOfflineCollection,
    removeOfflinePackage,
    exportOfflineManifest,
    importOfflineManifest,
    refreshOfflineStatus,
    buildKitFiles,
    lastReport,
    generatedScript,
    refreshSystem,
    importSystemScanJson,
    categoryCounts,
    summaryStats,
  };
}
