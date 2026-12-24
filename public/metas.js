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
// La foto de cada tipo, para reconocerlo de un vistazo. Son de Learnable Meta y solo salen con tus mapas cargados
const FOTOS_TIPO = {"bolardos":"847/MleSPE6rFn3cj2t6RqVEp9pbA67nSRcH03lB.avif","postes":"621/ZPO0quvQ3EQGZYTh9PMHK6OAsmxxRaEpM27l.avif","lineas":"863/VCF9N5O9zOfs53OuidllhGUSs68ICDursxAw.avif","senales":"768/NilDhtUxD2NxH7LqbXD5YUJQhvXJZNyDsgaG.avif","matriculas":"611/idlliv4S4oTlO8bqzJzbLYP9Umld5jrY5DCa.avif","idioma":"768/Cvhf9InS6IVxF1ppodTJRs88f6d9a3fAfXv3.avif","naturaleza":"100/Rh8PlAnV2iA9DZrf7PlQDdBjDRJ7XJdnCzez.avif","arquitectura":"1072/z3248j3kCHW8B7wDx7ruHRy2mKfsfX2vrh4q.avif","coche":"8280/1778937316094-OhV.avif","guardarrailes":"611/unsuubWZ41ZdE5RhFnqL6u84E9Yunt4ZKdtf.avif","ciudades":"4649/1761385187742-AuD.avif","rutas":"768/dc24Tnijk3mHDbYmYTPaegml82bShMW4ZiEF.avif","telefonos":"1398/O9j4egS6mh1rB48VVhsWfXF8ZwqOodWM2UVE.avif","escudos":"310/kBb6I9HuqqNurvmNmXs4UI2jHTCxra343LUY.avif","infraestructura":"5940/1768859993075-tOG.avif","vegetacion":"937/1762291576409-s6S.avif","vehiculos":"681/iUC1oE32WwC4cuFq3lG3qKw6lUXuEGCrzuaZ.avif","paradas":"768/vUiysEGn8W2y5ZqlztFLaO8AGaBuyOmDgBiQ.avif","chevrons":"768/9kGAtk2AmQa3FQqJ5miwRJzS967oggMl9KIs.avif","stop":"847/KgczVAMHn25AHkn7wr57QQT75rmFr2H6S8Yi.avif","peatones":"847/oVFgDdGXEkvft5mmYBKW4lo3BC2q70vadOkk.avif"};
const fotoTipo = (id) => (LM && FOTOS_TIPO[id] ? "lm:" + FOTOS_TIPO[id] : null);
// Lo que se practica en la calle, con su foto; lo que se aprende en una tabla o un mapa, en filas
const fichaHTML = (atr, icon, nombre, desc = "", foto = null) => `<button class="ficha" ${atr}><span class="fi">${foto ? imgHTML(foto) : ic(icon)}</span><b>${esc(nombre)}</b>${desc ? `<small>${desc}</small>` : ""}</button>`;
const filaHTML = (atr, icon, nombre, desc = "", val = "") => `<button class="fila" ${atr}>${ic(icon)}<span><b>${esc(nombre)}</b>${desc ? `<small>${desc}</small>` : ""}</span>${val ? `<span class="val">${val}</span>` : ""}</button>`;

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
    const id = "lm:" + m.i, key = slug + "/" + id, c = (m.c || []).filter((x) => x !== "stop" || !/\bbus\b/i.test(m.n || "")), z = LM_ZONA.find((x) => c.includes(x));
    // Fuera los datos que vienen vacíos («Capital City:»). Y si el pie cuenta algo de la pista y no solo de dónde sale, va con el texto
    const pie = m.f && m.f.length > 40 && !/sourc|check|based on|attribut|description|images|meta (and text )?from|research|more info|full info|guide|discord|wikipedia/i.test(m.f) ? [m.f] : [];
    return { id, slug, key, sub: null, text: [...(m.n ? [`**${m.n}**`] : []), ...(m.t || []).filter((x) => !/^-?\s*\*\*[^*]+\*\*\s*:\s*$/.test(x)), ...pie], img: m.g && m.g[0] ? "lm:" + m.g[0] : null, links: ["lm:" + key], tags: [], cats: c,
      main: !(m.z && mapa), lm: m, ...(z ? { sub2: LM_SUB[z] } : {}) };
  }));
}
const tipsLM = (slug) => (LMT[slug] || []).filter((t) => !S.hidden[t.key]);
const buscaLM = (slug, id) => (LMT[slug] || []).find((t) => t.id === id) || null;
// Guía y mapas juntos. Una pista que sale igual en medio mundo no sirve para adivinar el país
// (y los nombres de provincias solo dicen algo dentro de su país)
const sirvePais = (t) => !t.lm || ((t.lm.p || []).length <= 3 && !t.cats.includes("carteles"));
// De qué mapa sale ayuda a saber si es típica: los de «reconoce cada país» lo son; los de un solo país, para expertos
const LM_TIPICO = /identify every country|beginner|roadlines|learnable world|road ?signs|bollards|license plates|chevron/i, LM_MUNDO = /world|europe|asia|africa|america|intermediate|every country|landscapes|all poles|spotlights|bus stop|learnable meta/i, LM_UNO = /mexico|canada|usa|united states|greenland|argentina|germany|region|antarctica|australia|bangladesh|bhutan|russia|spain|philippines|georgia|hungary|indian?\b|kazakhstan|mongolia|japan|vietnam|netherlands|paraguay|brazil|swed|south africa/i;
// Y el propio texto lo dice a veces: «en la zona resaltada», «solo en la región de…»
const LM_ZONAL = /highlighted (area|region|zone|part)|only (be )?(found|seen|used) in (the )?(\w+ )?(region|state|province|area|part)|in the (far )?(north|south|east|west)\w* (part|of|region)/i;
// «Brittany - Architecture», «North - Cactus»: aunque venga en un mapa del mundo, es cosa de una zona
const LM_REGION = /\b(north|south|east|west|central|centre)(ern|east|west)?\b|\b(coast|border|islands?|province|national park|balearic|catalonia|galicia|andalusia|arag[oó]n|castile|alps|alsace|brittany|scotland|bavaria|sicily|sardinia|hokkaido|okinawa|noronha|patagonia|bali|sumatra|kalimantan|sulawesi|kanji|yukon|qu[eé]bec|ontario|skåne|dagestan|siberia|palawan|tasmania|canary|formentera|fuerteventura|gibraltar)\b/i;
const LM_ANCHAS = ["arquitectura", "naturaleza", "senales", "idioma"]; // aquí lo típico de un país son dos cosas
const nombrePista = (t) => ((t.lm ? t.lm.n : "") || t.text?.[0] || t.key).toLowerCase().replace(/[^a-zà-ÿ0-9 ]/g, "").replace(/s\b/g, "").trim();
// 1, lo más básico de ese país en cada tipo (su bolardo, su línea y su poste de siempre); 2, lo demás que se ve por todo el país pero es menos común; 3, lo raro o de una sola región
const NIVEL_PISTAS = new WeakMap();
function nivelesDe(l) {
  const n = new Map(), g = {};
  for (const t of l) {
    const m = LM?.autores?.[t.lm.a]?.[0] || "", bol = t.lm.i === "b", tip = bol || LM_TIPICO.test(m);
    if (!bol && (t.lm.z || LM_UNO.test(m) || LM_ZONAL.test((t.lm.t || []).join(" ")) || LM_REGION.test((t.lm.n || "").split(/ [-–:] |: /)[0]) || /^license plates? [-–:] /i.test(t.lm.n || "") || !(tip || LM_MUNDO.test(m)))) { n.set(t.id, 3); continue; }
    n.set(t.id, 2); if (!sirvePais(t)) continue;
    const c = t.cats[0] || "otros", k = nombrePista(t), G = (g[c] = g[c] || {}), x = (G[k] = G[k] || { n: 0, l: [] }); x.l.push(t.id); x.n += (tip ? 60 : 20) + Math.min(t.lm.k, 40);
  }
  // Cuantos más mapas la traen y más sitios tiene, más común es
  for (const c in g) Object.values(g[c]).sort((a, b) => b.n - a.n).slice(0, LM_ANCHAS.includes(c) ? 2 : 1).forEach((x) => x.l.forEach((id) => n.set(id, 1)));
  return n;
}
function dificultad(t) {
  if (t.lm) { const l = LMT[t.slug]; if (!l) return 2; if (!NIVEL_PISTAS.has(l)) NIVEL_PISTAS.set(l, nivelesDe(l)); return NIVEL_PISTAS.get(l).get(t.id) || 2; }
  // En la guía, lo primero que cuenta de cada tipo es lo básico
  if (!t.main) return 3; const d = DATA[t.slug]; if (!d) return 1;
  if (!NIVEL_PISTAS.has(d)) { const vistas = new Set(), uno = new Set(); for (const x of allTips(t.slug)) { const c = x.cats?.[0] || "otros"; if (x.links.length && !vistas.has(c)) { vistas.add(c); uno.add(x.key); } } NIVEL_PISTAS.set(d, uno); }
  return NIVEL_PISTAS.get(d).has(t.key) ? 1 : 2;
}
const NUM_NIVEL = { facil: 1, medio: 2, dificil: 3 };
// Cada nivel va por su cuenta, salvo que pidas incluir los de antes
const conAnteriores = (level) => level !== "facil" && !!S.settings.anteriores;
const delNivel = (t, level, mas = conAnteriores(level)) => { const d = dificultad(t), n = NUM_NIVEL[level]; return mas ? d <= n : d === n; };
function descNivel(level) {
  if (!LM) return LEVELS[level].desc;
  if (conAnteriores(level)) return level === "medio" ? "Lo menos común, y también lo básico" : "Todo: lo básico, lo menos común y lo raro";
  return LEVELS[level].pista;
}
const nivelHTML = (level) => `<div class="seg">${Object.entries(LEVELS).map(([id, l]) => `<button data-l="${id}" class="${id === level ? "on" : ""}">${l.name}</button>`).join("")}</div>
  <label class="incluye${level === "facil" ? " nada" : ""}"><input type="checkbox" id="anteriores" ${S.settings.anteriores ? "checked" : ""} ${level === "facil" ? "disabled" : ""}><span>Incluir los anteriores</span></label>`;
