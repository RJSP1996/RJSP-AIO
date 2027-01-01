import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Search,
  X,
  CheckSquare,
  Square,
  ListPlus,
  ArrowRight,
  MonitorCheck,
} from 'lucide-react';
import { filterCatalogGlobally, getDriverMatchLevel } from '../shared/features';
import { getEffectiveStatus } from '../shared/rules';
import type { DetectionRecord, NavSection, SystemInfo } from '../shared/types';
import { StatusLabel } from './StatusLabel';

interface GlobalSearchModalProps {
  open: boolean;
  onClose: () => void;
  system: SystemInfo | null;
  detections: Record<string, DetectionRecord>;
  selectedIds: Set<string>;
  onToggleSelect: (id: string) => void;
  onQueuePackage: (id: string) => void;
  onJumpToSection: (section: NavSection) => void;
}

export function GlobalSearchModal({
  open,
  onClose,
  system,
  detections,
  selectedIds,
  onToggleSelect,
  onQueuePackage,
  onJumpToSection,
}: GlobalSearchModalProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setActiveIndex(0);
    const id = requestAnimationFrame(() => inputRef.current?.focus());
    return () => cancelAnimationFrame(id);
  }, [open]);

  const results = useMemo(() => filterCatalogGlobally(query, 36), [query]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => Math.min(prev + 1, Math.max(0, results.length - 1)));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) => Math.max(prev - 1, 0));
      } else if (e.key === 'Enter' && results[activeIndex]) {
        e.preventDefault();
        onJumpToSection(results[activeIndex].section);
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose, results, activeIndex, onJumpToSection]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-start justify-center pt-[10vh] px-4 bg-black/65 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Global catalog search"
    >
      <div
        className="w-full max-w-2xl rounded-xl bg-[#1b1e23] border border-white/[0.12] shadow-2xl overflow-hidden flex flex-col max-h-[76vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 px-4 py-3 border-b border-white/[0.08] bg-[#20242a]">
          <Search size={16} className="text-[var(--accent-text)] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search all runtimes, softwares, and drivers (e.g. VC++, M365, Chrome, AMD)..."
            aria-label="Search across all menus"
            className="flex-1 bg-transparent text-sm text-[#f1f5f9] placeholder:text-[#707a88] focus:outline-none"
          />
          <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded bg-[#16181c] border border-white/[0.08] text-[10px] font-mono text-[#8b95a5]">
            ESC
          </kbd>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-md text-[#8b95a5] hover:text-white hover:bg-white/[0.06] btn-press"
            aria-label="Close global search"
          >
            <X size={15} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-white/[0.05]">
          {results.length === 0 ? (
            <div className="py-12 px-6 text-center text-xs text-[#8b95a5]">
              No runtimes, softwares, or drivers match &ldquo;{query}&rdquo;.
            </div>
          ) : (
            results.map((item, idx) => {
              const { pkg, section, sectionLabel } = item;
              const status = system ? getEffectiveStatus(pkg, system, detections) : 'Not Scanned';
              const selectable = pkg.installType !== 'check_only' && pkg.installType !== 'retired';
              const selected = selectedIds.has(pkg.id);
              const gpuMatch = system ? getDriverMatchLevel(pkg, system.gpuVendor, system.gpuName) : null;
              const isActive = idx === activeIndex;

              return (
                <div
                  key={pkg.id}
                  onMouseEnter={() => setActiveIndex(idx)}
                  className={`flex items-center gap-3 px-4 py-2.5 transition-colors ${
                    isActive ? 'bg-white/[0.05]' : 'hover:bg-white/[0.03]'
                  }`}
                >
                  {selectable ? (
                    <button
                      type="button"
                      onClick={() => onToggleSelect(pkg.id)}
                      className="text-[#8b95a5] hover:text-white shrink-0"
                      aria-label={`${selected ? 'Deselect' : 'Select'} ${pkg.name}`}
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

                  <button
                    type="button"
                    onClick={() => {
                      onJumpToSection(section);
                      onClose();
                    }}
                    className="flex-1 min-w-0 text-left"
                  >
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[13px] font-semibold text-[#f1f5f9] truncate">
                        {pkg.name}
                      </span>
                      <span className="text-[10.5px] font-mono text-[#707a88]">
                        {pkg.architecture}
                      </span>
                      {gpuMatch === 'primary' && (
                        <span className="inline-flex items-center gap-1 text-[10.5px] font-medium text-emerald-400">
                          <MonitorCheck size={11} />
                          <span>Matched GPU</span>
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 mt-0.5 text-[11px] text-[#8b95a5]">
                      <span className="truncate">{sectionLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono text-[#707a88]">{pkg.version}</span>
                      <span aria-hidden="true">·</span>
                      <StatusLabel status={status} />
                    </div>
                  </button>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {selectable && (
                      <button
                        type="button"
                        onClick={() => {
                          onQueuePackage(pkg.id);
                          onClose();
                        }}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#2a3039] hover:bg-[var(--accent)] text-[11px] font-medium text-[#f1f5f9] border border-white/[0.07] btn-press"
                        aria-label={`Queue ${pkg.name}`}
                      >
                        <ListPlus size={12} />
                        <span className="hidden sm:inline">Queue</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        onJumpToSection(section);
                        onClose();
                      }}
                      className="inline-flex items-center justify-center w-7 h-7 rounded text-[#8b95a5] hover:text-white hover:bg-white/[0.08] btn-press"
                      aria-label={`Open ${sectionLabel}`}
                      title={`Go to ${sectionLabel}`}
                    >
                      <ArrowRight size={13} />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="px-4 py-2 border-t border-white/[0.06] bg-[#181b20] flex items-center justify-between text-[11px] text-[#707a88]">
          <span>
            Showing {results.length} result{results.length === 1 ? '' : 's'} across runtimes, softwares &amp; drivers
          </span>
          <span className="hidden sm:inline font-mono">↑↓ Navigate · Enter Open · Esc Close</span>
        </div>
      </div>
    </div>
  );
}
