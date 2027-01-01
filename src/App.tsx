import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { CheckCircle2, AlertCircle, Info, Loader2, X } from 'lucide-react';
import { TitleBar } from './components/TitleBar';
import { Sidebar } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';
import { LogPanel } from './components/LogPanel';
import { ConfirmModal } from './components/ConfirmModal';
import { GlobalSearchModal } from './components/GlobalSearchModal';
import { useAppState } from './hooks/useAppState';
import type {
  CatalogViewMode,
  InstallMode,
  InstallPreset,
  NavSection,
  RuntimeCategoryId,
  SoftwareGroup,
} from './shared/types';

const CategoryView = lazy(() =>
  import('./components/CategoryView').then((m) => ({ default: m.CategoryView }))
);
const SoftwaresView = lazy(() =>
  import('./components/SoftwaresView').then((m) => ({ default: m.SoftwaresView }))
);
const QueueView = lazy(() =>
  import('./components/QueueView').then((m) => ({ default: m.QueueView }))
);
const OfflineView = lazy(() =>
  import('./components/OfflineView').then((m) => ({ default: m.OfflineView }))
);
const ReportsView = lazy(() =>
  import('./components/ReportsView').then((m) => ({ default: m.ReportsView }))
);
const SettingsView = lazy(() =>
  import('./components/SettingsView').then((m) => ({ default: m.SettingsView }))
);

