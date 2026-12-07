/**
 * Osia Atelier - Google Apps Script backend
 *
 * File layout:
 *   App.gs     config constants, doGet() (serves Index.html) and every internal helper (names ending in "_")
 *   Api.gs     the functions the page calls through google.script.run (log in, autosave, uploads, logos ...)
 *   Index.html the whole editor UI (editing / combining video, images and music happens in the browser)
 *
 * This script (1) serves the page, (2) handles admin sign up / log in using the
 * "Admin Credential" sheet, (3) uploads the finished video to Google Drive, and
 * (4) autosaves the project being edited so a reload never loses the work:
 *     - video / image / logo files  -> Drive folder "Studio Upload"
 *     - music files (many songs)    -> Drive folder "Studio Music"; each song's start, length, trim and volume are saved in the project JSON
 *     - project state (JSON)        -> "Studio Project.json" inside "Studio Upload"
 *     - every saved file is also listed in the "Studio Upload" / "Studio Music" tabs of the sheet
 */

const FOLDER_NAME = 'Osia Atelier Exports'; // folder name in your Drive (finished videos)

// ---- Autosave folders ----
const UPLOAD_FOLDER_ID = 'YOUR_STUDIO_UPLOAD_FOLDER_ID'; // "Studio Upload"
const MUSIC_FOLDER_ID = 'YOUR_STUDIO_MUSIC_FOLDER_ID';  // "Studio Music"
const PROJECT_NAME = 'Studio Project.json';
const PROJECT_PROP = 'studio_project_file';
const MAX_PROJECT_CHARS = 900000;
const MEDIA_TABS = { media: 'Studio Upload', music: 'Studio Music' };

// ---- Admin credentials ----
const ADMIN_SHEET_ID = 'YOUR_GOOGLE_SHEET_ID';
const ADMIN_TAB = 'Admin Credential';
const SESSION_SECONDS = 21600;   // 6 hours (max allowed by CacheService)

// Smart login guard: wrong tries slow down strangers, but never lock out the admin's own (trusted) devices.
const GUARD_FREE_TRIES = 3;      // wrong tries anyone gets before waiting starts
const GUARD_BASE_WAIT = 10;      // first wait in seconds; it doubles with every further wrong try
const GUARD_MAX_WAIT = 900;      // never ask anyone to wait more than 15 minutes
const GUARD_WINDOW = 3600;       // wrong tries are forgotten after 1 hour without new ones
const GUARD_SLOWDOWN_MS = 700;   // every wrong try is also answered slowly, which makes brute-forcing impractical
const TRUSTED_KEY = 'trusted_devices';
const MAX_TRUSTED = 10;          // how many devices stay trusted (oldest drops off)

function doGet() {
  // The saved theme and effects switch are put on the page before it draws, so every device (and the login screen) shows the same look.
  const look = getLook_();
  const boot = '<script>(function(){var r=document.documentElement;r.setAttribute("data-theme","' + look.theme + '");r.setAttribute("data-hfx","' + look.hfx + '");' +
    (look.fx ? '' : 'r.classList.add("nofx");') + '})();</script>';
  const html = HtmlService.createHtmlOutputFromFile('Index').getContent().replace(/<head[^>]*>/i, function (m) { return m + boot; });
  const out = HtmlService.createHtmlOutput(html)
    .setTitle('Osia Atelier')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1, maximum-scale=1, minimum-scale=1, user-scalable=no')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
  // The active header logo doubles as the browser / home-screen icon.
  try {
    const icon = PropertiesService.getScriptProperties().getProperty(LOGO_ICON_KEY);
    if (icon) out.setFaviconUrl(logoIconUrl_(icon));
  } catch (e) {}
  return out;
}

/* ===================== Admin sign up / log in ===================== */

// Column B holds the password exactly as typed (so the owner can read it in the sheet).
const ADMIN_HEADERS = ['Username', 'Password', 'Created At', 'Last Login'];

/** Opens the "Admin Credential" tab (creates it if missing) and makes sure row 1 has the headers. */
function getAdminSheet_() {
  const ss = SpreadsheetApp.openById(ADMIN_SHEET_ID);
  let sh = ss.getSheetByName(ADMIN_TAB);
  if (!sh) sh = ss.insertSheet(ADMIN_TAB);
  ensureHeaders_(sh);
  return sh;
}

