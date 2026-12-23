"use strict";
/* Sitios donde la pista se ve. Los bolardos, postes, líneas, guardarraíles o el coche de Google se repiten a lo largo de una carretera:
   se parte del sitio exacto donde la guía dice que se ve la pista, se sigue esa misma vía y se mira en el mismo ángulo.
   Las vías son de OpenStreetMap (ODbL), en teselas de OpenFreeMap (z14, esquema OpenMapTiles). */

const RAD = Math.PI / 180, ZT = 14;
const metros = ([a, o], [c, d]) => Math.hypot((c - a) * 111320, (d - o) * 111320 * Math.cos(((a + c) / 2) * RAD));
const rumbo = ([a, o], [c, d]) => (Math.atan2((d - o) * Math.cos(((a + c) / 2) * RAD), c - a) / RAD + 360) % 360;
const giro = (x, y) => Math.abs(((((x - y) % 360) + 540) % 360) - 180);
const redondo = (x, n = 6) => +x.toFixed(n);

/* ---- Teselas ---- */
const enTesela = ([a, o]) => { const n = 2 ** ZT; return [((o + 180) / 360) * n, ((1 - Math.asinh(Math.tan(a * RAD)) / Math.PI) / 2) * n]; };
const deTesela = (x, y) => { const n = 2 ** ZT; return [Math.atan(Math.sinh(Math.PI * (1 - (2 * y) / n))) / RAD, (x / n) * 360 - 180]; };
let plantilla = null; const TESELAS = new Map();
async function pideT(u, ms = 9000) { const ac = new AbortController(), t = setTimeout(() => ac.abort(), ms); try { return await fetch(u, { signal: ac.signal }); } finally { clearTimeout(t); } }
// Vías de coche de una tesela
function tesela(x, y) {
  const k = x + "/" + y;
  if (!TESELAS.has(k)) {
    if (TESELAS.size > 40) TESELAS.delete(TESELAS.keys().next().value);
    const va = (async () => {
      plantilla = plantilla || pideT("https://tiles.openfreemap.org/planet").then((r) => r.json()).then((j) => j.tiles[0]);
      let p; try { p = await plantilla; } catch (e) { plantilla = null; throw e; }
      const r = await pideT(p.replace("{z}", ZT).replace("{x}", x).replace("{y}", y));
      if (!r.ok && r.status !== 204 && r.status !== 404) throw new Error("tesela " + r.status);
      const T = r.status === 200 ? leeTesela(await r.arrayBuffer()) : { layers: {} }, vias = [];
      const punto = (L, q) => deTesela(x + q.x / L.extent, y + q.y / L.extent);
      const V = T.layers.transportation; if (V) for (let i = 0; i < V.length; i++) { const f = V.feature(i), c = f.properties.class; if (f.type !== 2 || !DE_COCHE.has(c) || f.properties.brunnel === "tunnel") continue; for (const l of f.loadGeometry()) if (l.length > 1) vias.push({ c, pts: l.map((q) => punto(V, q)) }); }
      return { vias };
    })();
    TESELAS.set(k, va); va.catch(() => TESELAS.delete(k));
  }
  return TESELAS.get(k);
}
const DE_COCHE = new Set(["motorway", "trunk", "primary", "secondary", "tertiary", "minor", "service", "track", "busway"]);

