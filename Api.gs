/**
 * Osia Atelier - Api.gs
 * Public functions called by Index.html through google.script.run.
 * Every one starts with requireAdmin_(token), except getAuthState, signUp, logIn, logOut and getActiveLogo.
 * Constants and internal helpers live in App.gs.
 */

/* ===================== Admin sign up / log in ===================== */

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

/* ---------- Security Log (separate tab; never touches "Admin Credential") ---------- */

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

/* ===================== Saved settings & export log ===================== */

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

/* ---------- live sync: every save bumps a version, so other devices can notice it quickly ---------- */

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