function ensureHeaders_(sh) {
  const n = ADMIN_HEADERS.length;
  const first = sh.getRange(1, 1, 1, n).getValues()[0].map(function (v) { return String(v).trim(); });
  const hasHeaders = ADMIN_HEADERS.every(function (h, i) { return first[i] === h; });
  if (hasHeaders) return;
  // Older sheet with the extra "Salt" column (column C): remove that column once, so the dates move left.
  if (first[0] === 'Username' && /salt/i.test(first[2])) {
    const salt = sh.getLastRow() >= 2 ? String(sh.getRange(2, 3).getValue()).trim() : '';
    if (salt !== '') throw new Error('The admin account still uses the old hashed password format. Run resetAdminAccount() once in the Apps Script editor, then sign up again.');
    sh.deleteColumn(3);
    sh.getRange(1, 1, 1, n).setValues([ADMIN_HEADERS]);
    SpreadsheetApp.flush();
    return;
  }
  // Only the header names differ (e.g. "Password Hash"): rename them in place and never push the account row down.
  if (first[0] === 'Username') {
    sh.getRange(1, 1, 1, n).setValues([ADMIN_HEADERS]);
    SpreadsheetApp.flush();
    return;
  }
  // Row 1 holds something that is not the header (e.g. an old credential): push it down.
  if (first.some(function (v) { return v !== ''; })) sh.insertRowBefore(1);
  sh.getRange(1, 1, 1, n).setValues([ADMIN_HEADERS]);
  sh.setFrozenRows(1);
  SpreadsheetApp.flush();
}

function hasAdmin_(sh) {
  return sh.getLastRow() >= 2 && String(sh.getRange(2, 1).getValue()).trim() !== '';
}

/** True if the typed password matches row = [username, password, ...]. */
function checkPassword_(row, password) {
  return safeEqual_(String(row[1]), String(password));
}

/** Writes username + password (plain text) into row 2. Column B is forced to Text so values like 12345678 or =abc stay exactly as typed. */
function writeCred_(sh, username, password) {
  sh.getRange(2, 2).setNumberFormat('@');
  sh.getRange(2, 1, 1, 2).setValues([[username, String(password)]]);
}

function safeEqual_(a, b) {
  a = String(a); b = String(b);
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

function newSession_(username) {
  const token = Utilities.getUuid() + Utilities.getUuid();
  // The session remembers the "credential epoch" it was created in. Changing the username or password bumps the epoch,
  // which signs out every other device at once.
  CacheService.getScriptCache().put('sess_' + token, username + '\n' + getEpoch_(), SESSION_SECONDS);
  return token;
}

function sessionUser_(token) {
  if (!token) return null;
  const v = CacheService.getScriptCache().get('sess_' + token);
  if (!v) return null;
  const i = v.lastIndexOf('\n');
  const user = i < 0 ? v : v.slice(0, i);        // sessions made before this update have no epoch: treated as epoch 0
  const epoch = i < 0 ? '0' : v.slice(i + 1);
  return epoch === getEpoch_() ? user : null;
}

function requireAdmin_(token) {
  const u = sessionUser_(token);
  if (!u) throw new Error('Please log in again.');
  return u;
}

/* ---------- Smart login guard ---------- */

function deviceKey_(id) {
  id = String(id || '');
  if (id.length < 20 || id.length > 128) return '';
  const d = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, 'device:' + id, Utilities.Charset.UTF_8);
  return d.map(function (b) { return ('0' + (b & 0xff).toString(16)).slice(-2); }).join('');
}

function trustedList_() {
  try { return JSON.parse(PropertiesService.getScriptProperties().getProperty(TRUSTED_KEY) || '[]') || []; } catch (e) { return []; }
}

function isTrusted_(key) { return !!key && trustedList_().indexOf(key) >= 0; }

/** Remembers a device (by a hash of its random id) after a successful log in / sign up. */
function trustDevice_(key) {
  if (!key) return;
  const list = trustedList_().filter(function (k) { return k !== key; });
  list.push(key);
  PropertiesService.getScriptProperties().setProperty(TRUSTED_KEY, JSON.stringify(list.slice(-MAX_TRUSTED)));
}

function waitText_(s) {
  if (s < 60) return s + ' second' + (s === 1 ? '' : 's');
  const m = Math.ceil(s / 60);
  return m + ' minute' + (m === 1 ? '' : 's');
}

/**
 * Called before every password check. Counts the try first (so many parallel tries cannot sneak through),
 * and refuses it if an unknown device is still inside its waiting time. Trusted devices are never made to wait.
 */
