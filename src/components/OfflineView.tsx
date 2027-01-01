import { useRef } from 'react';
import {
  HardDriveDownload,
  ShieldCheck,
  FileJson,
  Upload,
  Trash2,
  FolderOpen,
  RefreshCw,
  AlertCircle,
} from 'lucide-react';
import { ALL_CATALOG_PACKAGES } from '../shared/catalog';
import { formatBytes } from '../shared/rules';
import type { OfflineManifest } from '../shared/types';

interface OfflineViewProps {
  isNative: boolean;
  directory: string;
  onChangeDirectory: (dir: string) => void;
  manifest: OfflineManifest | null;
  selectedIds: Set<string>;
  stagingOffline: boolean;
  onStageSelected: (ids: string[]) => void;
  onVerifyManifest: () => void;
  onRemovePackage: (id: string) => void;
  onSelectNativeDir: () => void;
  onExportManifest: () => void;
  onImportManifest: (raw: string) => void;
}

export function OfflineView({
  isNative,
  directory,
  onChangeDirectory,
  manifest,
  selectedIds,
  stagingOffline,
  onStageSelected,
  onVerifyManifest,
  onRemovePackage,
  onSelectNativeDir,
  onExportManifest,
  onImportManifest,
}: OfflineViewProps) {
  const manifestInputRef = useRef<HTMLInputElement>(null);

  const handleImportClick = async () => {
    if (window.rjspNative?.openTextFile) {
      const res = await window.rjspNative.openTextFile({
        filters: [{ name: 'Offline Manifest JSON', extensions: ['json'] }],
      });
      if (res.ok && res.content) onImportManifest(res.content);
      return;
    }
    manifestInputRef.current?.click();
  };

  const downloadableSelected = ALL_CATALOG_PACKAGES.filter(
    (p) =>
      selectedIds.has(p.id) &&
      p.installType !== 'dism' &&
      p.installType !== 'check_only' &&
      p.installType !== 'retired'
  );

  const cachedMap = new Map((manifest?.packages ?? []).map((m) => [m.packageId, m]));
  const missingSelected = downloadableSelected.filter((p) => !cachedMap.get(p.id)?.verified);
  const totalCachedBytes = (manifest?.packages ?? []).reduce((s, p) => s + p.sizeBytes, 0);

  return (
    <div className="max-w-[1200px] mx-auto px-5 sm:px-7 py-6 space-y-5">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#f1f5f9] tracking-tight">
            Offline Package Manager
          </h1>
          <p className="text-sm text-[#a1aab7] mt-1">
            Download official runtime binaries once, verify SHA-256 checksums, and export a reusable offline manifest.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onVerifyManifest}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md bg-[#20242a] hover:bg-[#2a3039] border border-white/[0.08] text-xs font-medium text-[#e2e8f0] btn-press whitespace-nowrap"
          >
            <RefreshCw size={14} />
            <span>Verify Integrity</span>
          </button>
          <input
            ref={manifestInputRef}
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              const reader = new FileReader();
              reader.onload = () => onImportManifest(String(reader.result || ''));
              reader.readAsText(file);
              e.target.value = '';
            }}
          />
          <button
            type="button"
            onClick={() => void handleImportClick()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md bg-[#20242a] hover:bg-[#2a3039] border border-white/[0.08] text-xs font-medium text-[#e2e8f0] btn-press whitespace-nowrap"
          >
            <Upload size={14} />
            <span>Import Manifest</span>
          </button>
          <button
            type="button"
            onClick={onExportManifest}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md bg-[#20242a] hover:bg-[#2a3039] border border-white/[0.08] text-xs font-medium text-[#e2e8f0] btn-press whitespace-nowrap"
          >
            <FileJson size={14} />
            <span>Export Manifest</span>
          </button>
          <button
            type="button"
            onClick={() => onStageSelected(missingSelected.slice(0, isNative ? missingSelected.length : 8).map((p) => p.id))}
            disabled={stagingOffline || missingSelected.length === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-xs font-medium text-white disabled:opacity-45 btn-press whitespace-nowrap"
          >
            <HardDriveDownload size={14} />
            <span>
              {stagingOffline
                ? 'Downloading...'
                : `Download Missing (${isNative ? missingSelected.length : Math.min(missingSelected.length, 8)})`}
            </span>
          </button>
        </div>
      </div>

      {/* Directory & Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        <div className="lg:col-span-2 rounded-lg bg-[#20242a] border border-white/[0.07] p-4 space-y-2">
          <label htmlFor="offline-dir-input" className="text-xs font-medium text-[#a1aab7]">
            Offline Storage Directory
          </label>
          <div className="flex items-center gap-2">
            <input
              id="offline-dir-input"
              type="text"
              value={directory}
              onChange={(e) => onChangeDirectory(e.target.value)}
              readOnly={!isNative}
              className="flex-1 px-3 py-2 rounded-md bg-[#16181c] border border-white/[0.08] font-mono text-xs text-[#e2e8f0] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
            />
            {isNative && (
              <button
                type="button"
                onClick={onSelectNativeDir}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md bg-[#2a3039] hover:bg-[#323944] border border-white/[0.08] text-xs font-medium text-[#f1f5f9] btn-press whitespace-nowrap"
              >
                <FolderOpen size={14} />
                <span>Browse</span>
              </button>
            )}
          </div>
          <p className="text-[11px] text-[#707a88]">
            {isNative
              ? 'Files are downloaded directly from official HTTPS sources with SHA-256 and Authenticode checks.'
              : 'Preview server stages verified files inside its isolated offline-cache folder (up to 8 packages per batch, 120 MB cap). Only packages physically present on disk are marked verified.'}
          </p>
        </div>

        <div className="rounded-lg bg-[#20242a] border border-white/[0.07] p-4 flex flex-col justify-between gap-2">
          <div className="text-xs text-[#a1aab7]">Cached Collection Status</div>
          <div className="text-xl font-bold font-mono tabular-nums text-[#f1f5f9]">
            {manifest?.packages.filter((p) => p.verified).length ?? 0} verified files
          </div>
          <div className="text-[11px] text-[#8b95a5] font-mono tabular-nums">
            {formatBytes(totalCachedBytes)} on disk · {missingSelected.length} selected missing
          </div>
        </div>
      </div>

      {/* Cached Packages Table */}
      <section className="space-y-2">
        <h2 className="text-xs font-semibold text-[#a1aab7]">Verified Offline Files</h2>
        <div className="rounded-lg bg-[#20242a] border border-white/[0.07] overflow-hidden">
          {!manifest || manifest.packages.length === 0 ? (
            <div className="px-6 py-12 text-center space-y-2">
              <p className="text-sm font-semibold text-[#f1f5f9]">No offline packages cached yet</p>
              <p className="text-xs text-[#8b95a5] max-w-md mx-auto">
                Click Download Missing to fetch real official installers, compute SHA-256 checksums, and build your offline manifest.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#1b1e23] border-b border-white/[0.07] text-[11px] font-medium text-[#8b95a5]">
                    <th className="px-4 py-2.5">Package</th>
                    <th className="px-3 py-2.5">File</th>
                    <th className="px-3 py-2.5">SHA-256</th>
                    <th className="px-3 py-2.5 text-right">Size</th>
                    <th className="px-3 py-2.5">Integrity</th>
                    <th className="px-4 py-2.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.05]">
                  {manifest.packages.map((entry) => (
                    <tr key={entry.packageId} className="hover:bg-white/[0.03]">
                      <td className="px-4 py-3 text-[13px] font-medium text-[#f1f5f9] whitespace-nowrap">
                        {entry.name} ({entry.architecture})
                      </td>
                      <td className="px-3 py-3 font-mono text-xs text-[#a1aab7] whitespace-nowrap">
                        {entry.fileName}
                      </td>
                      <td className="px-3 py-3 font-mono text-[11px] text-[#707a88] whitespace-nowrap" title={entry.sha256}>
                        {entry.sha256.slice(0, 16)}…
                      </td>
                      <td className="px-3 py-3 font-mono text-xs text-[#cbd5e1] text-right tabular-nums whitespace-nowrap">
                        {formatBytes(entry.sizeBytes)}
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap">
                        {entry.verified ? (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-400">
                            <ShieldCheck size={13} />
                            <span>Verified</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-400">
                            <AlertCircle size={13} />
                            <span>Missing / Invalid</span>
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        {!isNative && (
                          <button
                            type="button"
                            onClick={() => onRemovePackage(entry.packageId)}
                            className="inline-flex items-center justify-center w-7 h-7 rounded-md text-[#8b95a5] hover:text-rose-400 hover:bg-rose-500/10 btn-press"
                            aria-label={`Remove ${entry.name} from offline cache`}
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
