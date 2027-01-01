import { memo, useEffect, useState } from 'react';
import { Minus, Square, Copy, X, Menu, Search } from 'lucide-react';
import { AppIcon } from './AppIcon';

interface TitleBarProps {
  executionEnv: 'windows-native' | 'web-preview';
  onToggleMobileNav: () => void;
  onWindowActionFeedback: (msg: string) => void;
  onOpenSearch: () => void;
}

export const TitleBar = memo(function TitleBar({
  executionEnv,
  onToggleMobileNav,
  onWindowActionFeedback,
  onOpenSearch,
}: TitleBarProps) {
  const [isMaximized, setIsMaximized] = useState(false);
  const isNative = Boolean(window.rjspNative?.isNative);

  useEffect(() => {
    if (!window.rjspNative) return;
    let active = true;
    window.rjspNative.isWindowMaximized().then((val) => {
      if (active) setIsMaximized(val);
    });
    const unsub = window.rjspNative.onMaximizedChange((val) => {
      if (active) setIsMaximized(val);
    });
    return () => {
      active = false;
      unsub();
    };
  }, []);

  const handleMinimize = async () => {
    if (window.rjspNative) {
      await window.rjspNative.minimizeWindow();
    } else {
      onWindowActionFeedback('Minimize operates on the native Windows desktop window.');
    }
  };

  const handleMaximize = async () => {
    if (window.rjspNative) {
      const next = await window.rjspNative.toggleMaximizeWindow();
      setIsMaximized(next);
    } else {
      if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
        try {
          await document.documentElement.requestFullscreen();
          setIsMaximized(true);
        } catch {
          onWindowActionFeedback('Maximize/Restore operates on the native Windows desktop window.');
        }
      } else if (document.fullscreenElement && document.exitFullscreen) {
        try {
          await document.exitFullscreen();
          setIsMaximized(false);
        } catch {
          setIsMaximized(false);
        }
      }
    }
  };

  const handleClose = async () => {
    if (window.rjspNative) {
      await window.rjspNative.closeWindow();
    } else {
      onWindowActionFeedback('Close operates on the native Windows desktop window.');
    }
  };

  return (
    <header
      className="h-10 bg-[#181b20] border-b border-white/[0.07] flex items-center justify-between pl-3 select-none shrink-0 electron-drag z-40"
      aria-label="Application title bar"
    >
      <div className="flex items-center gap-2.5 min-w-0 electron-no-drag">
        <button
          type="button"
          onClick={onToggleMobileNav}
          className="lg:hidden inline-flex items-center justify-center w-8 h-8 rounded-md text-[#a1aab7] hover:text-white hover:bg-white/[0.06] btn-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          aria-label="Toggle navigation menu"
        >
          <Menu size={16} />
        </button>
        <AppIcon size={18} className="rounded-[4px]" alt="RJSP AIO" />
        <span className="text-[13px] font-semibold tracking-tight text-[#f1f5f9] whitespace-nowrap">
          RJSP AIO
        </span>
        <span className="hidden sm:inline text-[#4b5563]" aria-hidden="true">·</span>
        <span className="hidden sm:inline text-xs text-[#8b95a5] truncate">
          {executionEnv === 'windows-native' ? 'Windows Desktop' : 'Preview & Build Kit'}
        </span>
      </div>

      <div className="flex items-center h-full electron-no-drag shrink-0">
        <button
          type="button"
          onClick={onOpenSearch}
          className="inline-flex items-center gap-2 px-2.5 h-7 mr-2.5 rounded-md bg-[#20242a] hover:bg-[#2a3039] border border-white/[0.08] text-[11.5px] text-[#a1aab7] hover:text-[#f1f5f9] btn-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          aria-label="Global search (Ctrl+K)"
          title="Search all menus (Ctrl+K)"
        >
          <Search size={12} />
          <span className="hidden sm:inline">Search all...</span>
          <kbd className="hidden md:inline text-[10px] font-mono text-[#707a88] pl-1">Ctrl+K</kbd>
        </button>
        {!isNative && (
          <span className="hidden xl:inline text-[11px] text-[#707a88] mr-3 whitespace-nowrap">
            Made by: RJSP (Rodney Jan S. Parian)
          </span>
        )}
        <button
          type="button"
          onClick={handleMinimize}
          className="inline-flex items-center justify-center w-11 h-full text-[#a1aab7] hover:text-white hover:bg-white/[0.07] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--accent)]"
          aria-label="Minimize window"
          title="Minimize"
        >
          <Minus size={14} strokeWidth={1.75} />
        </button>
        <button
          type="button"
          onClick={handleMaximize}
          className="inline-flex items-center justify-center w-11 h-full text-[#a1aab7] hover:text-white hover:bg-white/[0.07] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--accent)]"
          aria-label={isMaximized ? 'Restore window' : 'Maximize window'}
          title={isMaximized ? 'Restore' : 'Maximize'}
        >
          {isMaximized ? <Copy size={12} strokeWidth={1.75} /> : <Square size={12} strokeWidth={1.75} />}
        </button>
        <button
          type="button"
          onClick={handleClose}
          className="inline-flex items-center justify-center w-11 h-full text-[#a1aab7] hover:text-white hover:bg-[#c42b1c] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-rose-500"
          aria-label="Close window"
          title="Close"
        >
          <X size={15} strokeWidth={1.75} />
        </button>
      </div>
    </header>
  );
});