function guardReserve_(trusted) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const cache = CacheService.getScriptCache();
    const n = parseInt(cache.get('g_fails') || '0', 10);
    const last = parseInt(cache.get('g_last') || '0', 10);
    if (!trusted && n >= GUARD_FREE_TRIES) {
      const wait = Math.min(GUARD_BASE_WAIT * Math.pow(2, n - GUARD_FREE_TRIES), GUARD_MAX_WAIT);
      const left = Math.ceil((last + wait * 1000 - Date.now()) / 1000);
      if (left > 0) throw new Error('Too many wrong tries. Please wait ' + waitText_(left) + ' and try again.');
    }
    cache.put('g_fails', String(n + 1), GUARD_WINDOW);
    cache.put('g_last', String(Date.now()), GUARD_WINDOW);
  } finally {
    lock.releaseLock();
  }
}

function guardClear_() {
  CacheService.getScriptCache().removeAll(['g_fails', 'g_last']);
}

/** Owner-only helper: run it from the Apps Script editor to clear any waiting time right now. */
function clearLoginGuard() {
  guardClear_();
  Logger.log('Login waiting time cleared.');
}

/* ---------- Security Log (separate tab; never touches "Admin Credential") ---------- */

const SECURITY_TAB = 'Security Log';
const SECURITY_HEADERS = ['Time', 'Event', 'Username Tried', 'Device', 'Details', 'Device Info'];
const SECURITY_KEEP = 500;        // the tab keeps the newest 500 events
const SECURITY_TRIM_EXTRA = 100;  // once it goes 100 over, the oldest events are deleted again, back down to 500 (so the sheet never fills up)

function getSecuritySheet_() {
  const ss = SpreadsheetApp.openById(ADMIN_SHEET_ID);
  let sh = ss.getSheetByName(SECURITY_TAB);
  if (!sh) sh = ss.insertSheet(SECURITY_TAB);
  if (sh.getLastRow() < 1) {
    sh.getRange(1, 1, 1, SECURITY_HEADERS.length).setValues([SECURITY_HEADERS]).setFontWeight('bold');
    sh.setFrozenRows(1);
    sh.setColumnWidth(1, 150); sh.setColumnWidth(2, 150); sh.setColumnWidth(3, 150); sh.setColumnWidth(4, 130); sh.setColumnWidth(5, 330); sh.setColumnWidth(6, 380);
  }
  // Older Security Log tabs have no "Device Info" column yet: add the header once (old rows simply stay blank there).
  if (String(sh.getRange(1, 6).getValue()) === '') {
    sh.getRange(1, 6).setValue(SECURITY_HEADERS[5]).setFontWeight('bold');
    sh.setColumnWidth(6, 380);
  }
  return sh;
}

/**
 * Adds one line to the "Security Log" tab. Passwords are NEVER written here (only the username that was typed).
 * Logging can never break a log in, so every error is swallowed.
 */
/** What the browser told us about the gadget (model, browser, system, screen), cleaned up for the sheet. */
function cleanInfo_(s) {
  return String(s || '').replace(/[\u0000-\u001f\u007f]/g, '').slice(0, 180);
}

function logSecurity_(event, username, devKey, trusted, details, info) {
  try {
    const sh = getSecuritySheet_();
    const dev = devKey ? (trusted ? 'trusted ' : 'new ') + devKey.slice(0, 6) : 'unknown';
    sh.appendRow([new Date(), event, safeCell_(username), dev, safeCell_(details), safeCell_(info)]);
    const bad = /^(Wrong|Blocked|Signed out)/.test(event);
    if (bad) sh.getRange(sh.getLastRow(), 1, 1, SECURITY_HEADERS.length).setBackground('#fde8e8');
    else if (event === 'Login OK' && devKey && !trusted) sh.getRange(sh.getLastRow(), 1, 1, SECURITY_HEADERS.length).setBackground('#fff4d6'); // first time this gadget logged in
    const over = sh.getLastRow() - 1 - SECURITY_KEEP;   // data rows beyond the limit
    if (over > SECURITY_TRIM_EXTRA) sh.deleteRows(2, over); // row 2 is the oldest
  } catch (e) {}
}

/** Blocked tries can come in floods: write at most one "Blocked" line every 30 seconds. */
function logBlocked_(username, devKey, message, info) {
  const cache = CacheService.getScriptCache();
  if (cache.get('sec_blk')) return;
  cache.put('sec_blk', '1', 30);
  logSecurity_('Blocked (waiting)', username, devKey, false, message, info);
}

