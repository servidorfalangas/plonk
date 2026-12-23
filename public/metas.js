"use strict";
/* Tus mapas de Learnable Meta: miles de sitios elegidos a mano donde se ve una pista, con su explicación, su foto y su autor.
   Van en un solo archivo (dev/metas.py) que se carga una vez y se queda en este móvil: no está en el repositorio ni en la web,
   porque los textos, las fotos y los sitios son de los autores de cada mapa.
   Dentro hay una línea por país con sus pistas (m_ES) y otras con sus sitios (s_ES_0, s_ES_1…), que solo se abren cuando hacen falta. */

let LM = null;                 // cabecera: cuántas hay por país y tipo, y los autores
const LMT = {}, LMS = new Map(); // pistas por país (ya preparadas) y los últimos trozos de sitios abiertos
const LM_CLAVE = /^[ms]_[A-Z]{2}(-[A-Z]{2})?(_\d{1,3})?$/;
const LM_FOTOS = /^https:\/\/(?:www\.plonkit\.net|de\.plonkit\.net|images\.squarespace-cdn\.com|ipad\.fas\.usda\.gov)\/[^\s"'<>]+$/;
// Lo que se pregunta sobre el mapa de su país: sabiendo que es Canadá, qué ciudad o qué carretera es
const LM_ZONA = ["ciudades", "rutas", "telefonos", "carteles"], LM_SUB = { telefonos: "codigos-zona", carteles: "nombres", ciudades: "ciudades", rutas: "rutas" };

async function cargaCabecera() { const c = await dataGet("lm/cab"); LM = c && c.plonk === "metas" && c.paises ? c : null; }
// Alaska, Hawái, Azores y Madeira tienen guía propia; los demás códigos largos (IL/PS) van por las dos primeras letras
const claveLM = (code) => { const k = String(code || "").toUpperCase(); return /^(US|PT|UM)-/.test(k) ? k : k.slice(0, 2); };
const slugDe = (code) => COUNTRIES.find((c) => claveLM(c.code) === code)?.slug || null;
const codigoLM = (slug) => { const k = claveLM(BY_SLUG[slug]?.code); return LM && LM.paises[k] ? k : null; };
// Países que tienen mapas pero no guía en Plonkit (Georgia, Bosnia…): entran con una guía vacía, al final de la lista
const SIN_GUIA = { GE: "georgia", BA: "bosnia-and-herzegovina", PY: "paraguay" };
function ponSinGuia() {
  if (!LM) return; let en = null; try { en = new Intl.DisplayNames(["en"], { type: "region" }); } catch {}
  for (const k of Object.keys(LM.paises)) {
    if (!/^[A-Z]{2}$/.test(k) || slugDe(k)) continue;
    const slug = SIN_GUIA[k] || "x-" + k.toLowerCase(), title = (en && en.of(k)) || k; if (BY_SLUG[slug]) continue;
    COUNTRIES.push((BY_SLUG[slug] = { slug, title, code: k, cat: [], solo: true }));
    DATA[slug] = { v: 2, slug, title, code: k, cat: [], steps: [{ index: 0, title: "Identifying", tips: [] }], _t: Date.now() };
  }
}
async function cargaMetas(slug) {
  if (LMT[slug]) return LMT[slug];
  const k = codigoLM(slug); if (!k) return [];
  const l = await dataGet("lm/m_" + k); if (!Array.isArray(l)) return [];
  const mapa = /^[A-Z]{2}$/.test(k);
  return (LMT[slug] = l.map((m) => {
    const id = "lm:" + m.i, key = slug + "/" + id, c = m.c || [], z = LM_ZONA.find((x) => c.includes(x));
    return { id, slug, key, sub: null, text: [...(m.n ? [`**${m.n}**`] : []), ...(m.t || [])], img: m.g && m.g[0] ? "lm:" + m.g[0] : null, links: ["lm:" + key], tags: [], cats: c,
      main: !(m.z && mapa), lm: m, ...(z ? { sub2: LM_SUB[z] } : {}) };
  }));
}
const tipsLM = (slug) => (LMT[slug] || []).filter((t) => !S.hidden[t.key]);
const buscaLM = (slug, id) => (LMT[slug] || []).find((t) => t.id === id) || null;
// Guía y mapas juntos. Una pista que sale igual en medio mundo no sirve para adivinar el país
const sirvePais = (t) => !t.lm || (t.lm.p || []).length <= 3;
const todasTips = (slug, zonas) => [...allTips(slug, zonas), ...tipsLM(slug).filter((t) => zonas || (t.main && sirvePais(t)))];
const tipsPais = (slug) => [...allTips(slug), ...tipsLM(slug).filter(sirvePais)];
// Los otros países donde esa misma pista es igual: con lo que se ve no se pueden distinguir, así que valen
const iguales = (tip) => (tip.lm?.p || []).map(slugDe).filter(Boolean);
const quedanLM = (t) => ((S.lmv || {})[t.key] || 0) < t.lm.k;

async function sitiosLM(tip) {
  const k = codigoLM(tip.slug); if (!k) return [];
  const clave = `lm/s_${k}_${tip.lm.b}`;
  if (!LMS.has(clave)) { LMS.set(clave, dataGet(clave)); while (LMS.size > 8) LMS.delete(LMS.keys().next().value); }
  const d = await LMS.get(clave), malos = S.sinCalle || {}; if (!d) { LMS.delete(clave); return []; }
  return (d[tip.lm.i] || []).filter((x) => !malos["m:" + x[0]]).map(([p, a, o, h, t, z]) => ({ p, a, o, h, t, z, lm: tip.key, link: "m:" + p }));
}
async function sitioLM(tip, vale = () => true) {
  const l = (await sitiosLM(tip)).filter(vale), sin = l.filter((r) => !yaVisto(r));
  if (sin.length) return sin[Math.floor(Math.random() * sin.length)];
  return l.sort((x, y) => ordenVisto(x) - ordenVisto(y))[0] || null;
}
// Las zonas donde se da la pista, para el mapa de su país
const zonasLM = (tip, m) => (tip.lm.q || []).map(([a, o]) => { const [x, y] = toMap(m, a, o); return { lat: a, lng: o, x, y, link: null }; }).filter((s) => s.x >= 0 && s.y >= 0 && s.x <= m.w && s.y <= m.h);
async function sitioZonaLM(tip, m) {
  const r = await sitioLM(tip, (s) => { const [x, y] = toMap(m, s.a, s.o); return x >= 0 && y >= 0 && x <= m.w && y <= m.h; });
  if (!r) return null; const [x, y] = toMap(m, r.a, r.o); return { lat: r.a, lng: r.o, x, y, link: r.link, r };
}

/* ---- La explicación ---- */
const fotoLM = (g) => (LM_FOTOS.test(g) ? g : /^[\w-]+(?:\/[\w-]+){0,3}\.\w{3,4}$/.test(g) ? "https://learnablemeta.com/images/" + g : "");
const autorHTML = (t) => { const a = t.lm && LM?.autores?.[t.lm.a]; return a ? `<p class="small muted">Del mapa «${esc(a[0])}», de ${esc(a[1].length > 90 ? a[1].slice(0, 80) + "… y más" : a[1])}, en Learnable Meta.${t.lm.f ? ` ${esc(t.lm.f)}` : ""}</p>` : ""; };
// De los bolardos sueltos no se sabe más que el país: se enseña cómo son según su guía
function sueltaHTML(t) {
  const l = allTips(t.slug, true).filter((x) => x.cats.includes(t.cats[0])).sort((a, b) => b.main - a.main), v = l.some((x) => x.main) ? l.filter((x) => x.main) : l;
  return v.length ? `<p class="small muted seek">Así son en ${esc(countryName(t.slug))}, según la guía:</p>` + v.slice(0, 3).map((x) => `${x.img ? `<div class="clue small-clue" data-zoom>${imgHTML(x.img)}</div>` : ""}${tipTextHTML(x)}`).join("") : "";
}
const fotosLM = (t, clase = "clue small-clue") => (t.lm.g || []).map((g) => `<div class="${clase}" data-zoom>${imgHTML("lm:" + g)}</div>`).join("");
const explicaLM = (t) => (t.lm.i === "b" ? sueltaHTML(t) : `${(t.lm.g || []).length ? `<p class="small muted seek">Esto es lo que había que ver:</p>` : ""}${fotosLM(t)}${catsHTML(t)}${tipTextHTML(t)}${autorHTML(t)}`);

/* ---- Cargar el archivo ---- */
async function* lineasDe(f) {
  const cab = new Uint8Array(await f.slice(0, 2).arrayBuffer()), gz = cab[0] === 0x1f && cab[1] === 0x8b;
  if (gz && !window.DecompressionStream) throw new Error("hace falta un navegador más nuevo");
  const lee = (gz ? f.stream().pipeThrough(new DecompressionStream("gzip")) : f.stream()).pipeThrough(new TextDecoderStream()).getReader();
  let resto = [];
  for (;;) {
    const { done, value } = await lee.read(); if (done) break;
    const t = value.split("\n"); resto.push(t[0]);
    for (let i = 1; i < t.length; i++) { const x = resto.join(""); resto = [t[i]]; if (x) yield x; }
  }
  const x = resto.join(""); if (x) yield x;
}
async function borraMetas() {
  LM = null; LMS.clear(); for (const k of Object.keys(LMT)) delete LMT[k];
  const c = await caches.open(DATA_CACHE); await c.delete("/__data/lm/cab"); await c.delete("/__data/mios");
  for (const r of await c.keys()) if (new URL(r.url).pathname.startsWith("/__data/lm/")) await c.delete(r);
}
async function leeMetas(f, alAvanzar) {
  let cab = null, n = 0, total = 1;
  for await (const x of lineasDe(f)) {
    let d; try { d = JSON.parse(x); } catch { throw new Error("no es el archivo de los mapas"); }
    if (!cab) {
      if (d.plonk !== "metas" || d.v !== 1 || !d.paises) throw new Error("no es el archivo de los mapas");
      cab = d; total = Math.max(1, Object.keys(d.paises).length * 2.3); await borraMetas(); continue;
    }
    if (!LM_CLAVE.test(d.k)) continue;
    // Sin pasar por dataSet: si no cabe, hay que enterarse
    await (await caches.open(DATA_CACHE)).put("/__data/lm/" + d.k, new Response(JSON.stringify(d.d), { headers: { "content-type": "application/json" } }));
    if (alAvanzar && ++n % 10 === 0) alAvanzar(Math.min(99, Math.round((n / total) * 100)));
  }
  if (!cab) throw new Error("está vacío");
  // La cabecera, lo último: si se corta a medias, es como si no hubiera nada
  await (await caches.open(DATA_CACHE)).put("/__data/lm/cab", new Response(JSON.stringify(cab), { headers: { "content-type": "application/json" } }));
  LM = cab; ponSinGuia(); for (const s of Object.keys(DATA)) await cargaMetas(s);
  return cab;
}
const resumenLM = () => `${miles(LM.sitios)} sitios y ${miles(LM.metas)} pistas de ${Object.keys(LM.paises).length} países`;
function metasHTML(corto) {
  if (corto && LM) return "";
  return `${corto ? `<div class="panel"><b>Carga tus mapas</b><p class="small muted">Miles de sitios elegidos a mano, con su explicación. Es un solo archivo y solo hace falta una vez.</p>` : `<h2>Tus mapas</h2><p class="small muted">${LM ? `Tienes ${resumenLM()}. Se quedan solo en este móvil.` : "Aún no has cargado el archivo con tus mapas. Solo hace falta una vez, y se queda en este móvil."}</p><div class="row">`}
    <button class="btn ${corto ? "" : "ghost"} small" id="lmimp">${LM ? "Cargar otro archivo" : "Cargar el archivo"}</button>${LM ? `<button class="btn ghost small" id="lmquita">Quitar</button>` : ""}<input type="file" id="lmfile" hidden></div>`;
}
function ataMetas(vuelve) {
  if (!$("#lmimp")) return;
  $("#lmimp").onclick = () => $("#lmfile").click();
  $("#lmfile").onchange = async (e) => {
    const f = e.target.files[0]; if (!f || starting || session) return; starting = true;
    loadingScreen("Guardando tus mapas…");
    try { await leeMetas(f, (p) => loadingScreen(`Guardando tus mapas… ${p} %`)); toast("Listo: " + resumenLM()); }
    catch (x) { await cargaCabecera(); toast("No se pudo cargar: " + (x.name === "QuotaExceededError" ? "no hay espacio en el móvil" : x instanceof TypeError ? "no se puede leer ese archivo" : x.message)); }
    finally { starting = false; }
    go(vuelve);
  };
  if ($("#lmquita")) $("#lmquita").onclick = async () => { if (!confirm("¿Quitar tus mapas de este móvil? Tu progreso se queda.")) return; await borraMetas(); toast("Quitados"); go(vuelve); };
}
