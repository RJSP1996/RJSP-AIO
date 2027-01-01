// electron/preload.ts
var import_electron = require("electron");
var api = {
  platform: process.platform,
  isNative: true,
  minimizeWindow: () => import_electron.ipcRenderer.invoke("rjsp:minimize"),
  toggleMaximizeWindow: () => import_electron.ipcRenderer.invoke("rjsp:toggle-maximize"),
  closeWindow: () => import_electron.ipcRenderer.invoke("rjsp:close"),
  isWindowMaximized: () => import_electron.ipcRenderer.invoke("rjsp:is-maximized"),
  onMaximizedChange: (cb) => {
    const handler = (_e, maximized) => cb(maximized);
    import_electron.ipcRenderer.on("rjsp:maximized", handler);
    return () => import_electron.ipcRenderer.removeListener("rjsp:maximized", handler);
  },
  detectSystem: () => import_electron.ipcRenderer.invoke("rjsp:detect-system"),
  createRestorePoint: (description) => import_electron.ipcRenderer.invoke("rjsp:create-restore-point", description),
  requestAdminRelaunch: () => import_electron.ipcRenderer.invoke("rjsp:request-admin"),
  selectDirectory: () => import_electron.ipcRenderer.invoke("rjsp:select-directory"),
  runQueue: (payload) => import_electron.ipcRenderer.invoke("rjsp:run-queue", payload),
  cancelQueue: () => import_electron.ipcRenderer.invoke("rjsp:cancel-queue"),
  pauseQueue: () => import_electron.ipcRenderer.invoke("rjsp:pause-queue"),
  resumeQueue: () => import_electron.ipcRenderer.invoke("rjsp:resume-queue"),
  skipCurrentPackage: (packageId) => import_electron.ipcRenderer.invoke("rjsp:skip-package", packageId),
  onInstallEvent: (cb) => {
    const handler = (_e, evt) => cb(evt);
    import_electron.ipcRenderer.on("rjsp:install-event", handler);
    return () => import_electron.ipcRenderer.removeListener("rjsp:install-event", handler);
  },
  downloadOfflineCollection: (payload) => import_electron.ipcRenderer.invoke("rjsp:download-offline", payload),
  verifyOfflineDirectory: (directory) => import_electron.ipcRenderer.invoke("rjsp:verify-offline", directory),
  importOfflineManifest: (payload) => import_electron.ipcRenderer.invoke("rjsp:import-offline-manifest", payload),
  saveTextFile: (payload) => import_electron.ipcRenderer.invoke("rjsp:save-text-file", payload),
  openTextFile: (payload) => import_electron.ipcRenderer.invoke("rjsp:open-text-file", payload),
  checkForUpdates: () => import_electron.ipcRenderer.invoke("rjsp:check-updates"),
  openPath: (targetPath) => import_electron.ipcRenderer.invoke("rjsp:open-path", targetPath)
};
import_electron.contextBridge.exposeInMainWorld("rjspNative", api);
