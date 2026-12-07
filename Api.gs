/**
 * Osia Atelier - Api.gs (Google Apps Script backend, API only)
 * The page itself (index.html + app.js) is hosted on GitHub Pages and calls this script with fetch().
 * Deploy: Deploy > New deployment > Web app > Execute as: Me > Who has access: Anyone, then paste the /exec URL into index.html (window.OSIA_API).
 * Editing and combining video, images and music happens in the browser. This script:
 *   (1) answers the page's API calls (doPost / doGet at the bottom of this file),
 *   (2) handles admin sign up / log in using the "Admin Credential" sheet,
 *   (3) uploads the finished video to Google Drive, and
 *   (4) autosaves the project being edited so a reload never loses the work:
 *     - video / image / logo files  -> Drive folder "Studio Upload"
 *     - music files (many songs)    -> Drive folder "Studio Music"; each song's start, length, trim and volume are saved in the project JSON
 *     - project state (JSON)        -> "Studio Project.json" inside "Studio Upload"
 *     - every saved file is also listed in the "Studio Upload" / "Studio Music" tabs of the sheet
 */

const FOLDER_NAME = 'Osia Atelier Exports'; // folder name in your Drive (finished videos)

// ---- Autosave folders ----
const UPLOAD_FOLDER_ID = '1SfhDXTfagMZlTBwHHXrfPDAfUUd3O37Y'; // "Studio Upload"
const MUSIC_FOLDER_ID = '181cWKFaIBmATqpln1PdlbnsFyI-6xJnj';  // "Studio Music"
const PROJECT_NAME = 'Studio Project.json';
const PROJECT_PROP = 'studio_project_file';
const MAX_PROJECT_CHARS = 900000;
const MEDIA_TABS = { media: 'Studio Upload', music: 'Studio Music' };

// ---- Admin credentials ----
const ADMIN_SHEET_ID = '1we95Tde6KnfE91NysVeXtCRpL3tsZl17ApHix4ezI-g';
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

/** Tells the page whether an admin exists and whether this session is logged in. */
function getAuthState(token) {
  const sh = getAdminSheet_();
  const user = sessionUser_(token);
  return { hasAdmin: hasAdmin_(sh), loggedIn: !!user, username: user || '' };
}

/** First-time setup: only works while the sheet has no admin yet. */
function signUp(username, password, deviceId, deviceInfo) {
  username = String(username || '').trim();
  password = String(password || '');
  if (username.length < 3) throw new Error('Username must be at least 3 characters.');
  if (password.length < 8) throw new Error('Password must be at least 8 characters.');

  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const sh = getAdminSheet_();
    if (hasAdmin_(sh)) throw new Error('An admin account already exists. Please log in.');
    const now = new Date();
    writeCred_(sh, username, password);
    sh.getRange(2, 3, 1, 2).setValues([[now, now]]);
    SpreadsheetApp.flush();
  } finally {
    lock.releaseLock();
  }
  const sdev = deviceKey_(deviceId);
  trustDevice_(sdev);
  logSecurity_('Sign up', username, sdev, true, 'Admin account created', cleanInfo_(deviceInfo));
  return { token: newSession_(username), username: username };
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

/**
 * For the Settings page: the latest events (newest first), how many failed / blocked tries happened in the last 24 hours,
 * and which rows came from the gadget that is asking (deviceId), so the page can mark them "This device".
 */
function getSecurityLog(token, deviceId) {
  requireAdmin_(token);
  const sh = getSecuritySheet_();
  const last = sh.getLastRow();
  if (last < 2) return { rows: [], failed24: 0, total: 0 };
  const n = Math.min(200, last - 1);
  const tz = Session.getScriptTimeZone();
  const since = Date.now() - 86400000;
  const mine = deviceKey_(deviceId).slice(0, 6);
  let failed24 = 0;
  const all = sh.getRange(last - n + 1, 1, n, SECURITY_HEADERS.length).getValues().reverse().map(function (r) {
    const t = new Date(r[0]);
    const ev = String(r[1]);
    const parts = String(r[3]).split(' ');
    const status = (parts[0] === 'trusted' || parts[0] === 'new') ? parts[0] : '';
    const code = status ? (parts[1] || '') : '';
    const bad = /^(Wrong|Blocked|Signed out)/.test(ev);
    if (bad && t.getTime() >= since) failed24++;
    return {
      time: Utilities.formatDate(t, tz, 'MMM d, h:mm a'), event: ev, user: String(r[2]),
      status: status, code: code, mine: !!mine && code === mine,
      details: String(r[4]), info: String(r[5] || ''),
      bad: bad, warn: ev === 'Login OK' && status === 'new'
    };
  });
  return { rows: all.slice(0, 120), failed24: failed24, total: last - 1 };
}

