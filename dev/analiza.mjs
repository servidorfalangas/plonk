// Lee los archivos «plonk-datos-….json» que guarda la app y dice qué falla: node dev/analiza.mjs archivo.json [otro.json]
import { readFileSync } from "node:fs";
const D = process.argv.slice(2).map((f) => JSON.parse(readFileSync(f, "utf8"))); if (!D.length || D.some((d) => !d.plonk)) { console.error("Hace falta un archivo de datos de Plonk"); process.exit(1); }
const pc = (a, b) => (b ? Math.round((a / b) * 100) + " %" : "–"), med = (l) => (l.length ? [...l].sort((a, b) => a - b)[l.length >> 1] : "–"), titulo = (t) => console.log("\n== " + t);
const grupo = (l, de) => { const m = new Map(); for (const x of l) { const k = de(x); if (!m.has(k)) m.set(k, []); m.get(k).push(x); } return [...m]; };
for (const d of D) {
  const hechas = Object.entries(d.curso || {}).map(([s, c]) => `${s} ${Object.keys(c.h || {}).length}${c.t ? "/" + c.t : ""}`), c = Object.entries(d.cards || {}), ahora = Date.parse(d.hecho);
  titulo(`${d.aparato}, v${d.version}, ${d.hecho.slice(0, 16)}`); console.log(`respuestas ${d.diario.filter((x) => x[1] === "p").length} | tarjetas ${c.length} (región ${c.filter(([k]) => k.endsWith("|z")).length}), pendientes ${c.filter(([, x]) => x.due <= ahora).length}, con fallos ${c.filter(([, x]) => x.lapses).length} | días jugados ${Object.keys(d.dias || {}).length} | mapas ${d.mapas ? "sí" : "no"}`);
  console.log("cursos:", hechas.join(", ") || "ninguno"); for (const [s, x] of Object.entries(d.curso || {})) console.log("  " + s + ":", Object.entries(x.h || {}).map(([id, p]) => `${id} ${p}%`).join(" · "));
  const peor = c.filter(([, x]) => x.lapses).sort((a, b) => b[1].lapses - a[1].lapses).slice(0, 12); if (peor.length) console.log("se le resisten:", peor.map(([k, x]) => `${k} ×${x.lapses}`).join(", "));
  const conf = Object.entries(d.confusion || {}).flatMap(([a, m]) => Object.entries(m).map(([b, n]) => [a, b, n])).sort((a, b) => b[2] - a[2]).slice(0, 10); if (conf.length) console.log("países que confunde:", conf.map(([a, b, n]) => `${a}→${b} ×${n}`).join(", "));
  if (Object.keys(d.lios || {}).length) console.log("pistas que confunde:", Object.entries(d.lios).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([k, n]) => `${k} ×${n}`).join(", "));
}
const T = D.flatMap((d) => d.diario).sort((a, b) => a[0] - b[0]), P = T.filter((x) => x[1] === "p").map(([t, , key, q, modo, bien, seg, vuelta, otra, pano, lec, ivl, lee]) => ({ t, key, q, modo, bien, seg, vuelta, otra, pano, lec, ivl, lee })), uno = P.filter((x) => !x.vuelta);
const tabla = (l, de, min = 1) => { for (const [k, g] of grupo(l, de).sort((a, b) => b[1].length - a[1].length)) if (g.length >= min) console.log(`  ${String(k).padEnd(34)} ${String(g.length).padStart(4)}  aciertos ${pc(g.filter((x) => x.bien).length, g.length).padStart(5)}  ${med(g.map((x) => x.seg).filter((x) => x != null))} s, lee ${med(g.map((x) => x.lee).filter((x) => x !== "" && x != null))} s`); };
if (uno.length) {
  titulo("Por tipo de pregunta (a la primera)"); tabla(uno, (x) => `${x.modo} ${x.q}`);
  titulo("Por lección"); tabla(uno.filter((x) => x.lec), (x) => x.lec);
  titulo("Repaso: ¿se acuerda pasados los días?"); tabla(uno.filter((x) => x.modo === "daily" && x.ivl !== ""), (x) => (x.ivl <= 1 ? "1 día" : x.ivl <= 4 ? "2-4 días" : x.ivl <= 10 ? "5-10 días" : "más de 10 días"));
  titulo("Aciertos al azar serían 50 % en «esono» y parejas. Respuestas en menos de 2 s:"); console.log("  " + P.filter((x) => x.seg != null && x.seg < 2).length);
  titulo("Pistas que más falla"); for (const [k, g] of grupo(P, (x) => x.key).map(([k, g]) => [k, g, g.filter((x) => !x.bien).length]).filter((x) => x[2] > 1).sort((a, b) => b[2] - a[2]).slice(0, 15)) console.log(`  ${k}: ${g.filter((x) => !x.bien).length} de ${g.length}${g.some((x) => x.otra) ? " · con " + [...new Set(g.map((x) => x.otra).filter(Boolean))].slice(0, 4).join(", ") : ""}`);
}
const F = T.filter((x) => x[1] === "f"); if (F.length) { titulo("Fichas"); console.log(`  ${F.length}, ${med(F.map((x) => x[3]).filter((x) => x != null))} s cada una; en menos de 2 s: ${F.filter((x) => x[3] != null && x[3] < 2).length}`); }
for (const [k, n] of [["m", "Avisos: algo está mal"], ["n", "«¿No se ve? Otro sitio»"], ["o", "Tarjetas ocultas"], ["e", "Errores de la app"], ["v", "Volvió a mirar la calle"], ["s", "Sesiones (modo, cuál, aciertos, fallos, a medias)"], ["j", "Partidas (pista, nivel, país, km, puntos, segundos)"]]) { const l = T.filter((x) => x[1] === k); if (l.length) { titulo(`${n}: ${l.length}`); for (const x of l.slice(k === "s" || k === "j" ? -25 : -60)) console.log("  " + new Date(x[0] * 1000).toISOString().slice(5, 16) + "  " + x.slice(2).join("  ")); } }
