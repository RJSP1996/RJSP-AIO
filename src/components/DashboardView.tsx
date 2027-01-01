import {
  Zap,
  Package,
  SlidersHorizontal,
  Wrench,
  HardDriveDownload,
  RefreshCw,
  ShieldCheck,
  ShieldAlert,
  Wifi,
  WifiOff,
  ChevronRight,
  Cpu,
  HardDrive,
  Monitor,
  Layers,
  Bookmark,
  Plus,
  Trash2,
  Download,
  Upload,
  Play,
  Check,
  MonitorCheck,
} from 'lucide-react';
import { useRef, useState } from 'react';
import { RUNTIME_CATEGORIES, RUNTIME_PACKAGES } from '../shared/catalog';
import { getRecommendedGpuDriverId, inferGpuVendor, resolvePresetPackageIds } from '../shared/features';
import { getEffectiveStatus } from '../shared/rules';
import type {
  DetectionRecord,
  InstallMode,
  InstallPreset,
  NavSection,
  RuntimeCategoryId,
  SystemInfo,
} from '../shared/types';
import { AppIcon } from './AppIcon';

interface DashboardViewProps {
  system: SystemInfo | null;
  loadingSystem: boolean;
  detections: Record<string, DetectionRecord>;
  summaryStats: {
    installed: number;
    missing: number;
    updates: number;
    incompatible: number;
    total: number;
  };
  onRefreshSystem: () => void;
  onStartMode: (mode: InstallMode) => void;
  onOpenSection: (section: NavSection) => void;
  onRequestAdmin: () => void;
  selectedCount: number;
  presets: InstallPreset[];
  customPresetsCount: number;
  onApplyPreset: (preset: InstallPreset, queueImmediately: boolean) => void;
  onSaveCurrentAsPreset: (input: { name: string; description: string; includeMatchingGpuDriver: boolean }) => void;
  onDeletePreset: (presetId: string) => void;
  onExportPresets: () => void;
  onImportPresets: (raw: string) => void;
  onOpenMatchedDrivers: () => void;
}

