'use strict';

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('nativeSave', {
  testMode: process.argv.includes('--opm-test'),
  load: () => ipcRenderer.invoke('save:load'),
  write: (data) => ipcRenderer.invoke('save:write', data),
  clear: () => ipcRenderer.invoke('save:clear'),
  info: () => ipcRenderer.invoke('app:info'),
  quit: () => ipcRenderer.invoke('app:quit'),
  update: {
    status: () => ipcRenderer.invoke('update:status'),
    check: () => ipcRenderer.invoke('update:check'),
    install: () => ipcRenderer.invoke('update:install'),
    onStatus: (callback) => {
      const handler = (_event, data) => { try { callback(data); } catch (err) { /* ignore */ } };
      ipcRenderer.on('update:status', handler);
      return () => ipcRenderer.removeListener('update:status', handler);
    }
  }
});
