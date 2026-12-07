/**
 * Osia Atelier - Api.gs
 * Web API for the GitHub Pages version (docs: index.html + App.js).
 *
 * Add this as a NEW file next to the existing Code.gs and Index.html in the Apps Script project.
 * Code.gs and Index.html stay exactly as they are: every function listed below already lives in Code.gs,
 * this file only makes them reachable over HTTPS. (If you ever merge it into Code.gs, delete the duplicates.)
 */

/**
 * The page on GitHub Pages sends POST {fn, args} here and gets {ok, result} or {ok:false, error} back.
 * Only the functions listed in apiMethods_() can be called this way (internal helpers, resetAdminAccount()
 * and clearLoginGuard() are NOT reachable). Login / session checks still happen inside each function.
 */
function doPost(e) {
  let out;
  try {
    const raw = e && e.postData && e.postData.contents;
    if (!raw) throw new Error('Empty request.');
    const req = JSON.parse(raw);
    const fn = String((req && req.fn) || '');
    const methods = apiMethods_();
    if (!Object.prototype.hasOwnProperty.call(methods, fn)) throw new Error('Unknown request.');
    const args = Array.isArray(req.args) ? req.args : [];
    if (args.length > 10) throw new Error('Too many arguments.');
    const result = methods[fn].apply(null, args);
    out = { ok: true, result: result === undefined ? null : result };
  } catch (err) {
    out = { ok: false, error: String((err && err.message) || err) };
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

/** The whitelist of functions the page may call. Add a new public function here to make it reachable. */
function apiMethods_() {
  return {
    getAuthState: getAuthState,
    signUp: signUp,
    getSecurityLog: getSecurityLog,
    logIn: logIn,
    logOut: logOut,
    changeCredentials: changeCredentials,
    saveSettings: saveSettings,
    loadSettings: loadSettings,
    saveLook: saveLook,
    logExport: logExport,
    getExports: getExports,
    startUpload: startUpload,
    uploadChunk: uploadChunk,
    logMedia: logMedia,
    getProjectVersion: getProjectVersion,
    saveProject: saveProject,
    loadProject: loadProject,
    loadProjectV: loadProjectV,
    newProject: newProject,
    getMediaInfo: getMediaInfo,
    readChunk: readChunk,
    getDriveToken: getDriveToken,
    getUploadConfig: getUploadConfig,
    listArchives: listArchives,
    restoreArchive: restoreArchive,
    deleteArchive: deleteArchive,
    saveBrands: saveBrands,
    loadBrands: loadBrands,
    getActiveLogo: getActiveLogo,
    uploadHeaderLogo: uploadHeaderLogo,
    listLogos: listLogos,
    getLogoImage: getLogoImage,
    setActiveLogo: setActiveLogo,
    clearActiveLogo: clearActiveLogo,
    deleteLogo: deleteLogo,
    saveLogoIcon: saveLogoIcon,
    getPublicLook: getPublicLook
  };
}

/** Public: theme, effects switch and browser-icon link. Replaces what doGet() writes into the page before it draws. */
function getPublicLook() {
  const look = getLook_();
  let icon = '';
  try {
    const id = PropertiesService.getScriptProperties().getProperty(LOGO_ICON_KEY);
    if (id) icon = logoIconUrl_(id);
  } catch (err) {}
  return { theme: look.theme, fx: look.fx, hfx: look.hfx, icon: icon };
}