const ataNivel = (pinta) => {
  app.querySelectorAll("[data-l]").forEach((b) => (b.onclick = () => { S.settings.level = b.dataset.l; save(); pinta(); }));
  $("#anteriores").onchange = (e) => { S.settings.anteriores = e.target.checked; save(); pinta(); };
};

const todasTips = (slug, zonas) => [...allTips(slug, zonas), ...tipsLM(slug).filter((t) => zonas || (t.main && sirvePais(t)))];
const tipsPais = (slug) => [...allTips(slug), ...tipsLM(slug).filter((t) => sirvePais(t) && dificultad(t) < 3)];
// Por turnos entre temas, para que en Indonesia no salgan veinte provincias seguidas
function porTurnos(l, de) {
  const m = new Map(); for (const t of l) { const k = de(t); if (!m.has(k)) m.set(k, []); m.get(k).push(t); }
  const q = shuffle([...m.values()]), out = []; while (q.some((x) => x.length)) for (const x of q) if (x.length) out.push(x.shift()); return out;
}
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

/* ---- La misma pista en la guía y en tus mapas ---- */
// Muchos mapas cuentan lo mismo que Plonkit casi palabra por palabra: se emparejan, y así la pista de la guía gana todos esos sitios y no se enseña dos veces
const PAREJAS = {};
const palabras = (t) => new Set((t.text.join(" ").toLowerCase().replace(/\]\([^)]*\)/g, "]").match(/[a-zà-ÿ]{4,}/g) || []));
function parejas(slug) {
  const n = (LMT[slug] || []).length, d = DATA[slug]; if (!n || !d) return { de: new Map(), usadas: new Set() };
  if (PAREJAS[slug] && PAREJAS[slug].n === n && PAREJAS[slug].d === d) return PAREJAS[slug];
  const guia = d.steps.flatMap((s) => s.tips).filter((t) => t.text.length).map((t) => [slug + "/" + t.id, palabras(t)]).filter(([, w]) => w.size >= 5), de = new Map(), usadas = new Set(), por = new Map();
  guia.forEach(([k, w], i) => w.forEach((x) => { if (!por.has(x)) por.set(x, []); por.get(x).push(i); }));
  for (const t of LMT[slug]) {
    const w = palabras({ text: t.lm.t || [] }); if (w.size < 5) continue;
    const c = new Map(); for (const x of w) { const l = por.get(x); if (l && l.length < 40) for (const i of l) c.set(i, (c.get(i) || 0) + 1); }
    let mejor = -1, nota = 0; for (const [i, k] of c) { const s = k / Math.min(w.size, guia[i][1].size); if (s > nota) { nota = s; mejor = i; } }
    if (nota < .7) continue; usadas.add(t.key); const k = guia[mejor][0], ya = de.get(k); if (!ya || t.lm.k > ya.lm.k) de.set(k, t);
  }
  return (PAREJAS[slug] = { n, d, de, usadas });
}
const parejaLM = (tip) => (tip.lm ? null : parejas(tip.slug).de.get(tip.key) || null);