/** Blocked tries can come in floods: write at most one "Blocked" line every 30 seconds. */
function logBlocked_(username, devKey, message, info) {
  const cache = CacheService.getScriptCache();
  if (cache.get('sec_blk')) return;
  cache.put('sec_blk', '1', 30);
  logSecurity_('Blocked (waiting)', username, devKey, false, message, info);
}

/** Log in with the existing admin account. deviceId is a random id kept in this browser (marks it as a trusted device). */
function logIn(username, password, deviceId, deviceInfo) {
  username = String(username || '').trim();
  password = String(password || '');

  const sh = getAdminSheet_();
  if (!hasAdmin_(sh)) throw new Error('No admin account yet. Please sign up first.');

  const dev = deviceKey_(deviceId);
  const trusted = isTrusted_(dev);
  const info = cleanInfo_(deviceInfo);
  try {
    guardReserve_(trusted);
  } catch (e) {
    if (/Too many wrong tries/.test(String(e && e.message))) logBlocked_(username, dev, String(e.message), info);
    throw e;
  }

  const row = sh.getRange(2, 1, 1, 4).getValues()[0];
  const okUser = row[0].toString().toLowerCase() === username.toLowerCase();
  const okPass = checkPassword_(row, password);

  if (!(okUser && okPass)) {
    logSecurity_('Wrong login', username, dev, trusted, okUser ? 'Username is correct, password is wrong' : 'Username not found', info);
    Utilities.sleep(GUARD_SLOWDOWN_MS);
    throw new Error('Wrong username or password.');
  }
  guardClear_();
  trustDevice_(dev);
  logSecurity_('Login OK', String(row[0]), dev, trusted, trusted ? '' : 'New device is now trusted', info);
  sh.getRange(2, 4).setValue(new Date());
  return { token: newSession_(String(row[0])), username: String(row[0]) };
}

