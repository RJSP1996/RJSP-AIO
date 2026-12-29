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
} from 'lucide-react';
import { RUNTIME_CATEGORIES, RUNTIME_PACKAGES } from '../shared/catalog';
import { getEffectiveStatus } from '../shared/rules';
import type {
  DetectionRecord,
  InstallMode,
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
}: DashboardViewProps) {
  const isNative = Boolean(window.rjspNative?.isNative) || system?.executionEnv === 'windows-native';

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
                {system ? `${system.diskFreeGB} GB free` : '—'}
              </div>
              <div className="text-[11px] text-[#8b95a5] font-mono tabular-nums mt-0.5">
                {system ? `${system.diskTotalGB} GB total · ${system.ramTotalGB} GB RAM` : '—'}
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
