// Hace public/mapas/mundo.json: el mapa del mundo de Inicio y Países.
//   npm i topojson-client d3-geo && node dev/mundo.mjs <carpeta geografia/site/data>
// Origen: Natural Earth (dominio público). Formato: { w, h, p: { XX: "M…z" }, d: { XX: [x, y] } }; d = países que no se ven.
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
const req = createRequire(process.cwd() + "/");
const { feature } = req("topojson-client"); const { geoNaturalEarth1, geoPath } = req("d3-geo");
const SRC = process.argv[2], W = 1000;
const t = JSON.parse(readFileSync(SRC + "/world.json")), paises = JSON.parse(readFileSync(SRC + "/countries.json"));
const iso = Object.fromEntries(paises.filter((c) => /^[a-z]{2}$/.test(c.f || "")).map((c) => [c.id, c.f.toUpperCase()]));
const fs = feature(t, t.objects.countries).features.filter((f) => iso[f.id] && f.id !== "ATA");
const pr = geoNaturalEarth1().fitWidth(W, { type: "FeatureCollection", features: fs }), camino = geoPath(pr);
const b = camino.bounds({ type: "FeatureCollection", features: fs }), dy = -b[0][1] + 4, H = Math.round(b[1][1] - b[0][1] + 8);
const p = {}, d = {};
for (const f of fs) {
  let s = "";
  for (const aro of (camino(f) || "").split("M").slice(1)) {
    const q = []; for (const [x, y] of aro.replace("Z", "").split("L").map((v) => v.split(",").map(Number))) { const X = Math.round(x * 2) / 2, Y = Math.round((y + dy) * 2) / 2, u = q[q.length - 1]; if (!u || Math.hypot(u[0] - X, u[1] - Y) > .9) q.push([X, Y]); }
    if (q.length > 3) s += "M" + q.map((v) => v.join(" ")).join("L") + "z";
  }
  if (s) p[iso[f.id]] = s;
  if (camino.area(f) < 14) { const c = camino.centroid(f); d[iso[f.id]] = [Math.round(c[0]), Math.round(c[1] + dy)]; }
}
for (const c of paises) if (c.f && !p[c.f.toUpperCase()] && !d[c.f.toUpperCase()] && c.lx != null && c.id !== "ATA") { const [x, y] = pr([c.lx, c.ly]); d[c.f.toUpperCase()] = [Math.round(x), Math.round(y + dy)]; }
const s = JSON.stringify({ w: W, h: H, p, d }); writeFileSync(new URL("../public/mapas/mundo.json", import.meta.url), s);
console.log(Object.keys(p).length, "países,", Object.keys(d).length, "puntos,", s.length, "bytes");
