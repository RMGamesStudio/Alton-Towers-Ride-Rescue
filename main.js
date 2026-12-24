'use strict';

const { app, BrowserWindow, ipcMain, Menu, shell } = require('electron');
const { autoUpdater } = require('electron-updater');
const path = require('path');
const fs = require('fs');

// Tests can point the app at a temporary profile folder.
if (process.env.OPM_USER_DATA) {
  app.setPath('userData', process.env.OPM_USER_DATA);
}

const SAVE_FILE = () => path.join(app.getPath('userData'), 'profile-save.json');

function readSave() {
  try {
    const raw = fs.readFileSync(SAVE_FILE(), 'utf8');
    const data = JSON.parse(raw);
    return data && typeof data === 'object' ? data : null;
  } catch (err) {
    return null;
  }
}

function writeSave(data) {
  try {
    const file = SAVE_FILE();
    const tmp = file + '.tmp';
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(tmp, JSON.stringify(data, null, 2), 'utf8');
    fs.renameSync(tmp, file);
    return { ok: true };
  } catch (err) {
    return { ok: false, error: String(err && err.message ? err.message : err) };
  }
}

function clearSave() {
  try {
    fs.rmSync(SAVE_FILE(), { force: true });
    return { ok: true };
  } catch (err) {
    return { ok: false, error: String(err && err.message ? err.message : err) };
  }
}

/* ---------- Automatic updates (GitHub Releases) ---------- */

let mainWindow = null;
let updateState = { state: 'idle', message: '' };

function sendUpdate(patch) {
  updateState = Object.assign({}, updateState, patch);
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('update:status', updateState);
  }
}

function setupAutoUpdater() {
  // Updates only work in the installed app. Tests (OPM_TEST=1) and dev runs never check.
  if (!app.isPackaged || process.env.OPM_TEST === '1') return;

  autoUpdater.autoDownload = true;
  autoUpdater.autoInstallOnAppQuit = true;
  autoUpdater.allowPrerelease = false;

  autoUpdater.on('checking-for-update', () => {
    // Never hide a ready update with a later background check.
    if (updateState.state === 'downloaded') return;
    sendUpdate({ state: 'checking', message: 'Checking for updates...' });
  });
  autoUpdater.on('update-available', (info) => sendUpdate({ state: 'available', version: info.version, message: 'Update ' + info.version + ' found. Downloading...' }));
  autoUpdater.on('update-not-available', (info) => sendUpdate({ state: 'not-available', version: info && info.version, message: 'You have the latest version.' }));
  autoUpdater.on('download-progress', (p) => sendUpdate({ state: 'downloading', percent: Math.round(p.percent), message: 'Downloading update... ' + Math.round(p.percent) + '%' }));
  autoUpdater.on('update-downloaded', (info) => sendUpdate({ state: 'downloaded', version: info.version, message: 'Update ' + info.version + ' is ready.' }));
  autoUpdater.on('error', (err) => sendUpdate({ state: 'error', message: 'Update check failed: ' + (err && err.message ? err.message : err) }));

  // Check a few seconds after start, then every 4 hours while the game stays open.
  setTimeout(() => { autoUpdater.checkForUpdates().catch(() => {}); }, 4000);
  setInterval(() => {
    if (updateState.state === 'downloaded') return;
    autoUpdater.checkForUpdates().catch(() => {});
  }, 4 * 60 * 60 * 1000);
}

/* ---------- Window ---------- */

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1120,
    minHeight: 700,
    backgroundColor: '#070b12',
    title: 'Alton Towers - Ride Rescue',
    icon: path.join(__dirname, 'build', 'icon.ico'),
    autoHideMenuBar: true,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
      backgroundThrottling: false,
      webSecurity: true,
      spellcheck: false,
      additionalArguments: process.env.OPM_TEST === '1' ? ['--opm-test'] : []
    }
  });

  Menu.setApplicationMenu(null);
  mainWindow.loadFile(path.join(__dirname, 'src', 'index.html'));

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  // Keep the game self-contained: no popups and no navigation away from the local page.
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//i.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  mainWindow.webContents.on('will-navigate', (event, url) => {
    if (!url.startsWith('file://')) event.preventDefault();
  });

  mainWindow.webContents.on('did-finish-load', () => {
    if (updateState.state !== 'idle') mainWindow.webContents.send('update:status', updateState);
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });

  app.whenReady().then(() => {
    ipcMain.handle('save:load', () => readSave());
    ipcMain.handle('save:write', (_event, data) => writeSave(data));
    ipcMain.handle('save:clear', () => clearSave());
    ipcMain.handle('app:info', () => ({
      version: app.getVersion(),
      savePath: SAVE_FILE()
    }));
    ipcMain.handle('app:quit', () => {
      app.quit();
    });

    ipcMain.handle('update:status', () => updateState);
    ipcMain.handle('update:check', async () => {
      if (!app.isPackaged || process.env.OPM_TEST === '1') {
        return { ok: false, error: 'Updates are checked only in the installed app.' };
      }
      try {
        await autoUpdater.checkForUpdates();
        return { ok: true };
      } catch (err) {
        return { ok: false, error: String(err && err.message ? err.message : err) };
      }
    });
    ipcMain.handle('update:install', () => {
      if (!app.isPackaged || updateState.state !== 'downloaded') {
        return { ok: false, error: 'No downloaded update is ready.' };
      }
      // Close the game now, install quietly (/S) and start the game again.
      // The quiet flag matters: an assisted NSIS installer shows its window without it.
      setImmediate(() => autoUpdater.quitAndInstall(true, true));
      return { ok: true };
    });

    createWindow();
    setupAutoUpdater();
  });

  app.on('window-all-closed', () => {
    app.quit();
  });
}