function logOut(token) {
  if (token) CacheService.getScriptCache().remove('sess_' + token);
  return true;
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
 * Lets the logged-in admin change the username, the password, or both.
 * The current password is always required (so a borrowed, still-open session cannot take over the account).
 * Leave newPassword empty to keep the old password. Every other device is signed out; this device gets a fresh token.
 */
function changeCredentials(token, currentPassword, newUsername, newPassword, deviceId, deviceInfo) {
  const me = requireAdmin_(token);
  const dev = deviceKey_(deviceId);
  const trusted = isTrusted_(dev);
  const info = cleanInfo_(deviceInfo);
  currentPassword = String(currentPassword || '');
  newUsername = String(newUsername || '').trim();
  newPassword = String(newPassword || '');

  if (!currentPassword) throw new Error('Enter your current password.');
  if (newUsername.length < 3) throw new Error('Username must be at least 3 characters.');
  if (newUsername.length > 40 || /[\r\n\t]/.test(newUsername)) throw new Error('Username is too long or has invalid characters.');
  if (/^[=+\-@]/.test(newUsername)) throw new Error('Username cannot start with = + - or @.');
  if (newPassword && newPassword.length < 8) throw new Error('New password must be at least 8 characters.');
  if (newPassword && newPassword === currentPassword) throw new Error('New password must be different from the current one.');

  const cache = CacheService.getScriptCache();
  const failKey = 'chgf_' + token;
  const fails = parseInt(cache.get(failKey) || '0', 10);
  let wrong = false;

  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const sh = getAdminSheet_();
    if (!hasAdmin_(sh)) throw new Error('No admin account found.');
    const row = sh.getRange(2, 1, 1, 4).getValues()[0];

    if (!checkPassword_(row, currentPassword)) {
      wrong = true;
    } else {
    cache.remove(failKey);

    if (newUsername === String(row[0]) && !newPassword) throw new Error('Nothing to change yet.');

    writeCred_(sh, newUsername, newPassword || currentPassword); // plain text, so the owner can always read it in the sheet
    SpreadsheetApp.flush();

    const epoch = String(new Date().getTime());
    PropertiesService.getScriptProperties().setProperty(EPOCH_KEY, epoch);
    cache.put(EPOCH_KEY, epoch, SESSION_SECONDS);
    }
  } finally {
    lock.releaseLock();
  }

  if (wrong) {
    Utilities.sleep(GUARD_SLOWDOWN_MS);
    cache.put(failKey, String(fails + 1), 600);
    // A borrowed or hijacked session cannot keep guessing: after 5 wrong tries it is signed out.
    if (fails + 1 >= 5) {
      cache.remove('sess_' + token);
      logSecurity_('Signed out (session)', me, dev, trusted, 'Wrong current password 5 times in Settings', info);
      throw new Error('Too many wrong passwords. Please log in again.');
    }
    logSecurity_('Wrong current password', me, dev, trusted, 'Tried to change credentials in Settings (' + (fails + 1) + ' of 5)', info);
    throw new Error('Current password is incorrect.');
  }

  cache.remove('sess_' + token);
  logSecurity_('Credentials changed', newUsername, dev, trusted, (newPassword ? 'Password' : '') + (newPassword && newUsername !== me ? ' and ' : '') + (newUsername !== me ? 'username (was ' + me + ')' : '') + ' changed; other devices signed out', info);
  return { token: newSession_(newUsername), username: newUsername, passwordChanged: !!newPassword };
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

/** Remembers the admin's look / sound / theme settings. */
function saveSettings(token, json) {
  requireAdmin_(token);
  json = String(json || '');
  if (json.length > 8000) throw new Error('Settings are too large.');
  JSON.parse(json); // throws if invalid
  PropertiesService.getScriptProperties().setProperty(SETTINGS_KEY, json);
  return true;
}

function loadSettings(token) {
  requireAdmin_(token);
  return PropertiesService.getScriptProperties().getProperty(SETTINGS_KEY) || '';
}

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

/** Saves the theme, the effects on/off switch and the header-logo music effect for everyone. Only the logged-in admin can change them. */
function saveLook(token, theme, fx, hfx) {
  requireAdmin_(token);
  theme = String(theme || '');
  if (LOOK_THEMES.indexOf(theme) < 0) throw new Error('Unknown theme.');
  hfx = String(hfx || '');
  if (LOOK_HFX.indexOf(hfx) < 0) hfx = getLook_().hfx; // not sent (older page): keep what is saved
  PropertiesService.getScriptProperties().setProperty(LOOK_KEY, JSON.stringify({ theme: theme, fx: fx !== false && fx !== 'false', hfx: hfx }));
  return true;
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

/** Called by the page after a successful Drive upload. */
function logExport(token, name, size, url) {
  const user = requireAdmin_(token);
  url = String(url || '');
  if (url.indexOf('https://drive.google.com/') !== 0) url = '';
  getExportSheet_().appendRow([
    new Date(), user, safeCell_(name),
    Math.round((Number(size) || 0) / 1048576 * 10) / 10, url
  ]);
  return true;
}

/** Last 8 exports, newest first. */
function getExports(token) {
  requireAdmin_(token);
  const sh = getExportSheet_();
  const last = sh.getLastRow();
  if (last < 2) return [];
  const n = Math.min(8, last - 1);
  const tz = Session.getScriptTimeZone();
  return sh.getRange(last - n + 1, 1, n, 5).getValues().reverse().map(function (r) {
    return {
      time: Utilities.formatDate(new Date(r[0]), tz, 'MMM d, h:mm a'),
      name: String(r[2]),
      mb: r[3],
      url: String(r[4])
    };
  });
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

/**
 * Step 1: create a resumable upload session in Drive. Returns the session URL.
 * kind: 'export' (default, finished video), 'media' (video / image / logo) or 'music'.
 */
function startUpload(token, name, mimeType, totalSize, kind) {
  requireAdmin_(token);
  kind = String(kind || 'export');
  name = String(name || 'file').slice(0, 200);
  mimeType = String(mimeType || 'application/octet-stream');
  if (kind === 'media' && !/^(video|image)\//.test(mimeType)) throw new Error('Unsupported file type.');
  if (kind === 'music' && !/^audio\//.test(mimeType)) throw new Error('Unsupported file type.');
  const res = UrlFetchApp.fetch(
    'https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&supportsAllDrives=true',
    {
      method: 'post',
      contentType: 'application/json; charset=UTF-8',
      headers: {
        Authorization: 'Bearer ' + ScriptApp.getOAuthToken(),
        'X-Upload-Content-Type': mimeType,
        'X-Upload-Content-Length': String(totalSize)
      },
      payload: JSON.stringify({ name: name, mimeType: mimeType, parents: [folderIdFor_(kind)] }),
      muteHttpExceptions: true
    }
  );
  if (res.getResponseCode() !== 200) {
    throw new Error('Could not start the upload: ' + res.getContentText());
  }
  const headers = res.getHeaders();
  const key = Object.keys(headers).find(function (k) { return k.toLowerCase() === 'location'; });
  return headers[key];
}

/**
 * Step 2: upload one chunk (base64). Chunk size must be a multiple of 256 KB
 * except for the last one. Returns {done:false} or {done:true, id, url}.
 */
function uploadChunk(token, sessionUrl, base64, start, total) {
  requireAdmin_(token);
  const bytes = Utilities.base64Decode(base64);
  const end = start + bytes.length - 1;
  const res = UrlFetchApp.fetch(sessionUrl, {
    method: 'put',
    headers: {
      Authorization: 'Bearer ' + ScriptApp.getOAuthToken(),
      'Content-Range': 'bytes ' + start + '-' + end + '/' + total
    },
    payload: bytes,
    followRedirects: false,
    muteHttpExceptions: true
  });
  const code = res.getResponseCode();
  if (code === 308) return { done: false };
  if (code === 200 || code === 201) {
    const file = JSON.parse(res.getContentText());
    return { done: true, id: file.id, url: 'https://drive.google.com/file/d/' + file.id + '/view' };
  }
  throw new Error('Upload failed (' + code + '): ' + res.getContentText());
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

/** Called by the page after a media / music file was backed up to Drive. */
function logMedia(token, kind, what, name, size, fileId) {
  const user = requireAdmin_(token);
  fileId = String(fileId || '');
  if (!/^[\w-]{10,}$/.test(fileId)) return false;
  getMediaSheet_(kind === 'music' ? 'music' : 'media').appendRow([
    new Date(), user, safeCell_(what), safeCell_(name),
    Math.round((Number(size) || 0) / 1048576 * 10) / 10,
    fileId, 'https://drive.google.com/file/d/' + fileId + '/view'
  ]);
  return true;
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

/** Cheap check the pages call every few seconds: has another admin or device saved something new? */
function getProjectVersion(token) {
  requireAdmin_(token);
  const v = readVer_();
  return { ver: v.v || '', by: v.by || '', cid: v.cid || '', at: v.at || 0 };
}

/** Saves the whole editing state (clips, text, settings, file ids) as JSON in Drive.
 *  cid = which page saved it. expect = the version that page last saw: if somebody else saved since, nothing is
 *  overwritten and { conflict: true } comes back, so the page can ask what to do. */
function saveProject(token, json, cid, expect) {
  const user = requireAdmin_(token);
  json = String(json || '');
  if (json.length > MAX_PROJECT_CHARS) throw new Error('Project is too large to save.');
  const obj = JSON.parse(json); // throws if invalid
  const hash = projectHash_(obj);
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const cur = readVer_();
    // nothing meaningful changed (only the timestamp or the selected clip): skip the write
    if (cur.h && cur.h === hash) return { ok: true, ver: cur.v, same: true };
    if (expect !== undefined && expect !== null && cur.v && cur.v !== expect) {
      return { ok: false, conflict: true, ver: cur.v, by: cur.by || '' };
    }
    getProjectFile_(true).setContent(json);
    const nv = bumpVer_(user, cid, hash);
    return { ok: true, ver: nv.v };
  } finally {
    lock.releaseLock();
  }
}

/** Returns the saved project JSON ('' when there is none yet). */
function loadProject(token) {
  requireAdmin_(token);
  const f = getProjectFile_(false);
  return f ? f.getBlob().getDataAsString('UTF-8') : '';
}

/** Like loadProject, but also returns the version it belongs to (the version is read first, so a newer save is never missed). */
function loadProjectV(token) {
  requireAdmin_(token);
  const v = readVer_();
  const f = getProjectFile_(false);
  return { raw: f ? f.getBlob().getDataAsString('UTF-8') : '', ver: v.v || '', by: v.by || '' };
}

/** Starts a fresh project. The old project file is kept in Drive under an "archived" name (unless it was empty). */
function newProject(token, cid) {
  const user = requireAdmin_(token);
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const f = getProjectFile_(false);
    if (f) archiveOrDiscard_(f); // an empty project is not worth archiving
    PropertiesService.getScriptProperties().deleteProperty(PROJECT_PROP);
    const nv = bumpVer_(user, cid, '');
    return { ok: true, ver: nv.v };
  } finally {
    lock.releaseLock();
  }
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

/** Size / type of a backed-up file (used before downloading it back into the editor). */
function getMediaInfo(token, fileId) {
  requireAdmin_(token);
  const f = openMedia_(fileId);
  return { size: f.getSize(), mime: f.getMimeType(), name: f.getName() };
}

/** Downloads one chunk (base64) of a backed-up file so the editor can rebuild it after a reload. */
function readChunk(token, fileId, start, len) {
  requireAdmin_(token);
  fileId = String(fileId || '');
  const cache = CacheService.getScriptCache();
  if (!cache.get('ok_' + fileId)) {
    openMedia_(fileId);
    cache.put('ok_' + fileId, '1', SESSION_SECONDS);
  }
  start = Math.max(0, Number(start) || 0);
  len = Math.min(4194304, Math.max(1, Number(len) || 0));
  const res = UrlFetchApp.fetch(
    'https://www.googleapis.com/drive/v3/files/' + encodeURIComponent(fileId) + '?alt=media&supportsAllDrives=true',
    {
      headers: {
        Authorization: 'Bearer ' + ScriptApp.getOAuthToken(),
        Range: 'bytes=' + start + '-' + (start + len - 1)
      },
      muteHttpExceptions: true
    }
  );
  const code = res.getResponseCode();
  if (code !== 200 && code !== 206) throw new Error('Could not read the file (' + code + ').');
  return Utilities.base64Encode(res.getContent());
}

/** Short-lived Drive token so the editor can download saved files straight from Drive (much faster). */
function getDriveToken(token) {
  requireAdmin_(token);
  return ScriptApp.getOAuthToken();
}

/** Token + folder ids so the editor can upload files straight to Drive (much faster than going through Apps Script). */
function getUploadConfig(token) {
  requireAdmin_(token);
  let exp = '';
  try { exp = getFolderId_(); } catch (e) {}
  return { token: ScriptApp.getOAuthToken(), media: UPLOAD_FOLDER_ID, music: MUSIC_FOLDER_ID, exp: exp };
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

/** One page of archived projects, newest first. offset = how many to skip. next = -1 when there are no more. */
function listArchives(token, offset) {
  requireAdmin_(token);
  offset = Math.max(0, Number(offset) || 0);
  const all = archiveFiles_().map(function (f) { return { f: f, t: f.getLastUpdated().getTime() }; });
  all.sort(function (a, b) { return b.t - a.t; });
  const tz = Session.getScriptTimeZone();
  let lazy = 0;
  const items = all.slice(offset, offset + ARCHIVE_PAGE).map(function (x) {
    let d = x.f.getDescription(), s = null;
    if (!d && lazy < 8) { // older archives have no summary yet: read a few now and remember them
      lazy++;
      try {
        const P = JSON.parse(x.f.getBlob().getDataAsString('UTF-8'));
        d = JSON.stringify({ c: (P.clips || []).length, t: (P.texts || []).length, n: String(P.fname || '').slice(0, 60) });
      } catch (e) { d = '-'; }
      x.f.setDescription(d);
    }
    try { s = JSON.parse(d); } catch (e) {}
    return {
      id: x.f.getId(),
      when: Utilities.formatDate(new Date(x.t), tz, 'MMM d, yyyy h:mm a'),
      clips: s ? s.c : null,
      texts: s ? s.t : null,
      name: s ? s.n : ''
    };
  });
  return { items: items, total: all.length, next: offset + ARCHIVE_PAGE < all.length ? offset + ARCHIVE_PAGE : -1 };
}

/** Makes an archived project the current one. The project being edited now is archived first, so nothing is lost. */
function restoreArchive(token, fileId, cid) {
  const user = requireAdmin_(token);
  const target = getArchiveFile_(fileId);
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const cur = getProjectFile_(false);
    if (cur && cur.getId() !== target.getId()) archiveOrDiscard_(cur);
    target.setName(PROJECT_NAME);
    PropertiesService.getScriptProperties().setProperty(PROJECT_PROP, target.getId());
    const nv = bumpVer_(user, cid, '');
    return { ok: true, ver: nv.v };
  } finally {
    lock.releaseLock();
  }
}

/** Moves an archived project file to the Drive trash. Its video / image / music files are not touched. */
function deleteArchive(token, fileId) {
  requireAdmin_(token);
  getArchiveFile_(fileId).setTrashed(true);
  return true;
}

/* ---------- brand presets (named looks saved to the account) ---------- */
const BRANDS_KEY = 'studio_brands';

function saveBrands(token, json) {
  requireAdmin_(token);
  json = String(json || '[]');
  if (json.length > 8000) throw new Error('Too many presets.');
  JSON.parse(json); // throws if invalid
  PropertiesService.getScriptProperties().setProperty(BRANDS_KEY, json);
  return true;
}

function loadBrands(token) {
  requireAdmin_(token);
  return PropertiesService.getScriptProperties().getProperty(BRANDS_KEY) || '';
}


/* ===================== Header logo (upload, list, set active) ===================== */

const LOGO_FOLDER_ID = '1jQaiiEmOED93UfiNnjx5N4WUca6ux1gB'; // Drive folder "Video Editor Logo_Images"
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

/** Public: the logo currently set as active (shown in the page header and on the login card). */
function getActiveLogo() {
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty(LOGO_ACTIVE_KEY) || '';
  if (!id) return null;
  const icon = props.getProperty(LOGO_ICON_FOR_KEY) === id && !!props.getProperty(LOGO_ICON_KEY) && props.getProperty(LOGO_ICON_VER_KEY) === LOGO_ICON_VER;
  const cache = CacheService.getScriptCache();
  try {
    const hit = cache.get('logo_' + id);
    if (hit) { const o = JSON.parse(hit); o.icon = icon; return o; }
  } catch (e) {}
  let f;
  try { f = openLogo_(id); } catch (e) { return null; }
  const out = { id: id, name: f.getName(), url: logoDataUrl_(f) };
  try { cache.put('logo_' + id, JSON.stringify(out), 21600); } catch (e) {} // too big for the cache: just skip it
  out.icon = icon;
  return out;
}

/** Uploads a logo image (already resized by the page) into the logo folder and logs it in the sheet. */
function uploadHeaderLogo(token, name, mimeType, base64, makeActive) {
  const user = requireAdmin_(token);
  mimeType = String(mimeType || '');
  if (!/^image\/(png|jpeg|webp|gif)$/.test(mimeType)) throw new Error('Please choose a PNG, JPG, WEBP or GIF image.');
  const bytes = Utilities.base64Decode(String(base64 || ''));
  if (!bytes.length || bytes.length > LOGO_MAX_BYTES) throw new Error('The logo is too large. Please choose a smaller image.');
  name = String(name || 'logo').replace(/[\\\/:*?"<>|]/g, '').slice(0, 100) || 'logo';
  const file = DriveApp.getFolderById(LOGO_FOLDER_ID).createFile(Utilities.newBlob(bytes, mimeType, name));
  getLogoSheet_().appendRow([
    new Date(), user, safeCell_(name),
    Math.round(bytes.length / 1024 * 10) / 10,
    file.getId(), 'https://drive.google.com/file/d/' + file.getId() + '/view', 'Inactive'
  ]);
  if (makeActive) setActiveLogo(token, file.getId());
  return { id: file.getId(), name: name, active: !!makeActive };
}

/** Logos in the folder, newest first (the folder itself is the source of truth). */
function listLogos(token) {
  requireAdmin_(token);
  const active = PropertiesService.getScriptProperties().getProperty(LOGO_ACTIVE_KEY) || '';
  const tz = Session.getScriptTimeZone();
  const rows = [];
  const it = DriveApp.getFolderById(LOGO_FOLDER_ID).getFiles();
  while (it.hasNext()) {
    const f = it.next();
    if (f.isTrashed() || String(f.getMimeType()).indexOf('image/') !== 0) continue;
    if (f.getName().indexOf(LOGO_ICON_PREFIX) === 0) continue; // browser-icon files are not logos
    rows.push({
      id: f.getId(),
      name: f.getName(),
      kb: Math.round(f.getSize() / 1024),
      ts: f.getDateCreated().getTime(),
      time: Utilities.formatDate(f.getDateCreated(), tz, 'MMM d, h:mm a'),
      active: f.getId() === active
    });
  }
  rows.sort(function (a, b) { return b.ts - a.ts; });
  return rows.slice(0, 24);
}

/** One logo as a data URL (used for the thumbnails in the logo manager). */
function getLogoImage(token, fileId) {
  requireAdmin_(token);
  return logoDataUrl_(openLogo_(fileId));
}

function setActiveLogo(token, fileId) {
  requireAdmin_(token);
  const f = openLogo_(fileId);
  PropertiesService.getScriptProperties().setProperty(LOGO_ACTIVE_KEY, f.getId());
  syncLogoStatus_(f.getId(), '');
  return true;
}

/** Back to the built-in mark. */
function clearActiveLogo(token) {
  requireAdmin_(token);
  PropertiesService.getScriptProperties().deleteProperty(LOGO_ACTIVE_KEY);
  dropIcon_();
  syncLogoStatus_('', '');
  return true;
}

function deleteLogo(token, fileId) {
  requireAdmin_(token);
  const f = openLogo_(fileId);
  const id = f.getId();
  f.setTrashed(true);
  const props = PropertiesService.getScriptProperties();
  if (props.getProperty(LOGO_ACTIVE_KEY) === id) { props.deleteProperty(LOGO_ACTIVE_KEY); dropIcon_(); }
  syncLogoStatus_(props.getProperty(LOGO_ACTIVE_KEY) || '', id);
  return true;
}

/**
 * Saves the square 512px icon (made by the page from the active logo) and makes it the
 * browser tab / home-screen icon. Takes effect the next time the page is opened.
 */
function saveLogoIcon(token, logoId, base64) {
  requireAdmin_(token);
  const logo = openLogo_(logoId);
  const props = PropertiesService.getScriptProperties();
  if (props.getProperty(LOGO_ACTIVE_KEY) !== logo.getId()) return { saved: false, shared: false };
  const bytes = Utilities.base64Decode(String(base64 || ''));
  if (!bytes.length || bytes.length > 600000) throw new Error('The icon image is too large.');
  const old = props.getProperty(LOGO_ICON_KEY) || '';
  const icon = DriveApp.getFolderById(LOGO_FOLDER_ID).createFile(
    Utilities.newBlob(bytes, 'image/png', LOGO_ICON_PREFIX + logo.getId() + '.png'));
  let shared = true;
  try { icon.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); } catch (e) { shared = false; }
  props.setProperty(LOGO_ICON_KEY, icon.getId());
  props.setProperty(LOGO_ICON_FOR_KEY, logo.getId());
  props.setProperty(LOGO_ICON_VER_KEY, LOGO_ICON_VER);
  if (old && old !== icon.getId()) { try { DriveApp.getFileById(old).setTrashed(true); } catch (e) {} }
  return { saved: true, shared: shared };
}

/* ===================== API router (replaces google.script.run) ===================== */

/** Public GET endpoints (no arguments, nothing private): ?fn=ping, ?fn=getBoot, ?fn=getActiveLogo */
const GET_FUNCS = ['ping', 'getBoot', 'getActiveLogo'];

/** Only these functions can be called from the page. Names ending in "_" and editor-only tools (resetAdminAccount, clearLoginGuard) are never exposed. */
function apiTable_() {
  return {
    ping: ping, diagnose: diagnose, getBoot: getBoot,
    getAuthState: getAuthState, signUp: signUp, logIn: logIn, logOut: logOut,
    changeCredentials: changeCredentials, getSecurityLog: getSecurityLog,
    saveSettings: saveSettings, loadSettings: loadSettings, saveLook: saveLook,
    logExport: logExport, getExports: getExports,
    startUpload: startUpload, uploadChunk: uploadChunk, logMedia: logMedia,
    getProjectVersion: getProjectVersion, saveProject: saveProject, loadProject: loadProject, loadProjectV: loadProjectV, newProject: newProject,
    getMediaInfo: getMediaInfo, readChunk: readChunk, getDriveToken: getDriveToken, getUploadConfig: getUploadConfig,
    listArchives: listArchives, restoreArchive: restoreArchive, deleteArchive: deleteArchive,
    saveBrands: saveBrands, loadBrands: loadBrands,
    getActiveLogo: getActiveLogo, uploadHeaderLogo: uploadHeaderLogo, listLogos: listLogos, getLogoImage: getLogoImage,
    setActiveLogo: setActiveLogo, clearActiveLogo: clearActiveLogo, deleteLogo: deleteLogo, saveLogoIcon: saveLogoIcon
  };
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function dispatch_(fn, args) {
  try {
    const table = apiTable_();
    if (typeof fn !== 'string' || !Object.prototype.hasOwnProperty.call(table, fn)) throw new Error('Unknown function: ' + String(fn).slice(0, 60));
    if (!Array.isArray(args)) args = [];
    const v = table[fn].apply(null, args);
    return { ok: true, value: v === undefined ? null : v };
  } catch (err) {
    return { ok: false, error: String((err && err.message) || err) };
  }
}

/** The page sends {fn, args} as text/plain (a "simple" request, so the browser needs no CORS preflight). */
function doPost(e) {
  let req;
  try { req = JSON.parse(e.postData.contents); } catch (x) { return json_({ ok: false, error: 'Bad request.' }); }
  return json_(dispatch_(req && req.fn, req && req.args));
}

function doGet(e) {
  const fn = e && e.parameter && e.parameter.fn;
  if (!fn) return json_({ ok: true, value: 'Osia Atelier API is running.' });
  if (GET_FUNCS.indexOf(fn) < 0) return json_({ ok: false, error: 'Use POST for this call.' });
  return json_(dispatch_(fn, []));
}

/* ---------- Small public helpers ---------- */

function ping() { return true; }

/** Theme + effects + browser icon, so the GitHub page can show the same look on every device before it draws. */
function getBoot() {
  const look = getLook_();
  let icon = '';
  try {
    const id = PropertiesService.getScriptProperties().getProperty(LOGO_ICON_KEY);
    if (id) icon = logoIconUrl_(id);
  } catch (e) {}
  return { theme: look.theme, fx: look.fx, hfx: look.hfx, icon: icon };
}

/** Used by the page's "Problem report" box: checks that the sheet, folders and properties can be reached. */
function diagnose() {
  const steps = [];
  function step(n, fn) {
    const t = Date.now();
    try { const note = fn(); steps.push({ n: n, ok: true, ms: Date.now() - t, note: note || '' }); }
    catch (e) { steps.push({ n: n, ok: false, ms: Date.now() - t, err: String((e && e.message) || e) }); }
  }
  step('Admin Credential sheet', function () { getAdminSheet_(); return 'opened'; });
  step('Studio Upload folder', function () { return DriveApp.getFolderById(UPLOAD_FOLDER_ID).getName(); });
  step('Studio Music folder', function () { return DriveApp.getFolderById(MUSIC_FOLDER_ID).getName(); });
  step('Script properties', function () { PropertiesService.getScriptProperties().getKeys(); return 'ok'; });
  return { steps: steps };
}
