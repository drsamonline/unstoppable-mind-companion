/* sw — the The Unstoppable Mind &mdash; Companion offline shell.
 * SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
 * (c) 2026 Dr Sohil Momin
 *
 * The README has always said this app works offline; until now there was no worker, so a
 * browser with no network got nothing. Two rules, both learned in this fleet:
 *
 *   network-first   the HTML. A cache-first page serves a returning reader an old build, and
 *                   a shipped release then looks like nothing happened.
 *   cache-first     the app's own files, with anything else cached the first time it is used,
 *                   so a large data set is not copied into the cache on install.
 *
 * Each file is cached on its own: one 404 must not leave the app with no offline shell at all.
 * Bump CACHE when the shell changes.
 */
var CACHE = "unstoppable-mind-companion-v1";
var SHELL = [
  "./",
  "./index.html",
  "./sw-register.js",
  "./web-kit.js"
];

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return Promise.all(SHELL.map(function (u) { return c.add(u).catch(function () { return null; }); }));
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET") return;
  var url = new URL(e.request.url);
  if (url.origin !== self.location.origin) return;

  if (e.request.mode === "navigate") {
    e.respondWith(fetch(e.request).then(function (res) {
      var copy = res.clone();
      caches.open(CACHE).then(function (c) { c.put(e.request, copy); }).catch(function () {});
      return res;
    }).catch(function () {
      return caches.match(e.request, { ignoreSearch: true }).then(function (hit) {
        return hit || caches.match("./index.html") || new Response(
          "<!doctype html><title>Offline</title><p>This page is not in the offline shell. Reopen The Unstoppable Mind &mdash; Companion from its home page.",
          { headers: { "Content-Type": "text/html;charset=utf-8" } });
      });
    }));
    return;
  }

  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(function (hit) {
    if (hit) return hit;
    return fetch(e.request).then(function (res) {
      var copy = res.clone();
      caches.open(CACHE).then(function (c) { c.put(e.request, copy); }).catch(function () {});
      return res;
    });
  }));
});
