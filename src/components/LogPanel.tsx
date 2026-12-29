import { memo, useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Copy, Trash2, Check } from 'lucide-react';
import type { LogEntry, LogLevel } from '../shared/types';

interface LogPanelProps {
  logs: LogEntry[];
  onClear: () => void;
  expanded: boolean;
  onToggleExpand: () => void;
}

const LEVEL_COLOR: Record<LogLevel, string> = {
  info: 'text-[#9ca3af]',
  success: 'text-emerald-400',
  warn: 'text-amber-400',
  error: 'text-rose-400',
};

export const LogPanel = memo(function LogPanel({ logs, onClear, expanded, onToggleExpand }: LogPanelProps) {
  const [filter, setFilter] = useState<'all' | LogLevel>('all');
  const [copied, setCopied] = useState(false);

  const visible = useMemo(() => {
    if (!expanded) return [];
    return filter === 'all' ? logs : logs.filter((l) => l.level === filter);
  }, [expanded, filter, logs]);

  const handleCopy = async () => {
    const source = expanded ? visible : logs;
    const text = source
      .map((l) => `[${l.timestamp}] [${l.level.toUpperCase()}] ${l.message}`)
      .join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard unavailable in restricted context
    }
  };

  return (
    <section
      className="bg-[#1b1e23] border-t border-white/[0.07] shrink-0"
      aria-label="Activity and installation logs"
    >
      <div className="flex items-center justify-between gap-3 px-4 py-2">
        <button
          type="button"
          onClick={onToggleExpand}
          aria-expanded={expanded}
          className="inline-flex items-center gap-2 text-xs font-medium text-[#d1d5db] hover:text-white btn-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded px-1 py-0.5"
        >
          {expanded ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
          <span>Activity Log</span>
          <span className="text-[#707a88] font-mono tabular-nums">{logs.length}</span>
        </button>

        <div className="flex items-center gap-2">
          {expanded && (
            <div className="hidden sm:flex items-center gap-0.5 p-0.5 rounded-md bg-[#16181c] border border-white/[0.06]">
              {(['all', 'info', 'success', 'warn', 'error'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setFilter(lvl)}
                  className={`px-2 py-1 text-[11px] rounded font-medium capitalize btn-press ${
                    filter === lvl
                      ? 'bg-[#2a3039] text-white'
                      : 'text-[#8b95a5] hover:text-[#e5e7eb]'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          )}
          <button
            type="button"
            onClick={handleCopy}
            disabled={expanded ? visible.length === 0 : logs.length === 0}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] rounded-md bg-[#20242a] hover:bg-[#2a3039] border border-white/[0.07] text-[#cbd5e1] disabled:opacity-40 btn-press"
            aria-label="Copy log output"
          >
            {copied ? <Check size={12} /> : <Copy size={12} />}
            <span className="hidden sm:inline">{copied ? 'Copied' : 'Copy'}</span>
          </button>
          <button
            type="button"
            onClick={onClear}
            disabled={logs.length === 0}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] rounded-md bg-[#20242a] hover:bg-[#2a3039] border border-white/[0.07] text-[#cbd5e1] disabled:opacity-40 btn-press"
            aria-label="Clear activity log"
          >
            <Trash2 size={12} />
            <span className="hidden sm:inline">Clear</span>
          </button>
        </div>
      </div>

      {expanded && (
        <div className="h-44 overflow-y-auto px-4 pb-3 font-mono text-[11.5px] leading-5 border-t border-white/[0.05] bg-[#16181c]">
          {visible.length === 0 ? (
            <div className="py-6 text-center text-[#707a88] font-sans text-xs">
              No log entries match the current filter.
            </div>
          ) : (
            <div className="divide-y divide-white/[0.04]">
              {visible.map((entry) => (
                <div key={entry.id} className="flex items-start gap-3 py-1">
                  <span className="text-[#64748b] tabular-nums shrink-0">{entry.timestamp}</span>
                  <span className={`uppercase text-[10px] font-semibold w-14 shrink-0 pt-0.5 ${LEVEL_COLOR[entry.level]}`}>
                    {entry.level}
                  </span>
                  <span className="text-[#d1d5db] break-all min-w-0">{entry.message}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
});
