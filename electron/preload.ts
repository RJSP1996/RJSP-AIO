import { contextBridge, ipcRenderer } from 'electron';
import type { NativeInstallEvent, RJSPNativeAPI } from '../src/shared/types';

const api: RJSPNativeAPI = {
  platform: process.platform,
  isNative: true,
  minimizeWindow: () => ipcRenderer.invoke('rjsp:minimize'),
  toggleMaximizeWindow: () => ipcRenderer.invoke('rjsp:toggle-maximize'),
  closeWindow: () => ipcRenderer.invoke('rjsp:close'),
  isWindowMaximized: () => ipcRenderer.invoke('rjsp:is-maximized'),
  onMaximizedChange: (cb) => {
    const handler = (_e: Electron.IpcRendererEvent, maximized: boolean) => cb(maximized);
    ipcRenderer.on('rjsp:maximized', handler);
    return () => ipcRenderer.removeListener('rjsp:maximized', handler);
  },
  detectSystem: () => ipcRenderer.invoke('rjsp:detect-system'),
  createRestorePoint: (description) => ipcRenderer.invoke('rjsp:create-restore-point', description),
  requestAdminRelaunch: () => ipcRenderer.invoke('rjsp:request-admin'),
  selectDirectory: () => ipcRenderer.invoke('rjsp:select-directory'),
  runQueue: (payload) => ipcRenderer.invoke('rjsp:run-queue', payload),
  cancelQueue: () => ipcRenderer.invoke('rjsp:cancel-queue'),
  pauseQueue: () => ipcRenderer.invoke('rjsp:pause-queue'),
  resumeQueue: () => ipcRenderer.invoke('rjsp:resume-queue'),
  skipCurrentPackage: (packageId) => ipcRenderer.invoke('rjsp:skip-package', packageId),
  onInstallEvent: (cb: (event: NativeInstallEvent) => void) => {
    const handler = (_e: Electron.IpcRendererEvent, evt: NativeInstallEvent) => cb(evt);
    ipcRenderer.on('rjsp:install-event', handler);
    return () => ipcRenderer.removeListener('rjsp:install-event', handler);
  },
  downloadOfflineCollection: (payload) => ipcRenderer.invoke('rjsp:download-offline', payload),
  verifyOfflineDirectory: (directory) => ipcRenderer.invoke('rjsp:verify-offline', directory),
  importOfflineManifest: (payload) => ipcRenderer.invoke('rjsp:import-offline-manifest', payload),
  saveTextFile: (payload) => ipcRenderer.invoke('rjsp:save-text-file', payload),
  openTextFile: (payload) => ipcRenderer.invoke('rjsp:open-text-file', payload),
  checkForUpdates: () => ipcRenderer.invoke('rjsp:check-updates'),
  openPath: (targetPath) => ipcRenderer.invoke('rjsp:open-path', targetPath),
};

contextBridge.exposeInMainWorld('rjspNative', api);