/* ===================== Change username / password ===================== */

const EPOCH_KEY = 'auth_epoch';

/** Current credential epoch (cached; falls back to the script property). */
function getEpoch_() {
  const cache = CacheService.getScriptCache();
  let e = cache.get(EPOCH_KEY);
  if (e === null) {
    e = PropertiesService.getScriptProperties().getProperty(EPOCH_KEY) || '0';
    cache.put(EPOCH_KEY, e, SESSION_SECONDS);
  }
  return e;
}

/**
 * Forgot the password? Run this once from the Apps Script editor (only the script owner can).
 * It clears the admin row and signs everyone out, so the page shows "Create admin account" again.
 */
function resetAdminAccount() {
  const sh = getAdminSheet_();
  if (sh.getLastRow() >= 2) sh.deleteRows(2, sh.getLastRow() - 1);
  PropertiesService.getScriptProperties().setProperty(EPOCH_KEY, String(new Date().getTime()));
  CacheService.getScriptCache().removeAll([EPOCH_KEY, 'g_fails', 'g_last']);
  Logger.log('Admin account cleared. Open the web app and sign up again.');
}

/* ===================== Saved settings & export log ===================== */

const SETTINGS_KEY = 'studio_settings';
const EXPORT_TAB = 'Export Log';

/* ---------- Theme and effects: owner-only, shared by every device ---------- */
const LOOK_KEY = 'public_look';
const LOOK_THEMES = ['atelier', 'noir', 'orchid', 'neon', 'rose'];
const LOOK_HFX = ['off', 'notes', 'rings', 'bars', 'all']; // music effect around the header logo (notes / sound rings / equalizer / all)

/** The look every visitor and device opens the studio with. Falls back to the theme saved in the old settings, then to Noir. */
function getLook_() {
  const look = { theme: 'noir', fx: true, hfx: 'notes' };
  try {
    const props = PropertiesService.getScriptProperties();
    let o = null;
    const raw = props.getProperty(LOOK_KEY);
    if (raw) o = JSON.parse(raw);
    else {
      const old = props.getProperty(SETTINGS_KEY);
      if (old) o = { theme: (JSON.parse(old) || {}).theme };
    }
    if (o && LOOK_THEMES.indexOf(o.theme) >= 0) look.theme = o.theme;
    if (o && o.fx === false) look.fx = false;
    if (o && LOOK_HFX.indexOf(o.hfx) >= 0) look.hfx = o.hfx;
  } catch (e) {}
  return look;
}

function getExportSheet_() {
  const ss = SpreadsheetApp.openById(ADMIN_SHEET_ID);
  let sh = ss.getSheetByName(EXPORT_TAB);
  if (!sh) sh = ss.insertSheet(EXPORT_TAB);
  if (sh.getLastRow() < 1) {
    sh.getRange(1, 1, 1, 5).setValues([['Time', 'Admin', 'File Name', 'Size (MB)', 'Drive Link']]);
    sh.setFrozenRows(1);
  }
  return sh;
}

function safeCell_(v) {
  v = String(v || '').slice(0, 200);
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}

/* ===================== Google Drive upload ===================== */

function getFolderId_() {
  const it = DriveApp.getFoldersByName(FOLDER_NAME);
  return (it.hasNext() ? it.next() : DriveApp.createFolder(FOLDER_NAME)).getId();
}

function folderIdFor_(kind) {
  if (kind === 'music') return MUSIC_FOLDER_ID;
  if (kind === 'media') return UPLOAD_FOLDER_ID;
  return getFolderId_(); // default: finished exports
}

/* ===================== Autosave: project state, media files ===================== */

function getMediaSheet_(kind) {
  const ss = SpreadsheetApp.openById(ADMIN_SHEET_ID);
  const tab = MEDIA_TABS[kind] || MEDIA_TABS.media;
  let sh = ss.getSheetByName(tab);
  if (!sh) sh = ss.insertSheet(tab);
  if (sh.getLastRow() < 1) {
    sh.getRange(1, 1, 1, 7).setValues([['Time', 'Admin', 'Type', 'File Name', 'Size (MB)', 'File ID', 'Drive Link']]);
    sh.setFrozenRows(1);
  }
  return sh;
}

