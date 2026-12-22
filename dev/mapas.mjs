// Hace public/mapas/<XX>.json: el mapa de cada país por regiones, para «¿Dónde de Japón se ve esto?».
//   npm i topojson-client topojson-simplify && node dev/mapas.mjs <carpeta geografia/site/data>
// Origen: subdivisiones de geoBoundaries (CC BY 4.0), las mismas que usa Mapamundi.
// Formato: { b: [x0, y0, escala], w, h, r: [[nombre, "M…z"], …] } en Mercator; en la app, x = (mercX(lng) - x0) * escala.
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
const req = createRequire(process.cwd() + "/");
const { feature } = req("topojson-client");
const { presimplify, simplify } = req("topojson-simplify");
const SRC = process.argv[2], OUT = new URL("../public/mapas/", import.meta.url).pathname;
mkdirSync(OUT, { recursive: true });
const mx = (lng) => lng, my = (lat) => (-180 / Math.PI) * Math.log(Math.tan(Math.PI / 4 + (Math.max(-84, Math.min(84, lat)) * Math.PI) / 360));
// Recortes a mano: el territorio que cubre la guía de cada país (lo de ultramar va en su propia guía)
const CAJA = { US: [-125, 24, -66.5, 49.6], FR: [-5.5, 41.2, 9.8, 51.3], PT: [-9.7, 36.8, -6, 42.3], NO: [4, 57.8, 31.5, 71.4], CL: [-76, -56, -66, -17.3], EC: [-81.3, -5.1, -75.1, 1.6],
  RU: [27, 41, 191, 77.5], NZ: [166, -47.5, 179, -34], ZA: [16, -35, 33.1, -22], AU: [112.5, -44, 154, -10], CO: [-79.2, -4.3, -66.8, 12.6], CR: [-86, 8, -82.5, 11.3], JP: [122.5, 24, 146.2, 45.7],
  ES: [-12.7, 34.2, 4.5, 43.9], MY: [99.4, .7, 119.4, 7.5], NL: [3.2, 50.7, 7.3, 53.7], BR: [-74.1, -33.9, -34.6, 5.4], AR: [-73.7, -55.2, -53.5, -21.7], GB: [-8.7, 49.8, 1.9, 60.9], DK: [8, 54.5, 15.3, 57.9], VE: [-73.5, .6, -59.7, 12.3],
  IN: [68, 6.7, 97.5, 37.1], MX: [-118.4, 14.5, -86.7, 32.8], CA: [-141.1, 41.6, -52.6, 72] };
