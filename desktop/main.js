// Animal Almanac for Windows: the app's web build (exported into ./app by `npm run export`) in its
// own window. Pages are served from the app:// scheme, so the app's absolute paths work and it
// counts as a secure page (needed for the friend-game link). Saves and photos are kept as files in
// the user's data folder (%APPDATA%\Animal Almanac\save), through the bridge in preload.js.
// On start it checks GitHub for a newer version (see Updates below) and asks before updating.

const { app, BrowserWindow, dialog, ipcMain, net, protocol, shell } = require('electron');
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

// ---- Updates: latest.json in the app's GitHub repository says which version is newest and where to
// get it (the Patreon page). Change it there once a new version is up for download; everyone's
// copy then offers the update when it next starts. Nothing about the user is sent.
const LATEST_URL = 'https://raw.githubusercontent.com/Frosthawk2815/paleodex/main/desktop/latest.json';
const USER_AGENT = 'AnimalAlmanac/1.0 (educational app; https://github.com/Frosthawk2815/paleodex)';
// A version the user chose to skip is kept here, so they aren't asked about it again.
const updateFile = () => path.join(app.getPath('userData'), 'update.json');
// True if version a is newer than b ("1.0.10" is newer than "1.0.9").
const newer = (a, b) => {
  const pa = String(a).split('.').map(Number);
  const pb = String(b).split('.').map(Number);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] || 0) - (pb[i] || 0);
    if (d) return d > 0;
  }
  return false;
};
// asked: the user chose Check for updates (so they're told the result either way, and asked even
// about a version they skipped).
async function checkForUpdates(asked) {
  let latest;
  try {
    const res = await net.fetch(LATEST_URL, { headers: { 'User-Agent': USER_AGENT }, cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    latest = await res.json();
    if (typeof latest.version !== 'string' || typeof latest.url !== 'string' || !/^https:\/\//.test(latest.url)) throw new Error('unreadable');
  } catch {
    if (asked && win) await dialog.showMessageBox(win, { type: 'warning', title: 'Animal Almanac', message: 'Couldn’t check for updates.', detail: 'Check that this computer is connected to the internet, then try again.', buttons: ['OK'] });
    return;
  }
  const current = app.getVersion();
  if (!newer(latest.version, current)) {
    if (asked && win) await dialog.showMessageBox(win, { type: 'info', title: 'Animal Almanac', message: 'You have the newest version.', detail: `Animal Almanac ${current}`, buttons: ['OK'] });
    return;
  }
  let skipped = null;
  try {
    skipped = JSON.parse(fs.readFileSync(updateFile(), 'utf8')).skipped;
  } catch {}
  if (!asked && skipped === latest.version) return;
  if (!win) return;
  const notes = typeof latest.notes === 'string' && latest.notes ? `\n\nWhat’s new: ${latest.notes}` : '';
  const { response } = await dialog.showMessageBox(win, {
    type: 'info',
    title: 'Update available',
    message: `Animal Almanac ${latest.version} is available. Do you want to update?`,
    detail: `You have version ${current}.${notes}\n\nUpdate opens the download page in your browser. Download the new version and run it: it installs over this one, and your save is kept.`,
    buttons: ['Update', 'Not now', 'Skip this version'],
    defaultId: 0,
    cancelId: 1,
    noLink: true,
  });
  if (response === 0) shell.openExternal(latest.url);
  if (response === 2) {
    try {
      fs.writeFileSync(updateFile(), JSON.stringify({ skipped: latest.version }));
    } catch {}
  }
}
ipcMain.handle('update:check', () => checkForUpdates(true));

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
  // Check for a newer version a few seconds after the app has opened.
  win.webContents.once('did-finish-load', () => setTimeout(() => checkForUpdates(false), 4000));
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
