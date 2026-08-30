// preload.js - expose safe IPC to renderer
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('api', {
  cfgLoad: () => ipcRenderer.invoke('cfg:load'),
  cfgSave: (cfg) => ipcRenderer.invoke('cfg:save', cfg),
  pickFile: () => ipcRenderer.invoke('file:pick'),
  pickDir: () => ipcRenderer.invoke('dir:pick'),
  openFolder: (p) => ipcRenderer.invoke('dir:open', p),
  ensureBank: (base) => ipcRenderer.invoke('dir:ensureBank', base),
  readFile: (p) => ipcRenderer.invoke('file:read', p),
  runBuild: (cfg, filePaths) => ipcRenderer.invoke('build:run', cfg, filePaths),
  recordsLoad: () => ipcRenderer.invoke('records:load'),
  recordsAdd: (rec) => ipcRenderer.invoke('records:add', rec),
  versionCurrent: () => ipcRenderer.invoke('version:current'),
  onLog: (cb) => ipcRenderer.on('build:log', (e, msg) => cb(msg)),
});
