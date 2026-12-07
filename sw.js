/**
 * Osia Atelier - sw.js
 * A deliberately empty service worker. Browsers want one before they offer "Install app".
 * It caches nothing and does not touch any request (the studio always talks to Google live),
 * so there is no stale copy to clear after you update the files on GitHub.
 */
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function () { /* no respondWith: the network answers as usual */ });
