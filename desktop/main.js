// Animal Almanac for Windows: the app's web build (exported into ./app by `npm run export`) in its
// own window. Pages are served from the app:// scheme, so the app's absolute paths work and it
// counts as a secure page (needed for the friend-game link). Saves and photos are kept as files in
// the user's data folder (%APPDATA%\Animal Almanac\save), through the bridge in preload.js.

const { app, BrowserWindow, ipcMain, net, protocol, shell } = require('electron');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const APP_DIR = path.join(__dirname, 'app');
const HOST = 'almanac';

protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } }]);

// One copy at a time: opening it again brings the open window forward.
if (!app.requestSingleInstanceLock()) app.quit();

// ---- Saves: one file per key, written to a temporary file first so a crash can't leave half a save.
const saveDir = () => path.join(app.getPath('userData'), 'save');
const fileFor = (key) => path.join(saveDir(), `${String(key).replace(/[^a-zA-Z0-9._-]/g, '_')}.json`);
ipcMain.handle('store:get', async (_e, key) => {
  try {
    return await fs.promises.readFile(fileFor(key), 'utf8');
  } catch {
    return null;
  }
});
ipcMain.handle('store:set', async (_e, key, value) => {
  await fs.promises.mkdir(saveDir(), { recursive: true });
  const file = fileFor(key);
  const tmp = `${file}.tmp`;
  await fs.promises.writeFile(tmp, String(value), 'utf8');
  await fs.promises.rename(tmp, file);
});

let win = null;
function createWindow() {
  win = new BrowserWindow({
    width: 1280,
    height: 860,
    minWidth: 720,
    minHeight: 560,
    title: 'Animal Almanac',
    icon: path.join(__dirname, 'icon.png'),
    autoHideMenuBar: true,
    backgroundColor: '#14284B',
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true },
  });
  win.removeMenu();
  // Links to other websites (Wikipedia, sources, credits) open in the user's own browser.
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (!url.startsWith(`app://${HOST}`)) shell.openExternal(url);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (e, url) => {
    if (!url.startsWith(`app://${HOST}`)) {
      e.preventDefault();
      shell.openExternal(url);
    }
  });
  win.loadURL(`app://${HOST}/`);
}

app.on('second-instance', () => {
  if (win) {
    if (win.isMinimized()) win.restore();
    win.focus();
  }
});

app.whenReady().then(() => {
  // Files from ./app; any other path is one of the app's screens, so it gets index.html.
  protocol.handle('app', (req) => {
    const { pathname } = new URL(req.url);
    let file = path.normalize(path.join(APP_DIR, decodeURIComponent(pathname)));
    if (!file.startsWith(APP_DIR) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) file = path.join(APP_DIR, 'index.html');
    return net.fetch(pathToFileURL(file).toString(), { headers: req.headers });
  });
  createWindow();
});

app.on('window-all-closed', () => app.quit());
