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
  LayoutGrid,
  List,
} from 'lucide-react';
import {
  JAVA_DISTRIBUTIONS,
  RUNTIME_PACKAGES,
  getCategoryMeta,
  resolvePackageUrl,
} from '../shared/catalog';
import { getEffectiveStatus, isPackageCompatible } from '../shared/rules';
import type {
  CatalogViewMode,
  DetectionRecord,
  DotNetVariant,
  JavaDistribution,
  RuntimeCategoryId,
  RuntimeStatus,
  SystemInfo,
  UrlProbeResult,
} from '../shared/types';
import { StatusLabel } from './StatusLabel';

interface CategoryViewProps {
  categoryId: RuntimeCategoryId;
  system: SystemInfo | null;
  detections: Record<string, DetectionRecord>;
  selectedIds: Set<string>;
  onToggleSelect: (id: string) => void;
  onSelectCategoryAll: (category: RuntimeCategoryId, select: boolean) => void;
  javaDistribution: JavaDistribution;
  onChangeJavaDistribution: (distro: JavaDistribution) => void;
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
}

export const CategoryView = memo(function CategoryView({
  categoryId,
  system,
  detections,
  selectedIds,
  onToggleSelect,
  onSelectCategoryAll,
  javaDistribution,
  onChangeJavaDistribution,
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
}: CategoryViewProps) {
  const meta = getCategoryMeta(categoryId);
  const [search, setSearch] = useState('');
  const deferredSearch = useDeferredValue(search);
  const [archFilter, setArchFilter] = useState<'all' | 'x86' | 'x64' | 'arm64' | 'any'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | RuntimeStatus>('all');
  const [dotnetVariant, setDotnetVariant] = useState<'all' | DotNetVariant>('all');

  const categoryPackages = useMemo(
    () => RUNTIME_PACKAGES.filter((p) => p.category === categoryId),
    [categoryId]
  );

  const filtered = useMemo(() => {
    const q = deferredSearch.trim().toLowerCase();
    return categoryPackages.filter((pkg) => {
      if (archFilter !== 'all' && pkg.architecture !== archFilter) return false;
      if (categoryId === 'dotnet' && dotnetVariant !== 'all' && pkg.dotnetVariant !== dotnetVariant) {
        return false;
      }
      if (statusFilter !== 'all' && system) {
        const eff = getEffectiveStatus(pkg, system, detections);
        if (eff !== statusFilter) return false;
      }
      if (q) {
        const hay = `${pkg.name} ${pkg.version} ${pkg.architecture} ${pkg.vendor} ${pkg.description}`.toLowerCase();
        return hay.includes(q);
      }
      return true;
    });
  }, [categoryPackages, archFilter, categoryId, dotnetVariant, statusFilter, system, detections, deferredSearch]);

  const installableIds = useMemo(
    () =>
      filtered
        .filter((p) => p.installType !== 'check_only' && p.installType !== 'retired')
        .map((p) => p.id),
    [filtered]
  );

  const selectedInCat = installableIds.filter((id) => selectedIds.has(id));

  return (
    <div className="max-w-[1200px] mx-auto px-5 sm:px-7 py-6 space-y-5">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold text-[#f1f5f9] tracking-tight">
            {meta.title}
          </h1>
          <p className="text-sm text-[#a1aab7] mt-1">{meta.description}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onVerifyUrls(installableIds)}
            disabled={probing || installableIds.length === 0}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md bg-[#20242a] hover:bg-[#2a3039] border border-white/[0.08] text-xs font-medium text-[#e2e8f0] disabled:opacity-45 btn-press whitespace-nowrap"
          >
            <Globe size={14} />
            <span>{probing ? 'Verifying...' : 'Verify Official URLs'}</span>
          </button>
          <button
            type="button"
            onClick={() => onQueueSelected(selectedInCat.length > 0 ? selectedInCat : installableIds)}
            disabled={installableIds.length === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-xs font-medium text-white disabled:opacity-45 btn-press whitespace-nowrap"
          >
            <ListPlus size={14} />
            <span>
              Queue {selectedInCat.length > 0 ? `${selectedInCat.length} Selected` : 'Category'}
            </span>
          </button>
        </div>
      </div>

      {/* Category Technical Guidance */}
      <div className="rounded-lg bg-[#20242a] border border-white/[0.07] px-4 py-3 text-xs text-[#cbd5e1] leading-relaxed">
        {meta.guidance}
      </div>

      {/* Java distribution selector */}
      {categoryId === 'java' && (
        <div className="flex flex-wrap items-center gap-3 rounded-lg bg-[#1b1e23] border border-white/[0.07] px-4 py-3">
          <span className="text-xs font-medium text-[#a1aab7]">Preferred OpenJDK Distribution:</span>
          <div className="flex flex-wrap items-center gap-1 p-1 rounded-md bg-[#16181c] border border-white/[0.06]">
            {JAVA_DISTRIBUTIONS.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => onChangeJavaDistribution(d.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded btn-press whitespace-nowrap ${
                  javaDistribution === d.id
                    ? 'bg-[var(--accent)] text-white'
                    : 'text-[#a1aab7] hover:text-white'
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Modern .NET workload filter */}
      {categoryId === 'dotnet' && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-[#8b95a5]">Workload:</span>
          <div className="flex flex-wrap items-center gap-1 p-1 rounded-md bg-[#1b1e23] border border-white/[0.06]">
            {([
              ['all', 'All Workloads'],
              ['desktop', 'Desktop Runtime'],
              ['runtime', '.NET Runtime'],
              ['aspnet', 'ASP.NET Core'],
              ['sdk', 'SDK (Optional)'],
            ] as const).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setDotnetVariant(key)}
                className={`px-3 py-1.5 text-xs font-medium rounded btn-press whitespace-nowrap ${
                  dotnetVariant === key
                    ? 'bg-[#2a3039] text-white'
                    : 'text-[#8b95a5] hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Filter Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 flex-1">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#707a88]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search runtime, version, vendor..."
              aria-label="Search packages"
              className="w-full pl-9 pr-3 py-2 rounded-md bg-[#1b1e23] border border-white/[0.08] text-xs text-[#f1f5f9] placeholder:text-[#707a88] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
            />
          </div>

          <select
            value={archFilter}
            onChange={(e) => setArchFilter(e.target.value as typeof archFilter)}
            aria-label="Filter by architecture"
            className="px-3 py-2 rounded-md bg-[#1b1e23] border border-white/[0.08] text-xs text-[#e2e8f0] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
          >
            <option value="all">All Arch</option>
            <option value="x64">x64</option>
            <option value="x86">x86</option>
            <option value="arm64">ARM64</option>
            <option value="any">Any</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
            aria-label="Filter by status"
            className="px-3 py-2 rounded-md bg-[#1b1e23] border border-white/[0.08] text-xs text-[#e2e8f0] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
          >
            <option value="all">All Status</option>
            <option value="Installed">Installed</option>
            <option value="Not Installed">Not Installed</option>
            <option value="Not Scanned">Pending Scan</option>
            <option value="Update Available">Update Available</option>
            <option value="Outdated">Outdated</option>
            <option value="Repair Recommended">Repair Recommended</option>
            <option value="Not Compatible">Not Compatible</option>
          </select>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onSelectCategoryAll(categoryId, true)}
            className="px-2.5 py-1.5 text-xs text-[#a1aab7] hover:text-white rounded-md hover:bg-white/[0.06] btn-press whitespace-nowrap"
          >
            Select All
          </button>
          <button
            type="button"
            onClick={() => onSelectCategoryAll(categoryId, false)}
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

      {/* Runtime Table or Compact Grid */}
      {viewMode === 'grid' ? (
        filtered.length === 0 ? (
          <div className="rounded-lg bg-[#20242a] border border-white/[0.07] px-4 py-10 text-center text-xs text-[#8b95a5]">
            No runtime packages match your search or filter settings.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {filtered.map((pkg) => {
              const status = system ? getEffectiveStatus(pkg, system, detections) : 'Not Scanned';
              const selectable = pkg.installType !== 'check_only' && pkg.installType !== 'retired';
              const selected = selectedIds.has(pkg.id);
              const isStagingThis = stagingPackageIds.has(pkg.id);
              const isStaged = stagedPackageIds.has(pkg.id);
              const url = resolvePackageUrl(pkg, javaDistribution);
              return (
                <div
                  key={pkg.id}
                  className={`rounded-lg bg-[#20242a] border p-3.5 flex flex-col gap-2.5 transition-colors ${
                    pkg.supersededBy ? 'opacity-70' : ''
                  } ${selected ? 'border-[var(--accent)]/60' : 'border-white/[0.07] hover:border-white/[0.14]'}`}
                >
                  <div className="flex items-start gap-2.5">
                    {selectable ? (
                      <button
                        type="button"
                        onClick={() => onToggleSelect(pkg.id)}
                        className="text-[#8b95a5] hover:text-white mt-0.5 shrink-0"
                        aria-label={`${selected ? 'Deselect' : 'Select'} ${pkg.name} ${pkg.architecture}`}
                        aria-pressed={selected}
                      >
                        {selected ? (
                          <CheckSquare size={15} className="text-[var(--accent)]" />
                        ) : (
                          <Square size={15} />
                        )}
                      </button>
                    ) : (
                      <span className="w-[15px] shrink-0" />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="text-[13px] font-semibold text-[#f1f5f9] truncate">
                        {pkg.name}
                      </div>
                      <div className="flex items-center gap-1.5 text-[11px] font-mono text-[#707a88] mt-0.5">
                        <span>{pkg.version}</span>
                        <span>·</span>
                        <span>{pkg.architecture}</span>
                      </div>
                    </div>
                    <span className="text-[11px] font-mono tabular-nums text-[#a1aab7] shrink-0">
                      {pkg.approxSizeMB > 0 ? `${pkg.approxSizeMB} MB` : '—'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 mt-auto pt-1 border-t border-white/[0.05]">
                    <StatusLabel status={status} />
                    <div className="flex items-center gap-1">
                      {selectable && pkg.installType !== 'dism' && (
                        <button
                          type="button"
                          onClick={() => onStageOffline([pkg.id])}
                          disabled={isStagingThis || stagingOffline}
                          className={`inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium border btn-press ${
                            isStaged
                              ? 'bg-emerald-950/40 text-emerald-300 border-emerald-500/30'
                              : 'bg-[#2a3039] hover:bg-[#323944] text-[#e2e8f0] border-white/[0.07]'
                          }`}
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
                      {selectable && (
                        <button
                          type="button"
                          onClick={() => onQueueSelected([pkg.id])}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#2a3039] hover:bg-[var(--accent)] text-[11px] font-medium text-[#f1f5f9] border border-white/[0.07] btn-press"
                        >
                          <ListPlus size={11} />
                          <span>Queue</span>
                        </button>
                      )}
                      <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center w-6 h-6 rounded text-[#8b95a5] hover:text-white hover:bg-white/[0.08]"
                        title={`Official source: ${url}`}
                      >
                        <ExternalLink size={12} />
                      </a>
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
                <th className="px-3 py-2.5">Runtime Package</th>
                <th className="px-3 py-2.5 whitespace-nowrap">Version</th>
                <th className="px-3 py-2.5 whitespace-nowrap">Arch</th>
                <th className="px-3 py-2.5 whitespace-nowrap">Status</th>
                <th className="px-3 py-2.5 text-right whitespace-nowrap">Size</th>
                <th className="px-3.5 py-2.5 text-right whitespace-nowrap">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-xs text-[#8b95a5]">
                    No runtime packages match your search or filter settings.
                  </td>
                </tr>
              ) : (
                filtered.map((pkg) => {
                  const status = system ? getEffectiveStatus(pkg, system, detections) : 'Not Scanned';
                  const compat = system ? isPackageCompatible(pkg, system) : { compatible: true };
                  const selectable = pkg.installType !== 'check_only' && pkg.installType !== 'retired';
                  const selected = selectedIds.has(pkg.id);
                  const probe = probeResults[pkg.id];
                  const url = resolvePackageUrl(pkg, javaDistribution);
                  const detectedVer = detections[pkg.id]?.installedVersion;

                  return (
                    <tr
                      key={pkg.id}
                      className={`hover:bg-white/[0.03] transition-colors ${
                        pkg.supersededBy ? 'opacity-70' : ''
                      }`}
                    >
                      <td className="px-3.5 py-3 align-top">
                        {selectable ? (
                          <button
                            type="button"
                            onClick={() => onToggleSelect(pkg.id)}
                            className="text-[#8b95a5] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded"
                            aria-label={`${selected ? 'Deselect' : 'Select'} ${pkg.name} ${pkg.architecture}`}
                            aria-pressed={selected}
                          >
                            {selected ? (
                              <CheckSquare size={16} className="text-[var(--accent)]" />
                            ) : (
                              <Square size={16} />
                            )}
                          </button>
                        ) : (
                          <span className="inline-block w-4 h-4" />
                        )}
                      </td>

                      <td className="px-3 py-3 align-top min-w-[260px]">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-[13px] font-semibold text-[#f1f5f9]">
                            {pkg.name}
                          </span>
                          {pkg.optional && (
                            <span className="text-[11px] text-[#707a88]">Optional</span>
                          )}
                        </div>
                        <p className="text-xs text-[#8b95a5] mt-0.5 leading-relaxed">
                          {pkg.description}
                        </p>
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-1 text-[11px] text-[#707a88]">
                          <span>{pkg.vendor}</span>
                          {pkg.supersedesNote && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-[#a1aab7]">{pkg.supersedesNote}</span>
                            </>
                          )}
                          {!compat.compatible && compat.reason && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-amber-400/90">{compat.reason}</span>
                            </>
                          )}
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

                      <td className="px-3 py-3 align-top font-mono text-xs text-[#a1aab7] whitespace-nowrap">
                        {pkg.architecture}
                      </td>

                      <td className="px-3 py-3 align-top whitespace-nowrap">
                        <StatusLabel status={status} />
                      </td>

                      <td className="px-3 py-3 align-top text-right font-mono text-xs text-[#a1aab7] tabular-nums whitespace-nowrap">
                        {pkg.approxSizeMB > 0 ? `${pkg.approxSizeMB} MB` : '—'}
                      </td>

                      <td className="px-3.5 py-3 align-top text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          {selectable && pkg.installType !== 'dism' && (
                            (() => {
                              const isStagingThis = stagingPackageIds.has(pkg.id);
                              const isStaged = stagedPackageIds.has(pkg.id);
                              return (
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
                                  aria-label={`Stage ${pkg.name} offline`}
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
                                      <span>Stage</span>
                                    </>
                                  )}
                                </button>
                              );
                            })()
                          )}
                          {selectable && (
                            <button
                              type="button"
                              onClick={() => onQueueSelected([pkg.id])}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-[#2a3039] hover:bg-[var(--accent)] text-[11px] font-medium text-[#f1f5f9] border border-white/[0.07] btn-press"
                              aria-label={`Queue ${pkg.name}`}
                            >
                              <ListPlus size={12} />
                              <span>Queue</span>
                            </button>
                          )}
                          <a
                            href={url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center w-7 h-7 rounded-md text-[#8b95a5] hover:text-white hover:bg-white/[0.08] btn-press"
                            title={`Official vendor source: ${url}`}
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
