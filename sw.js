// Réseau d'abord : tes mises à jour GitHub arrivent ; le cache sert hors connexion.
const CACHE = "echo-v1";
const FILES = ["./", "manifest.webmanifest", "icon-192.png", "icon-512.png"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)));
  self.skipWaiting();
});
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET") return;
  const local = new URL(r.url).origin === location.origin;
  if (!local && !/fonts\.(googleapis|gstatic)\.com/.test(r.url)) return;
  e.respondWith(
    fetch(r, local ? { cache: "no-cache" } : {}).then(res => {
      if (res.ok || res.type === "opaque") {
        const copy = res.clone();
        e.waitUntil(caches.open(CACHE).then(c => c.put(r, copy)));
      }
      return res;
    }).catch(() => caches.match(r, { ignoreSearch: true }).then(m => m || (r.mode === "navigate" ? caches.match("./") : Response.error())))
  );
});
