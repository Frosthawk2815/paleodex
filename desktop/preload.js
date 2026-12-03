// The bridge between the app and the desktop program: where saves are kept (see
// src/lib/storage.ts in the app), and checking for updates.
const { contextBridge, ipcRenderer, webFrame } = require('electron');

contextBridge.exposeInMainWorld('almanacDesktop', {
  getItem: (key) => ipcRenderer.invoke('store:get', key),
  setItem: (key, value) => ipcRenderer.invoke('store:set', key, value),
  // Checks GitHub for a newer version and tells the user what it found.
  checkForUpdates: () => ipcRenderer.invoke('update:check'),
  // Zooms the whole app (Settings › Screen › Zoom), as a browser's zoom does.
  setZoom: (factor) => webFrame.setZoomFactor(Math.min(3, Math.max(0.5, Number(factor) || 1))),
});
