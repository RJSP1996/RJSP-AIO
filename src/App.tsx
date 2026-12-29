import { useState } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { TitleBar } from './components/TitleBar';
import { Sidebar } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';
import { CategoryView } from './components/CategoryView';
import { QueueView } from './components/QueueView';
import { OfflineView } from './components/OfflineView';
import { ReportsView } from './components/ReportsView';
import { SettingsView } from './components/SettingsView';
import { LogPanel } from './components/LogPanel';
import { ConfirmModal } from './components/ConfirmModal';
import { useAppState } from './hooks/useAppState';
import type { InstallMode, NavSection, RuntimeCategoryId } from './shared/types';

const CATEGORY_IDS: ReadonlySet<string> = new Set([
  'vcpp',
  'netfx',
  'dotnet',
  'directx',
  'java',
  'ms_extra',
  'game_extra',
]);

export default function App() {
  const state = useAppState();
  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [logExpanded, setLogExpanded] = useState(false);
  const [noticeModal, setNoticeModal] = useState<{ title: string; description: string } | null>(null);

  const isNative = Boolean(window.rjspNative?.isNative);

  const handleStartMode = (mode: InstallMode) => {
    if (mode === 'offline') {
      setActiveSection('offline');
      return;
    }
    state.planMode(mode);
    setActiveSection('queue');
    setLogExpanded(true);
  };

  const handleQueueSelected = (ids: string[]) => {
    state.planMode('custom', ids);
    setActiveSection('queue');
    setLogExpanded(true);
  };

  const handleRequestAdmin = async () => {
    if (!window.rjspNative) return;
    const res = await window.rjspNative.requestAdminRelaunch();
    if (!res.ok) {
      setNoticeModal({
        title: 'Administrator Elevation',
        description: res.message,
      });
    }
  };

  const handleSelectNativeDir = async () => {
    if (!window.rjspNative) return;
    const picked = await window.rjspNative.selectDirectory();
    if (picked) {
      state.updateSettings({ offlineDirectory: picked });
      state.addLog('info', `Offline directory set to ${picked}`);
    }
  };

  const handleExecuteQueue = async () => {
    if (!isNative) return;
    await state.executeNativeQueue(state.activeMode, state.queue.map((q) => q.packageId));
  };

  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden bg-[#16181c] text-[#f1f5f9]">
      <TitleBar
        executionEnv={state.system?.executionEnv ?? 'web-preview'}
        onToggleMobileNav={() => setMobileNavOpen((v) => !v)}
        onWindowActionFeedback={(msg) =>
          setNoticeModal({ title: 'Native Window Control', description: msg })
        }
      />

      <div className="flex-1 flex min-h-0 overflow-hidden">
        <Sidebar
          activeSection={activeSection}
          onSelect={setActiveSection}
          selectedCount={state.selectedIds.size}
          queueCount={state.queue.length}
          categoryCounts={state.categoryCounts}
          mobileOpen={mobileNavOpen}
          onCloseMobile={() => setMobileNavOpen(false)}
        />

        <div className="flex-1 flex flex-col min-w-0 min-h-0 overflow-hidden relative">
          {state.toastMessage && (
            <div className="absolute top-3 right-4 z-50 flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg bg-[#20242a] border border-white/[0.14] shadow-2xl text-xs text-[#f1f5f9] max-w-md animate-in fade-in slide-in-from-top-1">
              {state.toastMessage.type === 'success' ? (
                <CheckCircle2 size={15} className="text-emerald-400 shrink-0" />
              ) : state.toastMessage.type === 'error' ? (
                <AlertCircle size={15} className="text-rose-400 shrink-0" />
              ) : (
                <Info size={15} className="text-blue-400 shrink-0" />
              )}
              <span className="flex-1 text-[#e2e8f0] font-medium leading-snug">{state.toastMessage.text}</span>
              <button
                type="button"
                onClick={state.dismissToast}
                className="text-[#8b95a5] hover:text-white p-0.5 rounded shrink-0 btn-press"
                aria-label="Dismiss notification"
              >
                <X size={13} />
              </button>
            </div>
          )}

          <main className="flex-1 overflow-y-auto bg-[#16181c]">
            {activeSection === 'dashboard' && (
              <DashboardView
                system={state.system}
                loadingSystem={state.loadingSystem}
                detections={state.detections}
                summaryStats={state.summaryStats}
                onRefreshSystem={() => void state.refreshSystem()}
                onStartMode={handleStartMode}
                onOpenSection={setActiveSection}
                onRequestAdmin={() => void handleRequestAdmin()}
                selectedCount={state.selectedIds.size}
              />
            )}

            {CATEGORY_IDS.has(activeSection) && (
              <CategoryView
                categoryId={activeSection as RuntimeCategoryId}
                system={state.system}
                detections={state.detections}
                selectedIds={state.selectedIds}
                onToggleSelect={state.togglePackageSelection}
                onSelectCategoryAll={state.setCategorySelection}
                javaDistribution={state.settings.javaDistribution}
                onChangeJavaDistribution={(distro) => state.updateSettings({ javaDistribution: distro })}
                probeResults={state.probeResults}
                probing={state.probing}
                onVerifyUrls={(ids) => void state.verifyOfficialUrls(ids)}
                onStageOffline={(ids) => void state.stageOfflinePackages(ids)}
                stagingOffline={state.stagingOffline}
                stagingPackageIds={state.stagingPackageIds}
                stagedPackageIds={state.stagedPackageIds}
                onQueueSelected={handleQueueSelected}
              />
            )}

            {activeSection === 'queue' && (
              <QueueView
                isNative={isNative}
                activeMode={state.activeMode}
                queue={state.queue}
                skippedNotes={state.skippedNotes}
                isRunning={state.isRunningQueue}
                generatedScript={state.generatedScript}
                probeResults={state.probeResults}
                probing={state.probing}
                onExecute={() => void handleExecuteQueue()}
                onCancel={() => void state.cancelQueue()}
                onSkipItem={(id) => void state.skipQueueItem(id)}
                onVerifyQueueUrls={(ids) => void state.verifyOfficialUrls(ids)}
                onStageQueueOffline={(ids) => void state.stageOfflinePackages(ids)}
                stagingOffline={state.stagingOffline}
                stagingPackageIds={state.stagingPackageIds}
                stagedPackageIds={state.stagedPackageIds}
                onPlanExpress={() => handleStartMode('express')}
              />
            )}

            {activeSection === 'offline' && (
              <OfflineView
                isNative={isNative}
                directory={isNative ? state.settings.offlineDirectory : state.offlineDir || './offline-cache'}
                onChangeDirectory={(dir) => state.updateSettings({ offlineDirectory: dir })}
                manifest={state.offlineManifest}
                selectedIds={state.selectedIds}
                stagingOffline={state.stagingOffline}
                onStageSelected={(ids) => void state.stageOfflinePackages(ids)}
                onVerifyManifest={() => void state.verifyOfflineCollection()}
                onRemovePackage={(id) => void state.removeOfflinePackage(id)}
                onSelectNativeDir={() => void handleSelectNativeDir()}
              />
            )}

            {activeSection === 'reports' && (
              <ReportsView
                system={state.system}
                lastReport={state.lastReport}
                buildKitFiles={state.buildKitFiles}
                onImportScanJson={state.importSystemScanJson}
              />
            )}

            {activeSection === 'settings' && (
              <SettingsView
                settings={state.settings}
                onUpdate={state.updateSettings}
              />
            )}
          </main>

          <LogPanel
            logs={state.logs}
            onClear={state.clearLogs}
            expanded={logExpanded}
            onToggleExpand={() => setLogExpanded((v) => !v)}
          />
        </div>
      </div>

      <ConfirmModal
        open={Boolean(noticeModal)}
        title={noticeModal?.title ?? ''}
        description={noticeModal?.description ?? ''}
        confirmLabel="OK"
        cancelLabel="Dismiss"
        onConfirm={() => setNoticeModal(null)}
        onCancel={() => setNoticeModal(null)}
      />
    </div>
  );
}
