"use strict";
/* Sitios donde la pista se ve. Los bolardos, postes, líneas, guardarraíles o el coche de Google se repiten a lo largo de una carretera:
   se parte del sitio exacto donde la guía dice que se ve la pista, se sigue esa misma vía y se mira en el mismo ángulo.
   Para carteles de tiendas y stops se va a los que están marcados en el mapa, y se mira hacia ellos.
   Las vías y los objetos son de OpenStreetMap (ODbL), por Overpass. */

const OVERPASS = ["https://overpass-api.de/api/interpreter", "https://overpass.private.coffee/api/interpreter"];
const VIAS_OK = "^(motorway|trunk|primary|secondary|tertiary|unclassified|residential|living_street|motorway_link|trunk_link|primary_link|secondary_link|tertiary_link|track|road|service)$";
const RAD = Math.PI / 180;
const metros = ([a, o], [c, d]) => Math.hypot((c - a) * 111320, (d - o) * 111320 * Math.cos(((a + c) / 2) * RAD));
const rumbo = ([a, o], [c, d]) => (Math.atan2((d - o) * Math.cos(((a + c) / 2) * RAD), c - a) / RAD + 360) % 360;
const giro = (x, y) => Math.abs(((x - y + 540) % 360) - 180);

let turnoOv = Promise.resolve();
// De una en una: el servidor es gratis y compartido
function overpass(q, ms = 22000) {
  const va = turnoOv.then(async () => {
    for (const u of OVERPASS) {
      const ac = new AbortController(), t = setTimeout(() => ac.abort(), ms);
      try {
        const r = await fetch(u, { method: "POST", signal: ac.signal, body: new URLSearchParams({ data: q }) });
        if (r.ok) return (await r.json()).elements || [];
        if (window.OV) OV.push(u + " " + r.status + " " + (await r.text()).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").slice(0, 300));
      } catch (e) { if (window.OV) OV.push(u + " " + e); } finally { clearTimeout(t); }
    }
    return null;
  });
  turnoOv = va.catch(() => {});
  return va;
}

// El punto de una línea más cercano a p: [metros, tramo, punto]
function cercaDe(pts, p) {
  let mejor = [Infinity, 0, null]; const kx = Math.cos(p[0] * RAD);
  for (let i = 0; i + 1 < pts.length; i++) {
    const [a, b] = [pts[i], pts[i + 1]], dx = (b[1] - a[1]) * kx, dy = b[0] - a[0], l = dx * dx + dy * dy;
    const f = l ? Math.max(0, Math.min(1, ((p[1] - a[1]) * kx * dx + (p[0] - a[0]) * dy) / l)) : 0, q = [a[0] + dy * f, a[1] + (b[1] - a[1]) * f], d = metros(p, q);
    if (d < mejor[0]) mejor = [d, i, q];
  }
  return mejor;
}
// Sigue la vía desde un punto hacia un lado, pasando a la siguiente si es la misma carretera
function recorre(vias, via, i, q, delante, hasta) {
  let pts = delante ? [q, ...via.pts.slice(i + 1)] : [q, ...via.pts.slice(0, i + 1).reverse()], usadas = new Set([via]), actual = via;
  const largo = () => pts.reduce((s, p, k) => (k ? s + metros(pts[k - 1], p) : 0), 0);
  for (let vuelta = 0; vuelta < 12 && largo() < hasta && pts.length > 1; vuelta++) {
    const fin = pts[pts.length - 1], dir = rumbo(pts[pts.length - 2], fin), t = actual.tags;
    const sig = vias.filter((v) => !usadas.has(v)).flatMap((v) => [v.pts, [...v.pts].reverse()].filter((l) => metros(l[0], fin) < 1).map((l) => ({ v, l, g: giro(rumbo(l[0], l[1]), dir) })))
      .map((x) => ({ ...x, n: (t.ref && x.v.tags.ref === t.ref ? 3 : 0) + (t.name && x.v.tags.name === t.name ? 2 : 0) + (x.v.tags.highway === t.highway ? 1 : 0) - x.g / 45 }))
      .filter((x) => x.g < 50 && x.n > 0).sort((a, b) => b.n - a.n)[0];
    if (!sig) break;
    usadas.add(sig.v); actual = sig.v; pts = pts.concat(sig.l.slice(1));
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
const PASOS = { guardarrailes: [130, 260, 420], arquitectura: [150, 300, 480, 700], bolardos: [180, 380, 650, 1000, 1500], postes: [200, 420, 750, 1200, 1800], lineas: [250, 600, 1100, 1800, 2700], coche: [300, 700, 1200, 2000, 3000], naturaleza: [400, 900, 1600, 2600, 3800] };
const aVias = (els) => els.filter((e) => e.type === "way" && e.geometry && e.geometry.length > 1).map((e) => ({ tags: e.tags || {}, pts: e.geometry.map((g) => [g.lat, g.lon]) }));
const redondo = (x, n = 6) => +x.toFixed(n);

// ejemplos: [{ id, a, o, h, cat }] → { id: [[lat, lng, rumbo], …] }. null si no contesta el servidor
async function sitiosPorVia(ejemplos) {
  const p = ejemplos.map((e) => `way[highway~"${VIAS_OK}"](around:25,${redondo(e.a, 5)},${redondo(e.o, 5)});`).join("");
  const els = await overpass(`[out:json][timeout:20];(${p})->.c;node(w.c)->.n;way(bn.n)[highway~"${VIAS_OK}"]->.d;node(w.d)->.m;way(bn.m)[highway~"^(motorway|trunk|primary|secondary|tertiary|unclassified)$"]->.e;(.c;.d;.e;);out tags geom;`);
  if (!els) return null;
  const vias = aVias(els), out = {};
  for (const e of ejemplos) {
    out[e.id] = [];
    const yo = [e.a, e.o], [d, via, i, q] = vias.map((v) => { const [m, k, pt] = cercaDe(v.pts, yo); return [m, v, k, pt]; }).sort((x, y) => x[0] - y[0])[0] || [];
    if (!via || d > 25) continue;
    const dir = rumbo(via.pts[i], via.pts[i + 1]), rel = e.h - dir, ds = PASOS[e.cat] || PASOS.postes, tope = ds[ds.length - 1] + 1;
    const alante = puntosA(recorre(vias, via, i, q, true, tope), ds).map(([a, o, r]) => [a, o, r + rel]);
    const atras = puntosA(recorre(vias, via, i, q, false, tope), ds).map(([a, o, r]) => [a, o, r + 180 + rel]);
    out[e.id] = [...alante, ...atras].map(([a, o, h]) => [redondo(a), redondo(o), Math.round((h + 720) % 360)]);
  }
  return out;
}

// Objetos del mapa hacia los que mirar. Solo los que dicen algo seguro: un stop es un stop y una tienda tiene cartel
const OBJETOS = {
  tienda: { q: 'node[shop][name](around:R,P);', r: 5000, lejos: 22, atras: 8 },
  stop: { q: 'node[highway=stop](around:R,P);', r: 12000, via: true, atras: 11 },
  ceda: { q: 'node[highway=give_way](around:R,P);', r: 12000, via: true, atras: 11 },
};
async function sitiosPorObjeto(tipo, { id, a, o }) {
  const O = OBJETOS[tipo], els = await overpass(`[out:json][timeout:20];(${O.q.replace("R", O.r).replace("P", `${redondo(a, 5)},${redondo(o, 5)}`)})->.t;.t out body 60;way(${O.via ? "bn.t" : `around.t:${O.lejos}`})[highway~"^(primary|secondary|tertiary|unclassified|residential|living_street|trunk)$"];out tags geom;`);
  if (!els) return null;
  const vias = aVias(els), out = [];
  for (const n of els.filter((e) => e.type === "node")) {
    const p = [n.lat, n.lon], [d, via, i, q] = vias.map((v) => { const [m, k, pt] = cercaDe(v.pts, p); return [m, v, k, pt]; }).sort((x, y) => x[0] - y[0])[0] || [];
    if (!via || d > (O.lejos || 3)) continue;
    if (O.via) {
      // Se mira como el que llega al cruce: el cruce es la punta de la vía que está cerca de la señal
      const ini = puntosA([q, ...via.pts.slice(0, i + 1).reverse()], [O.atras])[0], fin = puntosA([q, ...via.pts.slice(i + 1)], [O.atras])[0];
      const dir = n.tags?.direction, desdeIni = dir === "forward" ? true : dir === "backward" ? false : metros(q, via.pts[via.pts.length - 1]) < metros(q, via.pts[0]);
      const s = desdeIni ? ini : fin; if (s) out.push([redondo(s[0]), redondo(s[1]), Math.round((s[2] + 180) % 360)]);
    } else {
      const s = puntosA([q, ...via.pts.slice(i + 1)], [O.atras])[0] || puntosA([q, ...via.pts.slice(0, i + 1).reverse()], [O.atras])[0];
      if (s && d > 3) out.push([redondo(s[0]), redondo(s[1]), Math.round(rumbo(s, p))]);
    }
  }
  return { [id]: out };
}
