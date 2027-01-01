import { useState } from 'react';
import {
  Play,
  Square,
  SkipForward,
  Download,
  Globe,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock,
  Terminal,
  Copy,
  Check,
  HardDriveDownload,
  Loader2,
  Pause,
  RotateCcw,
  Trash2,
  BookmarkPlus,
} from 'lucide-react';
import { ALL_CATALOG_PACKAGES } from '../shared/catalog';
import { estimateTotalSizeMB, formatBytes } from '../shared/rules';
import type { InstallMode, QueueItem, QueueItemState, UrlProbeResult } from '../shared/types';
import { triggerBrowserDownload } from '../hooks/useAppState';

interface QueueViewProps {
  isNative: boolean;
  activeMode: InstallMode;
  queue: QueueItem[];
  skippedNotes: Array<{ id: string; name: string; reason: string }>;
  isRunning: boolean;
  isPaused: boolean;
  generatedScript: string;
  probeResults: Record<string, UrlProbeResult>;
  probing: boolean;
  onExecute: () => void;
  onCancel: () => void;
  onPause: () => void;
  onResume: () => void;
  onSkipItem: (id: string) => void;
  onRemoveItem: (id: string) => void;
  onClearCompleted: () => void;
  onRetryItems: (ids: string[]) => void;
  onSaveQueueAsPreset: (name: string) => void;
  onVerifyQueueUrls: (ids: string[]) => void;
  onStageQueueOffline: (ids: string[]) => void;
  stagingOffline: boolean;
  stagingPackageIds?: Set<string>;
  stagedPackageIds?: Set<string>;
  onPlanExpress: () => void;
}

const STATE_META: Record<QueueItemState, { label: string; color: string; icon: typeof Clock }> = {
  pending: { label: 'Queued', color: 'text-[#a1aab7]', icon: Clock },
  planned: { label: 'Planned', color: 'text-[var(--accent-text)]', icon: Clock },
  checking: { label: 'Checking', color: 'text-[#93c5fd]', icon: Clock },
  downloading: { label: 'Downloading', color: 'text-[#60a5fa]', icon: HardDriveDownload },
  verifying: { label: 'Verifying SHA-256', color: 'text-[#a5b4fc]', icon: Clock },
  installing: { label: 'Installing', color: 'text-[#60a5fa]', icon: Play },
  completed: { label: 'Completed', color: 'text-emerald-400', icon: CheckCircle2 },
  skipped: { label: 'Skipped', color: 'text-amber-400', icon: SkipForward },
  failed: { label: 'Failed', color: 'text-rose-400', icon: XCircle },
  cancelled: { label: 'Cancelled', color: 'text-[#8b95a5]', icon: Square },
  reboot_required: { label: 'Reboot Required', color: 'text-amber-400', icon: AlertTriangle },
  paused: { label: 'Paused', color: 'text-amber-300', icon: Pause },
};