/* ---- Seguir una vía ---- */
// El punto de una línea más cercano a p: [metros, tramo, punto]
function cercaDe(pts, p) {
  let mejor = [Infinity, 0, null]; const kx = Math.cos(p[0] * RAD);
  for (let i = 0; i + 1 < pts.length; i++) {
    const a = pts[i], b = pts[i + 1], dx = (b[1] - a[1]) * kx, dy = b[0] - a[0], l = dx * dx + dy * dy;
    const f = l ? Math.max(0, Math.min(1, ((p[1] - a[1]) * kx * dx + (p[0] - a[0]) * dy) / l)) : 0, q = [a[0] + dy * f, a[1] + (b[1] - a[1]) * f], d = metros(p, q);
    if (d < mejor[0]) mejor = [d, i, q];
  }
  return mejor;
}
// Lo que queda de una línea desde un punto suyo hacia un lado, sin puntos pegados
const resto = (pts, i, q, delante) => (delante ? [q, ...pts.slice(i + 1)] : [q, ...pts.slice(0, i + 1).reverse()]).filter((p, k, l) => !k || metros(p, l[k - 1]) > 1);
const masCerca = (vias, p) => vias.map((v) => { const [d, i, q] = cercaDe(v.pts, p); return { v, d, i, q }; }).sort((x, y) => x.d - y.d);
async function recorre(via, i, q, delante, hasta) {
  let pts = resto(via.pts, i, q, delante), clase = via.c; const usadas = new Set([via]);
  const largo = () => pts.reduce((s, p, k) => (k ? s + metros(pts[k - 1], p) : 0), 0);
  for (let vuelta = 0; vuelta < 25 && pts.length > 1 && largo() < hasta; vuelta++) {
    const fin = pts[pts.length - 1], dir = rumbo(pts[pts.length - 2], fin), k = 12 / 111320, ade = [fin[0] + k * Math.cos(dir * RAD), fin[1] + (k * Math.sin(dir * RAD)) / Math.cos(fin[0] * RAD)];
    const [x, y] = enTesela(ade).map(Math.floor); let vias; try { vias = (await tesela(x, y)).vias; } catch { break; }
    // La misma carretera sigue casi recta y es de la misma categoría
    const sig = vias.filter((v) => !usadas.has(v) && v.c === clase).flatMap((v) => { const [d, j, p] = cercaDe(v.pts, fin); return d > 6 ? [] : [true, false].map((s) => ({ v, l: resto(v.pts, j, p, s) })); })
      .filter((s) => s.l.length > 1).map((s) => ({ ...s, g: giro(rumbo(s.l[0], s.l[1]), dir) })).filter((s) => s.g < 50).sort((a, b) => a.g - b.g)[0];
    if (!sig) break;
    usadas.add(sig.v); pts = pts.concat(sig.l.slice(1));
  }
  return pts;
}
// Puntos de una línea a esas distancias: [lat, lng, rumbo]
function puntosA(pts, ds) {
  const out = []; let s = 0, k = 0;
  for (let i = 0; i + 1 < pts.length && k < ds.length; i++) {
    const l = metros(pts[i], pts[i + 1]);
    while (k < ds.length && s + l >= ds[k]) { const f = l ? (ds[k] - s) / l : 0; out.push([pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f, rumbo(pts[i], pts[i + 1])]); k++; }
    s += l;
  }
  return out;
}
// A qué distancias se sigue viendo lo mismo, según el tipo de pista
const PASOS = { guardarrailes: [90, 180, 300, 450], bolardos: [55, 115, 175, 240, 310, 390, 480, 600], postes: [150, 320, 550, 900], lineas: [250, 600, 1100, 1800, 2700], coche: [300, 700, 1200, 2000, 3000] };
// Lo que está en la cuneta se ve mejor mirando a lo largo de la vía, un poco hacia su lado: así entran los siguientes y no solo el que toca
const ALO_LARGO = { bolardos: 45, guardarrailes: 32, postes: 40, lineas: 6 };
// Inclinación y zoom con los que se mira cada cosa
const VISTA = { bolardos: [-9, .5], guardarrailes: [-6, .3], postes: [6, .2], lineas: [-12, .2] };
function mirada(cat, rel) {
  const x = ((rel % 360) + 540) % 360 - 180, g = ALO_LARGO[cat]; if (!g) return x; // -180…180: a la derecha de la marcha, positivo
  return Math.abs(x) <= 90 ? Math.sign(x || 1) * Math.min(Math.abs(x), g) : Math.sign(x) * (180 - Math.min(180 - Math.abs(x), g));
}
// Desde un ejemplo { a, o, h, cat }: [[lat, lng, rumbo], …]. Lanza si no hay red
async function sitiosPorVia({ a, o, h, cat }) {
  const yo = [a, o], [x, y] = enTesela(yo).map(Math.floor), cerca = masCerca((await tesela(x, y)).vias, yo).filter((c) => c.d < 20);
  if (!cerca.length) return [];
  // Entre dos pegadas (calzada y vía de servicio), la de más categoría
  const m = cerca.filter((c) => c.d < cerca[0].d + 5).sort((p, q) => /service|track/.test(p.v.c) - /service|track/.test(q.v.c))[0];
  const ds = PASOS[cat], tope = ds[ds.length - 1] + 1, dir = rumbo(m.v.pts[m.i], m.v.pts[m.i + 1]), rel = mirada(cat, h - dir);
  const [alante, atras] = await Promise.all([true, false].map((s) => recorre(m.v, m.i, m.q, s, tope)));
  // El cuarto dato es el puesto (0-9 hacia delante, a-j hacia atrás): con él se guardan en ojo.json los que están mirados a ojo
  return [...puntosA(alante, ds).map(([p, q, r], k) => [p, q, r + rel, String(k)]), ...puntosA(atras, ds).map(([p, q, r], k) => [p, q, r + 180 + rel, "abcdefghij"[k]])].map(([p, q, r, k]) => [redondo(p), redondo(q), Math.round((r + 1080) % 360), k]);
}