/** Finds the project file (stored id first, then by name inside "Studio Upload"). */
function getProjectFile_(create) {
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty(PROJECT_PROP);
  if (id) {
    try {
      const f = DriveApp.getFileById(id);
      if (!f.isTrashed()) return f;
    } catch (e) {}
  }
  const folder = DriveApp.getFolderById(UPLOAD_FOLDER_ID);
  const it = folder.getFilesByName(PROJECT_NAME);
  while (it.hasNext()) {
    const f = it.next();
    if (!f.isTrashed()) { props.setProperty(PROJECT_PROP, f.getId()); return f; }
  }
  if (!create) return null;
  const nf = folder.createFile(PROJECT_NAME, '{}', 'application/json');
  props.setProperty(PROJECT_PROP, nf.getId());
  return nf;
}

/* ---------- live sync: every save bumps a version, so other devices can notice it quickly ---------- */

const PROJECT_VER_KEY = 'studio_project_ver';

function readVer_() {
  const raw = PropertiesService.getScriptProperties().getProperty(PROJECT_VER_KEY);
  if (raw) { try { return JSON.parse(raw); } catch (e) {} }
  return { v: '', by: '', cid: '', h: '', at: 0 };
}

function bumpVer_(user, cid, hash) {
  const o = {
    v: Utilities.getUuid().slice(0, 8) + '-' + Date.now(),
    by: String(user || '').slice(0, 60),
    cid: String(cid || '').slice(0, 40),
    h: hash || '',
    at: Date.now()
  };
  PropertiesService.getScriptProperties().setProperty(PROJECT_VER_KEY, JSON.stringify(o));
  return o;
}

/** Fingerprint of the project that ignores the timestamp and the selected clip, so those alone never count as a change. */
function projectHash_(obj) {
  const c = {};
  Object.keys(obj).forEach(function (k) { if (k !== 'saved' && k !== 'sel' && k !== 'uid' && k !== 'tid') c[k] = obj[k]; });
  const bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, JSON.stringify(c), Utilities.Charset.UTF_8);
  return bytes.map(function (b) { return ('0' + (b & 0xff).toString(16)).slice(-2); }).join('');
}

/** Opens a file, but only if it lives in "Studio Upload" or "Studio Music". */
function openMedia_(id) {
  id = String(id || '');
  if (!/^[\w-]{10,}$/.test(id)) throw new Error('missing');
  let f;
  try { f = DriveApp.getFileById(id); } catch (e) { throw new Error('missing'); }
  if (f.isTrashed()) throw new Error('missing');
  const it = f.getParents();
  while (it.hasNext()) {
    const pid = it.next().getId();
    if (pid === UPLOAD_FOLDER_ID || pid === MUSIC_FOLDER_ID) return f;
  }
  throw new Error('missing');
}

/* ===================== Archived projects: list, restore, delete ===================== */

const ARCHIVE_PREFIX = 'Studio Project (archived';
const ARCHIVE_PAGE = 15; // how many archived projects the page shows at a time

function isArchiveName_(n) { return String(n).indexOf(ARCHIVE_PREFIX) === 0; }

/**
 * Renames a project file to "archived <time>" and stores a short summary in its description.
 * A project with no clips, no text, no music and no logo is moved to the Drive trash instead,
 * so pressing "New project" many times does not fill the list with empty archives.
 */
function archiveOrDiscard_(f) {
  let desc = '', empty = false;
  try {
    const P = JSON.parse(f.getBlob().getDataAsString('UTF-8'));
    const c = (P.clips || []).length, t = (P.texts || []).length;
    desc = JSON.stringify({ c: c, t: t, n: String(P.fname || '').slice(0, 60) });
    empty = !c && !t && !P.music && !(P.musics && P.musics.length) && !P.logo;
  } catch (e) {}
  if (empty) { f.setTrashed(true); return false; }
  if (desc) f.setDescription(desc);
  const stamp = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH-mm-ss');
  f.setName(ARCHIVE_PREFIX + ' ' + stamp + ').json');
  return true;
}

function archiveFiles_() {
  const folder = DriveApp.getFolderById(UPLOAD_FOLDER_ID);
  const out = [];
  let it = folder.searchFiles("mimeType = 'application/json' and trashed = false");
  while (it.hasNext()) { const f = it.next(); if (isArchiveName_(f.getName())) out.push(f); }
  if (!out.length) { // fallback in case the files were saved with another mime type
    it = folder.getFiles();
    while (it.hasNext()) { const f = it.next(); if (!f.isTrashed() && isArchiveName_(f.getName())) out.push(f); }
  }
  return out;
}