export function QueueView({
  isNative,
  activeMode,
  queue,
  skippedNotes,
  isRunning,
  isPaused,
  generatedScript,
  probeResults,
  probing,
  onExecute,
  onCancel,
  onPause,
  onResume,
  onSkipItem,
  onRemoveItem,
  onClearCompleted,
  onRetryItems,
  onSaveQueueAsPreset,
  onVerifyQueueUrls,
  onStageQueueOffline,
  stagingOffline,
  stagingPackageIds = new Set(),
  stagedPackageIds = new Set(),
  onPlanExpress,
}: QueueViewProps) {
  const [showScript, setShowScript] = useState(false);
  const [copiedScript, setCopiedScript] = useState(false);
  const [showPresetInput, setShowPresetInput] = useState(false);
  const [presetName, setPresetName] = useState('');

  const completedCount = queue.filter((q) => q.state === 'completed' || q.state === 'reboot_required').length;
  const failedItems = queue.filter((q) => q.state === 'failed');
  const failedCount = failedItems.length;
  const skippedCount = queue.filter((q) => q.state === 'skipped').length;
  const clearableCount = queue.filter(
    (q) => q.state === 'completed' || q.state === 'skipped' || q.state === 'cancelled'
  ).length;
  const rebootNeeded = queue.some((q) => q.rebootRequired || q.state === 'reboot_required');
  const overallPct = queue.length > 0 ? Math.round(((completedCount + skippedCount + failedCount) / queue.length) * 100) : 0;

  const pkgObjects = queue
    .map((q) => ALL_CATALOG_PACKAGES.find((p) => p.id === q.packageId))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));
  const estMB = estimateTotalSizeMB(pkgObjects);

  const downloadableIds = pkgObjects
    .filter((p) => p.installType !== 'dism' && p.installType !== 'check_only' && p.installType !== 'retired')
    .map((p) => p.id);

  const handleCopyScript = async () => {
    try {
      await navigator.clipboard.writeText(generatedScript);
      setCopiedScript(true);
      setTimeout(() => setCopiedScript(false), 1600);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <div className="max-w-[1200px] mx-auto px-5 sm:px-7 py-6 space-y-5">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#f1f5f9] tracking-tight">
            Installation Queue
          </h1>
          <p className="text-sm text-[#a1aab7] mt-1">
            Mode: <span className="capitalize text-[#e2e8f0] font-medium">{activeMode}</span>
            <span aria-hidden="true"> · </span>
            <span className="font-mono tabular-nums">{queue.length} packages</span>
            <span aria-hidden="true"> · </span>
            <span className="font-mono tabular-nums">~{estMB} MB estimated download</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {queue.length > 0 && (
            <>
              <button
                type="button"
                onClick={() => onVerifyQueueUrls(downloadableIds)}
                disabled={probing}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md bg-[#20242a] hover:bg-[#2a3039] border border-white/[0.08] text-xs font-medium text-[#e2e8f0] disabled:opacity-45 btn-press whitespace-nowrap"
              >
                <Globe size={14} />
                <span>{probing ? 'Checking URLs...' : 'Verify Links'}</span>
              </button>
              <button
                type="button"
                onClick={() => setShowScript((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md bg-[#20242a] hover:bg-[#2a3039] border border-white/[0.08] text-xs font-medium text-[#e2e8f0] btn-press whitespace-nowrap"
              >
                <Terminal size={14} />
                <span>{showScript ? 'Hide Script' : 'PowerShell Script'}</span>
              </button>
              <button
                type="button"
                onClick={() => setShowPresetInput((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md bg-[#20242a] hover:bg-[#2a3039] border border-white/[0.08] text-xs font-medium text-[#e2e8f0] btn-press whitespace-nowrap"
              >
                <BookmarkPlus size={14} />
                <span>Save Preset</span>
              </button>
              {failedCount > 0 && !isRunning && (
                <button
                  type="button"
                  onClick={() => onRetryItems(failedItems.map((f) => f.packageId))}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/30 text-xs font-medium text-amber-300 btn-press whitespace-nowrap"
                >
                  <RotateCcw size={14} />
                  <span>Retry Failed ({failedCount})</span>
                </button>
              )}
              {clearableCount > 0 && !isRunning && (
                <button
                  type="button"
                  onClick={onClearCompleted}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md bg-[#20242a] hover:bg-[#2a3039] border border-white/[0.08] text-xs font-medium text-[#a1aab7] hover:text-white btn-press whitespace-nowrap"
                >
                  <Trash2 size={14} />
                  <span>Clear Done ({clearableCount})</span>
                </button>
              )}
            </>
          )}

          {isRunning ? (
            <>
              <button
                type="button"
                onClick={isPaused ? onResume : onPause}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#2a3039] hover:bg-[#323944] border border-white/[0.1] text-xs font-medium text-[#f1f5f9] btn-press whitespace-nowrap"
              >
                {isPaused ? <Play size={13} /> : <Pause size={13} />}
                <span>{isPaused ? 'Resume' : 'Pause'}</span>
              </button>
              <button
                type="button"
                onClick={onCancel}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-rose-600 hover:bg-rose-700 text-xs font-medium text-white btn-press whitespace-nowrap"
              >
                <Square size={13} />
                <span>Cancel Queue</span>
              </button>
            </>
          ) : isNative ? (
            <button
              type="button"
              onClick={onExecute}
              disabled={queue.length === 0}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-xs font-medium text-white disabled:opacity-45 btn-press whitespace-nowrap"
            >
              <Play size={14} />
              <span>Run Silent Install</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => triggerBrowserDownload(`rjsp-aio-${activeMode}.ps1`, generatedScript)}
              disabled={!generatedScript}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-xs font-medium text-white disabled:opacity-45 btn-press whitespace-nowrap"
            >
              <Download size={14} />
              <span>Download Windows .ps1</span>
            </button>
          )}
        </div>
      </div>

      {/* Inline Save Queue as Preset */}
      {showPresetInput && queue.length > 0 && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!presetName.trim()) return;
            onSaveQueueAsPreset(presetName.trim());
            setPresetName('');
            setShowPresetInput(false);
          }}
          className="rounded-lg bg-[#1b1e23] border border-white/[0.1] px-4 py-3 flex flex-col sm:flex-row sm:items-center gap-2.5"
        >
          <input
            type="text"
            value={presetName}
            onChange={(e) => setPresetName(e.target.value)}
            placeholder={`Name this preset (${queue.length} queued packages)...`}
            aria-label="Preset name"
            required
            className="flex-1 px-3 py-1.5 rounded-md bg-[#16181c] border border-white/[0.08] text-xs text-[#f1f5f9] placeholder:text-[#707a88] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
          />
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowPresetInput(false)}
              className="px-3 py-1.5 rounded-md text-xs text-[#a1aab7] hover:text-white btn-press"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-xs font-medium text-white btn-press"
            >
              <Check size={13} />
              <span>Save</span>
            </button>
          </div>
        </form>
      )}

      {/* Overall Progress Bar */}
      {queue.length > 0 && (
        <div className="rounded-lg bg-[#20242a] border border-white/[0.07] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-medium text-[#e2e8f0]">
              {isNative
                ? isRunning
                  ? 'Executing installation queue...'
                  : overallPct === 100
                    ? 'Installation sequence completed'
                    : 'Ready for native Windows execution'
                : 'Dependency queue planned (use Download Windows .ps1 or native RJSP AIO app to execute)'}
            </span>
            <span className="font-mono tabular-nums text-[#a1aab7]">
              {completedCount} completed · {failedCount} failed · {skippedCount} skipped · {overallPct}%
            </span>
          </div>
          <div className="h-2 rounded-full bg-[#16181c] overflow-hidden">
            <div
              className="h-full bg-[var(--accent)] rounded-full transition-all duration-300"
              style={{ width: `${overallPct}%` }}
            />
          </div>
          {rebootNeeded && (
            <div className="flex items-center gap-2 text-xs text-amber-400">
              <AlertTriangle size={14} />
              <span>A Windows restart is recommended to finalize one or more runtimes. Automatic reboot is disabled.</span>
            </div>
          )}
        </div>
      )}

      {/* Expandable PowerShell Execution Script */}
      {showScript && generatedScript && (
        <div className="rounded-lg bg-[#1b1e23] border border-white/[0.08] overflow-hidden">
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/[0.06]">
            <span className="text-xs font-medium text-[#d1d5db]">
              Generated Verified PowerShell Installer (<code className="font-mono text-[#f1f5f9]">rjsp-aio-{activeMode}.ps1</code>)
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopyScript}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#2a3039] hover:bg-[#323944] text-[11px] text-[#f1f5f9] btn-press"
              >
                {copiedScript ? <Check size={12} /> : <Copy size={12} />}
                <span>{copiedScript ? 'Copied' : 'Copy'}</span>
              </button>
              <button
                type="button"
                onClick={() => triggerBrowserDownload(`rjsp-aio-${activeMode}.ps1`, generatedScript)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[11px] text-white btn-press"
              >
                <Download size={12} />
                <span>Download .ps1</span>
              </button>
            </div>
          </div>
          <pre className="p-4 text-[11.5px] font-mono leading-5 text-[#cbd5e1] overflow-x-auto max-h-72 bg-[#16181c]">
            {generatedScript}
          </pre>
        </div>
      )}

      {/* Queue List */}
      {queue.length === 0 ? (
        <div className="rounded-lg bg-[#20242a] border border-white/[0.07] px-6 py-14 text-center space-y-3">
          <p className="text-sm font-semibold text-[#f1f5f9]">No packages queued yet</p>
          <p className="text-xs text-[#8b95a5] max-w-md mx-auto">
            Select an installation mode on the Dashboard or pick individual runtimes inside any category to build a dependency-ordered queue.
          </p>
          <button
            type="button"
            onClick={onPlanExpress}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-xs font-medium text-white btn-press"
          >
            <Play size={13} />
            <span>Plan Express Queue</span>
          </button>
        </div>
      ) : (
        <div className="rounded-lg bg-[#20242a] border border-white/[0.07] overflow-hidden">
          <div className="divide-y divide-white/[0.05]">
            {queue.map((item, idx) => {
              const sm = STATE_META[item.state] ?? STATE_META.pending;
              const Icon = sm.icon;
              const probe = probeResults[item.packageId];
              return (
                <div key={item.packageId} className="px-4 py-3 flex flex-col sm:flex-row sm:items-center gap-3">
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <span className="text-xs font-mono tabular-nums text-[#707a88] w-6 shrink-0 pt-0.5">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[13px] font-semibold text-[#f1f5f9]">
                          {item.name}
                        </span>
                        <span className="text-[11px] font-mono text-[#707a88]">
                          {item.version} · {item.architecture}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-0.5 text-[11px] text-[#8b95a5]">
                        <span className={`inline-flex items-center gap-1 font-medium ${sm.color}`}>
                          <Icon size={12} />
                          <span>{item.stageLabel || sm.label}</span>
                        </span>
                        {item.downloadBytes && item.totalBytes ? (
                          <span className="font-mono tabular-nums">
                            {formatBytes(item.downloadBytes)} / {formatBytes(item.totalBytes)}
                          </span>
                        ) : null}
                        {typeof item.exitCode === 'number' && (
                          <span className="font-mono tabular-nums">exit {item.exitCode}</span>
                        )}
                        {probe && (
                          <span className={`font-mono ${probe.reachable ? 'text-emerald-400' : 'text-rose-400'}`}>
                            {probe.reachable ? `HTTP ${probe.statusCode}` : 'Unreachable'}
                          </span>
                        )}
                      </div>
                      {item.progress > 0 && item.progress < 100 && (
                        <div className="mt-2 h-1 rounded-full bg-[#16181c] overflow-hidden max-w-md">
                          <div
                            className="h-full bg-[var(--accent)] rounded-full transition-all duration-200"
                            style={{ width: `${item.progress}%` }}
                          />
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0 pl-9 sm:pl-0">
                    {downloadableIds.includes(item.packageId) && (
                      (() => {
                        const isStagingThis = stagingPackageIds.has(item.packageId);
                        const isStaged = stagedPackageIds.has(item.packageId);
                        return (
                          <button
                            type="button"
                            onClick={() => onStageQueueOffline([item.packageId])}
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
                                <span>Stage</span>
                              </>
                            )}
                          </button>
                        );
                      })()
                    )}
                    {(item.state === 'failed' || item.state === 'cancelled' || item.state === 'skipped') && !isRunning && (
                      <button
                        type="button"
                        onClick={() => onRetryItems([item.packageId])}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/30 text-[11px] font-medium text-amber-300 btn-press"
                        aria-label={`Retry ${item.name}`}
                      >
                        <RotateCcw size={12} />
                        <span>Retry</span>
                      </button>
                    )}
                    {(item.state === 'pending' || item.state === 'planned' || item.state === 'downloading' || item.state === 'paused') && (
                      <button
                        type="button"
                        onClick={() => onSkipItem(item.packageId)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-[#2a3039] hover:bg-[#323944] border border-white/[0.07] text-[11px] font-medium text-[#cbd5e1] btn-press"
                      >
                        <SkipForward size={12} />
                        <span>Skip</span>
                      </button>
                    )}
                    {item.state !== 'installing' && item.state !== 'downloading' && (
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.packageId)}
                        className="inline-flex items-center justify-center w-7 h-7 rounded-md text-[#8b95a5] hover:text-rose-400 hover:bg-rose-500/10 btn-press"
                        aria-label={`Remove ${item.name} from queue`}
                        title="Remove from queue"
                      >
                        <Trash2 size={13} />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Skipped & Superseded Explanation */}
      {skippedNotes.length > 0 && (
        <section className="space-y-2">
          <h2 className="text-xs font-semibold text-[#a1aab7]">
            Automatically Skipped / Superseded ({skippedNotes.length})
          </h2>
          <div className="rounded-lg bg-[#1b1e23] border border-white/[0.06] divide-y divide-white/[0.05]">
            {skippedNotes.map((note) => (
              <div key={note.id} className="px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs">
                <span className="font-medium text-[#d1d5db]">{note.name}</span>
                <span className="text-[#8b95a5]">{note.reason}</span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