// Mirados uno a uno en Street View (23-12-2026): en estos sí se ve el poste, el guardarraíl o el bolardo. Pista → puestos de sitiosPorVia
const OJO = {"spain/qBpO":"01","spain/aLWf":"b","spain/okgv":"123ab","united-states/wUyE":"01a","united-states/ggsD":"01ac","japan/72uf":"ab","brazil/YM9a":"cd","russia/PVJx":"13","russia/mXjR":"012bc","united-kingdom/WwjT":"2","france/u1uQ":"0","france/Bn7U":"b","france/Eqaj":"0","germany/jrD6":"0a","italy/NzGb":"0123bd","italy/6adv":"0123abcd","canada/MwL1":"3d","canada/FxqV":"02","south-africa/riHx":"02b","thailand/w9ag":"abc","thailand/pVKM":"0123abcd","poland/doge":"b","argentina/97t1":"c","argentina/ouvs":"abd","norway/O5ze":"bcd","norway/SSKX":"01","finland/8fWv":"a","finland/LRoW":"1","south-korea/12vs":"23a","new-zealand/Meh7":"ac","chile/y9xj":"0123ab","colombia/cSUD":"2d","peru/1XZ8":"cd","philippines/leAL":"b","malaysia/Dwit":"2abd","kenya/BMtm":"a","greece/iK1n":"3","greece/LomS":"c","romania/QpwL":"01d","ukraine/ftY0":"b","ukraine/3Khl":"3a","ukraine/9V71":"0a","ireland/Kiq5":"02ac","belgium/aGFv":"012abcd","belgium/UD8T":"a","austria/XNJA":"2","czechia/xfda":"0123abcd","czechia/IPjG":"0a","czechia/LS8m":"cd","hungary/dM2y":"0123a","slovakia/F7is":"d","slovakia/p0qp":"01b","croatia/qtTT":"0123abcd","slovenia/Jptp":"0123abcd","serbia/VSVy":"012ab","bulgaria/5asz":"abc","latvia/Ligx":"a","estonia/UV37":"1","ghana/m5GG":"012cd","estonia/ZNTy":"0","estonia/KNav":"0c","israel-west-bank/aDf0":"0a","israel-west-bank/ik9R":"1d","sri-lanka/AYFb":"013ac","vietnam/FGDV":"012abcd","vietnam/nwf2":"013c","vietnam/oR5n":"01d","vietnam/bsQx":"0","mongolia/2q6G":"a","bolivia/8kIo":"0123ab","bolivia/qTVY":"123","uruguay/HRMl":"0123abc","guatemala/kyzr":"3","dominican-republic/CWXA":"0a","botswana/p2pn":"0","argentina/bekw":"0c","indonesia/cPPJ":"0ad","turkey/DPuZ":"012cd","turkey/N5vS":"12","netherlands/qzbi":"0","sweden/mRCn":"2","japan/iauQ":"01ag","russia/zEsz":"0"};