// Canarias, dibujadas más cerca: [lng0, lat0, lng1, lat1, cuánto se mueven]. La app hace lo mismo con los puntos.
const MUEVE = { ES: [-18.5, 27.4, -13.2, 29.6, 6.2, 7.2] };
const NOMBRES = { Alava: "Álava", Almeria: "Almería", Avila: "Ávila", Caceres: "Cáceres", Cadiz: "Cádiz", Castellon: "Castellón", Cordoba: "Córdoba", Jaen: "Jaén", Leon: "León", Malaga: "Málaga", "Balears, Illes": "Baleares", Guipuzcoa: "Gipuzkoa", Vizcaya: "Bizkaia" };
const paises = JSON.parse(readFileSync(SRC + "/countries.json"));
let n = 0, bytes = 0;
for (const c of paises) {
  let d; try { d = JSON.parse(readFileSync(`${SRC}/pais/${c.id}.json`)); } catch { continue; }
  if (!d.topo || !c.f || !/^[a-z]{2}$/.test(c.f)) continue;
  const cc = c.f.toUpperCase(), corre = ["RU", "FJ", "NZ", "KI"].includes(cc);
  const L = (x) => (corre && x < 0 ? x + 360 : x);
  const area = (r) => Math.abs(r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
  const caja = (rs) => rs.flat().reduce((b, [x, y]) => [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)], [1e9, 1e9, -1e9, -1e9]);
  const todo = feature(d.topo, d.topo.objects.p).features.filter((f) => f.geometry).map((f) => ({ n: (cc === "ES" && NOMBRES[d.names[f.id]]) || d.names[f.id] || "",
    p: (f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates).map((pol) => pol.map((r) => r.map(([x, y]) => { const v = MUEVE[cc]; if (v && x > v[0] && x < v[2] && y > v[1] && y < v[3]) { x += v[4]; y += v[5]; } return [mx(L(x)), my(y)]; }))) }));
  let B;
  if (CAJA[cc]) { const [a, b, e, f] = CAJA[cc]; B = [a, my(f), e, my(b)]; }
  else {
    // Desde el trozo más grande, se van añadiendo los que no quedan muy lejos
    const pol = todo.flatMap((f) => f.p.map((p) => ({ b: caja([p[0]]), a: area(p[0]) }))).sort((x, y) => y.a - x.a);
    if (!pol.length) continue;
    B = pol[0].b; let cambia = true; const falta = pol.slice(1);
    while (cambia) { cambia = false;
      for (let i = falta.length - 1; i >= 0; i--) { const q = falta[i].b, D = Math.hypot(B[2] - B[0], B[3] - B[1]);
        const hueco = Math.hypot(Math.max(0, q[0] - B[2], B[0] - q[2]), Math.max(0, q[1] - B[3], B[1] - q[3]));
        if (hueco < D * .35) { B = [Math.min(B[0], q[0]), Math.min(B[1], q[1]), Math.max(B[2], q[2]), Math.max(B[3], q[3])]; falta.splice(i, 1); cambia = true; } } }
  }
  const m = Math.max(B[2] - B[0], B[3] - B[1]) * .02; B = [B[0] - m, B[1] - m, B[2] + m, B[3] + m];
  const e = 1000 / Math.max(B[2] - B[0], B[3] - B[1]);
  const r = [];
  for (const f of todo) {
    let s = "", mayor = 0;
    const aros = f.p.flatMap((p) => p).map((a) => ({ a, k: area(a) * e * e, b: caja([a]) })).filter((x) => x.b[2] > B[0] && x.b[0] < B[2] && x.b[3] > B[1] && x.b[1] < B[3]).sort((x, y) => y.k - x.k);
    aros.forEach(({ a, k }, i) => {
      if (i && k < 3) return; // islotes que no se ven; de cada región queda siempre el trozo mayor
      const q = []; for (const [x, y] of a) { const X = Math.round((x - B[0]) * e), Y = Math.round((y - B[1]) * e), u = q[q.length - 1]; if (!u || u[0] !== X || u[1] !== Y) q.push([X, Y]); }
      // Fuera los puntos que caen casi en línea recta
      const z = q.filter((p, j) => { if (!j || j === q.length - 1) return true; const o = q[j - 1], w = q[j + 1]; return Math.abs((p[0] - o[0]) * (w[1] - o[1]) - (p[1] - o[1]) * (w[0] - o[0])) > .5; });
      if (z.length < 3) { s += `M${z[0]}h2v2h-2z`; return; }
      s += "M" + z[0]; let u = z[0]; for (const p of z.slice(1)) { s += `l${p[0] - u[0]},${p[1] - u[1]}`; u = p; } s += "z"; mayor = Math.max(mayor, k);
    });
    if (s) r.push([f.n.replace(/^(Prefectura|Provincia|Estado|Departamento|Región|Condado|Distrito) de(l)? /i, (t, a, l) => (l ? "El " : "")).replace(/^(.+), (Las?|Los|El|A|O|City of|County of)$/, "$2 $1"), s.replace(/,-/g, "-")]);
  }
  const t = JSON.stringify({ b: [+B[0].toFixed(4), +B[1].toFixed(4), +e.toFixed(5)], w: Math.round((B[2] - B[0]) * e), h: Math.round((B[3] - B[1]) * e), ...(MUEVE[cc] && { m: MUEVE[cc] }), ...(corre && { c: 1 }), r });
  writeFileSync(OUT + cc + ".json", t); n++; bytes += t.length;
}
console.log(n, "mapas,", (bytes / 1e6).toFixed(1), "MB");
