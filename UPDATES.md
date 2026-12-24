# Automatic updates

The game checks GitHub Releases for a newer version. It uses `electron-updater` and the NSIS installer built by `electron-builder`. Updates only run in the installed app (`npm start` and tests never check).

Updates use this public repo:

- `owner`: `RMGamesStudio`
- `repo`: `Alton-Towers-Ride-Rescue`
- URL: https://github.com/RMGamesStudio/Alton-Towers-Ride-Rescue

These two values are in the `publish` block of `package.json`. The repo must stay **public** so the installed game can read `latest.yml` without a token. If you move the project to another repo, change both values and build again.

## Files changed

- `package.json`: added `electron-updater`, the GitHub `publish` block, and the `publish:win` and `update:check` scripts.
- `main.js`: starts the updater, sends status to the window, and adds the update IPC handlers.
- `preload.js`: exposes `window.nativeSave.update` (`status`, `check`, `install`, `onStatus`).
- `src/js/updater.js`: shows the update bar (downloading %, "Restart and Install").
- `src/index.html`, `src/css/style.css`: the update bar element and styles.

## Step-by-step: build and publish an update

1. **Install the packages** (only needed once on a new machine):
   ```
   npm install
   ```
2. **Raise the version.** The installed game only updates when `version` in `package.json` is higher than its own. For example:
   ```
   npm version patch
   ```
   (or edit `"version"` by hand, e.g. `1.0.0` to `1.0.1`).
3. **Make a GitHub token.** On GitHub: Settings, Developer settings, Personal access tokens, Tokens (classic). Make a token with the `repo` scope. The token must belong to an account that can write to `RMGamesStudio/Alton-Towers-Ride-Rescue`. Copy it.
4. **Publish with one command** (Git Bash):
   ```
   GH_TOKEN=your_token_here npm run publish:win
   ```
   PowerShell:
   ```
   $env:GH_TOKEN="your_token_here"; npm run publish:win
   ```
   This runs `electron-builder --win nsis --publish always`. It builds the NSIS installer and makes a GitHub Release on `RMGamesStudio/Alton-Towers-Ride-Rescue`. The release gets three files: `AltonTowersRideRescueSetup.exe`, `AltonTowersRideRescueSetup.exe.blockmap` and `latest.yml`.
5. **Check the release on GitHub:** https://github.com/RMGamesStudio/Alton-Towers-Ride-Rescue/releases. Keep the release published (not a draft), or installed games will not see it.

If you do not set `GH_TOKEN`, nothing is uploaded, and installed games never get the update.

## What players see

- The installed game checks about 4 seconds after start, then every 4 hours.
- It downloads the new installer in the background and shows a bar: "Downloading update... 40%".
- When ready: "Update 1.0.1 is ready." with a "Restart and Install" button. The button closes the game, installs the update without questions, and starts the game again.
- If the player ignores the bar, the update installs the next time the game quits.
- The save file is kept because it lives in `%APPDATA%\Alton Towers - Ride Rescue`.

## Local test build without publishing

```
npm run update:check
```

This runs `electron-builder --win --publish never`. It builds the portable EXE, the installer and `dist/latest.yml`, and uploads nothing. To test the whole update flow you need two published versions (for example 1.0.0, and then 1.0.1 with a change).

## Notes

- Updates only work for the installed NSIS version (`AltonTowersRideRescueSetup.exe`). The portable EXE does not auto-update.
- The installer is not code-signed. Windows SmartScreen may warn on first install. Auto-update still works because `electron-updater` reads `latest.yml` from GitHub.
- Do not edit `latest.yml` by hand. Rebuild with `npm run publish:win`.
- Do not commit your token.

## Exact `package.json`

This is the full `package.json` in the project, already set to `RMGamesStudio/Alton-Towers-Ride-Rescue`.

```json
{
  "name": "alton-towers-ride-rescue",
  "productName": "Alton Towers - Ride Rescue",
  "version": "1.0.0",
  "description": "Alton Towers maintenance game: fix rides, respond to incidents, earn your rank.",
  "main": "main.js",
  "author": "Fan project",
  "license": "UNLICENSED",
  "private": true,
  "scripts": {
    "start": "electron .",
    "build": "electron-builder --win",
    "build:nsis": "electron-builder --win nsis",
    "build:dir": "electron-builder --win dir",
    "test": "node tests/playtest.js",
    "publish:win": "electron-builder --win nsis --publish always",
    "update:check": "electron-builder --win --publish never"
  },
  "build": {
    "appId": "com.fan.alton-towers-ride-rescue",
    "productName": "Alton Towers - Ride Rescue",
    "directories": {
      "output": "dist",
      "buildResources": "build"
    },
    "files": [
      "main.js",
      "preload.js",
      "src/**/*",
      "assets/**/*",
      "build/icon.ico",
      "package.json",
      "!tests/**",
      "!.agents/**",
      "!.claude/**",
      "!.cloud-attachments/**",
      "!skills-lock.json"
    ],
    "win": {
      "target": [
        {
          "target": "portable",
          "arch": [
            "x64"
          ]
        },
        {
          "target": "nsis",
          "arch": [
            "x64"
          ]
        }
      ],
      "icon": "build/icon.ico",
      "signAndEditExecutable": true
    },
    "portable": {
      "artifactName": "AltonTowersRideRescue.exe"
    },
    "nsis": {
      "oneClick": false,
      "perMachine": false,
      "allowToChangeInstallationDirectory": true,
      "allowElevation": true,
      "createDesktopShortcut": true,
      "createStartMenuShortcut": true,
      "menuCategory": false,
      "shortcutName": "Alton Towers - Ride Rescue",
      "installerIcon": "build/icon.ico",
      "uninstallerIcon": "build/icon.ico",
      "installerSidebar": "build/installerSidebar.bmp",
      "uninstallerSidebar": "build/installerSidebar.bmp",
      "installerHeader": "build/installerHeader.bmp",
      "artifactName": "AltonTowersRideRescueSetup.exe",
      "uninstallDisplayName": "Alton Towers - Ride Rescue ${version}",
      "deleteAppDataOnUninstall": false,
      "runAfterFinish": true
    },
    "publish": [
      {
        "provider": "github",
        "owner": "RMGamesStudio",
        "repo": "Alton-Towers-Ride-Rescue",
        "releaseType": "release"
      }
    ]
  },
  "devDependencies": {
    "electron": "^45.8.2",
    "electron-builder": "^26.18.0",
    "playwright-core": "^1.66.1"
  },
  "dependencies": {
    "electron-updater": "^6.8.11"
  }
}
```

## Exact `main.js`

This is the full `main.js` in the project. The update code is in the "Automatic updates" block and in the `update:status`, `update:check` and `update:install` handlers.

```js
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
```