/** Opens an archived project file, but only if it really is one inside "Studio Upload". */
function getArchiveFile_(id) {
  id = String(id || '');
  if (!/^[\w-]{10,}$/.test(id)) throw new Error('That archived project was not found.');
  let f;
  try { f = DriveApp.getFileById(id); } catch (e) { throw new Error('That archived project was not found.'); }
  if (f.isTrashed() || !isArchiveName_(f.getName())) throw new Error('That archived project was not found.');
  const it = f.getParents();
  while (it.hasNext()) { if (it.next().getId() === UPLOAD_FOLDER_ID) return f; }
  throw new Error('That archived project was not found.');
}

/* ---------- brand presets (named looks saved to the account) ---------- */

const BRANDS_KEY = 'studio_brands';

/* ===================== Header logo (upload, list, set active) ===================== */
const LOGO_FOLDER_ID = 'YOUR_LOGO_FOLDER_ID'; // Drive folder "Video Editor Logo_Images"
const LOGO_TAB = 'Header Logos';                            // sheet tab that logs every logo upload
const LOGO_ACTIVE_KEY = 'header_logo_active';               // script property: id of the active logo
const LOGO_MAX_BYTES = 1500000;
const LOGO_ICON_KEY = 'header_logo_icon';                   // script property: id of the square icon file made from the active logo
const LOGO_ICON_FOR_KEY = 'header_logo_icon_for';           // script property: id of the logo that icon was made from
const LOGO_ICON_VER = '2';                                  // bump this to make every admin's page rebuild the browser icon once
const LOGO_ICON_VER_KEY = 'header_logo_icon_ver';           // script property: version of the code that made the current icon
const LOGO_ICON_PREFIX = 'Icon - ';                         // icon files live in the same folder and are hidden from the logo list
const LOGO_HEADERS = ['Time', 'Admin', 'File Name', 'Size (KB)', 'File ID', 'Drive Link', 'Status'];

function getLogoSheet_() {
  const ss = SpreadsheetApp.openById(ADMIN_SHEET_ID);
  let sh = ss.getSheetByName(LOGO_TAB);
  if (!sh) sh = ss.insertSheet(LOGO_TAB);
  if (sh.getLastRow() < 1) {
    sh.getRange(1, 1, 1, LOGO_HEADERS.length).setValues([LOGO_HEADERS]);
    sh.setFrozenRows(1);
  }
  return sh;
}

/** Opens a logo file, but only if it lives in the logo folder. */
function openLogo_(id) {
  id = String(id || '');
  if (!/^[\w-]{10,}$/.test(id)) throw new Error('That logo was not found.');
  let f;
  try { f = DriveApp.getFileById(id); } catch (e) { throw new Error('That logo was not found.'); }
  if (f.isTrashed()) throw new Error('That logo was not found.');
  const it = f.getParents();
  while (it.hasNext()) {
    if (it.next().getId() === LOGO_FOLDER_ID) return f;
  }
  throw new Error('That logo was not found.');
}

/** Public image URL for the favicon. The ".png" ending is needed: Apps Script checks the URL's extension. */
function logoIconUrl_(id) {
  return 'https://drive.google.com/uc?id=' + id + '&export=download&format=png';
}

/** Removes the icon file made for the previous logo. */
function dropIcon_() {
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty(LOGO_ICON_KEY) || '';
  props.deleteProperty(LOGO_ICON_KEY);
  props.deleteProperty(LOGO_ICON_FOR_KEY);
  props.deleteProperty(LOGO_ICON_VER_KEY);
  if (id) { try { DriveApp.getFileById(id).setTrashed(true); } catch (e) {} }
}

function logoDataUrl_(f) {
  const b = f.getBlob();
  return 'data:' + b.getContentType() + ';base64,' + Utilities.base64Encode(b.getBytes());
}

/** Keeps the Status column of the "Header Logos" tab in step (Active / Inactive / Deleted). */
function syncLogoStatus_(activeId, deletedId) {
  const sh = getLogoSheet_();
  const last = sh.getLastRow();
  if (last < 2) return;
  const rng = sh.getRange(2, 5, last - 1, 3);
  const vals = rng.getValues();
  const out = vals.map(function (r) {
    const id = String(r[0]);
    if (deletedId && id === deletedId) return [r[0], r[1], 'Deleted'];
    if (activeId && id === activeId) return [r[0], r[1], 'Active'];
    return [r[0], r[1], r[2] === 'Active' ? 'Inactive' : r[2]];
  });
  rng.setValues(out);
}