function ViewFallback() {
  return (
    <div className="flex items-center justify-center py-20 text-xs text-[#8b95a5] gap-2">
      <Loader2 size={15} className="animate-spin text-[var(--accent)]" />
      <span>Loading view...</span>
    </div>
  );
}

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
  const [softwaresInitialGroup, setSoftwaresInitialGroup] = useState<'all' | SoftwareGroup>('all');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [logExpanded, setLogExpanded] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [noticeModal, setNoticeModal] = useState<{ title: string; description: string } | null>(null);

  const isNative = Boolean(window.rjspNative?.isNative) || state.system?.executionEnv === 'windows-native';

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleSelectSection = useCallback((section: NavSection) => {
    if (section === 'softwares') {
      setSoftwaresInitialGroup('all');
    }
    setActiveSection(section);
  }, []);

  const handleOpenMatchedDrivers = useCallback(() => {
    setSoftwaresInitialGroup('drivers');
    setActiveSection('softwares');
  }, []);

  const handleStartMode = useCallback(
    (mode: InstallMode) => {
      if (mode === 'offline') {
        setActiveSection('offline');
        return;
      }
      state.planMode(mode);
      setActiveSection('queue');
      setLogExpanded(true);
    },
    [state.planMode]
  );

  const handleQueueSelected = useCallback(
    (ids: string[]) => {
      state.planMode('custom', ids);
      setActiveSection('queue');
      setLogExpanded(true);
    },
    [state.planMode]
  );

  const handleApplyPreset = useCallback(
    (preset: InstallPreset, queueImmediately: boolean) => {
      const ids = state.loadPresetSelection(preset);
      if (queueImmediately && ids.length > 0) {
        state.planMode('custom', ids);
        setActiveSection('queue');
        setLogExpanded(true);
      }
    },
    [state.loadPresetSelection, state.planMode]
  );

  const handleSaveCurrentAsPreset = useCallback(
    (input: { name: string; description: string; includeMatchingGpuDriver: boolean }) => {
      state.savePreset({
        name: input.name,
        description: input.description,
        packageIds: Array.from(state.selectedIds),
        includeMatchingGpuDriver: input.includeMatchingGpuDriver,
      });
    },
    [state.savePreset, state.selectedIds]
  );

  const handleSaveQueueAsPreset = useCallback(
    (name: string) => {
      state.savePreset({
        name,
        description: `${state.queue.length} package(s) saved from queue`,
        packageIds: state.queue.map((q) => q.packageId),
      });
    },
    [state.savePreset, state.queue]
  );

  const handleChangeViewMode = useCallback(
    (mode: CatalogViewMode) => {
      state.updateSettings({ catalogViewMode: mode });
    },
    [state.updateSettings]
  );

  const handleRequestAdmin = useCallback(async () => {
    if (!window.rjspNative) return;
    const res = await window.rjspNative.requestAdminRelaunch();
    if (!res.ok) {
      setNoticeModal({
        title: 'Administrator Elevation',
        description: res.message,
      });
    }
  }, []);

  const handleSelectNativeDir = useCallback(async () => {
    if (!window.rjspNative) return;
    const picked = await window.rjspNative.selectDirectory();
    if (picked) {
      state.updateSettings({ offlineDirectory: picked });
      state.addLog('info', `Offline directory set to ${picked}`);
    }
  }, [state.updateSettings, state.addLog]);

  const handleExecuteQueue = useCallback(async () => {
    if (!isNative) return;
    await state.executeNativeQueue(state.activeMode, state.queue.map((q) => q.packageId));
  }, [isNative, state.executeNativeQueue, state.activeMode, state.queue]);

  const toggleMobileNav = useCallback(() => setMobileNavOpen((v) => !v), []);
  const closeMobileNav = useCallback(() => setMobileNavOpen(false), []);
  const toggleLogExpand = useCallback(() => setLogExpanded((v) => !v), []);
  const openSearch = useCallback(() => setSearchOpen(true), []);
  const closeSearch = useCallback(() => setSearchOpen(false), []);
  const handleWindowFeedback = useCallback(
    (msg: string) => setNoticeModal({ title: 'Native Window Control', description: msg }),
    []
  );

  const catalogViewMode = state.settings.catalogViewMode ?? 'table';

  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden bg-[#16181c] text-[#f1f5f9]">
      <TitleBar
        executionEnv={state.system?.executionEnv ?? 'web-preview'}
        onToggleMobileNav={toggleMobileNav}
        onWindowActionFeedback={handleWindowFeedback}
        onOpenSearch={openSearch}
      />

      <div className="flex-1 flex min-h-0 overflow-hidden">
        <Sidebar
          activeSection={activeSection}
          onSelect={handleSelectSection}
          selectedCount={state.selectedIds.size}
          queueCount={state.queue.length}
          categoryCounts={state.categoryCounts}
          mobileOpen={mobileNavOpen}
          onCloseMobile={closeMobileNav}
          isNative={isNative}
          updateAvailable={Boolean(state.updateInfo?.updateAvailable)}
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
                onOpenSection={handleSelectSection}
                onRequestAdmin={() => void handleRequestAdmin()}
                selectedCount={state.selectedIds.size}
                presets={state.allPresets}
                customPresetsCount={state.customPresets.length}
                onApplyPreset={handleApplyPreset}
                onSaveCurrentAsPreset={handleSaveCurrentAsPreset}
                onDeletePreset={state.deletePreset}
                onExportPresets={() => void state.exportPresets()}
                onImportPresets={state.importPresets}
                onOpenMatchedDrivers={handleOpenMatchedDrivers}
              />
            )}

            <Suspense fallback={<ViewFallback />}>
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
                  viewMode={catalogViewMode}
                  onChangeViewMode={handleChangeViewMode}
                />
              )}

              {activeSection === 'softwares' && (
                <SoftwaresView
                  key={softwaresInitialGroup}
                  isNative={isNative}
                  system={state.system}
                  detections={state.detections}
                  selectedIds={state.selectedIds}
                  onToggleSelect={state.togglePackageSelection}
                  onSelectMany={state.setIdsSelection}
                  probeResults={state.probeResults}
                  probing={state.probing}
                  onVerifyUrls={(ids) => void state.verifyOfficialUrls(ids)}
                  onStageOffline={(ids) => void state.stageOfflinePackages(ids)}
                  stagingOffline={state.stagingOffline}
                  stagingPackageIds={state.stagingPackageIds}
                  stagedPackageIds={state.stagedPackageIds}
                  onQueueSelected={handleQueueSelected}
                  viewMode={catalogViewMode}
                  onChangeViewMode={handleChangeViewMode}
                  initialGroup={softwaresInitialGroup}
                />
              )}

              {activeSection === 'queue' && (
                <QueueView
                  isNative={isNative}
                  activeMode={state.activeMode}
                  queue={state.queue}
                  skippedNotes={state.skippedNotes}
                  isRunning={state.isRunningQueue}
                  isPaused={state.isPausedQueue}
                  generatedScript={state.generatedScript}
                  probeResults={state.probeResults}
                  probing={state.probing}
                  onExecute={() => void handleExecuteQueue()}
                  onCancel={() => void state.cancelQueue()}
                  onPause={() => void state.pauseQueue()}
                  onResume={() => void state.resumeQueue()}
                  onSkipItem={(id) => void state.skipQueueItem(id)}
                  onRemoveItem={state.removeQueueItem}
                  onClearCompleted={state.clearCompletedQueue}
                  onRetryItems={(ids) => void state.retryQueueItems(ids)}
                  onSaveQueueAsPreset={handleSaveQueueAsPreset}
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
                  onExportManifest={() => void state.exportOfflineManifest()}
                  onImportManifest={(raw) => void state.importOfflineManifest(raw)}
                />
              )}

              {!isNative && activeSection === 'reports' && (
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
                  updateInfo={state.updateInfo}
                  checkingUpdate={state.checkingUpdate}
                  onCheckUpdates={() => void state.checkForAppUpdates(false)}
                />
              )}
            </Suspense>
          </main>

          <LogPanel
            logs={state.logs}
            onClear={state.clearLogs}
            expanded={logExpanded}
            onToggleExpand={toggleLogExpand}
          />
        </div>
      </div>

      <GlobalSearchModal
        open={searchOpen}
        onClose={closeSearch}
        system={state.system}
        detections={state.detections}
        selectedIds={state.selectedIds}
        onToggleSelect={state.togglePackageSelection}
        onQueuePackage={(id) => handleQueueSelected([id])}
        onJumpToSection={handleSelectSection}
      />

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
