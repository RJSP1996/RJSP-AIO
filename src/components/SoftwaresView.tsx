import { memo, useDeferredValue, useMemo, useState } from 'react';
import {
  Search,
  CheckSquare,
  Square,
  Globe,
  HardDriveDownload,
  ExternalLink,
  ListPlus,
  ShieldCheck,
  AlertCircle,
  Loader2,
  Check,
  Download,
  LayoutGrid,
  List,
  MonitorCheck,
} from 'lucide-react';
import { SOFTWARE_GROUPS, SOFTWARE_PACKAGES } from '../shared/catalog';
import {
  getDriverMatchLevel,
  getRecommendedGpuDriverId,
  inferGpuVendor,
} from '../shared/features';
import { getEffectiveStatus } from '../shared/rules';
import type {
  CatalogViewMode,
  DetectionRecord,
  SoftwareGroup,
  SystemInfo,
  UrlProbeResult,
} from '../shared/types';
import { StatusLabel } from './StatusLabel';

interface SoftwaresViewProps {
  isNative: boolean;
  system: SystemInfo | null;
  detections: Record<string, DetectionRecord>;
  selectedIds: Set<string>;
  onToggleSelect: (id: string) => void;
  onSelectMany: (ids: string[], select: boolean) => void;
  probeResults: Record<string, UrlProbeResult>;
  probing: boolean;
  onVerifyUrls: (ids: string[]) => void;
  onStageOffline: (ids: string[]) => void;
  stagingOffline: boolean;
  stagingPackageIds?: Set<string>;
  stagedPackageIds?: Set<string>;
  onQueueSelected: (ids: string[]) => void;
  viewMode?: CatalogViewMode;
  onChangeViewMode?: (mode: CatalogViewMode) => void;
  initialGroup?: 'all' | SoftwareGroup;
}

function formatPackageSize(mb: number): string {
  if (mb >= 1024) {
    return `${(mb / 1024).toFixed(2)} GB`;
  }
  return `${mb} MB`;
}

