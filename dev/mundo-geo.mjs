// Hace public/mapas/mundo-geo.json: los países con sus coordenadas, para el mapa de «Jugar» (base si no cargan las teselas y contorno del país).
//   npm i topojson-client && node dev/mundo-geo.mjs <carpeta geografia/site/data>
// Origen: Natural Earth (dominio público). Formato: { XX: [[[lat, lng], …], …] }, cada aro exterior por separado.
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
const { feature } = createRequire(process.cwd() + "/")("topojson-client");
const SRC = process.argv[2], t = JSON.parse(readFileSync(SRC + "/world.json")), paises = JSON.parse(readFileSync(SRC + "/countries.json"));
const iso = Object.fromEntries(paises.filter((c) => /^[a-z]{2}$/.test(c.f || "")).map((c) => [c.id, c.f.toUpperCase()]));
const out = {}; const r = (n) => Math.round(n * 100) / 100;
for (const f of feature(t, t.objects.countries).features) {
  const k = iso[f.id]; if (!k || k === "AQ") continue;
  const polis = f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates;
  out[k] = polis.map((p) => p[0].map(([x, y]) => [r(y), r(x)]).filter((q, i, a) => !i || q[0] !== a[i - 1][0] || q[1] !== a[i - 1][1])).filter((a) => a.length > 3);
}
const s = JSON.stringify(out); writeFileSync(new URL("../public/mapas/mundo-geo.json", import.meta.url), s); console.log(Object.keys(out).length, "países,", s.length, "bytes");
