// main.js - Electron main process for Hydro题包打包器
const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
const os = require('os');

const services = require('./services/index');

let win;
function createWindow() {
  win = new BrowserWindow({
    width: 900, height: 700,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false },
  });
  win.loadFile(path.join(__dirname, 'renderer', 'index.html'));
}
app.whenReady().then(createWindow);
app.on('window-all-closed', () => app.quit());

const DATA_DIR = path.join(app.getPath('userData'), 'data');
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

// ---- IPC ----
ipcMain.handle('cfg:load', () => services.config.load(DATA_DIR));
ipcMain.handle('cfg:save', (e, cfg) => services.config.save(DATA_DIR, cfg));

ipcMain.handle('file:pick', async () => {
  const r = await dialog.showOpenDialog(win, {
    title: '选择题目文件',
    properties: ['openFile', 'multiSelections'],
    filters: [{ name: '题目文件', extensions: ['png','jpg','jpeg','bmp','gif','webp','pdf','docx','doc','md','txt','html','htm'] }],
  });
  return r.canceled ? [] : r.filePaths;
});
ipcMain.handle('dir:pick', async () => {
  const r = await dialog.showOpenDialog(win, { title: '选择保存位置', properties: ['openDirectory', 'createDirectory'] });
  return r.canceled ? null : r.filePaths[0];
});
ipcMain.handle('dir:open', (e, p) => services.util.openFolder(p));
ipcMain.handle('dir:ensureBank', (e, base) => services.util.ensureBank(base));

// read the uploaded file(s) -> {name, ext, buffer/base64}
ipcMain.handle('file:read', async (e, filePath) => services.parseFile.read(filePath));

// run the full pipeline for ONE problem
ipcMain.handle('build:run', async (e, cfg, filePaths) => {
  try {
    return await services.pipeline.run(DATA_DIR, cfg, filePaths, (log) => win.webContents.send('build:log', log));
  } catch (err) {
    return { ok: false, error: String(err && err.message || err) };
  }
});

// records
ipcMain.handle('records:load', () => services.records.load(DATA_DIR));
ipcMain.handle('records:add', (e, rec) => services.records.add(DATA_DIR, rec));

// version counter (current = next-to-use number; last used = current-1)
ipcMain.handle('version:current', () => {
  try { return JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'version.json'), 'utf8')).current; }
  catch (e) { return services.config.load(DATA_DIR).baseVersion; }
});
