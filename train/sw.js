var CACHE = "train-v14";
var SHELL = ["./", "./index.html", "./manifest.webmanifest", "./icon-180.png", "./icon-512.png",
  "./train-sync-auto.js", "./d/push.html", "./d/pull.html", "./d/legs.html", "./d/custom.html", "./d/progs.json", "./d/plan.json"];

self.addEventListener("install", function (e) {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return Promise.all(SHELL.map(function (u) {
      return c.add(u).catch(function () { return null; });
    }));
  }));
});

self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.map(function (k) {
      return k === CACHE ? null : caches.delete(k);
    }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  e.respondWith(
    fetch(req).then(function (res) {
      if (res && res.ok) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(req, copy); });
      }
      return res;
    }).catch(function () {
      return caches.match(req).then(function (exact) { return exact || caches.match(req, { ignoreSearch: true }); }).then(function (hit) {
        if (hit) return hit;
        if (url.pathname.indexOf("/d/") >= 0 && req.mode !== "navigate" && req.destination !== "iframe" && req.destination !== "document") return new Response("", { status: 503 });
        if (url.pathname.indexOf("/d/") >= 0) return new Response('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><body style="background:#0B0D11;color:#F3F5F8;font:17px -apple-system,system-ui;padding:40px 24px"><p>This workout is not saved for offline use yet. Open it once with a signal and it will be.</p><p><a href="../index.html" style="color:#FF5C3A">Back to Ongo</a></p><script>try{if(parent!==window&&parent.location.origin===location.origin)document.querySelector("a").onclick=function(e){e.preventDefault();parent.postMessage({wk:"close"},location.origin);};}catch(e){}<\/script>', { headers: { "Content-Type": "text/html; charset=utf-8" } });
        return caches.match("./index.html");
      });
    })
  );
});
