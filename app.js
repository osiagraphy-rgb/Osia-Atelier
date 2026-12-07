/**
 * Osia Atelier - App.js (for GitHub Pages)
 *
 * 1) PASTE YOUR APPS SCRIPT WEB APP LINK BELOW (Deploy > Manage deployments > Web app URL, it ends in /exec).
 * 2) The rest needs no editing. When the page is NOT opened inside Apps Script, this file recreates
 *    google.script.run on top of fetch(), so docs/index.html keeps working unchanged. Each call is sent
 *    to doPost() in Api.gs, which only accepts the functions listed in apiMethods_().
 * 3) It also applies the saved theme / effects / browser icon (what doGet() used to write into the page).
 */
const OSIA_API_URL = 'https://script.google.com/macros/s/AKfycbxYWRhx36kSKuCIStM34VjgvTuwdGRl1KXJthRveJ-x7-XMjN-iE5ZLphO0dUad7TtB/exec'; // e.g. https://script.google.com/macros/s/AKfycb.../exec

(function () {
  'use strict';

  // Opened inside Apps Script itself (the old way)? The real google.script.run exists, nothing to do.
  if (window.google && google.script && google.script.run) return;

  var API = OSIA_API_URL;
  var configured = /^https:\/\/script\.google\.com\/(a\/macros\/[^\/]+\/|macros\/)s\/[\w-]+\/exec$/.test(API);

  /* ---------- look: theme, effects, header-logo effect, browser icon ---------- */

  var LOOK_KEY = 'osia_look';
  var THEMES = ['atelier', 'noir', 'orchid', 'neon', 'rose'];
  var HFX = ['off', 'notes', 'rings', 'bars', 'all'];

  function readLook() { try { return JSON.parse(localStorage.getItem(LOOK_KEY) || 'null'); } catch (e) { return null; } }
  function writeLook(o) { try { localStorage.setItem(LOOK_KEY, JSON.stringify(o)); } catch (e) {} }

  // The built-in favicon.png (see index.html) stays unless the logo icon from Drive really loads.
  function setIcon(href) {
    if (!href) return;
    var im = new Image();
    im.onload = function () {
      var l = document.querySelector('link[rel="icon"]');
      if (!l) { l = document.createElement('link'); l.rel = 'icon'; document.head.appendChild(l); }
      l.href = href;
    };
    im.src = href;
  }

  function applyLook(o) {
    if (!o) return;
    var r = document.documentElement;
    if (THEMES.indexOf(o.theme) >= 0) r.setAttribute('data-theme', o.theme);
    if (HFX.indexOf(o.hfx) >= 0) r.setAttribute('data-hfx', o.hfx);
    r.classList.toggle('nofx', o.fx === false);
    if (o.icon) setIcon(o.icon);
  }

  // Draw with the last known look straight away (no flash); first visit uses the same defaults as the server.
  applyLook(readLook() || { theme: 'noir', fx: true, hfx: 'notes' });

  /* ---------- the call to Apps Script ---------- */

  function call(fn, args) {
    if (!configured) {
      return Promise.reject(new Error('App.js: paste your Apps Script web app link (the one ending in /exec) into OSIA_API_URL.'));
    }
    // text/plain keeps this a "simple" request, so the browser sends no CORS preflight (Apps Script cannot answer one).
    return fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ fn: fn, args: args }),
      redirect: 'follow'
    }).then(function (res) {
      return res.text();
    }, function () {
      throw new Error('Cannot reach the server. Check your internet connection and the link in App.js.');
    }).then(function (text) {
      var j = null;
      try { j = JSON.parse(text); } catch (e) {}
      if (!j || typeof j !== 'object') {
        throw new Error('The server sent an unexpected answer. Make sure the web app is deployed for "Anyone", then try again.');
      }
      if (!j.ok) throw new Error(j.error || 'Server error.');
      if (fn === 'saveLook') rememberLook(args);
      return j.result;
    });
  }

  // Same rules as saveLook() in Api.gs, so the next page load already draws the new look.
  function rememberLook(args) {
    var o = readLook() || {};
    if (THEMES.indexOf(args[1]) >= 0) o.theme = args[1];
    o.fx = !(args[2] === false || args[2] === 'false');
    if (HFX.indexOf(args[3]) >= 0) o.hfx = args[3];
    writeLook(o);
  }

  /* ---------- google.script.run look-alike ---------- */

  // google.script.run.withSuccessHandler(ok).withFailureHandler(no).someFunction(a, b)
  function runner(ok, no, user) {
    return new Proxy({}, {
      get: function (_, name) {
        if (typeof name !== 'string' || name === 'then') return undefined;
        if (name === 'withSuccessHandler') return function (f) { return runner(f, no, user); };
        if (name === 'withFailureHandler') return function (f) { return runner(ok, f, user); };
        if (name === 'withUserObject') return function (o) { return runner(ok, no, o); };
        return function () {
          var args = Array.prototype.slice.call(arguments);
          call(name, args).then(
            function (v) { if (typeof ok === 'function') ok(v, user); },
            function (e) { if (typeof no === 'function') no(e, user); }
          );
        };
      }
    });
  }

  window.google = window.google || {};
  google.script = google.script || {};
  google.script.run = runner(null, null, undefined);

  window.OSIA_BRIDGE = { url: API, configured: configured, call: call };

  // Lets browsers offer "Install app" (needs manifest.webmanifest + icons + this worker, all served over https).
  if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator && location.protocol === 'https:') {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    });
  }

  // Fetch the saved look once, so a theme changed on another device shows up here too.
  if (configured) {
    call('getPublicLook', []).then(function (o) {
      if (o) { applyLook(o); writeLook(o); }
    }).catch(function () {});
  }
})();
