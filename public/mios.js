"use strict";
/* Tus ubicaciones: un archivo de un mapa de GeoGuessr («Export Locations JSON») con sitios elegidos a mano donde se ve un tipo de pista.
   Se guardan solo en este móvil (no en el repositorio: son trabajo de los autores de esos mapas) y son lo primero que se pregunta en su tipo.
   Por tipo: [[país, panorámica, lat, lng, rumbo, inclinación, zoom], …] */

let MIOS = {};
async function cargaMios() { MIOS = (await dataGet("mios")) || {}; }
// Pistas que son iguales en dos países: con lo que se ve no se pueden distinguir, así que valen los dos
const GEMELOS = { bolardos: [["CZ", "SK"], ["AT", "SI"]] };
const gemeloDe = (slug, cat) => { const k = BY_SLUG[slug]?.code, par = (GEMELOS[cat] || []).find((p) => p.includes(k)); return par ? slugDe(par.find((x) => x !== k)) : null; };
const slugDe = (code) => COUNTRIES.find((c) => c.code === code)?.slug || null;
// Alaska, Hawái, Azores y Madeira tienen guía propia
const trozoDe = (k, a, o) => (k === "US" ? (a > 51 ? "US-AK" : o < -150 ? "US-HI" : k) : k === "PT" && o < -12 ? (o < -20 ? "PT-AZ" : "PT-MA") : k);
const catMia = (tip) => tip.mio || (tip.main ? tip.cats.find((c) => MIOS[c]) : null) || null;
function sitiosMios(slug, cat) {
  const k = BY_SLUG[slug]?.code, malos = S.sinCalle || {};
  return (MIOS[cat] || []).filter((x) => x[0] === k && !malos["m:" + x[1]]).map(([, p, a, o, h, t, z]) => ({ p, a, o, h, t, z, mio: cat, link: "m:" + p }));
}
const quedanMios = (tip) => { const c = catMia(tip); return !!c && sitiosMios(tip.slug, c).some((r) => !yaVisto(r)); };
// Una pregunta de estas no es de una pista concreta de la guía, sino de «los bolardos de España»
const pistaMia = (slug, id) => { const cat = id.slice(4); return MIOS[cat] ? { id, slug, key: slug + "/" + id, sub: null, text: [], img: null, links: [], tags: [], cats: [cat], main: true, mio: cat } : null; };
const paisesMios = (cat) => [...new Set((MIOS[cat] || []).map((x) => x[0]))].map(slugDe).filter(Boolean);
// Al contestar: cómo son en ese país, según su guía
function guiaMia(slug, cat) {
  const l = allTips(slug, true).filter((t) => t.cats.includes(cat)).sort((a, b) => b.main - a.main), v = l.some((t) => t.main) ? l.filter((t) => t.main) : l;
  if (!v.length) return "";
  return `<p class="small muted seek">Así son en ${esc(countryName(slug))}, según la guía:</p>` + v.slice(0, 3).map((t) => `${t.img ? `<div class="clue small-clue" data-zoom>${imgHTML(t.img)}</div>` : ""}${tipTextHTML(t)}`).join("");
}

// Acepta el archivo tal cual lo da GeoGuessr (se pregunta de qué tipo es) y el ya preparado, que trae tipo y país
async function leeMios(texto, tipo) {
  const d = JSON.parse(texto), listo = d && d.plonk === "sitios", l = listo ? d.sitios : Array.isArray(d) ? d : d && (d.customCoordinates || d.locations);
  if (!Array.isArray(l) || !l.length || l.length > 60000) throw new Error("no es un archivo de ubicaciones");
  const cat = listo ? d.tipo : tipo; if (!CATS.some((c) => c.re && c.id === cat)) throw new Error("falta el tipo");
  if (!listo && !(await mapaListo())) throw new Error("hace falta internet");
  const num = (x, m = 360) => (Number.isFinite(+x) ? +Math.max(-m, Math.min(m, +x)).toFixed(6) : 0), sale = [];
  for (const x of l) {
    const [k0, p, a, o, h, t, z] = listo ? x : [null, x.panoId, x.lat, x.lng, x.heading, x.pitch, x.zoom];
    if (typeof p !== "string" || !/^[\w-]{10,80}$/.test(p) || !Number.isFinite(+a) || !Number.isFinite(+o)) continue;
    let k = k0; if (!listo) { const s = paisDe([+a, +o]); k = s ? codigo(s) : null; }
    if (typeof k !== "string" || !/^[A-Z]{2}(-[A-Z]{2})?$/.test(k)) continue;
    sale.push([trozoDe(k, +a, +o), p, num(a, 90), num(o), Math.round(num(h)), Math.round(num(t, 90)), Math.max(0, Math.min(4, num(z)))]);
  }
  if (!sale.length) throw new Error("no trae panorámicas");
  const antes = new Map((MIOS[cat] || []).map((x) => [x[1], x])), n0 = antes.size; for (const x of sale) antes.set(x[1], x);
  MIOS[cat] = [...antes.values()]; await dataSet("mios", MIOS);
  return { cat, nuevos: antes.size - n0, total: antes.size, paises: paisesMios(cat).length };
}

function miosHTML() {
  const hay = Object.entries(MIOS).filter(([, l]) => l.length);
  return `<h2>Tus ubicaciones</h2>
    <p class="small muted">Sitios elegidos a mano, de un mapa de GeoGuessr tuyo. Salen los primeros al practicar ese tipo. Se quedan solo en este móvil.</p>
    ${hay.map(([c, l]) => `<div class="set"><span>${esc(CATS.find((x) => x.id === c)?.name || c)}: <b>${miles(l.length)}</b> en ${paisesMios(c).length} países</span><button class="btn ghost small" data-quitar="${esc(c)}">Quitar</button></div>`).join("")}
    <label class="set">Si el archivo es de GeoGuessr, es de
      <select id="miotipo">${CATS.filter((c) => c.re).map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join("")}</select></label>
    <button class="btn ghost small" id="mioimp">Cargar un archivo</button><input type="file" id="miofile" accept=".json,application/json" hidden>`;
}
function ataMios() {
  $("#mioimp").onclick = () => $("#miofile").click();
  $("#miofile").onchange = async (e) => {
    const f = e.target.files[0]; e.target.value = ""; if (!f) return;
    try { const r = await leeMios(await f.text(), $("#miotipo").value); toast(`${CATS.find((c) => c.id === r.cat).name}: ${miles(r.total)} sitios de ${r.paises} países`); go("settings"); }
    catch (x) { toast("No se pudo cargar: " + (x instanceof SyntaxError ? "no es un JSON" : x.message)); }
  };
  app.querySelectorAll("[data-quitar]").forEach((b) => (b.onclick = async () => { if (!confirm("¿Quitar estas ubicaciones de este móvil?")) return; delete MIOS[b.dataset.quitar]; await dataSet("mios", MIOS); go("settings"); }));
}