export const SoftwaresView = memo(function SoftwaresView({
  isNative,
  system,
  detections,
  selectedIds,
  onToggleSelect,
  onSelectMany,
  probeResults,
  probing,
  onVerifyUrls,
  onStageOffline,
  stagingOffline,
  stagingPackageIds = new Set(),
  stagedPackageIds = new Set(),
  onQueueSelected,
  viewMode = 'table',
  onChangeViewMode,
  initialGroup = 'all',
}: SoftwaresViewProps) {
  const [search, setSearch] = useState('');
  const deferredSearch = useDeferredValue(search);
  const [groupFilter, setGroupFilter] = useState<'all' | SoftwareGroup>(initialGroup);

  const detectedGpuVendor = useMemo(
    () => inferGpuVendor(system?.gpuVendor, system?.gpuName),
    [system?.gpuVendor, system?.gpuName]
  );
  const recommendedDriverId = useMemo(
    () => getRecommendedGpuDriverId(system?.gpuVendor, system?.gpuName),
    [system?.gpuVendor, system?.gpuName]
  );

  const groupCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const pkg of SOFTWARE_PACKAGES) {
      if (pkg.softwareGroup) {
        map[pkg.softwareGroup] = (map[pkg.softwareGroup] ?? 0) + 1;
      }
    }
    return map;
  }, []);

  const filtered = useMemo(() => {
    const q = deferredSearch.trim().toLowerCase();
    const list = SOFTWARE_PACKAGES.filter((pkg) => {
      if (groupFilter !== 'all' && pkg.softwareGroup !== groupFilter) return false;
      if (q) {
        const hay = `${pkg.name} ${pkg.version} ${pkg.vendor} ${pkg.description}`.toLowerCase();
        return hay.includes(q);
      }
      return true;
    });
    if (groupFilter === 'drivers' && detectedGpuVendor) {
      return [...list].sort((a, b) => {
        const rank = (lvl: 'primary' | 'secondary' | null) => (lvl === 'primary' ? 0 : lvl === 'secondary' ? 1 : 2);
        return (
          rank(getDriverMatchLevel(a, system?.gpuVendor, system?.gpuName)) -
          rank(getDriverMatchLevel(b, system?.gpuVendor, system?.gpuName))
        );
      });
    }
    return list;
  }, [groupFilter, deferredSearch, detectedGpuVendor, system?.gpuVendor, system?.gpuName]);

  const filteredIds = useMemo(() => filtered.map((p) => p.id), [filtered]);

  const queueableIds = useMemo(
    () => filtered.filter((p) => p.installType !== 'check_only' && p.installType !== 'retired').map((p) => p.id),
    [filtered]
  );
  const selectedQueueableIds = useMemo(
    () => queueableIds.filter((id) => selectedIds.has(id)),
    [queueableIds, selectedIds]
  );

  const stageableSelected = useMemo(
    () =>
      filtered.filter(
        (p) =>
          selectedIds.has(p.id) &&
          p.installType !== 'check_only' &&
          p.installType !== 'retired' &&
          (isNative || p.approxSizeMB <= 120)
      ),
    [filtered, selectedIds, isNative]
  );

  return (
    <div className="max-w-[1200px] mx-auto px-5 sm:px-7 py-6 space-y-5">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold text-[#f1f5f9] tracking-tight">
            Softwares (100% Offline Installers)
          </h1>
          <p className="text-sm text-[#a1aab7] mt-1">
            Microsoft 365 offline editions and essential daily-use Windows software downloaded directly from official vendor HTTPS endpoints for offline deployment.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onVerifyUrls(filteredIds)}
            disabled={probing || filteredIds.length === 0}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md bg-[#20242a] hover:bg-[#2a3039] border border-white/[0.08] text-xs font-medium text-[#e2e8f0] disabled:opacity-45 btn-press whitespace-nowrap"
          >
            <Globe size={14} />
            <span>{probing ? 'Verifying...' : 'Verify Official URLs'}</span>
          </button>
          {stageableSelected.length > 0 && (
            <button
              type="button"
              onClick={() => onStageOffline(stageableSelected.map((p) => p.id))}
              disabled={stagingOffline}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md bg-[#20242a] hover:bg-[#2a3039] border border-white/[0.08] text-xs font-medium text-[#e2e8f0] disabled:opacity-45 btn-press whitespace-nowrap"
            >
              <HardDriveDownload size={14} />
              <span>Stage {stageableSelected.length} Offline</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => onQueueSelected(selectedQueueableIds.length > 0 ? selectedQueueableIds : queueableIds)}
            disabled={queueableIds.length === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-xs font-medium text-white disabled:opacity-45 btn-press whitespace-nowrap"
          >
            <ListPlus size={14} />
            <span>
              Queue {selectedQueueableIds.length > 0 ? `${selectedQueueableIds.length} Selected` : 'Visible'}
            </span>
          </button>
        </div>
      </div>

      {/* Offline Info Callout */}
      <div className="rounded-lg bg-[#20242a] border border-white/[0.07] px-4 py-3 text-xs text-[#cbd5e1] leading-relaxed">
        {groupFilter === 'drivers'
          ? 'NVIDIA and AMD packages are full standalone WHQL offline installers (.exe). AMD CDN downloads automatically include the required amd.com referer header when queued in the native Windows app or exported PowerShell script. Intel offline gfx_win_101.*.exe packages are linked directly to Intel Download Center pages for EULA acceptance.'
          : 'Every package listed here is a standalone full offline installer (.img, .msi, .msix, or .exe) — no web stub installers. Microsoft 365 .img disc images mount natively on Windows 10/11 and install completely offline; daily-use apps support silent switches and SHA-256 verification.'}
      </div>

      {/* Software Group Tabs */}
      <div className="flex flex-wrap items-center gap-1 p-1 rounded-md bg-[#1b1e23] border border-white/[0.06] w-fit max-w-full">
        <button
          type="button"
          onClick={() => setGroupFilter('all')}
          className={`px-3 py-1.5 text-xs font-medium rounded btn-press whitespace-nowrap ${
            groupFilter === 'all'
              ? 'bg-[var(--accent)] text-white'
              : 'text-[#a1aab7] hover:text-white'
          }`}
        >
          All Softwares ({SOFTWARE_PACKAGES.length})
        </button>
        {SOFTWARE_GROUPS.map((g) => {
          const count = groupCounts[g.id] ?? 0;
          return (
            <button
              key={g.id}
              type="button"
              onClick={() => setGroupFilter(g.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded btn-press whitespace-nowrap ${
                groupFilter === g.id
                  ? 'bg-[var(--accent)] text-white'
                  : 'text-[#a1aab7] hover:text-white'
              }`}
            >
              {g.label} ({count})
            </button>
          );
        })}
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[220px] max-w-md">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#707a88]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Microsoft 365, AMD, Intel, NVIDIA, VS Code, Python..."
            aria-label="Search softwares"
            className="w-full pl-9 pr-3 py-2 rounded-md bg-[#1b1e23] border border-white/[0.08] text-xs text-[#f1f5f9] placeholder:text-[#707a88] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
          />
        </div>

        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          {groupFilter === 'drivers' && detectedGpuVendor && recommendedDriverId && (
            <button
              type="button"
              onClick={() => onSelectMany([recommendedDriverId], true)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-emerald-300 bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 rounded-md btn-press whitespace-nowrap"
            >
              <MonitorCheck size={13} />
              <span>Select Matched {detectedGpuVendor.toUpperCase()}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => onSelectMany(filteredIds, true)}
            className="px-2.5 py-1.5 text-xs text-[#a1aab7] hover:text-white rounded-md hover:bg-white/[0.06] btn-press whitespace-nowrap"
          >
            Select All
          </button>
          <button
            type="button"
            onClick={() => onSelectMany(filteredIds, false)}
            className="px-2.5 py-1.5 text-xs text-[#a1aab7] hover:text-white rounded-md hover:bg-white/[0.06] btn-press whitespace-nowrap"
          >
            Clear
          </button>
          {onChangeViewMode && (
            <div className="inline-flex items-center p-0.5 rounded-md bg-[#1b1e23] border border-white/[0.08]" role="group" aria-label="View layout">
              <button
                type="button"
                onClick={() => onChangeViewMode('table')}
                className={`inline-flex items-center justify-center w-7 h-7 rounded btn-press ${
                  viewMode === 'table' ? 'bg-[var(--accent)] text-white' : 'text-[#8b95a5] hover:text-white'
                }`}
                aria-label="Table view"
                aria-pressed={viewMode === 'table'}
                title="Table view"
              >
                <List size={14} />
              </button>
              <button
                type="button"
                onClick={() => onChangeViewMode('grid')}
                className={`inline-flex items-center justify-center w-7 h-7 rounded btn-press ${
                  viewMode === 'grid' ? 'bg-[var(--accent)] text-white' : 'text-[#8b95a5] hover:text-white'
                }`}
                aria-label="Compact grid view"
                aria-pressed={viewMode === 'grid'}
                title="Compact grid view"
              >
                <LayoutGrid size={14} />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Software Table or Compact Grid */}
      {viewMode === 'grid' ? (
        filtered.length === 0 ? (
          <div className="rounded-lg bg-[#20242a] border border-white/[0.07] px-4 py-10 text-center text-xs text-[#8b95a5]">
            No softwares match your search or category filter.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {filtered.map((pkg) => {
              const status = system ? getEffectiveStatus(pkg, system, detections) : 'Not Scanned';
              const selected = selectedIds.has(pkg.id);
              const isStagingThis = stagingPackageIds.has(pkg.id);
              const isStaged = stagedPackageIds.has(pkg.id);
              const isCheckOnly = pkg.installType === 'check_only' || pkg.installType === 'retired';
              const canServerStage = !isCheckOnly && (isNative || pkg.approxSizeMB <= 120);
              const gpuMatch = system ? getDriverMatchLevel(pkg, system.gpuVendor, system.gpuName) : null;

              return (
                <div
                  key={pkg.id}
                  className={`rounded-lg bg-[#20242a] border p-3.5 flex flex-col gap-2.5 transition-colors ${
                    gpuMatch === 'primary'
                      ? 'border-emerald-500/45 bg-emerald-950/15'
                      : gpuMatch === 'secondary'
                      ? 'border-emerald-500/20'
                      : selected
                      ? 'border-[var(--accent)]/60'
                      : 'border-white/[0.07] hover:border-white/[0.14]'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    <button
                      type="button"
                      onClick={() => onToggleSelect(pkg.id)}
                      className="text-[#8b95a5] hover:text-white mt-0.5 shrink-0"
                      aria-label={`${selected ? 'Deselect' : 'Select'} ${pkg.name}`}
                      aria-pressed={selected}
                    >
                      {selected ? (
                        <CheckSquare size={15} className="text-[var(--accent)]" />
                      ) : (
                        <Square size={15} />
                      )}
                    </button>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[13px] font-semibold text-[#f1f5f9] leading-snug truncate">
                          {pkg.name}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 text-[11px] text-[#8b95a5] mt-0.5">
                        <span className="truncate">{pkg.vendor}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono text-[#707a88]">{pkg.version}</span>
                      </div>
                    </div>
                    <span className="text-[11px] font-mono tabular-nums text-[#a1aab7] shrink-0">
                      {isCheckOnly ? 'Page' : formatPackageSize(pkg.approxSizeMB)}
                    </span>
                  </div>

                  {gpuMatch && (
                    <div className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-400">
                      <MonitorCheck size={12} />
                      <span>{gpuMatch === 'primary' ? 'Recommended for detected GPU' : 'Compatible GPU vendor'}</span>
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-2 mt-auto pt-1 border-t border-white/[0.05]">
                    <StatusLabel status={status} />
                    <div className="flex items-center gap-1">
                      {isCheckOnly ? (
                        <a
                          href={pkg.officialUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#2a3039] hover:bg-[var(--accent)] text-[11px] font-medium text-[#f1f5f9] btn-press"
                        >
                          <ExternalLink size={11} />
                          <span>Vendor</span>
                        </a>
                      ) : (
                        <>
                          {canServerStage && (
                            <button
                              type="button"
                              onClick={() => onStageOffline([pkg.id])}
                              disabled={isStagingThis || stagingOffline}
                              className={`inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium border btn-press ${
                                isStaged
                                  ? 'bg-emerald-950/40 text-emerald-300 border-emerald-500/30'
                                  : 'bg-[#2a3039] hover:bg-[#323944] text-[#e2e8f0] border-white/[0.07]'
                              }`}
                              title={isStaged ? 'Verified in offline storage' : 'Stage offline'}
                            >
                              {isStagingThis ? (
                                <Loader2 size={11} className="animate-spin text-[var(--accent)]" />
                              ) : isStaged ? (
                                <Check size={11} className="text-emerald-400" />
                              ) : (
                                <HardDriveDownload size={11} />
                              )}
                              <span>{isStaged ? 'Staged' : 'Stage'}</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => onQueueSelected([pkg.id])}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#2a3039] hover:bg-[var(--accent)] text-[11px] font-medium text-[#f1f5f9] border border-white/[0.07] btn-press"
                          >
                            <ListPlus size={11} />
                            <span>Queue</span>
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : (
      <div className="rounded-lg bg-[#20242a] border border-white/[0.07] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#1b1e23] border-b border-white/[0.07] text-[11px] font-medium text-[#8b95a5]">
                <th className="w-10 px-3.5 py-2.5">
                  <span className="sr-only">Select</span>
                </th>
                <th className="px-3 py-2.5">Software Package</th>
                <th className="px-3 py-2.5 whitespace-nowrap">Version / Format</th>
                <th className="px-3 py-2.5 whitespace-nowrap">Status</th>
                <th className="px-3 py-2.5 text-right whitespace-nowrap">Offline Size</th>
                <th className="px-3.5 py-2.5 text-right whitespace-nowrap">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-xs text-[#8b95a5]">
                    No softwares match your search or category filter.
                  </td>
                </tr>
              ) : (
                filtered.map((pkg) => {
                  const status = system ? getEffectiveStatus(pkg, system, detections) : 'Not Scanned';
                  const selected = selectedIds.has(pkg.id);
                  const probe = probeResults[pkg.id];
                  const detectedVer = detections[pkg.id]?.installedVersion;
                  const isStagingThis = stagingPackageIds.has(pkg.id);
                  const isStaged = stagedPackageIds.has(pkg.id);
                  const isCheckOnly = pkg.installType === 'check_only' || pkg.installType === 'retired';
                  const canServerStage = !isCheckOnly && (isNative || pkg.approxSizeMB <= 120);
                  const isAmdCdn = pkg.officialUrl.startsWith('https://drivers.amd.com/');
                  const gpuMatch = system ? getDriverMatchLevel(pkg, system.gpuVendor, system.gpuName) : null;

                  return (
                    <tr
                      key={pkg.id}
                      className={`hover:bg-white/[0.03] transition-colors ${
                        gpuMatch === 'primary'
                          ? 'bg-emerald-950/20 shadow-[inset_3px_0_0_#10b981]'
                          : gpuMatch === 'secondary'
                          ? 'shadow-[inset_2px_0_0_rgba(16,185,129,0.4)]'
                          : ''
                      }`}
                    >
                      <td className="px-3.5 py-3 align-top">
                        <button
                          type="button"
                          onClick={() => onToggleSelect(pkg.id)}
                          className="text-[#8b95a5] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded"
                          aria-label={`${selected ? 'Deselect' : 'Select'} ${pkg.name}`}
                          aria-pressed={selected}
                        >
                          {selected ? (
                            <CheckSquare size={16} className="text-[var(--accent)]" />
                          ) : (
                            <Square size={16} />
                          )}
                        </button>
                      </td>

                      <td className="px-3 py-3 align-top min-w-[260px]">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-[13px] font-semibold text-[#f1f5f9]">
                            {pkg.name}
                          </span>
                          <span className="text-[11px] font-mono text-[#707a88]">
                            .{pkg.installType}
                          </span>
                          {gpuMatch === 'primary' && (
                            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-400">
                              <MonitorCheck size={12} />
                              <span>Matched GPU</span>
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#8b95a5] mt-0.5 leading-relaxed">
                          {pkg.description}
                        </p>
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-1 text-[11px] text-[#707a88]">
                          <span>{pkg.vendor}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono text-[#8b95a5]">{pkg.fileName}</span>
                          {probe && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className={`inline-flex items-center gap-1 font-mono ${probe.reachable ? 'text-emerald-400' : 'text-rose-400'}`}>
                                {probe.reachable ? <ShieldCheck size={11} /> : <AlertCircle size={11} />}
                                {probe.reachable
                                  ? `HTTP ${probe.statusCode ?? 200} reachable`
                                  : probe.error ?? 'Unreachable'}
                              </span>
                            </>
                          )}
                        </div>
                      </td>

                      <td className="px-3 py-3 align-top font-mono text-xs text-[#cbd5e1] whitespace-nowrap">
                        <div>{pkg.version}</div>
                        {detectedVer && (
                          <div className="text-[11px] text-emerald-400/90 mt-0.5">
                            Detected: {detectedVer}
                          </div>
                        )}
                      </td>

                      <td className="px-3 py-3 align-top whitespace-nowrap">
                        <StatusLabel status={status} />
                      </td>

                      <td className="px-3 py-3 align-top text-right font-mono text-xs text-[#a1aab7] tabular-nums whitespace-nowrap">
                        {isCheckOnly ? 'Vendor Page' : formatPackageSize(pkg.approxSizeMB)}
                      </td>

                      <td className="px-3.5 py-3 align-top text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          {isCheckOnly ? (
                            <a
                              href={pkg.officialUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-[#2a3039] hover:bg-[var(--accent)] text-[#f1f5f9] border border-white/[0.07] text-[11px] font-medium btn-press"
                              title="Open official Intel Download Center page to accept license and download the full offline installer."
                            >
                              <ExternalLink size={12} />
                              <span>Official Download</span>
                            </a>
                          ) : (
                            <>
                              {canServerStage ? (
                                <button
                                  type="button"
                                  onClick={() => onStageOffline([pkg.id])}
                                  disabled={isStagingThis || stagingOffline}
                                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-[11px] font-medium border btn-press transition-colors ${
                                    isStagingThis
                                      ? 'bg-[#2a3039] text-[#cbd5e1] border-white/[0.12]'
                                      : isStaged
                                      ? 'bg-emerald-950/40 hover:bg-emerald-900/50 text-emerald-300 border-emerald-500/30'
                                      : 'bg-[#2a3039] hover:bg-[#323944] text-[#e2e8f0] border-white/[0.07]'
                                  }`}
                                  title={isStaged ? 'Verified in offline storage (click to re-download).' : 'Download and verify into offline storage.'}
                                >
                                  {isStagingThis ? (
                                    <>
                                      <Loader2 size={12} className="animate-spin text-[var(--accent)]" />
                                      <span>Staging...</span>
                                    </>
                                  ) : isStaged ? (
                                    <>
                                      <Check size={12} className="text-emerald-400" />
                                      <span>Staged</span>
                                    </>
                                  ) : (
                                    <>
                                      <HardDriveDownload size={12} />
                                      <span>{isNative ? 'Download Offline' : 'Stage'}</span>
                                    </>
                                  )}
                                </button>
                              ) : (
                                <a
                                  href={isAmdCdn ? 'https://www.amd.com/en/support' : pkg.officialUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  download={isAmdCdn ? undefined : pkg.fileName}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-[#2a3039] hover:bg-[#323944] text-[#e2e8f0] border border-white/[0.07] text-[11px] font-medium btn-press"
                                  title={
                                    isAmdCdn
                                      ? 'AMD CDN requires an amd.com referer; open AMD Support in browser, or use Queue / native Windows app for automatic direct download.'
                                      : 'Direct browser download from official vendor CDN (exceeds 120 MB preview cache cap; native Windows app caches locally with resume).'
                                  }
                                >
                                  <Download size={12} />
                                  <span>{isAmdCdn ? 'AMD Support' : 'Direct Offline'}</span>
                                </a>
                              )}

                              <button
                                type="button"
                                onClick={() => onQueueSelected([pkg.id])}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-[#2a3039] hover:bg-[var(--accent)] text-[11px] font-medium text-[#f1f5f9] border border-white/[0.07] btn-press"
                                aria-label={`Queue ${pkg.name}`}
                              >
                                <ListPlus size={12} />
                                <span>Queue</span>
                              </button>
                            </>
                          )}

                          <a
                            href={pkg.officialUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center w-7 h-7 rounded-md text-[#8b95a5] hover:text-white hover:bg-white/[0.08] btn-press"
                            title={`Official vendor source: ${pkg.officialUrl}`}
                            aria-label={`Open official source for ${pkg.name}`}
                          >
                            <ExternalLink size={13} />
                          </a>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
      )}
    </div>
  );
});