export function DashboardView({
  system,
  loadingSystem,
  detections,
  summaryStats,
  onRefreshSystem,
  onStartMode,
  onOpenSection,
  onRequestAdmin,
  selectedCount,
  presets,
  customPresetsCount,
  onApplyPreset,
  onSaveCurrentAsPreset,
  onDeletePreset,
  onExportPresets,
  onImportPresets,
  onOpenMatchedDrivers,
}: DashboardViewProps) {
  const isNative = Boolean(window.rjspNative?.isNative) || system?.executionEnv === 'windows-native';
  const [showSaveForm, setShowSaveForm] = useState(false);
  const [presetName, setPresetName] = useState('');
  const [presetDesc, setPresetDesc] = useState('');
  const [presetIncludeGpu, setPresetIncludeGpu] = useState(false);
  const presetFileInputRef = useRef<HTMLInputElement>(null);

  const detectedGpuVendor = inferGpuVendor(system?.gpuVendor, system?.gpuName);
  const recommendedDriverId = getRecommendedGpuDriverId(system?.gpuVendor, system?.gpuName);

  const handleSavePresetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!presetName.trim()) return;
    onSaveCurrentAsPreset({
      name: presetName.trim(),
      description: presetDesc.trim(),
      includeMatchingGpuDriver: presetIncludeGpu,
    });
    setPresetName('');
    setPresetDesc('');
    setPresetIncludeGpu(false);
    setShowSaveForm(false);
  };

  const handleImportPresetClick = async () => {
    if (window.rjspNative?.openTextFile) {
      const res = await window.rjspNative.openTextFile({
        filters: [{ name: 'JSON Presets', extensions: ['json'] }],
      });
      if (res.ok && res.content) onImportPresets(res.content);
      return;
    }
    presetFileInputRef.current?.click();
  };

  const getCategoryStats = (categoryId: RuntimeCategoryId) => {
    const pkgs = RUNTIME_PACKAGES.filter(
      (p) => p.category === categoryId && !p.supersededBy && p.installType !== 'check_only'
    );
    let installed = 0;
    let incompatible = 0;
    for (const pkg of pkgs) {
      if (!system) continue;
      const status = getEffectiveStatus(pkg, system, detections);
      if (status === 'Installed') installed += 1;
      else if (status === 'Not Compatible') incompatible += 1;
    }
    return { total: pkgs.length, installed, incompatible };
  };

  return (
    <div className="max-w-[1200px] mx-auto px-5 sm:px-7 py-6 space-y-6">
      {/* Header / Brand Lockup */}
      <section className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <AppIcon size={56} className="rounded-xl shadow-lg" alt="RJSP AIO logo" />
          <div className="min-w-0">
            <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-[#f1f5f9] leading-tight text-balance">
              RJSP AIO
            </h1>
            <p className="text-sm text-[#a1aab7] mt-0.5">
              All-in-One Windows Runtime Installer · Made by: RJSP (Rodney Jan S. Parian)
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onRefreshSystem}
            disabled={loadingSystem}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-md bg-[#20242a] hover:bg-[#2a3039] border border-white/[0.08] text-xs font-medium text-[#e2e8f0] disabled:opacity-50 btn-press whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          >
            <RefreshCw size={14} className={loadingSystem ? 'animate-spin' : ''} />
            <span>{loadingSystem ? 'Scanning...' : 'Rescan System'}</span>
          </button>
          {isNative && !system?.isAdmin && (
            <button
              type="button"
              onClick={onRequestAdmin}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-md bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/30 text-xs font-medium text-amber-300 btn-press whitespace-nowrap"
            >
              <ShieldAlert size={14} />
              <span>Elevate as Admin</span>
            </button>
          )}
        </div>
      </section>

      {/* Honest execution environment callout when running inside Web Preview */}
      {!isNative && system && !system.importedScanSource && (
        <div className="rounded-lg bg-[#20242a] border border-white/[0.08] px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="text-xs text-[#cbd5e1] leading-relaxed">
            <span className="font-semibold text-[#f1f5f9]">Web Preview Mode:</span> Live Windows registry detection and silent <code className="font-mono text-[#f1f5f9]">.exe</code> execution require the native RJSP AIO Windows desktop app. You can still plan exact dependency queues, verify official vendor HTTPS links, stage offline packages with SHA-256 hashes, generate a runnable Windows PowerShell script, or import a real Windows scan JSON.
          </div>
          <button
            type="button"
            onClick={() => onOpenSection('reports')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#2a3039] hover:bg-[#323944] text-xs font-medium text-[#f1f5f9] border border-white/[0.08] whitespace-nowrap shrink-0 btn-press self-start sm:self-center"
          >
            <span>Open Build Kit</span>
            <ChevronRight size={13} />
          </button>
        </div>
      )}

      {/* System Information Strip */}
      <section aria-label="System information">
        <div className="flex items-center justify-between mb-2.5">
          <h2 className="text-xs font-semibold text-[#a1aab7]">System Information</h2>
          <span className="text-xs text-[#707a88] font-mono tabular-nums">
            {system ? `${summaryStats.installed}/${summaryStats.total} verified installed` : 'Detecting host...'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
          <div className="rounded-lg bg-[#20242a] border border-white/[0.07] p-4 flex items-start gap-3">
            <Monitor size={17} className="text-[#8b95a5] mt-0.5 shrink-0" />
            <div className="min-w-0">
              <div className="text-[11px] text-[#707a88]">Operating System</div>
              <div className="text-[13px] font-semibold text-[#f1f5f9] truncate mt-0.5">
                {system?.osName ?? 'Detecting...'}
              </div>
              <div className="text-[11px] text-[#8b95a5] font-mono tabular-nums mt-0.5 truncate">
                {system ? `Build ${system.buildNumber} · ${system.architecture}` : '—'}
              </div>
            </div>
          </div>

          <div className="rounded-lg bg-[#20242a] border border-white/[0.07] p-4 flex items-start gap-3">
            <Cpu size={17} className="text-[#8b95a5] mt-0.5 shrink-0" />
            <div className="min-w-0">
              <div className="text-[11px] text-[#707a88]">Processor &amp; GPU</div>
              <div className="text-[13px] font-semibold text-[#f1f5f9] truncate mt-0.5">
                {system?.cpuModel ?? 'Detecting...'}
              </div>
              <div className="text-[11px] text-[#8b95a5] truncate mt-0.5">
                {system ? `${system.gpuName} · ${system.directXVersion}` : '—'}
              </div>
            </div>
          </div>

          <div className="rounded-lg bg-[#20242a] border border-white/[0.07] p-4 flex items-start gap-3">
            <HardDrive size={17} className="text-[#8b95a5] mt-0.5 shrink-0" />
            <div className="min-w-0">
              <div className="text-[11px] text-[#707a88]">Storage &amp; Memory</div>
              <div className="text-[13px] font-semibold text-[#f1f5f9] font-mono tabular-nums mt-0.5">
                {system
                  ? system.diskTotalGB > 0
                    ? `${system.diskFreeGB} GB free`
                    : 'Disk info unavailable'
                  : '—'}
              </div>
              <div className="text-[11px] text-[#8b95a5] font-mono tabular-nums mt-0.5">
                {system
                  ? system.diskTotalGB > 0
                    ? `${system.diskTotalGB} GB total · ${system.ramTotalGB} GB RAM`
                    : `${system.ramTotalGB} GB RAM`
                  : '—'}
              </div>
            </div>
          </div>

          <div className="rounded-lg bg-[#20242a] border border-white/[0.07] p-4 flex items-start gap-3">
            {system?.internetConnected ? (
              <Wifi size={17} className="text-emerald-400 mt-0.5 shrink-0" />
            ) : (
              <WifiOff size={17} className="text-amber-400 mt-0.5 shrink-0" />
            )}
            <div className="min-w-0">
              <div className="text-[11px] text-[#707a88]">Privileges &amp; Network</div>
              <div className="text-[13px] font-semibold text-[#f1f5f9] flex items-center gap-1.5 mt-0.5">
                {system?.isAdmin ? (
                  <>
                    <ShieldCheck size={13} className="text-emerald-400 shrink-0" />
                    <span>Administrator</span>
                  </>
                ) : (
                  <span>Standard User</span>
                )}
              </div>
              <div className="text-[11px] text-[#8b95a5] mt-0.5">
                {system?.internetConnected ? 'Official vendor HTTPS reachable' : 'Offline / unreachable'}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Primary Installation Modes */}
      <section aria-label="Installation modes">
        <h2 className="text-xs font-semibold text-[#a1aab7] mb-2.5">Installation Modes</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-2.5">
          <button
            type="button"
            onClick={() => onStartMode('express')}
            className="text-left rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] p-4 flex flex-col justify-between gap-3 text-white btn-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#16181c] focus-visible:ring-[var(--accent)]"
          >
            <div className="flex items-center justify-between">
              <Zap size={18} strokeWidth={2} />
              <ChevronRight size={15} className="opacity-80" />
            </div>
            <div>
              <div className="text-sm font-semibold">Express Install</div>
              <div className="text-[11.5px] text-white/80 mt-0.5 leading-snug">
                Recommended essentials, v14 unified
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onStartMode('full')}
            className="text-left rounded-lg bg-[#20242a] hover:bg-[#262b33] border border-white/[0.08] p-4 flex flex-col justify-between gap-3 text-[#f1f5f9] btn-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          >
            <div className="flex items-center justify-between text-[#a1aab7]">
              <Package size={18} strokeWidth={1.8} />
              <ChevronRight size={15} />
            </div>
            <div>
              <div className="text-sm font-semibold">Full Install</div>
              <div className="text-[11.5px] text-[#8b95a5] mt-0.5 leading-snug">
                All compatible &amp; legacy runtimes
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onStartMode('custom')}
            className="text-left rounded-lg bg-[#20242a] hover:bg-[#262b33] border border-white/[0.08] p-4 flex flex-col justify-between gap-3 text-[#f1f5f9] btn-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          >
            <div className="flex items-center justify-between text-[#a1aab7]">
              <SlidersHorizontal size={18} strokeWidth={1.8} />
              <span className="text-[11px] font-mono tabular-nums text-[#8b95a5]">{selectedCount}</span>
            </div>
            <div>
              <div className="text-sm font-semibold">Custom Install</div>
              <div className="text-[11.5px] text-[#8b95a5] mt-0.5 leading-snug">
                Queue selected components
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onStartMode('repair')}
            className="text-left rounded-lg bg-[#20242a] hover:bg-[#262b33] border border-white/[0.08] p-4 flex flex-col justify-between gap-3 text-[#f1f5f9] btn-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          >
            <div className="flex items-center justify-between text-[#a1aab7]">
              <Wrench size={18} strokeWidth={1.8} />
              <ChevronRight size={15} />
            </div>
            <div>
              <div className="text-sm font-semibold">Repair</div>
              <div className="text-[11.5px] text-[#8b95a5] mt-0.5 leading-snug">
                Repair existing runtimes
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onOpenSection('offline')}
            className="text-left rounded-lg bg-[#20242a] hover:bg-[#262b33] border border-white/[0.08] p-4 flex flex-col justify-between gap-3 text-[#f1f5f9] btn-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          >
            <div className="flex items-center justify-between text-[#a1aab7]">
              <HardDriveDownload size={18} strokeWidth={1.8} />
              <ChevronRight size={15} />
            </div>
            <div>
              <div className="text-sm font-semibold">Offline Installer</div>
              <div className="text-[11.5px] text-[#8b95a5] mt-0.5 leading-snug">
                Manage cached collections
              </div>
            </div>
          </button>
        </div>
      </section>

      {/* Saved PC Presets & One-Click Bundles */}
      <section aria-label="Saved PC presets and bundles" className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-xs font-semibold text-[#a1aab7]">Saved PC Presets &amp; One-Click Bundles</h2>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <input
              ref={presetFileInputRef}
              type="file"
              accept=".json,application/json"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onload = () => onImportPresets(String(reader.result || ''));
                reader.readAsText(file);
                e.target.value = '';
              }}
            />
            <button
              type="button"
              onClick={() => void handleImportPresetClick()}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-[#20242a] hover:bg-[#2a3039] border border-white/[0.08] text-[11px] font-medium text-[#cbd5e1] btn-press whitespace-nowrap"
            >
              <Upload size={12} />
              <span>Import</span>
            </button>
            {customPresetsCount > 0 && (
              <button
                type="button"
                onClick={onExportPresets}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-[#20242a] hover:bg-[#2a3039] border border-white/[0.08] text-[11px] font-medium text-[#cbd5e1] btn-press whitespace-nowrap"
              >
                <Download size={12} />
                <span>Export ({customPresetsCount})</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowSaveForm((v) => !v)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-[#2a3039] hover:bg-[var(--accent)] border border-white/[0.08] text-[11px] font-medium text-[#f1f5f9] btn-press whitespace-nowrap"
            >
              <Plus size={12} />
              <span>Save Selection ({selectedCount})</span>
            </button>
          </div>
        </div>

        {showSaveForm && (
          <form
            onSubmit={handleSavePresetSubmit}
            className="rounded-lg bg-[#1b1e23] border border-white/[0.1] p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
          >
            <div className="md:col-span-4 space-y-1">
              <label htmlFor="preset-name-input" className="text-[11px] text-[#a1aab7]">
                Preset Name
              </label>
              <input
                id="preset-name-input"
                type="text"
                value={presetName}
                onChange={(e) => setPresetName(e.target.value)}
                placeholder="e.g. Shop Build 2027"
                required
                className="w-full px-3 py-1.5 rounded-md bg-[#16181c] border border-white/[0.08] text-xs text-[#f1f5f9] placeholder:text-[#707a88] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
              />
            </div>
            <div className="md:col-span-5 space-y-1">
              <label htmlFor="preset-desc-input" className="text-[11px] text-[#a1aab7]">
                Short Description (Optional)
              </label>
              <input
                id="preset-desc-input"
                type="text"
                value={presetDesc}
                onChange={(e) => setPresetDesc(e.target.value)}
                placeholder="Runtimes + browsers + tools for client PCs"
                className="w-full px-3 py-1.5 rounded-md bg-[#16181c] border border-white/[0.08] text-xs text-[#f1f5f9] placeholder:text-[#707a88] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
              />
            </div>
            <div className="md:col-span-3 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowSaveForm(false)}
                className="px-3 py-1.5 rounded-md text-xs text-[#a1aab7] hover:text-white hover:bg-white/[0.06] btn-press"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={selectedCount === 0 || !presetName.trim()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-xs font-medium text-white disabled:opacity-45 btn-press"
              >
                <Check size={13} />
                <span>Save Preset</span>
              </button>
            </div>
            <label className="md:col-span-12 flex items-center gap-2 text-[11px] text-[#a1aab7] cursor-pointer">
              <input
                type="checkbox"
                checked={presetIncludeGpu}
                onChange={(e) => setPresetIncludeGpu(e.target.checked)}
                className="h-3.5 w-3.5 accent-[var(--accent)]"
              />
              <span>Automatically include the recommended display driver matching the scanned GPU</span>
            </label>
          </form>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          {presets.map((preset) => {
            const count = resolvePresetPackageIds(preset, system).length;
            return (
              <div
                key={preset.id}
                className="rounded-lg bg-[#20242a] border border-white/[0.07] hover:border-white/[0.14] p-4 flex flex-col gap-2.5 transition-colors"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <Bookmark
                      size={14}
                      className={preset.builtIn ? 'text-[var(--accent-text)] shrink-0' : 'text-emerald-400 shrink-0'}
                    />
                    <span className="text-[13px] font-semibold text-[#f1f5f9] truncate">
                      {preset.name}
                    </span>
                  </div>
                  {!preset.builtIn && (
                    <button
                      type="button"
                      onClick={() => onDeletePreset(preset.id)}
                      className="text-[#707a88] hover:text-rose-400 p-0.5 rounded btn-press shrink-0"
                      aria-label={`Delete preset ${preset.name}`}
                      title="Delete custom preset"
                    >
                      <Trash2 size={13} />
                    </button>
                  )}
                </div>

                <p className="text-[11.5px] text-[#8b95a5] leading-relaxed line-clamp-2 flex-1">
                  {preset.description}
                </p>

                <div className="flex items-center justify-between text-[11px] text-[#707a88] font-mono tabular-nums pt-1">
                  <span>{count} packages</span>
                  <span>{preset.builtIn ? 'Built-in' : 'Custom'}</span>
                </div>

                <div className="flex items-center gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() => onApplyPreset(preset, true)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-md bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[11px] font-medium text-white btn-press whitespace-nowrap"
                  >
                    <Play size={11} />
                    <span>Queue Bundle</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onApplyPreset(preset, false)}
                    className="inline-flex items-center justify-center px-2.5 py-1.5 rounded-md bg-[#2a3039] hover:bg-[#323944] border border-white/[0.07] text-[11px] font-medium text-[#e2e8f0] btn-press whitespace-nowrap"
                  >
                    Load
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {detectedGpuVendor && recommendedDriverId && (
          <div className="rounded-lg bg-[#20242a] border border-emerald-500/25 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-xs text-[#e2e8f0]">
              <MonitorCheck size={16} className="text-emerald-400 shrink-0" />
              <span>
                Detected <span className="font-semibold text-white uppercase">{detectedGpuVendor}</span> GPU
                {system?.gpuName ? ` (${system.gpuName})` : ''}. Matching offline display drivers are highlighted automatically.
              </span>
            </div>
            <button
              type="button"
              onClick={onOpenMatchedDrivers}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-xs font-medium text-emerald-300 btn-press whitespace-nowrap self-start sm:self-center"
            >
              <span>View Matched Drivers</span>
              <ChevronRight size={13} />
            </button>
          </div>
        )}
      </section>

      {/* Runtime Categories Overview */}
      <section aria-label="Runtime categories">
        <div className="flex items-center justify-between mb-2.5">
          <h2 className="text-xs font-semibold text-[#a1aab7]">Runtime Categories</h2>
          <span className="text-xs text-[#707a88] font-mono tabular-nums">
            {RUNTIME_CATEGORIES.length} categories · {RUNTIME_PACKAGES.length} catalog entries
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {RUNTIME_CATEGORIES.map((cat) => {
            const stats = getCategoryStats(cat.id);
            const pct = stats.total > 0 ? Math.round((stats.installed / stats.total) * 100) : 0;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onOpenSection(cat.id)}
                className="group text-left rounded-lg bg-[#20242a] hover:bg-[#262b33] border border-white/[0.07] hover:border-white/[0.14] p-4 flex flex-col gap-3 btn-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <Layers size={15} className="text-[var(--accent-text)] shrink-0" />
                    <span className="text-sm font-semibold text-[#f1f5f9] truncate">
                      {cat.shortTitle}
                    </span>
                  </div>
                  <span className="text-xs font-mono tabular-nums text-[#8b95a5] shrink-0">
                    {stats.installed}/{stats.total}
                  </span>
                </div>

                <p className="text-xs text-[#8b95a5] leading-relaxed line-clamp-2">
                  {cat.description}
                </p>

                <div className="mt-auto pt-1 space-y-1.5">
                  <div className="h-1.5 rounded-full bg-[#16181c] overflow-hidden">
                    <div
                      className="h-full bg-[var(--accent)] rounded-full transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-[#707a88]">
                    <span>
                      {stats.installed > 0
                        ? `${stats.installed} installed`
                        : system?.importedScanSource || isNative
                          ? 'None detected'
                          : 'Awaiting Windows scan'}
                    </span>
                    <span className="group-hover:text-[#e2e8f0] transition-colors">Inspect →</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
