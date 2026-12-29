import { JAVA_DISTRIBUTIONS } from '../shared/catalog';
import type { AccentTheme, AppSettings } from '../shared/types';
import { AppIcon } from './AppIcon';

interface SettingsViewProps {
  settings: AppSettings;
  onUpdate: (patch: Partial<AppSettings>) => void;
}

const ACCENTS: Array<{ id: AccentTheme; label: string; swatch: string }> = [
  { id: 'blue', label: 'Steel Blue', swatch: 'bg-[#3b82f6]' },
  { id: 'teal', label: 'Slate Teal', swatch: 'bg-[#14b8a6]' },
  { id: 'amber', label: 'Amber Ochre', swatch: 'bg-[#d97706]' },
  { id: 'indigo', label: 'Graphite Indigo', swatch: 'bg-[#6366f1]' },
];

export function SettingsView({ settings, onUpdate }: SettingsViewProps) {
  const appVersion = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '1.0.7';
  return (
    <div className="max-w-[960px] mx-auto px-5 sm:px-7 py-6 space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-[#f1f5f9] tracking-tight">
          Settings &amp; About
        </h1>
        <p className="text-sm text-[#a1aab7] mt-1">
          Configure accent color, OpenJDK defaults, and installation safety behavior. Preferences are saved automatically.
        </p>
      </div>

      {/* Appearance */}
      <section className="rounded-lg bg-[#20242a] border border-white/[0.07] p-5 space-y-4">
        <h2 className="text-sm font-semibold text-[#f1f5f9]">Accent Theme</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {ACCENTS.map((a) => {
            const active = settings.accentTheme === a.id;
            return (
              <button
                key={a.id}
                type="button"
                onClick={() => onUpdate({ accentTheme: a.id })}
                className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-md border text-xs font-medium btn-press ${
                  active
                    ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[#f1f5f9]'
                    : 'bg-[#16181c] border-white/[0.07] text-[#a1aab7] hover:text-white'
                }`}
              >
                <span className={`w-3 h-3 rounded-full shrink-0 ${a.swatch}`} />
                <span>{a.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Defaults & Safety */}
      <section className="rounded-lg bg-[#20242a] border border-white/[0.07] p-5 space-y-4">
        <h2 className="text-sm font-semibold text-[#f1f5f9]">Installation &amp; Safety Policies</h2>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-white/[0.05]">
          <div>
            <div className="text-[13px] font-medium text-[#f1f5f9]">Preferred Java Distribution</div>
            <div className="text-xs text-[#8b95a5]">Applied to Java 8/11/17/21 LTS installers when official links are resolved.</div>
          </div>
          <select
            value={settings.javaDistribution}
            onChange={(e) => onUpdate({ javaDistribution: e.target.value as AppSettings['javaDistribution'] })}
            aria-label="Preferred Java distribution"
            className="px-3 py-2 rounded-md bg-[#16181c] border border-white/[0.08] text-xs text-[#f1f5f9] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
          >
            {JAVA_DISTRIBUTIONS.map((d) => (
              <option key={d.id} value={d.id}>
                {d.label}
              </option>
            ))}
          </select>
        </div>

        <label className="flex items-start justify-between gap-4 py-1 cursor-pointer">
          <div>
            <div className="text-[13px] font-medium text-[#f1f5f9]">Create Windows System Restore Point</div>
            <div className="text-xs text-[#8b95a5]">Attempts Checkpoint-Computer before starting native Windows installations.</div>
          </div>
          <input
            type="checkbox"
            checked={settings.createRestorePoint}
            onChange={(e) => onUpdate({ createRestorePoint: e.target.checked })}
            className="mt-1 h-4 w-4 accent-[var(--accent)]"
          />
        </label>

        <label className="flex items-start justify-between gap-4 py-1 cursor-pointer">
          <div>
            <div className="text-[13px] font-medium text-[#f1f5f9]">Verify SHA-256 Checksums</div>
            <div className="text-xs text-[#8b95a5]">Computes and logs SHA-256 hashes for every downloaded installer file.</div>
          </div>
          <input
            type="checkbox"
            checked={settings.verifySha256}
            onChange={(e) => onUpdate({ verifySha256: e.target.checked })}
            className="mt-1 h-4 w-4 accent-[var(--accent)]"
          />
        </label>

        <label className="flex items-start justify-between gap-4 py-1 cursor-pointer">
          <div>
            <div className="text-[13px] font-medium text-[#f1f5f9]">Require Valid Digital Signature (Authenticode)</div>
            <div className="text-xs text-[#8b95a5]">Blocks executing any downloaded .exe/.msi whose vendor signature fails verification.</div>
          </div>
          <input
            type="checkbox"
            checked={settings.requireAuthenticode}
            onChange={(e) => onUpdate({ requireAuthenticode: e.target.checked })}
            className="mt-1 h-4 w-4 accent-[var(--accent)]"
          />
        </label>

        <label className="flex items-start justify-between gap-4 py-1 cursor-pointer">
          <div>
            <div className="text-[13px] font-medium text-[#f1f5f9]">Include Optional Runtimes in Full Install</div>
            <div className="text-xs text-[#8b95a5]">Includes optional legacy runtimes, Java versions, and database engines during Full Install.</div>
          </div>
          <input
            type="checkbox"
            checked={settings.includeOptionalInFull}
            onChange={(e) => onUpdate({ includeOptionalInFull: e.target.checked })}
            className="mt-1 h-4 w-4 accent-[var(--accent)]"
          />
        </label>

        <div className="pt-2 border-t border-white/[0.05] text-xs text-[#8b95a5]">
          Safety guarantee: RJSP AIO never deletes existing runtimes, never downgrades DirectX or .NET, never disables Windows Defender, never bypasses UAC, and never forces a reboot automatically.
        </div>
      </section>

      {/* About & Master Icon Showcase */}
      <section className="rounded-lg bg-[#20242a] border border-white/[0.07] p-5 space-y-4">
        <div className="flex items-center gap-4">
          <AppIcon size={64} className="rounded-xl shadow-lg" alt="RJSP AIO master icon" />
          <div>
            <h2 className="text-lg font-bold text-[#f1f5f9]">RJSP AIO</h2>
            <div className="text-sm text-[#cbd5e1]">Made by: RJSP (Rodney Jan S. Parian)</div>
            <div className="text-xs text-[#8b95a5] mt-0.5">
              Version {appVersion} · Shared UI for Web Preview &amp; Native Windows Desktop (Electron + NSIS)
            </div>
          </div>
        </div>

        <div className="pt-3 border-t border-white/[0.06]">
          <div className="text-xs text-[#8b95a5] mb-3">
            Master Icon Scaling Preview (embedded in <span className="font-mono text-[#cbd5e1]">build/icon.ico</span> across 16–256 px)
          </div>
          <div className="flex flex-wrap items-end gap-5">
            {[16, 24, 32, 48, 64].map((sz) => (
              <div key={sz} className="flex flex-col items-center gap-1.5">
                <AppIcon size={sz} className="rounded-[22%]" alt={`Icon ${sz}px`} />
                <span className="text-[10.5px] font-mono tabular-nums text-[#707a88]">
                  {sz}×{sz}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
