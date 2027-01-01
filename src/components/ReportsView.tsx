import { useRef, useState } from 'react';
import {
  FileText,
  FileCode2,
  Upload,
  CheckCircle2,
  AlertCircle,
  Download,
  Terminal,
} from 'lucide-react';
import { formatBytes, formatReportHtml, formatReportText } from '../shared/rules';
import type { BuildKitFileInfo, InstallReport, SystemInfo } from '../shared/types';
import { triggerBrowserDownload } from '../hooks/useAppState';

interface ReportsViewProps {
  system: SystemInfo | null;
  lastReport: InstallReport | null;
  buildKitFiles: BuildKitFileInfo[];
  onImportScanJson: (text: string) => { ok: boolean; error?: string };
}

export function ReportsView({
  system,
  lastReport,
  buildKitFiles,
  onImportScanJson,
}: ReportsViewProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importMsg, setImportMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const appVersion = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '1.0.8';

  const reportToUse: InstallReport | null =
    lastReport ??
    (system
      ? {
          generatedAt: new Date().toISOString(),
          system,
          mode: 'custom',
          summary: { installed: 0, alreadyInstalled: 0, updated: 0, failed: 0, skipped: 0, rebootRequired: 0 },
          items: [],
        }
      : null);

  const handleExportTxt = async () => {
    if (!reportToUse) return;
    const text = formatReportText(reportToUse);
    if (window.rjspNative) {
      await window.rjspNative.saveTextFile({
        defaultName: 'rjsp-aio-report.txt',
        content: text,
        filters: [{ name: 'Text Report', extensions: ['txt'] }],
      });
      return;
    }
    triggerBrowserDownload('rjsp-aio-report.txt', text, 'text/plain;charset=utf-8');
  };

  const handleExportHtml = async () => {
    if (!reportToUse) return;
    const html = formatReportHtml(reportToUse);
    if (window.rjspNative) {
      await window.rjspNative.saveTextFile({
        defaultName: 'rjsp-aio-report.html',
        content: html,
        filters: [{ name: 'HTML Report', extensions: ['html'] }],
      });
      return;
    }
    triggerBrowserDownload('rjsp-aio-report.html', html, 'text/html;charset=utf-8');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const res = onImportScanJson(String(reader.result ?? ''));
      setImportMsg(
        res.ok
          ? { ok: true, text: `Loaded scan data from ${file.name}.` }
          : { ok: false, text: res.error ?? 'Could not parse scan JSON.' }
      );
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const readyCount = buildKitFiles.filter((f) => f.exists).length;

  return (
    <div className="max-w-[1200px] mx-auto px-5 sm:px-7 py-6 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#f1f5f9] tracking-tight">
            Reports &amp; Windows Build Kit
          </h1>
          <p className="text-sm text-[#a1aab7] mt-1">
            Export TXT/HTML installation reports, import a Windows PC scan, or review the packaged Electron Windows installer kit.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleExportTxt}
            disabled={!reportToUse}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md bg-[#20242a] hover:bg-[#2a3039] border border-white/[0.08] text-xs font-medium text-[#e2e8f0] disabled:opacity-45 btn-press whitespace-nowrap"
          >
            <FileText size={14} />
            <span>Export TXT</span>
          </button>
          <button
            type="button"
            onClick={handleExportHtml}
            disabled={!reportToUse}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-xs font-medium text-white disabled:opacity-45 btn-press whitespace-nowrap"
          >
            <FileCode2 size={14} />
            <span>Export HTML</span>
          </button>
        </div>
      </div>

      {/* Report Summary */}
      {reportToUse && (
        <section className="rounded-lg bg-[#20242a] border border-white/[0.07] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-[#f1f5f9]">Latest Report Snapshot</h2>
              <p className="text-xs text-[#8b95a5] mt-0.5">
                RJSP AIO · Made by: RJSP (Rodney Jan S. Parian) · Mode: {reportToUse.mode.toUpperCase()}
              </p>
            </div>
            <span className="font-mono text-[11px] text-[#707a88] tabular-nums">
              {reportToUse.generatedAt}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            {[
              ['Installed', reportToUse.summary.installed],
              ['Already Present', reportToUse.summary.alreadyInstalled],
              ['Updated', reportToUse.summary.updated],
              ['Failed', reportToUse.summary.failed],
              ['Skipped', reportToUse.summary.skipped],
              ['Reboot Needed', reportToUse.summary.rebootRequired],
            ].map(([label, val]) => (
              <div key={String(label)} className="rounded-md bg-[#16181c] px-3.5 py-2.5">
                <div className="text-[11px] text-[#707a88]">{label}</div>
                <div className="text-lg font-bold font-mono tabular-nums text-[#f1f5f9] mt-0.5">
                  {val}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Import real Windows system scan */}
      <section className="rounded-lg bg-[#20242a] border border-white/[0.07] p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-sm font-semibold text-[#f1f5f9]">Import Real Windows System Scan</h2>
          <p className="text-xs text-[#8b95a5] leading-relaxed max-w-2xl">
            Run <span className="font-mono text-[#cbd5e1]">rjsp-aio-scan-system.ps1</span> on any Windows 10/11 computer and import its generated JSON here to inspect live detected Visual C++, .NET, DirectX, Java, WebView2, and GPU statuses using the exact same UI.
          </p>
          {importMsg && (
            <p className={`text-xs font-medium flex items-center gap-1.5 pt-1 ${importMsg.ok ? 'text-emerald-400' : 'text-rose-400'}`}>
              {importMsg.ok ? <CheckCircle2 size={13} /> : <AlertCircle size={13} />}
              <span>{importMsg.text}</span>
            </p>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <a
            href="/api/scripts/scan"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md bg-[#2a3039] hover:bg-[#323944] border border-white/[0.08] text-xs font-medium text-[#e2e8f0] btn-press whitespace-nowrap"
          >
            <Download size={14} />
            <span>Download Scanner</span>
          </a>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#2a3039] hover:bg-[#323944] border border-white/[0.1] text-xs font-medium text-[#f1f5f9] btn-press whitespace-nowrap"
          >
            <Upload size={14} />
            <span>Import Scan JSON</span>
          </button>
        </div>
      </section>

      {/* Windows Electron Build Kit Status */}
      <section className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xs font-semibold text-[#a1aab7]">
            Native Windows Desktop Build Kit (Installer + Portable)
          </h2>
          <div className="flex items-center gap-3">
            {buildKitFiles.length > 0 && (
              <span className="text-xs font-mono tabular-nums text-[#8b95a5]">
                {readyCount}/{buildKitFiles.length} files verified
              </span>
            )}
            <a
              href="/api/build-kit/download"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-xs font-medium text-white btn-press whitespace-nowrap"
            >
              <Download size={13} />
              <span>Download Build Kit (.zip)</span>
            </a>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="rounded-lg bg-[#20242a] border border-white/[0.07] p-4 space-y-2">
            <div className="text-sm font-semibold text-[#f1f5f9]">Windows Installer (.exe, NSIS)</div>
            <p className="text-xs text-[#8b95a5] leading-relaxed">
              Creates <code className="font-mono text-[#e2e8f0]">RJSP-AIO-Setup-{appVersion}-x64.exe</code> with install directory picker, Start Menu &amp; optional Desktop shortcut, embedded <code className="font-mono text-[#e2e8f0]">build/icon.ico</code>, icon cache refresh, and clean uninstaller.
            </p>
            <div className="text-xs text-[#cbd5e1] pt-1">
              Build: <code className="px-1.5 py-0.5 rounded bg-[#16181c] font-mono text-[11px]">scripts\build-installer.bat</code>
            </div>
          </div>

          <div className="rounded-lg bg-[#20242a] border border-white/[0.07] p-4 space-y-2">
            <div className="text-sm font-semibold text-[#f1f5f9]">Portable Version (.exe &amp; .zip)</div>
            <p className="text-xs text-[#8b95a5] leading-relaxed">
              Creates self-contained folder <code className="font-mono text-[#e2e8f0]">RJSP-AIO-Portable-v{appVersion}-x64/</code>, standalone <code className="font-mono text-[#e2e8f0]">RJSP-AIO-Portable-{appVersion}-x64.exe</code>, and zip archive with all runtimes, tools, DLLs, and cache locally stored in <code className="font-mono text-[#e2e8f0]">RJSP-AIO-Data\</code>.
            </p>
            <div className="text-xs text-[#cbd5e1] pt-1">
              Build: <code className="px-1.5 py-0.5 rounded bg-[#16181c] font-mono text-[11px]">scripts\build-portable.bat</code>
            </div>
          </div>
        </div>

        <div className="rounded-lg bg-[#20242a] border border-white/[0.07] p-4 space-y-3">
          <div className="flex items-start gap-2.5 text-xs text-[#cbd5e1] leading-relaxed">
            <Terminal size={15} className="text-[var(--accent-text)] shrink-0 mt-0.5" />
            <div>
              Build both targets plus <code className="font-mono text-[#f1f5f9]">SHA256SUMS.txt</code> on Windows 10/11:{' '}
              <code className="px-1.5 py-0.5 rounded bg-[#16181c] border border-white/[0.07] font-mono text-[11.5px] text-[#f1f5f9]">
                scripts\build-all.bat
              </code>{' '}
              or{' '}
              <code className="px-1.5 py-0.5 rounded bg-[#16181c] border border-white/[0.07] font-mono text-[11.5px] text-[#f1f5f9]">
                .\scripts\build-windows.ps1 -Target all -Arch both
              </code>
              .
            </div>
          </div>

          {buildKitFiles.length > 0 && (
            <div className="border-t border-white/[0.06] pt-2 divide-y divide-white/[0.04]">
              {buildKitFiles.map((file) => (
                <div key={file.path} className="py-2 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    {file.exists ? (
                      <CheckCircle2 size={13} className="text-emerald-400 shrink-0" />
                    ) : (
                      <AlertCircle size={13} className="text-amber-400 shrink-0" />
                    )}
                    <span className="font-mono text-[#e2e8f0] truncate">{file.path}</span>
                  </div>
                  <div className="flex items-center gap-3 text-[#8b95a5] pl-5 sm:pl-0 shrink-0">
                    <span className="hidden md:inline truncate max-w-sm">{file.role}</span>
                    <span className="font-mono tabular-nums text-[11px] text-[#707a88]">
                      {file.exists ? formatBytes(file.sizeBytes) : 'Missing'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