/* ---- La explicación ---- */
const fotoLM = (g) => (LM_FOTOS.test(g) ? g : /^[\w-]+(?:\/[\w-]+){0,3}\.\w{3,4}$/.test(g) ? "https://learnablemeta.com/images/" + g : "");
const autorHTML = (t) => { const a = t.lm && LM?.autores?.[t.lm.a]; return a ? `<p class="small muted">Del mapa «${esc(a[0])}», de ${esc(a[1].length > 90 ? a[1].slice(0, 80) + "… y más" : a[1])}, en Learnable Meta.${/plonk ?it/i.test(t.lm.f || "") ? " Fuente: Plonk It." : ""}</p>` : ""; };
// De los bolardos sueltos no se sabe más que el país: se enseña cómo son según su guía
function sueltaHTML(t) {
  const l = allTips(t.slug, true).filter((x) => x.cats.includes(t.cats[0])).sort((a, b) => b.main - a.main), v = l.some((x) => x.main) ? l.filter((x) => x.main) : l;
  return v.length ? `<p class="small muted seek">Así son en ${esc(countryName(t.slug))}, según la guía:</p>` + v.slice(0, 3).map((x) => `${x.img ? `<div class="clue small-clue" data-zoom>${imgHTML(x.img)}</div>` : ""}${tipTextHTML(x)}`).join("") : "";
}
const fotosLM = (t, clase = "clue small-clue", de = 0, a = 9) => (t.lm.g || []).slice(de, a).map((g) => `<div class="${clase}" data-zoom>${imgHTML("lm:" + g)}</div>`).join("");
const explicaLM = (t) => (t.lm.i === "b" ? sueltaHTML(t) : `${(t.lm.g || []).length ? `<p class="small muted seek">La pista de este sitio:</p>` : ""}${fotosLM(t)}${catsHTML(t)}${tipTextHTML(t)}${autorHTML(t)}`);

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
  LM = null; LMS.clear(); for (const k of Object.keys(LMT)) { delete LMT[k]; delete PAREJAS[k]; }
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
