const VERSION = "plonk-v35";
const SHELL = ["/", "/style.css?v=35", "/lib/tesela.js?v=35", "/vias.js?v=35", "/sitios.js?v=35", "/metas.js?v=35", "/mapa.js?v=35", "/juego.js?v=35", "/curso.js?v=35", "/subtemas.js?v=35", "/temas.js?v=35", "/app.js?v=35", "/manifest.webmanifest", "/mapas/mundo.json", "/fuentes/unbounded-800.woff2", "/fuentes/poppins-400.woff2", "/fuentes/poppins-600.woff2", "/fuentes/poppins-700.woff2", "/icon.svg", "/icon-180.png", "/icon-192.png", "/icon-512.png", "/icon-maskable-512.png"];

self.addEventListener("install", (e) => {
  // cache: "reload" para no guardar una copia vieja de la caché del navegador
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL.map((u) => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => (k.startsWith("plonk-v") && k !== VERSION) || k === "plonk-api").map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

async function cacheFirst(req, name) {
  const cache = await caches.open(name);
  const hit = await cache.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok) await cache.put(req, res.clone());
  return res;
}

// La app se abre al momento con la copia guardada y se renueva por detrás para la próxima vez
async function shell(e, key) {
  const cache = await caches.open(VERSION);
  const hit = await cache.match(key);
  const net = fetch(e.request).then(async (res) => {
    if (!res.ok || res.redirected) return res;
    if (key === "/") {
      // La página nueva solo se guarda si sus archivos también están guardados: así nunca queda a medias
      const files = [...(await res.clone().text()).matchAll(/(?:src|href)="(\/[^"]+\?v=\d+)"/g)].map((m) => m[1]);
      for (const f of files) if (!(await cache.match(f))) await cache.add(f);
    }
    await cache.put(key, res.clone());
    return res;
  });
  if (!hit) return net;
  e.waitUntil(net.catch(() => {}));
  return hit;
}
async function trim(name, max) {
  const c = await caches.open(name);
  const keys = await c.keys();
  for (const k of keys.slice(0, Math.max(0, keys.length - max))) await c.delete(k);
}

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  if (url.pathname.startsWith("/pk/") || url.pathname.startsWith("/api/")) return; // la app gestiona su propia caché
  if (url.pathname.startsWith("/pimg/")) {
    if (e.request.headers.has("x-plonk-guardar")) return; // la guarda la app en plonk-off (todo el repaso sin conexión)
    return e.respondWith(caches.open("plonk-off").then((c) => c.match(e.request)).then((hit) => hit || cacheFirst(e.request, "plonk-img")).then((r) => { e.waitUntil(trim("plonk-img", 600)); return r; }));
  }
  if (e.request.mode === "navigate") {
    if (url.pathname === "/" || url.pathname === "/index.html") e.respondWith(shell(e, "/"));
    return;
  }
  e.respondWith(shell(e, url.pathname + url.search));
});
