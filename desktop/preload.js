// The bridge between the app and the desktop program: where saves are kept (see
// src/lib/storage.ts in the app).
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('almanacDesktop', {
  getItem: (key) => ipcRenderer.invoke('store:get', key),
  setItem: (key, value) => ipcRenderer.invoke('store:set', key, value),
});
