import { memo } from 'react';
import {
  LayoutDashboard,
  Cpu,
  Boxes,
  TerminalSquare,
  Gamepad2,
  Coffee,
  PackageCheck,
  HardDriveDownload,
  FileBarChart2,
  Settings,
  ListChecks,
  Layers,
  AppWindow,
  X,
} from 'lucide-react';
import { RUNTIME_CATEGORIES, SOFTWARE_PACKAGES } from '../shared/catalog';
import type { NavSection, RuntimeCategoryId } from '../shared/types';
import { AppIcon } from './AppIcon';

interface SidebarProps {
  activeSection: NavSection;
  onSelect: (section: NavSection) => void;
  selectedCount: number;
  queueCount: number;
  categoryCounts: Record<RuntimeCategoryId, number>;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  isNative?: boolean;
  updateAvailable?: boolean;
}

const CATEGORY_ICON: Record<RuntimeCategoryId, typeof Cpu> = {
  vcpp: Layers,
  netfx: Boxes,
  dotnet: TerminalSquare,
  directx: Gamepad2,
  java: Coffee,
  ms_extra: PackageCheck,
  game_extra: Cpu,
};

export const Sidebar = memo(function Sidebar({
  activeSection,
  onSelect,
  selectedCount,
  queueCount,
  categoryCounts,
  mobileOpen,
  onCloseMobile,
  isNative = false,
  updateAvailable = false,
}: SidebarProps) {
  const appVersion = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '1.0.8';
  const handleNav = (section: NavSection) => {
    onSelect(section);
    onCloseMobile();
  };

  const navItemClass = (active: boolean) =>
    `w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-md text-[13px] font-medium btn-press whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
      active
        ? 'bg-[var(--accent-soft)] text-[var(--accent-text)]'
        : 'text-[#a1aab7] hover:text-[#f1f5f9] hover:bg-white/[0.05]'
    }`;

  const content = (
    <div className="flex flex-col h-full bg-[#1b1e23] border-r border-white/[0.07] w-[248px] shrink-0">
      <div className="flex items-center justify-between px-4 pt-4 pb-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <AppIcon size={32} className="rounded-lg" alt="RJSP AIO" />
          <div className="min-w-0">
            <div className="text-sm font-bold text-[#f1f5f9] leading-tight tracking-tight truncate">
              RJSP AIO
            </div>
            <div className="text-[11px] text-[#707a88] leading-tight truncate">
              Runtime Installer
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden inline-flex items-center justify-center w-8 h-8 rounded-md text-[#8b95a5] hover:text-white hover:bg-white/[0.06]"
          aria-label="Close navigation menu"
        >
          <X size={16} />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-2.5 py-2 space-y-5" aria-label="Main navigation">
        <div className="space-y-0.5">
          <button
            type="button"
            onClick={() => handleNav('dashboard')}
            className={navItemClass(activeSection === 'dashboard')}
          >
            <span className="flex items-center gap-2.5">
              <LayoutDashboard size={15} strokeWidth={1.8} />
              <span>Dashboard</span>
            </span>
          </button>
          <button
            type="button"
            onClick={() => handleNav('queue')}
            className={navItemClass(activeSection === 'queue')}
          >
            <span className="flex items-center gap-2.5">
              <ListChecks size={15} strokeWidth={1.8} />
              <span>Install Queue</span>
            </span>
            {(queueCount > 0 || selectedCount > 0) && (
              <span className="text-xs font-mono tabular-nums text-[#8b95a5]">
                {queueCount > 0 ? queueCount : selectedCount}
              </span>
            )}
          </button>
        </div>

        <div className="space-y-0.5">
          <div className="px-3 pb-1 text-[11px] font-medium text-[#707a88]">
            Runtime Categories
          </div>
          {RUNTIME_CATEGORIES.map((cat) => {
            const Icon = CATEGORY_ICON[cat.id];
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleNav(cat.id)}
                className={navItemClass(activeSection === cat.id)}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon size={15} strokeWidth={1.8} className="shrink-0" />
                  <span className="truncate">{cat.shortTitle}</span>
                </span>
                <span className="text-[11px] font-mono tabular-nums text-[#707a88] shrink-0">
                  {categoryCounts[cat.id] ?? 0}
                </span>
              </button>
            );
          })}
        </div>

        <div className="space-y-0.5">
          <div className="px-3 pb-1 text-[11px] font-medium text-[#707a88]">
            Software Suite
          </div>
          <button
            type="button"
            onClick={() => handleNav('softwares')}
            className={navItemClass(activeSection === 'softwares')}
          >
            <span className="flex items-center gap-2.5 min-w-0">
              <AppWindow size={15} strokeWidth={1.8} className="shrink-0" />
              <span className="truncate">Softwares</span>
            </span>
            <span className="text-[11px] font-mono tabular-nums text-[#707a88] shrink-0">
              {SOFTWARE_PACKAGES.length}
            </span>
          </button>
        </div>

        <div className="space-y-0.5">
          <div className="px-3 pb-1 text-[11px] font-medium text-[#707a88]">
            Tools &amp; Packaging
          </div>
          <button
            type="button"
            onClick={() => handleNav('offline')}
            className={navItemClass(activeSection === 'offline')}
          >
            <span className="flex items-center gap-2.5">
              <HardDriveDownload size={15} strokeWidth={1.8} />
              <span>Offline Manager</span>
            </span>
          </button>
          {!isNative && (
            <button
              type="button"
              onClick={() => handleNav('reports')}
              className={navItemClass(activeSection === 'reports')}
            >
              <span className="flex items-center gap-2.5">
                <FileBarChart2 size={15} strokeWidth={1.8} />
                <span>Reports &amp; Build Kit</span>
              </span>
            </button>
          )}
          <button
            type="button"
            onClick={() => handleNav('settings')}
            className={navItemClass(activeSection === 'settings')}
          >
            <span className="flex items-center gap-2.5">
              <Settings size={15} strokeWidth={1.8} />
              <span>Settings &amp; About</span>
            </span>
            {updateAvailable && (
              <span
                className="w-2 h-2 rounded-full bg-emerald-400 shrink-0"
                title="Update available on GitHub Releases"
                aria-label="Update available"
              />
            )}
          </button>
        </div>
      </nav>

      <div className="px-4 py-3 border-t border-white/[0.06] text-[11px] leading-relaxed text-[#707a88]">
        <div className="font-medium text-[#a1aab7]">RJSP AIO v{appVersion}</div>
        <div>Made by: RJSP (Rodney Jan S. Parian)</div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:flex h-full shrink-0">{content}</aside>
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full shadow-2xl">{content}</aside>
        </div>
      )}
    </>
  );
});
