"use strict";
/* Plonk Tarjetas — app personal de repaso de pistas de GeoGuessr.
   Contenido de Plonk It (plonkit.net), licencia CC BY-NC-SA 4.0.
   Panorámicas © Google Street View. */

const DAY = 86400000;
const STORE_KEY = "plonk_state_v1";
const RES_KEY = "plonk_res_v4";
const TR_VER = "4";
const DATA_CACHE = "plonk-data-v1";
const EASY_ORDER = [
  "spain", "united-states", "japan", "brazil", "russia", "united-kingdom", "france",
  "germany", "italy", "australia", "canada", "mexico", "south-africa", "india",
  "thailand", "poland", "argentina", "indonesia", "turkey", "netherlands", "sweden",
  "norway", "finland", "portugal", "south-korea", "new-zealand", "chile", "colombia",
  "peru", "philippines", "malaysia", "kenya", "greece", "romania", "ukraine",
  "ireland", "belgium", "austria", "switzerland", "denmark", "czechia", "hungary",
  "slovakia", "croatia", "slovenia", "serbia", "bulgaria", "lithuania", "latvia",
  "estonia", "israel-west-bank", "taiwan", "bangladesh", "sri-lanka", "cambodia",
  "vietnam", "mongolia", "kazakhstan", "ecuador", "bolivia", "uruguay", "guatemala",
  "dominican-republic", "botswana", "ghana", "nigeria", "senegal", "uganda", "tunisia",
  "united-arab-emirates", "jordan",
];
// Territorios que forman parte de otro país (no deben salir como opción "trampa")
const FAMILY = { UM: "US", GU: "US", PR: "US", VI: "US", MP: "US", AS: "US", RE: "FR", MQ: "FR", PM: "FR",
  CX: "AU", CC: "AU", FO: "DK", GL: "DK", GI: "GB", IM: "GB", JE: "GB", BM: "GB", FK: "GB", PN: "GB", GS: "GB", IO: "GB",
  CW: "NL", SJ: "NO" };
function family(slug) { const c = (BY_SLUG[slug]?.code || "").slice(0, 2).toUpperCase(); return FAMILY[c] || c; }
const START_UNLOCKED = 3;
const UNLOCK_THRESHOLD = 0.8;
const LEVELS = {
  facil: { name: "Fácil", desc: "Los 25 países que más salen", pista: "Lo más básico de todos los países", count: 25 },
  medio: { name: "Medio", desc: "Los 70 países más comunes", pista: "Lo menos común de todos los países", count: 70 },
  dificil: { name: "Difícil", desc: "Todos los países de Plonkit", pista: "Lo muy raro y lo que solo sale en una región", count: Infinity },
};
const CATS = [
  { id: "mezcla", name: "Todo mezclado", icon: ic("mezcla") },
  { id: "ubicacion", name: "Ubicación aleatoria", icon: ic("ubicacion") },
  { id: "bolardos", name: "Bolardos", icon: ic("bolardos"), tags: ["bollard"], re: /bollard/i },
  { id: "postes", name: "Postes", icon: ic("postes"), tags: ["pole"], re: /\bpoles?\b|utility pole|electricity|power ?lines?/i },
  { id: "lineas", name: "Líneas de carretera", icon: ic("lineas"), tags: ["roadline"], re: /road ?lines?|cent(re|er) ?lines?|outer ?lines?|edge ?lines?|dashed|road ?markings?/i },
  { id: "senales", name: "Señales", icon: ic("senales"), tags: ["chevron/sign"], re: /\bsigns?\b|chevrons?|sign ?posts?|signage/i },
  { id: "matriculas", name: "Matrículas", icon: ic("matriculas"), tags: ["license plates"], re: /licen[cs]e ?plates?|number ?plates?|^(?!.*\b(poles?|bollards?|markers?|posts?|signs?|house|street|gas)\b).*\b(front|rear|yellow|white|blue|red|black|green|long|short|cars?|vehicles?)\b.*\bplates?\b/i },
  { id: "idioma", name: "Idioma y escritura", icon: ic("idioma"), tags: ["language"], re: /language|alphabet|\bscript\b|word for|diacritic|spelling|characters|letters?\b/i },
  { id: "naturaleza", name: "Naturaleza y paisaje", icon: ic("naturaleza"), tags: ["vegetation", "landscape"], re: /vegetation|\bsoil\b|\btrees?\b|\bpalms?\b|landscape|mountains?|desert|forest|grass|terrain|climate|\bhills?\b/i },
  { id: "arquitectura", name: "Arquitectura", icon: ic("arquitectura"), tags: ["architecture"], re: /\bhouses?\b|buildings?|\broofs?\b|architecture|\bwalls?\b|fences?/i },
  { id: "coche", name: "Coche y cámara", icon: ic("coche"), tags: [], re: /google car|\bcamera\b|\bgen ?[1-4]\b|generation [1-4]|antenna|snorkel|\bblur|follow car|trekker|roof ?rack|car meta/i },
  { id: "guardarrailes", name: "Guardarraíles", icon: ic("guardarrailes"), tags: ["guardrail"], re: /guard ?rails?/i },
  // Los que solo tienen tus mapas
  ...[["ciudades", "Cosas típicas de ciudades"], ["rutas", "Carreteras concretas"], ["carteles", "Nombres de sitios"], ["telefonos", "Prefijos de teléfono"], ["escudos", "Números de carretera"], ["infraestructura", "Infraestructura"],
    ["vegetacion", "Vegetación y cultivos"], ["vehiculos", "Vehículos"], ["paradas", "Paradas de bus"], ["chevrons", "Chevrones"], ["stop", "Señales de stop"], ["peatones", "Pasos de peatones"]].map(([id, name]) => ({ id, name, icon: ic(id), lm: true })),
];
const NAME_OVERRIDES = {
  "US-AK": "Alaska", "US-HI": "Hawái", "UM-MQ": "Islas menores de EE. UU.",
  "PT-AZ": "Azores", "PT-MA": "Madeira",
};

// fetch con límite de tiempo: con mala cobertura una petición puede quedarse colgada minutos
function pide(url, ms = 12000, opts = {}) {
  const ac = new AbortController();
  const t = setTimeout(() => ac.abort(), ms);
  return fetch(url, { ...opts, signal: ac.signal }).finally(() => clearTimeout(t));
}
const $ = (s, el = document) => el.querySelector(s);
const app = $("#app");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const esNames = (() => { try { return new Intl.DisplayNames(["es"], { type: "region" }); } catch { return null; } })();

/* ---------------- Estado ---------------- */

function today() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
function defaultState() {
  return {
    v: 1, unlocked: [], cards: {}, introduced: {}, learned: {}, confusion: {}, hidden: {}, dias: {}, records: {},
    day: today(), newToday: 0, curso: {}, settings: { newPerDay: 0, level: "facil", original: false }, history: [],
  };
}
function loadState() {
  try {
    const s = JSON.parse(localStorage.getItem(STORE_KEY));
    if (s && s.v === 1) {
      const st = Object.assign(defaultState(), s);
      st.settings = Object.assign(defaultState().settings, s.settings || {});
      delete st.res; delete st.res2;
      if (!s.curso) st.settings.newPerDay = 0; // desde los cursos, el repaso es de lo aprendido: las pistas nuevas salen en las lecciones
      return st;
    }
  } catch {}
  return defaultState();
}
let S = loadState();
function save() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(S)); }
  catch (e) { toast("No se pudo guardar el progreso (almacenamiento lleno)"); }
  apuntaCambio();
}
function rollDay() {
  if (S.day !== today()) { S.day = today(); S.newToday = 0; save(); }
}

// Resoluciones de enlaces de Google Maps → panorámica (o false si no tiene)
let RES = {};
try { RES = JSON.parse(localStorage.getItem(RES_KEY)) || {}; } catch {}
let resSaveT;
function saveRes() {
  clearTimeout(resSaveT);
  resSaveT = setTimeout(() => {
    const keys = Object.keys(RES);
    if (keys.length > 6000) for (const k of keys.slice(0, keys.length - 5000)) delete RES[k];
    try { localStorage.setItem(RES_KEY, JSON.stringify(RES)); } catch { RES = {}; }
  }, 500);
}

/* ---------------- Almacén de datos (Cache API) ---------------- */

async function dataGet(key) {
  try {
    const c = await caches.open(DATA_CACHE);
    const r = await c.match("/__data/" + key);
    return r ? await r.json() : null;
  } catch { return null; }
}
async function dataSet(key, val) {
  try {
    const c = await caches.open(DATA_CACHE);
    await c.put("/__data/" + key, new Response(JSON.stringify(val), { headers: { "content-type": "application/json" } }));
  } catch {}
}

/* ---------------- Datos de Plonkit ---------------- */

let COUNTRIES = [];
const BY_SLUG = {};
const DATA = {};

// Cola para no saturar a Plonkit (si nos pasamos devuelve 429)
let plonkChain = Promise.resolve();
let lastPlonk = 0;
let userWaiting = 0;
let plonkCooldown = 0;
function plonkPage(path) {
  const run = async () => {
    for (let attempt = 0; attempt < 4; attempt++) {
      const wait = 900 - (Date.now() - lastPlonk);
      if (wait > 0) await sleep(wait);
      lastPlonk = Date.now();
      const r = await pide("/pk" + path, 20000);
      if (r.status === 429) {
        plonkCooldown = Date.now() + 60000;
        if (attempt >= 1) break;
        await sleep(5000); continue;
      }
      if (!r.ok) throw new Error(`Plonkit respondió ${r.status}`);
      const html = await r.text();
      const m = html.match(/<script id="__PRELOADED_DATA__" type="application\/json">([\s\S]*?)<\/script>/);
      if (!m) throw new Error("Plonkit no devolvió datos (" + path + ")");
      return JSON.parse(m[1]);
    }
    throw new Error("Plonkit está limitando las peticiones, prueba en un rato");
  };
  const p = plonkChain.then(run, run);
  plonkChain = p.catch(() => {});
  return p;
}

const MAPS_LINK = /https?:\/\/(?:goo\.gl\/maps|maps\.app\.goo\.gl|(?:www\.)?google\.[a-z.]+\/maps)[^\s)\]]*/g;

function classify(tip) {
  // Primero las etiquetas de Plonkit; si no hay, el subtítulo y la primera frase
  const byTag = CATS.filter((c) => (c.tags || []).some((t) => (tip.tags || []).includes(t))).map((c) => c.id);
  if (byTag.length) return byTag;
  const first = String(tip.text[0] || "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").split(/(?<=[.!?])\s/)[0];
  const text = (tip.sub || "") + " " + first;
  return CATS.filter((c) => c.re && c.re.test(text)).map((c) => c.id);
}

// Nombres (inglés y español) de los demás países para no usar enlaces de contraejemplos.
// Una sola expresión para todos (antes se creaban ~260 por cada país cargado).
const normName = (x) => x.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
let namesRe = null, namesFor = null;
function otherCountryMatcher(slug) {
  if (namesFor !== COUNTRIES) {
    const all = new Set(COUNTRIES.flatMap((c) => [normName(c.title), normName(countryName(c.slug))]).filter(Boolean));
    // Los más largos primero: "guinea-bissau" antes que "guinea"
    const alt = [...all].sort((a, b) => b.length - a.length).map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");
    namesRe = alt ? new RegExp(`(?<![a-z])(?:${alt})(?![a-z])`, "g") : null;
    namesFor = COUNTRIES;
  }
  const own = new Set([normName(BY_SLUG[slug]?.title || ""), normName(countryName(slug))]);
  return (anchor) => {
    const a = normName(anchor).trim();
    if (!namesRe || !a || /,/.test(a)) return false; // "Jordan, Utah", "Peru, Illinois"…
    return (a.match(namesRe) || []).some((n) => !own.has(n));
  };
}

// Mapas e infografías de la guía (códigos de zona, banderas, relieve…): sirven para leer, no para preguntar
const GRAFICO = /(?<![a-z])maps?(?![a-z])|infographic|darkmode|(?<![a-z])topo|locator|area.?codes?|(?:road|phone|telephone|post|cep).?codes|acronym|flags(?![a-z])|population|elevation/i;
const ES_MAPA = /\b(?:this|the|a|an|on|following) (?:[\w-]+ ){0,3}maps?\b|divided into|(?:regions|provinces|prefectures|states) of\b/i;

// Recalcula enlaces útiles y categorías de cada pista (vale para datos viejos y nuevos)
const ENLACE = /\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g;
// «La mayoría de países usa esta otra», «no lo confundas con…»: el enlace enseña justo lo que no es
const CONTRA = /\b(unlike|whereas|most (other )?countries|other countries|elsewhere|not to be confused|(do not|don.?t) (confuse|mix)|mix(ed)? (it |them )?up|similar\b[^.]{0,60}\b(can|may) (also )?be (seen|found)|look(s)? (very |extremely )?similar to)\b/i;
// La frase de una línea donde está un enlace
function fraseDe(L, url) {
  const partes = []; let x = L.replace(ENLACE, (m) => `\u0001${partes.push(m) - 1}\u0002`);
  const vuelve = (s) => s.replace(/\u0001(\d+)\u0002/g, (_, i) => partes[+i]);
  return vuelve(x.split(/(?<=[.!?:])\s+/).find((s) => vuelve(s).includes(url)) || x);
}
// Una pista puede contar varias cosas («con antena», «sin antena»), cada una con su enlace: cuál es la de este
function varianteDe(tip, link) {
  if (!tip || tip.lm || !link || tip.links.length < 2) return null;
  const lineas = tip.text.flatMap((x) => String(x).split("\n"));
  for (const L of lineas) {
    if (!L.includes("(" + link + ")")) continue;
    const punto = /^\s*[-•*]\s+/.test(L), f = punto ? L.replace(/^\s*[-•*]\s+/, "") : fraseDe(L, link), ls = [...f.matchAll(ENLACE)], a = ls.find((m) => m[2] === link); if (!a) return null;
    const ancla = a[1].replace(/\*\*/g, "").trim(); if (ls.length === 1 && f.length < 260) return f.trim();
    return /^(here|here too|this|these|that|see|several|some|\d+|examples?|link)$/i.test(ancla) ? null : ancla[0].toUpperCase() + ancla.slice(1);
  }
  return null;
}
// Lo que se ve justo en esta calle, cuando la pista cuenta más de una cosa
function varianteHTML(tip, loc) {
  const v = loc && varianteDe(tip, loc.link); if (!v) return "";
  return `<div class="esta"><b>En esta calle</b>${tipTextHTML({ key: tip.key + "~" + tip.links.indexOf(loc.link), text: [v] })}</div>`;
}
function enrich(d) {
  const isOther = otherCountryMatcher(d.slug);
  const main = d.steps.length ? idStep(d) : null;
  for (const st of d.steps) for (const t of st.tips) {
    const all = t.text.join("\n");
    const imageLinks = (t.links || []).filter((l) => !all.includes(l));
    if (t.imageLink !== undefined) { imageLinks.length = 0; if (t.imageLink && /^https?:/.test(t.imageLink) && t.imageLink.match(MAPS_LINK)) imageLinks.push(t.imageLink); }
    const good = [...imageLinks];
    for (const L of t.text.flatMap((x) => String(x).split("\n"))) {
      if (/^\s*(\*\*)?\s*(note|nota|however|in contrast)\b/i.test(L)) continue; // contraejemplos
      for (const m of L.matchAll(ENLACE)) {
        const [, anchor, url] = m;
        if (!url.match(MAPS_LINK) || isOther(anchor) || good.includes(url)) continue;
        const f = fraseDe(L, url).replace(/^\s*[-•*]\s+/, ""); if (CONTRA.test(f) || isOther(f.replace(ENLACE, "$1").replace(/\*\*/g, "").slice(0, 24))) continue; // «Switzerland car coverage is always [low-cam]»
        good.push(url);
      }
    }
    t.links = good;
    t.cats = classify(t);
    // main: vale para reconocer el país. Lo demás es de una región o un sitio concreto
    t.main = st === main;
    t.graf = GRAFICO.test(String(t.img || "").split("/").pop()) || (!good.length && ES_MAPA.test(String(t.text[0] || "")));
    t.info = !t.cats.length && !good.length; // pistas informativas (mapas, explicaciones): fuera de las tarjetas
  }
  return d;
}

async function fetchCountries() {
  const d = await plonkPage("/guide");
  return d.data
    .filter((c) => c.code && !c.code.startsWith("XX") && (c.cat || []).length)
    .map((c) => ({ slug: c.slug, title: c.title, code: c.code, cat: c.cat }));
}
async function fetchCountry(slug) {
  const d = (await plonkPage("/" + slug)).data.public;
  const steps = [];
  (d.steps || []).forEach((s, si) => {
    if (s.kind !== "tip") return;
    let sub = null;
    const tips = [];
    for (const it of s.items || []) {
      if (it.kind === "subsection") sub = it.title;
      if (it.kind !== "tip") continue;
      const text = it.data?.text || [];
      const imageLink = it.data?.image?.imageLink || null;
      tips.push({ id: it.id, sub, text, img: it.data?.image?.imageUrl || null, imageLink, links: [], tags: it.tags || [] });
    }
    steps.push({ index: si, title: s.title, tips });
  });
  return enrich({ v: 2, slug: d.slug, title: d.title, code: d.code, cat: d.cat, updatedAt: d.updatedAt, steps });
}

async function loadCountries() {
  const c = await dataGet("countries");
  const fresh = async () => { const d = await fetchCountries(); if (!d.length) throw new Error("lista vacía"); await dataSet("countries", { t: Date.now(), d }); return d; };
  if (c && c.d && c.d.length) {
    // Se arranca siempre con la lista guardada; si es vieja, se renueva por detrás para la próxima vez
    COUNTRIES = c.d;
    if (Date.now() - c.t > 14 * DAY && navigator.onLine) setTimeout(() => fresh().catch(() => {}), 6000);
  } else COUNTRIES = await fresh();
  for (const x of COUNTRIES) BY_SLUG[x.slug] = x;
}

// Solo de la caché local (rápido, sin red)
async function loadCountryLocal(slug) {
  await cargaMetas(slug);
  if (DATA[slug]) return DATA[slug];
  const c = await dataGet("c_" + slug);
  if (c && c.d && c.d.v === 2) { DATA[slug] = enrich(c.d); DATA[slug]._t = c.t; return c.d; }
  return null;
}
const refreshing = new Set();
const downloading = {};
async function loadCountry(slug) {
  const local = await loadCountryLocal(slug);
  if (local) {
    // Lo guardado vale siempre al momento; si tiene más de 30 días se renueva por detrás y se usa la próxima vez
    if (Date.now() - (local._t || 0) > 30 * DAY && navigator.onLine && !refreshing.has(slug)) {
      refreshing.add(slug);
      setTimeout(() => downloadCountry(slug).catch(() => {}), 3000);
    }
    return local;
  }
  userWaiting++;
  try {
    // Si ya se está descargando (p. ej. por detrás), se espera a esa misma descarga
    downloading[slug] = downloading[slug] || downloadCountry(slug).finally(() => delete downloading[slug]);
    return (DATA[slug] = await downloading[slug]);
  }
  finally { userWaiting--; }
}
async function downloadCountry(slug) {
  let d = null;
  // 1) Caché compartida en Netlify (rápida, sin límites)
  try {
    const r = await pide("/api/c/" + slug, 8000);
    if (r.ok) { d = await r.json(); if (d.v !== 2 || Date.now() - (d._t || 0) > 30 * DAY) d = null; else enrich(d); }
  } catch {}
  // 2) Directamente de Plonkit, y se guarda en la caché compartida
  if (!d) {
    d = await fetchCountry(slug);
    fetch("/api/c/" + slug, { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify(d) }).catch(() => {});
  }
  d._t = d._t || Date.now();
  await dataSet("c_" + slug, { t: Date.now(), d });
  return d;
}
async function loadMany(slugs, onProgress) {
  let i = 0, next = 0;
  const worker = async () => {
    while (next < slugs.length) {
      const s = slugs[next++];
      try { await loadCountry(s); } catch {}
      onProgress && onProgress(++i, slugs.length);
    }
  };
  await Promise.all(Array.from({ length: 6 }, worker));
}

// Descarga en segundo plano de los países que falten
let prefetching = false;
async function prefetchAll() {
  if (prefetching || !navigator.onLine) return;
  prefetching = true;
  try {
    for (const s of unlockOrder()) {
      if (await loadCountryLocal(s)) continue;
      while (userWaiting || session || Date.now() < plonkCooldown) await sleep(3000);
      try { await loadCountry(s); } catch { await sleep(20000); }
      await sleep(800);
    }
  } finally { prefetching = false; }
}

function countryName(slug) {
  const c = BY_SLUG[slug];
  if (!c) return slug;
  if (NAME_OVERRIDES[c.code]) return NAME_OVERRIDES[c.code];
  if (esNames && /^[A-Z]{2}$/.test(c.code)) {
    try { const n = esNames.of(c.code); if (n && n !== c.code) return n; } catch {}
  }
  return c.title;
}
function flag(slug) {
  const code = (BY_SLUG[slug]?.code || "").slice(0, 2).toLowerCase();
  return /^[a-z]{2}$/.test(code) ? `<img class="fl" src="/banderas/${code}.svg" alt="" loading="lazy">` : "";
}
function unlockOrder() {
  const slugs = COUNTRIES.map((c) => c.slug);
  const easy = EASY_ORDER.filter((s) => BY_SLUG[s]);
  return [...easy, ...slugs.filter((s) => !easy.includes(s))];
}
function levelCountries(level) {
  return unlockOrder().slice(0, LM || LEVELS[level].count === Infinity ? undefined : LEVELS[level].count);
}

function idStep(d) { return d.steps.find((s) => /^identif/i.test(s.title)) || d.steps[0]; }
function withMeta(t, slug) { return { ...t, slug, key: slug + "/" + t.id }; }
// Mazo diario: el bloque "Identifying X" de cada país
function deckTips(slug) {
  const d = DATA[slug];
  if (!d || !d.steps.length) return [];
  return idStep(d).tips.filter((t) => (t.img || t.links.length) && !t.info && !t.graf && !S.hidden[slug + "/" + t.id]).map((t) => withMeta(t, slug));
}
function allTips(slug, extraSteps) {
  const d = DATA[slug];
  if (!d) return [];
  const steps = extraSteps ? d.steps : [idStep(d)];
  return steps.flatMap((s) => s.tips.filter((t) => (t.img || t.links.length) && !t.info && !t.graf && !S.hidden[slug + "/" + t.id]).map((t) => withMeta(t, slug)));
}
function findTip(key) {
  const [slug, id] = key.split("/");
  if (id && id.startsWith("lm:")) return buscaLM(slug, id);
  const d = DATA[slug];
  if (!d) return null;
  const [base, n] = (id || "").split("~");
  for (const s of d.steps) { const t = s.tips.find((x) => x.id === base); if (!t) continue; const y = withMeta(t, slug); return n === undefined ? y : { ...y, key, text: [varianteDe(y, y.links[+n]) || ""] }; }
  return null;
}

/* ---------------- Imágenes y Street View ---------------- */

function imgHTML(path, alt = "") {
  if (path && path.startsWith("lm:")) { const u = fotoLM(path.slice(3)); return u ? `<img src="${esc(u)}" alt="${esc(alt)}" loading="lazy" referrerpolicy="no-referrer">` : ""; }
  if (!path || !/^\/images\/[\w\-./%() ]+$/.test(path)) return "";
  const clean = path.replace(/^\/images\//, "").split("/").map(encodeURIComponent).join("/");
  return `<img src="/pimg/${esc(clean)}" data-fb="https://www.plonkit.net/images/resize/600/80/${esc(clean)}" alt="${esc(alt)}" loading="lazy">`;
}
// Si el proxy de imágenes falla, se intenta directamente en Plonkit
document.addEventListener("error", (e) => {
  const i = e.target;
  if (i && i.tagName === "IMG" && i.dataset.fb && !i.dataset.f) { i.dataset.f = 1; i.src = i.dataset.fb; }
}, true);

function parseMaps(u) {
  try {
    const p = new URL(u);
    if (p.hostname.startsWith("consent.") && p.searchParams.get("continue")) u = p.searchParams.get("continue");
  } catch {}
  try {
    const q = new URL(u).searchParams;
    if (q.get("pano")) {
      const vp = (q.get("viewpoint") || "").split(",");
      return { pano: q.get("pano"), lat: +vp[0] || 0, lng: +vp[1] || 0, heading: +q.get("heading") || 0, pitch: +q.get("pitch") || 0, fov: +q.get("fov") || 75 };
    }
  } catch {}
  const pano = u.match(/!1s([A-Za-z0-9_\-]{10,})!2e0/);
  const at = u.match(/@(-?\d+\.\d+),(-?\d+\.\d+),([^/?]*)/);
  if (!pano) return null;
  const out = { pano: pano[1] };
  if (at) {
    out.lat = +at[1]; out.lng = +at[2];
    for (const tok of at[3].split(",")) {
      const m = tok.match(/^(-?[\d.]+)([yht])$/);
      if (!m) continue;
      if (m[2] === "y") out.fov = +m[1];
      if (m[2] === "h") out.heading = +m[1];
      if (m[2] === "t") out.pitch = +m[1] - 90;
    }
  }
  return out;
}

async function resolveLink(link) {
  if (link.startsWith("lm:")) { const t = findTip(link.slice(3)); return t ? sitioLM(t) : null; }
  if (link in RES) return RES[link];
  // El servidor resuelve el enlace y comprueba que la panorámica siga existiendo
  let r = null;
  try {
    const res = await pide("/api/resolve?u=" + encodeURIComponent(link), 8000);
    if (!res.ok) return null; // fallo temporal: se reintenta otro día
    r = await res.json();
    if (r && r.dead) r = null;
  } catch { return null; }
  RES[link] = r && r.pano ? { p: r.pano, a: r.lat, o: r.lng, h: r.heading || 0, t: r.pitch || 0, f: r.fov || 75 } : false;
  saveRes();
  return RES[link];
}
// Una ubicación al azar entre los ejemplos de la pista (distinta de la última si se puede)
async function pickLocation(tip, avoid, mustDiffer) {
  const links = shuffle([...(tip.links || [])]).filter((l) => !(mustDiffer && l === avoid && tip.links.length > 1));
  if (avoid && links.length > 1) links.sort((a, b) => (a === avoid) - (b === avoid));
  const ready = links.find((l) => RES[l] && l !== avoid) || links.find((l) => RES[l]);
  if (ready) return { ...RES[ready], link: ready };
  let tries = 0;
  for (const l of links) {
    if (RES[l] === false) continue;
    if (++tries > 2) break; // no hacer esperar: como mucho 2 intentos por tarjeta
    const r = await resolveLink(l);
    if (r) return { ...r, link: l };
  }
  return null;
}

function svHTML(r) {
  if (r.c) return `<div class="sv"><iframe src="https://www.google.com/maps/embed?pb=!4v0!6m6!1m5!2m2!1d${+r.a}!2d${+r.o}!3f${+r.h || 0}!4f${+r.t || 0}!5f${r.z == null ? 0.4 : (+r.z).toFixed(2)}" allowfullscreen referrerpolicy="no-referrer-when-downgrade"></iframe></div>`;
  if (!/^[\w-]{10,}$/.test(String(r.p))) return "";
  const zoom = r.z != null ? +r.z : Math.max(0, Math.min(2.5, Math.log2(90 / (r.f || 75)) - 0.3));
  const pb = `!4v0!6m8!1m7!1s${r.p}!2m2!1d${r.a || 0}!2d${r.o || 0}!3f${(+r.h || 0).toFixed(2)}!4f${(+r.t || 0).toFixed(2)}!5f${zoom.toFixed(2)}`;
  return `<div class="sv"><iframe src="https://www.google.com/maps/embed?pb=${pb}" allowfullscreen referrerpolicy="no-referrer-when-downgrade"></iframe></div>`;
}

/* ---------------- Traducción ---------------- */

const LOWER_CAPS = /\b(NOTE|NOTES|IMPORTANT|TIP|WARNING|ONLY|NOT|ALWAYS|NEVER|AND|OR|ALSO|VERY|ALL|BUT|THE|IS|ARE|DO|DOES|NO)\b/g;
const KEEP_RE = /"[^"\n]{1,40}"|“[^”\n]{1,40}”|‘[^’\n]{1,40}’|(?<=^|[\s(])'[^'\n]{1,40}'(?=$|[\s.,;:!?)])|\b(?:Google cars?|Street View|snorkel|trekker|follow cars?|NMPZ|[Gg]en ?[1-4](?: ?(?:trekker|car))?|meta|metas|chevrons?|rifts?|tapering)\b|\b[A-ZÀ-Ý][A-ZÀ-Ý0-9]+(?:[- ][A-ZÀ-Ý0-9]{2,})*\b/g;

function protect(line) {
  const keep = [];
  let s = String(line).replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");
  s = s.replace(LOWER_CAPS, (m) => m[0] + m.slice(1).toLowerCase());
  s = s.replace(KEEP_RE, (m) => { keep.push(m); return `ZQ${keep.length - 1}QZ`; });
  return { s, keep };
}
function restore(s, keep) {
  return s.replace(/Z\s*Q\s*(\d+)\s*Q\s*Z/gi, (m, i) => (keep[+i] !== undefined ? keep[+i] : m));
}

const TR_MEM = {};
// Arreglos tras traducir (límites de palabra que entienden tildes)
const W = (w, flags = "gu") => new RegExp(`(?<![\\p{L}\\d])${w}(?![\\p{L}\\d])`, flags);
const POST_FIX = [
  [W("los signos"), "las señales"], [W("Los signos"), "Las señales"], [W("signos"), "señales"], [W("Signos"), "Señales"],
  [W("los platos"), "las matrículas"], [W("Los platos"), "Las matrículas"], [W("platos"), "matrículas"], [W("Platos"), "Matrículas"],
  [W("placas de matrícula"), "matrículas"], [W("los polos"), "los postes"], [W("polos"), "postes"], [W("Polos"), "Postes"],
  [W("encontrará"), "encontrarás"], [W("Encontrará"), "Encontrarás"], [W("verá"), "verás"], [W("Verá"), "Verás"],
  [W("notará"), "notarás"], [W("podrá"), "podrás"], [W("Podrá"), "Podrás"], [W("puede ver"), "puedes ver"], [W("Puede ver"), "Puedes ver"],
  [W("Tenga en cuenta"), "Ten en cuenta"], [W("tenga en cuenta"), "ten en cuenta"], [W("Tenga cuidado"), "Ten cuidado"], [W("tenga cuidado"), "ten cuidado"],
  [W("asegúrese"), "asegúrate"], [W("Asegúrese"), "Asegúrate"], [W("consulte"), "consulta"], [W("Consulte"), "Consulta"],
  [W("Busque"), "Busca"], [W("busque"), "busca"], [W("Observe"), "Fíjate en"], [W("Fíjese"), "Fíjate"], [W("fíjese"), "fíjate"],
  [W("Si ve"), "Si ves"], [W("si ve"), "si ves"], [W("Recuerde"), "Recuerda"], [W("recuerde"), "recuerda"],
  [W("marcadores de carretera"), "líneas de la carretera"], [W("rieles en el techo"), "baca"], [W("rieles de techo"), "baca"],
  [W("en forma de diamante"), "en forma de rombo"], [W("diamantes amarillos"), "rombos amarillos"], [W("autos"), "coches"], [W("auto"), "coche"],
  [W("el US"), "EE. UU."], [W("El US"), "EE. UU."], [W("los US"), "EE. UU."], [W("US"), "EE. UU."],
  [/EE\. UU\.\./g, "EE. UU."], [W("el UK"), "el Reino Unido"], [W("El UK"), "El Reino Unido"], [W("UK"), "Reino Unido"], [W("EU"), "UE"],
];
// Arregla ** sueltos o pegados que deja el traductor
function fixBold(t) {
  if (((t.match(/\*\*/g) || []).length) % 2) t = t.replace(/\*\*/g, "");
  return t.replace(/\*\*\s*([^*]+?)\s*\*\*/g, "**$1**").replace(/(\S)\*\*([^*]+?)\*\*(?=[\p{L}\d])/gu, "$1 **$2** ").replace(/(^|\s)\*\*([^*]+?)\*\*(?=[\p{L}\d])/gu, "$1**$2** ");
}
function preFix(line) {
  // Da contexto al traductor: "plates" casi siempre son matrículas
  if (!/\bpoles?\b/i.test(line)) line = line.replace(/\b(?<!licen[cs]e |number )(plates?)\b/gi, "license $1");
  return line;
}
async function mtLines(lines) {
  // 1) Todo el texto junto: el traductor tiene más contexto y traduce mejor
  try {
    const r = await pide("https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=es&dt=t&q=" + encodeURIComponent(lines.join("\n")));
    if (r.ok) {
      const data = await r.json();
      const out = (data[0] || []).map((seg) => seg[0] || "").join("").split("\n");
      if (out.length === lines.length) return out;
    }
  } catch {}
  // 2) Alternativa línea a línea
  const r = await pide("https://clients5.google.com/translate_a/t?client=dict-chrome-ex&sl=en&tl=es&" + lines.map((l) => "q=" + encodeURIComponent(l)).join("&"));
  if (!r.ok) throw new Error("traducción " + r.status);
  const data = await r.json();
  const arr = (Array.isArray(data) ? data : [data]).map((x) => (Array.isArray(x) ? x[0] : x));
  if (arr.length !== lines.length) throw new Error("traducción incompleta");
  return arr;
}
// Cola de traducción: agrupa varias pistas por petición y da prioridad a lo que se ve
const trPending = [];
let trBusy = false;
function prepTip(tip) {
  const lines = tip.text.flatMap((l) => String(l).split("\n")).filter((l) => l.trim());
  return { lines, prot: lines.map((l) => protect(!tip.lm || tip.cats.includes("matriculas") ? preFix(l) : l)) };
}
function finishTr(prep, out) {
  return {
    text: out.map((l, i) => {
      let t = restore(String(l || ""), (prep.prot[i] || { keep: [] }).keep);
      for (const [re, rep] of POST_FIX) t = t.replace(re, rep);
      return fixBold(t);
    }),
  };
}
async function trFlush() {
  if (trBusy) return;
  trBusy = true;
  try {
    while (trPending.length) {
      // Lote de hasta ~1800 caracteres
      const batch = [];
      let size = 0;
      while (trPending.length && (batch.length === 0 || size + trPending[0].chars < 1800) && batch.length < 12) {
        const j = trPending.shift();
        batch.push(j); size += j.chars;
      }
      let outs = null;
      if (batch.length > 1) {
        try {
          const all = batch.flatMap((j, i) => (i ? ["§§§", ...j.prep.prot.map((p) => p.s)] : j.prep.prot.map((p) => p.s)));
          const flat = await mtLines(all);
          const groups = [[]];
          for (const l of flat) { if (l.trim() === "§§§") groups.push([]); else groups[groups.length - 1].push(l); }
          if (groups.length === batch.length && groups.every((g, i) => g.length === batch[i].prep.lines.length)) outs = groups;
        } catch {}
      }
      for (let i = 0; i < batch.length; i++) {
        const j = batch[i];
        try {
          const out = outs ? outs[i] : await mtLines(j.prep.prot.map((p) => p.s));
          const res = finishTr(j.prep, out);
          TR_MEM[j.key] = res;
          dataSet(j.key, res);
          j.resolve.forEach((f) => f(res));
        } catch (e) { j.reject.forEach((f) => f(e)); }
      }
    }
  } finally { trBusy = false; }
}
// La misma pista en dos países se traduce una vez
const trClave = (tip) => "tr" + TR_VER + "_" + (tip.lm ? "2" + tip.id : tip.key);
async function translateTip(tip, priority) {
  const key = trClave(tip);
  if (TR_MEM[key]) return TR_MEM[key];
  const cached = await dataGet(key);
  if (cached) return (TR_MEM[key] = cached);
  const existing = trPending.find((j) => j.key === key);
  return new Promise((resolve, reject) => {
    if (existing) {
      existing.resolve.push(resolve); existing.reject.push(reject);
      if (priority) { trPending.splice(trPending.indexOf(existing), 1); trPending.unshift(existing); }
    } else {
      const prep = prepTip(tip);
      const job = { key, prep, chars: prep.lines.join(" ").length, resolve: [resolve], reject: [reject] };
      if (priority) trPending.unshift(job); else trPending.push(job);
    }
    setTimeout(trFlush, 60);
  });
}

// Pinta el texto de una pista y lo cambia por la traducción cuando llega
function tipTextHTML(tip) {
  return `<div class="tiptext" data-tr="${esc(tip.key)}">${textHTML(tip.text)}</div>`;
}
let trObserver = null;
function fillTranslations(root = app, priority = false) {
  const els = [...root.querySelectorAll("[data-tr]")];
  const work = async (el) => {
    if (el.dataset.done) return;
    el.dataset.done = "1";
    const tip = findTip(el.dataset.tr);
    if (!tip) return;
    const render = (tr, pending) => {
      const showOrig = el.dataset.orig === "1" || (S.settings.original && el.dataset.orig !== "0");
      const useTr = tr && !showOrig;
      el.innerHTML = (pending ? `<div class="trwait">Traduciendo…</div>` : "") +
        `<div class="${pending ? "faded" : ""}">${textHTML(useTr ? tr.text : tip.text)}</div>` +
        (pending ? "" : `<button class="linkbtn">${useTr ? "Ver original (inglés)" : tr ? "Ver en español" : "Traducir"}</button>`);
      const b = el.querySelector(".linkbtn");
      if (b) b.onclick = async () => {
        if (!tr) { el.dataset.orig = "0"; render(null, true); try { render(await translateTip(tip, true)); } catch { render(null); } return; }
        el.dataset.orig = useTr ? "1" : "0";
        render(tr);
      };
    };
    if (S.settings.original) return render(null);
    const cached = TR_MEM[trClave(tip)];
    if (cached) return render(cached);
    render(null, true);
    try { render(await translateTip(tip, priority)); } catch { render(null); }
  };
  if (priority || !("IntersectionObserver" in window)) return els.forEach(work);
  if (!trObserver) trObserver = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { trObserver.unobserve(e.target); work(e.target); }
  }, { rootMargin: "800px 0px" });
  els.forEach((el) => trObserver.observe(el));
}

/* ---------------- Texto ---------------- */

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function inlineMd(s) {
  return esc(s)
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "<u>$1</u>")
    .replace(/\*\*\s*([^*]+?)\s*\*\*/g, "<b>$1</b>")
    .replace(/(^|[^*])\*([^*\s][^*]*?)\*(?!\*)/g, "$1<i>$2</i>")
    .replace(/(^|[\s(])_([^_\n]+?)_(?=$|[\s.,;:!?)])/g, "$1<i>$2</i>");
}
function textHTML(lines) {
  let html = "", list = false;
  for (const raw of lines || []) {
    for (const line of String(raw).split("\n")) {
      const t = line.trim();
      if (!t) continue;
      if (/^[-•]\s+/.test(t)) {
        if (!list) { html += "<ul>"; list = true; }
        html += `<li>${inlineMd(t.replace(/^[-•]\s+/, ""))}</li>`;
      } else {
        if (list) { html += "</ul>"; list = false; }
        html += `<p>${inlineMd(t)}</p>`;
      }
    }
  }
  if (list) html += "</ul>";
  return html;
}
function catsHTML(tip) {
  const cats = (tip.cats || []).map((id) => CATS.find((c) => c.id === id)).filter(Boolean);
  if (!cats.length) return "";
  return `<div class="tags">${cats.map((c) => `<span class="badge">${c.icon} ${esc(c.name)}</span>`).join("")}</div>`;
}

/* ---------------- Planificador (repaso espaciado) ---------------- */

function newCard() { return { s: "learn", step: 0, ivl: 0, ease: 2.5, due: Date.now(), reps: 0, lapses: 0 }; }

function grade(key, correct) {
  const c = S.cards[key];
  const now = Date.now();
  c.reps++;
  if (c.s === "learn") {
    if (correct) {
      c.step++;
      if (c.step >= 2) {
        c.s = "review";
        c.ivl = Math.max(1, c.ivl || 1);
        c.due = now + c.ivl * DAY - 3 * 3600000;
        return false;
      }
      c.due = now;
      return true;
    }
    c.step = 0; c.due = now;
    return true;
  }
  if (correct) {
    const fuzz = 0.95 + Math.random() * 0.1;
    c.ivl = Math.max(c.ivl + 1, Math.round(c.ivl * c.ease * fuzz));
    c.ease = Math.min(3, c.ease + 0.02);
    c.due = now + c.ivl * DAY - 3 * 3600000;
    return false;
  }
  c.lapses++;
  c.ease = Math.max(1.3, c.ease - 0.2);
  c.ivl = Math.max(1, Math.round(c.ivl * 0.4));
  c.s = "learn"; c.step = 0; c.due = now;
  return true;
}

// Fallada fuera de su propia pregunta: vuelve mañana
// Sin perder lo andado: si mañana la aciertas, sigue por donde iba. queda: con cuánto del intervalo se queda
function aManana(k, queda = .4) {
  const c = S.cards[k], pronto = Date.now() + DAY - 3 * 3600000; if (!c) return;
  if (c.s === "review" && c.due > Date.now() && c.due <= pronto) return; // ya volvía mañana
  if (queda < .5) { c.lapses++; c.ease = Math.max(1.3, c.ease - .2); }
  Object.assign(c, { s: "review", step: 2, ivl: Math.max(1, Math.round(c.ivl * queda)), due: pronto });
}

/* ---------------- Progreso y desbloqueo ---------------- */

function countryProgress(slug) {
  const tips = deckTips(slug);
  if (!tips.length) return { total: 0, seen: 0, mastered: 0, pct: 0 };
  let seen = 0, mastered = 0;
  for (const t of tips) {
    if (S.introduced[t.key]) seen++;
    const c = S.cards[t.key + "|p"];
    if (c && c.s === "review" && c.ivl >= 3) mastered++;
  }
  return { total: tips.length, seen, mastered, pct: mastered / tips.length };
}
function overallMastery() {
  let total = 0, mastered = 0;
  for (const slug of S.unlocked) {
    if (!DATA[slug]) continue;
    const p = countryProgress(slug);
    total += p.total; mastered += p.mastered;
  }
  return total ? mastered / total : 0;
}
function nextLocked() { return unlockOrder().find((s) => !S.unlocked.includes(s) && !BY_SLUG[s].solo) || null; }

async function unlock(slug, silent) {
  if (!slug || S.unlocked.includes(slug)) return;
  S.unlocked.push(slug);
  save();
  if (!silent) toast(`Nuevo país: ${countryName(slug)}`);
  loadCountry(slug).catch(() => {});
}
function unlockAll() {
  for (const s of unlockOrder()) if (!S.unlocked.includes(s)) S.unlocked.push(s);
  save();
  toast("Todos los países están en tu repaso");
  prefetchAll();
}
async function maybeUnlock() {
  if (!S.unlocked.length || S.unlocked.some((s) => !DATA[s]) || overallMastery() < UNLOCK_THRESHOLD) return;
  const n = nextLocked();
  if (!n) return;
  try { await loadCountry(n); } catch { return; }
  await unlock(n);
}

/* ---------------- Opciones (distractores) ---------------- */

function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
function options(slug, poolSlugs, must) {
  // En la práctica por país, el país elegido siempre está entre las opciones
  const forced = (must || []).filter((x) => x !== slug && BY_SLUG[x] && family(x) !== family(slug)).slice(0, 1);
  if (forced.length) {
    const rest = options(slug, (poolSlugs || []).filter((x) => x !== forced[0])).filter((x) => x !== slug && x !== forced[0]).slice(0, 2);
    return shuffle([slug, forced[0], ...rest]);
  }
  const fam = family(slug);
  const base = poolSlugs && poolSlugs.filter((s) => s !== slug && family(s) !== fam).length >= 3 ? poolSlugs : COUNTRIES.map((c) => c.slug);
  const pool = base.filter((s) => s !== slug && BY_SLUG[s] && family(s) !== fam);
  const picked = new Set();
  const conf = S.confusion[slug] || {};
  // Como mucho 1 país con el que te sueles confundir (si has fallado 2+ veces), y no siempre
  const confused = Object.entries(conf).filter(([s, n]) => n >= 2 && pool.includes(s)).sort((a, b) => b[1] - a[1]).map(([s]) => s);
  if (confused.length && Math.random() < 0.7) picked.add(confused[Math.floor(Math.random() * Math.min(3, confused.length))]);
  const cats = BY_SLUG[slug]?.cat || [];
  const sameCat = shuffle(pool.filter((s) => (BY_SLUG[s].cat || []).some((c) => cats.includes(c))));
  for (const s of sameCat) { if (picked.size >= 3) break; picked.add(s); }
  for (const s of shuffle([...pool])) { if (picked.size >= 3) break; picked.add(s); }
  return shuffle([slug, ...[...picked].slice(0, 3)]);
}

/* ---------------- Comparar dos países ---------------- */

// Parejas que más confundes, en los dos sentidos: [["chile", "argentina", 5], …]
function confusedPairs(min = 2) {
  const n = {};
  for (const [a, m] of Object.entries(S.confusion)) for (const [b, k] of Object.entries(m)) {
    if (!BY_SLUG[a] || !BY_SLUG[b]) continue;
    const key = [a, b].sort().join(">"); n[key] = (n[key] || 0) + k;
  }
  return Object.entries(n).filter(([, k]) => k >= min).sort((x, y) => y[1] - x[1]).map(([key, k]) => [...key.split(">"), k]);
}
const pairBtn = (a, b, extra = "") => `<button class="chip pair" data-cmp="${a}>${b}">${flag(a)} ${esc(countryName(a))} <span class="muted">y</span> ${flag(b)} ${esc(countryName(b))}${extra}</button>`;
document.addEventListener("click", (e) => { const b = e.target.closest("[data-cmp]"); if (b) openCompare(...b.dataset.cmp.split(">")); });

function compareGroups(a, b) {
  const guide = (slug) => [...DATA[slug].steps.flatMap((st, i) => (/maps and resources/i.test(st.title) ? [] : st.tips.map((t) => ({ ...withMeta(t, slug), main: st === idStep(DATA[slug]) })))), ...tipsLM(slug).filter((t) => t.img && sirvePais(t) && dificultad(t) < 3).map((t) => ({ ...t, main: dificultad(t) === 1 }))];
  const A = guide(a), B = guide(b);
  // Pistas donde la guía de uno nombra al otro: casi siempre explican la diferencia
  const names = (slug) => { const t = (BY_SLUG[slug]?.title || "").toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); return t ? new RegExp(`(?<![a-z])${t}(?![a-z])`, "i") : null; };
  const cites = (list, other) => { const re = names(other); return re ? list.filter((t) => re.test(t.text.join(" ").replace(/\]\([^)]*\)/g, "]"))) : []; };
  const order = (l) => l.sort((x, y) => (y.main - x.main) || (!!y.img - !!x.img)).slice(0, 8);
  // Cara a cara: por cada tipo de pista que tengan los dos, la mejor de cada uno, en la misma fila
  const ca = new Set(cites(A, b)), cb = new Set(cites(B, a));
  const best = (list, cited, id) => list.filter((t) => t.cats.includes(id) && (t.img || cited.has(t))).sort((x, y) => cited.has(y) - cited.has(x) || (y.cats[0] === id) - (x.cats[0] === id) || y.main - x.main || !!y.img - !!x.img)[0];
  const rows = CATS.filter((c) => c.re).map((c) => ({ cat: c, a: best(A, ca, c.id), b: best(B, cb, c.id) })).filter((r) => r.a && r.b);
  rows.sort((x, y) => (ca.has(y.a) + cb.has(y.b)) - (ca.has(x.a) + cb.has(x.b)));
  const groups = rows.length ? [{ id: "dif", icon: ic("dif"), name: "Cara a cara", rows, a: rows.map((r) => r.a), b: rows.map((r) => r.b) }] : [];
  for (const c of CATS.filter((c) => c.re)) {
    const x = order(A.filter((t) => t.cats.includes(c.id) && t.img)), y = order(B.filter((t) => t.cats.includes(c.id) && t.img)), n = Math.max(x.length, y.length);
    if (n) groups.push({ id: c.id, icon: c.icon, name: c.name, a: x, b: y, rows: Array.from({ length: n }, (_, i) => ({ a: x[i], b: y[i] })) });
  }
  // Primero lo que se puede comparar de verdad (hay de los dos); lo que solo tiene uno va al final
  return groups.sort((x, y) => (y.id === "dif") - (x.id === "dif") || !!(y.a.length && y.b.length) - !!(x.a.length && x.b.length));
}
async function openCompare(a, b, cat) {
  if (document.querySelector(".cmp")) return;
  const box = document.createElement("div");
  box.className = "lightbox cmp";
  box.innerHTML = `<div class="cmphead"><button class="x" aria-label="Cerrar">✕</button><b>Comparar</b></div><div class="loading">Cargando…</div>`;
  box.querySelector(".x").onclick = () => box.remove();
  document.body.appendChild(box);
  try { await Promise.all([loadCountry(a), loadCountry(b)]); }
  catch { if (box.isConnected) box.querySelector(".loading").textContent = navigator.onLine ? "No se pudieron cargar los dos países. Prueba en un rato." : "Sin conexión: uno de los dos países aún no está en el móvil."; return; }
  if (!box.isConnected) return;
  const groups = compareGroups(a, b);
  const body = document.createElement("div");
  body.className = "cmpwrap";
  box.querySelector(".loading").replaceWith(body);
  if (!groups.length) { body.innerHTML = `<div class="loading">No hay pistas de los dos para comparar.</div>`; return; }
  const cell = (t, slug, first) => `<div class="cmpcell">${t ? `<div class="cmptip">${t.img ? `<div class="clue" data-zoom>${imgHTML(t.img)}</div>` : ""}<div class="cmptext">${tipTextHTML(t)}</div></div>` : first ? `<p class="small muted">No hay pistas de esto en ${esc(countryName(slug))}.</p>` : ""}</div>`;
  const draw = (id) => {
    const g = groups.find((x) => x.id === id);
    body.innerHTML = `<div class="chips cmpcats">${groups.map((x) => `<button class="chip ${x === g ? "on" : ""}" data-g="${x.id}">${x.icon} ${esc(x.name)}</button>`).join("")}</div>
      <div class="cmpscroll"><div class="cmpgrid">
        ${[["a", a], ["b", b]].map(([k, slug]) => `<div class="cmpname">${flag(slug)} ${esc(countryName(slug))}</div>`).join("")}
        ${g.rows.map((r, i) => (r.cat ? `<h3 class="cmprow">${r.cat.icon} ${esc(r.cat.name)}</h3>` : "") + cell(r.a, a, !i) + cell(r.b, b, !i)).join("")}</div>
        <p class="small muted">Toca un texto para leerlo entero y una foto para ampliarla. Contenido de Plonk It, CC BY-NC-SA 4.0.</p></div>
      ${session ? "" : `<div class="cmpfoot"><button class="btn" id="cmpgo">Practicar los dos</button></div>`}`;
    body.querySelectorAll("[data-g]").forEach((x) => (x.onclick = () => draw(x.dataset.g)));
    const on = body.querySelector(".cmpcats .on"); on.scrollIntoView({ inline: "center", block: "nearest" });
    body.querySelectorAll(".cmptext").forEach((x) => (x.onclick = (e) => { if (!e.target.closest(".linkbtn")) x.classList.toggle("open"); }));
    if (!session) $("#cmpgo", body).onclick = () => { box.remove(); startCountryPractice([a, b]); };
    fillTranslations(body);
  };
  draw((groups.find((g) => g.id === cat) || groups[0]).id);
}

/* ---------------- Sesiones ---------------- */

let session = null;
let lastLink = {};

function dueCards() {
  const now = Date.now();
  return Object.entries(S.cards)
    .filter(([k, c]) => c.due <= now && S.unlocked.includes(k.split("/")[0]) && DATA[k.split("/")[0]] && !S.hidden[k.replace(/\|[plz]$/, "")] && !findTip(k.replace(/\|[plz]$/, ""))?.graf && !(k.includes("/lm:") && !findTip(k.replace(/\|[plz]$/, "")))) // las de tus mapas esperan a que los cargues
    .sort((a, b) => (now - a[1].due) / Math.max(1, a[1].ivl) - (now - b[1].due) / Math.max(1, b[1].ivl)) // antes las que aún puedes salvar: con unos días sin entrar, no da tiempo a todas
    .map(([k]) => k);
}
function newTipsAvailable(limit) {
  const out = [];
  const lists = S.unlocked.filter((s) => DATA[s]).map((s) => deckTips(s).filter((t) => !S.introduced[t.key]));
  let i = 0;
  while (out.length < limit && lists.some((l) => l.length)) {
    const l = lists[i % lists.length];
    if (l.length) out.push(l.shift().key);
    i++;
  }
  return out;
}
function newLeftToday() { return Math.max(0, S.settings.newPerDay - S.newToday); }

function loadingScreen(msg) {
  cierraFinal();
  app.innerHTML = `<div class="loading">${esc(msg)}</div>`;
}

let starting = false;
async function startDaily() {
  if (starting || session) return;
  starting = true;
  try { await startDailyInner(); } finally { starting = false; }
}
// Las de una región se preguntan en su mapa
const TANDA = 20; // con mucho atrasado, de veinte en veinte
const tarjeta = (key) => ({ type: "card", key, ...(key.endsWith("|z") ? { q: "mapa" } : {}) });
async function startDailyInner() {
  rollDay();
  loadingScreen("Preparando…");
  // Carga los países desbloqueados que hagan falta (de la caché o, si no, de Plonkit)
  const need = S.unlocked.filter((s) => !DATA[s]);
  if (need.length) {
    const slugsWithCards = new Set(Object.keys(S.cards).map((k) => k.split("/")[0]));
    const first = need.filter((s) => slugsWithCards.has(s)).concat(need.filter((s) => !slugsWithCards.has(s)).slice(0, 6));
    for (const s of need) await loadCountryLocal(s);
    const still = first.filter((s) => !DATA[s]);
    if (still.length) await loadMany(still, (i, n) => loadingScreen(`Descargando pistas… ${i}/${n}`));
  }
  for (const s of Object.keys(S.curso || {})) if (DATA[s]) recupera(s);
  const todas = dueCards(), due = juntaLios(todas.slice(0, todas.length > TANDA + 5 ? TANDA : 80));
  const fresh = newTipsAvailable(newLeftToday());
  const queue = [];
  let di = 0;
  for (const k of fresh) {
    for (let n = 0; n < 3 && di < due.length; n++) queue.push(tarjeta(due[di++]));
    queue.push({ type: "intro", key: k });
  }
  while (di < due.length) queue.push(tarjeta(due[di++]));
  if (!queue.length) { toast("No hay nada pendiente ahora mismo"); return go("home"); }
  const meta = queue.length;
  beginSession({ mode: "daily", queue: await mezclaRepaso(queue), meta, aprendidas: 0 });
}

// Si todo lo que toca es de uno o dos países, «¿en qué país estás?» se contesta solo: se mezclan pistas del mismo tipo de sus parecidos y se pregunta si es o no es
async function mezclaRepaso(queue) {
  const de = (q) => q.key.split("/")[0], cards = queue.filter((q) => q.type === "card" && !q.q), suyos = [...new Set(cards.map(de))]; if (!cards.length || suyos.length >= 4 || !navigator.onLine) return queue;
  const otros = Object.fromEntries(suyos.map((s) => [s, lookalikes(s, 4)])), faltan = [...new Set(Object.values(otros).flat())]; for (const s of faltan) await loadCountryLocal(s);
  if (navigator.onLine) await conPrisa(loadMany(faltan.filter((s) => !DATA[s])), 6000);
  const usadas = new Set(), out = [], fotos = Object.fromEntries(suyos.map((s) => [s, fotoDe(s, otros[s])]));
  for (const q of queue) {
    if (q.type !== "card" || q.q) { out.push(q); continue; }
    const slug = de(q), t = findTip(q.key.replace(/\|[plz]$/, "")); if (!t) { out.push(q); continue; }
    // Si la tuya solo se puede enseñar con foto, la otra también: si no, «foto» querría decir «sí»
    const foto = !conCalle(t), o = foto ? fotos[slug](t) : shuffle(otros[slug].flatMap((x) => tipsPais(x).filter((y) => y.links.length && seVeEnCalle(y) && !iguales(y).includes(slug) && !usadas.has(y.key) && y.cats.some((c) => t.cats.includes(c)))))[0];
    // Sin otra con la que compararla, «¿es o no es?» se contestaría siempre que sí
    out.push(o ? { ...q, q: "esono", target: slug, ...(foto ? { foto } : {}) } : q); if (o) { usadas.add(o.key); out.push({ type: "practice", key: o.key, q: "esono", target: slug, suya: q.key, ...(foto ? { foto } : { locOnly: true }) }); }
  }
  // De seis en seis, para que no se adivine por el orden, sin separar una ficha nueva de lo suyo
  for (let i = 0; i < out.length; i += 6) if (out.slice(i, i + 6).every((q) => q.type !== "intro")) out.splice(i, 6, ...shuffle(out.slice(i, i + 6)));
  return out;
}

async function startPractice(catId, level) {
  if (starting || session) return;
  starting = true;
  try { await startPracticeInner(catId, level); } finally { starting = false; }
}
async function startPracticeInner(catId, level) {
  const tab = currentTab;
  loadingScreen("Preparando…");
  const slugs = levelCountries(level);
  const missing = [];
  const deMapas = !!CATS.find((c) => c.id === catId)?.lm; // para estos no hace falta la guía
  for (const s of slugs) if (!(await loadCountryLocal(s))) missing.push(s);
  for (let i = missing.length; i--;) if (tipsLM(missing[i]).length) missing.splice(i, 1); // sus pistas ya están aquí: la guía llega luego por detrás
  if (missing.length && !deMapas) await loadMany(missing, (i, n) => { if (currentTab === tab) loadingScreen(`Preparando países… ${i}/${n}\n(solo la primera vez)`); });
  if (currentTab !== tab) return;
  const loaded = slugs.filter((s) => DATA[s] || tipsLM(s).length);
  // «¿Qué país es?» solo se pregunta con pistas que distinguen países. En Ubicación aleatoria vale cualquier sitio
  const conTipo = (l) => l.filter((t) => t.links.length && (catId === "coche" || seVeEnCalle(t)) && (catId === "mezcla" || catId === "ubicacion" || (t.cats || []).includes(catId)));
  const tengo = LM && loaded.some((s) => tipsLM(s).length);
  const guia = deMapas || (tengo && catId === "ubicacion") ? [] : loaded.flatMap((s) => conTipo(allTips(s, true))), todas = [...guia, ...conTipo(loaded.flatMap((s) => tipsLM(s).filter(sirvePais)))];
  if (!todas.length) { toast(deMapas && !LM ? "Para esto hay que cargar tus mapas" : "No hay pistas de este tipo en este nivel"); return go("practice"); }
  // Reparte entre países para que no salga siempre el mismo. Tus mapas van por delante de la guía, que tiene un sitio o dos por pista
  const picked = [], coge = (l) => {
    const porPais = {}, azar = new Map(l.map((t) => [t, Math.random() + (t.lm || catId === "ubicacion" ? 0 : .6)]));
    for (const t of [...l].sort((a, b) => azar.get(a) - azar.get(b))) (porPais[t.slug] = porPais[t.slug] || []).push(t);
    const listas = shuffle(Object.values(porPais).map((x) => (catId === "mezcla" ? porTurnos(x, (t) => t.cats?.[0] || "") : x)));
    for (let i = 0; picked.length < 32 && listas.some((x) => x.length); i++) { const x = listas[i % listas.length]; if (x.length) picked.push(x.shift()); }
  };
  // Primero, lo del nivel. De algunos tipos (ciudades, prefijos) hay muy poco de un nivel, o ya lo has visto todo: entonces se completa con el de al lado
  const n = NUM_NIVEL[level], suyas = todas.filter((t) => delNivel(t, level)), resto = todas.filter((t) => !delNivel(t, level)).map((t) => [t, Math.abs(dificultad(t) - n)]);
  const faltan = () => picked.length < 20;
  coge(suyas.filter(porEstrenar)); for (const d of [1, 2]) if (faltan()) coge(resto.filter(([t, x]) => x === d && porEstrenar(t)).map(([t]) => t));
  if (faltan()) coge(todas.filter((t) => !picked.includes(t)));
  // Una ciudad o una carretera se busca en el mapa de su país
  const enSuMapa = new Set(); if (LM_ZONA.includes(catId)) await Promise.all([...new Set(picked.filter((t) => !t.main).map((t) => t.slug))].map(async (s) => { if (await countryMap(s)) enSuMapa.add(s); }));
  if (currentTab !== tab) return;
  let queue = picked.map((t) => ({ type: "practice", key: t.key, q: !t.main && enSuMapa.has(t.slug) ? "mapa" : "pais", locOnly: true })), goal = Math.min(20, queue.length);
  // En fácil se aprende: pocos países por ronda, cada uno se enseña antes si es nuevo y sale dos veces, en dos calles distintas
  if (level === "facil" && !["mezcla", "ubicacion"].includes(catId) && queue.every((q) => q.q === "pais")) {
    const orden = unlockOrder(), peso = (t) => { const i = orden.indexOf(t.slug); return Math.random() ** (1 / (i < 25 ? 4 : i < 70 ? 2 : 1)); }, vistos1 = new Set(), una = [];
    const falladas = (session0.fallos || []).filter((k) => { const t = findTip(k); return t && t.cats.includes(catId) && porEstrenar(t); }); session0.fallos = [];
    const l = [...falladas.map(findTip), ...suyas.filter(porEstrenar).map((t) => [t, peso(t) + (t.lm ? .15 : 0)]).sort((a, b) => b[1] - a[1]).map(([t]) => t)];
    for (const t of l) if (una.length < 10 && !vistos1.has(t.slug)) { vistos1.add(t.slug); una.push(t); }
    if (una.length >= 6) {
      const pre = (t) => ({ type: "practice", key: t.key, q: "pais", locOnly: true }); queue = [];
      for (let i = 0; i < una.length; i += 3) { const g = una.slice(i, i + 3); if (!S.settings.sinFichas) for (const t of g) if (!S.learned[t.key]) queue.push({ type: "intro", learn: true, simple: true, salta: true, key: t.key }); queue.push(...shuffle(g.map(pre))); }
      queue.push(...shuffle(una.filter((t) => (t.lm ? t.lm.k - ((S.lmv || {})[t.key] || 0) : t.links.filter((l) => RES[l] !== false && !(RES[l] && yaVisto(RES[l]))).length) > 1).map((t) => ({ ...pre(t), segunda: true })))); goal = queue.filter((q) => q.type !== "intro").length;
      queue.push(...picked.filter((t) => !vistos1.has(t.slug)).slice(0, 8).map(pre)); // de reserva, por si alguna calle no carga
    }
  }
  S.settings.lastPractice = { catId, level }; save();
  const cat = CATS.find((c) => c.id === catId);
  beginSession({ mode: "practice", queue, pool: loaded, catId, level, goal, label: `${cat.name} (${LEVELS[level].name})` });
}

const session0 = { fallos: [] }; // lo fallado en la última ronda: «Otra ronda» empieza por ahí
// Países que más se parecen a uno: con los que te has confundido y vecinos del mismo continente
function lookalikes(slug, n) {
  const out = [];
  const add = (x) => { if (x && x !== slug && BY_SLUG[x] && family(x) !== family(slug) && !out.includes(x)) out.push(x); };
  const conf = { ...(S.confusion[slug] || {}) };
  for (const [other, m] of Object.entries(S.confusion)) if (m[slug]) conf[other] = (conf[other] || 0) + m[slug];
  Object.entries(conf).sort((a, b) => b[1] - a[1]).forEach(([x]) => add(x));
  // Los países con los que Plonkit compara este (p. ej. Chequia ↔ Eslovaquia)
  const d = DATA[slug];
  if (d) {
    const text = d.steps.flatMap((st) => st.tips.flatMap((t) => t.text)).join(" ").toLowerCase();
    const counts = COUNTRIES.filter((c) => c.slug !== slug && c.title.length > 3)
      .map((c) => [c.slug, (text.match(new RegExp(`(?<![a-z])${c.title.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![a-z])`, "g")) || []).length]).filter(([, n]) => n > 0)
      .sort((a, b) => b[1] - a[1]);
    counts.forEach(([x]) => add(x));
  }
  const cats = BY_SLUG[slug]?.cat || [];
  for (const x of unlockOrder().slice(0, 70)) if ((BY_SLUG[x]?.cat || []).some((c) => cats.includes(c))) add(x);
  return out.slice(0, n);
}

// Práctica de países concretos. La pregunta depende de cuántos elijas, para que la respuesta nunca se sepa de antemano:
//   uno      → «¿En qué parte de Japón estás?» en su mapa, y «¿Esto es Japón?» mezclado con los que se le parecen
//   dos      → «¿Cuál de los dos es?»
//   tres o + → «¿Qué país es?», solo entre los elegidos
async function startCountryPractice(selected, modo = modoDif()) {
  if (starting || session || !selected.length) return;
  starting = true;
  try {
    const tab = currentTab;
    loadingScreen("Preparando…");
    S.settings.recent = [...selected, ...(S.settings.recent || []).filter((x) => !selected.includes(x))].slice(0, 8);
    save();
    for (const x of selected) { if (!(await loadCountryLocal(x))) { try { await loadCountry(x); } catch {} } }
    const extra = selected.length === 1 ? lookalikes(selected[0], 5) : [];
    const all = [...selected, ...extra];
    const missing = [];
    for (const x of all) if (!(await loadCountryLocal(x))) missing.push(x);
    if (missing.length) await loadMany(missing, (i, n) => { if (currentTab === tab) loadingScreen(`Preparando países… ${i}/${n}`); });
    const mapa = selected.length === 1 && DATA[selected[0]] ? await countryMap(selected[0]) : null;
    if (currentTab !== tab) return;
    let queue = selected.length === 1 ? oneCountryQueue(selected[0], extra.filter((x) => DATA[x]), mapa) : (modo === "clave" && colaDif(selected, clavesTodas(selected))) || []; if (selected.length > 1 && queue.length < 6) queue = severalQueue(selected.filter((x) => DATA[x]));
    if (!queue.length) { toast(navigator.onLine ? "No hay pistas para practicar eso" : "Sin conexión: ese país aún no está en el móvil"); return go("practice"); }
    S.settings.lastPractice = { countries: selected }; save();
    beginSession({ mode: "practice", queue, pool: all.filter((x) => DATA[x]), catId: "mezcla", countries: selected, goal: Math.min(selected.length === 1 ? 12 : 20, queue.filter((q) => q.type !== "intro").length), label: selected.map(countryName).join(", ") });
  } finally { starting = false; }
}
// Primero lo que más vas a ver, con algo de azar para que no salga siempre igual
const loTipico = (l) => l.map((t) => [t, -dificultad(t) * .5 + Math.min(12, t.lm ? t.lm.k : t.links.length * 3) / 12 + Math.random()]).sort((a, b) => b[1] - a[1]).map(([t]) => t);
function oneCountryQueue(slug, others, mapa) {
  const where = mapa ? porTurnos(antesNuevas(loTipico(todasTips(slug, true).filter((t) => !t.main && t.links.length && seVeEnCalle(t)))), (t) => subDe(t) || "") : [];
  const yes = antesNuevas(loTipico(todasTips(slug).filter((t) => t.links.length && seVeEnCalle(t))));
  // Los «no» salen de los parecidos, por turnos y con los mismos tipos de pista (poste con poste, señal con señal)
  const cats = new Set(yes.flatMap((t) => t.cats));
  const lists = shuffle(others.map((x) => antesNuevas(shuffle(todasTips(x).filter((t) => t.links.length && !iguales(t).includes(slug)))).sort((a, b) => b.cats.some((c) => cats.has(c)) - a.cats.some((c) => cats.has(c)))));
  const no = [];
  for (let i = 0; no.length < 32 && lists.some((l) => l.length); i++) { const t = lists[i % lists.length].shift(); if (t) no.push(t); }
  const isIt = [];
  while (isIt.length < 32 && yes.length && no.length) {
    for (const t of shuffle([yes.shift(), no.shift()])) isIt.push({ type: "practice", key: t.key, q: "esono", target: slug });
  }
  // Que no se pueda adivinar por el orden (sí, no, sí, no…)
  for (let i = 0; i < isIt.length; i += 6) isIt.splice(i, 6, ...shuffle(isIt.slice(i, i + 6)));
  // De tres en tres: se enseñan las que no has visto, se preguntan mezcladas y entre medias va «¿Esto es…?»
  const queue = [];
  while (queue.length < 60 && (where.length || isIt.length)) {
    const some = where.splice(0, 3).map((t) => t.key);
    for (const key of some) if (!S.learned[key]) queue.push({ type: "intro", learn: true, key });
    for (const key of shuffle(some)) queue.push({ type: "practice", key, q: "mapa" });
    queue.push(...isIt.splice(0, some.length ? 1 : 3));
  }
  return queue;
}
function severalQueue(slugs) {
  if (slugs.length < 2) return [];
  const lists = shuffle(slugs.map((x) => antesNuevas(shuffle(tipsPais(x).filter((t) => t.links.length && !iguales(t).some((y) => slugs.includes(y)))))));
  const out = [];
  while (out.length < 32 && lists.some((l) => l.length)) for (const l of shuffle([...lists])) if (l.length && out.length < 32) out.push(l.shift());
  return out.map((t) => ({ type: "practice", key: t.key, q: "pais", among: slugs }));
}

/* ---------------- Mapa de un país ---------------- */

const MAPS = {};
async function countryMap(slug) {
  const code = BY_SLUG[slug]?.code || "";
  if (!/^[A-Z]{2}$/.test(code)) return null;
  if (MAPS[code]) return MAPS[code];
  try { const r = await pide(`/mapas/${code}.json`, 10000); if (r.ok) return (MAPS[code] = await r.json()); } catch {}
  return null;
}
const mercY = (lat) => (-180 / Math.PI) * Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360));
function toMap(m, lat, lng) {
  const v = m.m;
  if (v && lng > v[0] && lng < v[2] && lat > v[1] && lat < v[3]) { lng += v[4]; lat += v[5]; } // Canarias, en su recuadro
  if (m.c && lng < 0) lng += 360;
  return [(lng - m.b[0]) * m.b[2], (mercY(lat) - m.b[1]) * m.b[2]];
}
function fromMap(m, x, y) {
  let lng = x / m.b[2] + m.b[0], lat = (Math.atan(Math.exp((-(y / m.b[2] + m.b[1]) * Math.PI) / 180)) * 360) / Math.PI - 90;
  const v = m.m;
  if (v && lng > v[0] + v[4] && lng < v[2] + v[4] && lat > v[1] + v[5] && lat < v[3] + v[5]) { lng -= v[4]; lat -= v[5]; }
  return [lat, lng];
}
function kmBetween([a, b], [c, d]) {
  const r = Math.PI / 180, h = Math.sin(((c - a) * r) / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin(((d - b) * r) / 2) ** 2;
  return 12742 * Math.asin(Math.min(1, Math.sqrt(h)));
}
const hitCtx = document.createElement("canvas").getContext("2d");
function regionAt(m, x, y) {
  // Si hay una región dentro de otra (Kiev y su óblast), vale la pequeña
  const tam = (d) => { const w = +(d.match(/-?\d+/g) || []).length; return w; };
  const inside = (a, b) => { let v = -1; m.r.forEach(([, d], i) => { if (hitCtx.isPointInPath(new Path2D(d), a, b) && (v < 0 || tam(d) < tam(m.r[v][1]))) v = i; }); return v; };
  let i = inside(x, y);
  // En la costa el mapa va simplificado y el punto puede caer en el agua: vale la región de al lado
  for (const r of [4, 8, 14]) for (let k = 0; i < 0 && k < 8; k++) i = inside(x + r * Math.cos((k * Math.PI) / 4), y + r * Math.sin((k * Math.PI) / 4));
  return i;
}
// Se da por bueno acertar la región o quedarse cerca, según lo grande que sea el país
function mapMargin(m) {
  const d = kmBetween(fromMap(m, 0, 0), fromMap(m, m.w, m.h));
  return d * (d < 400 ? 0.15 : 0.08);
}
// Sitios reales de la pista que caen dentro del mapa
async function mapSpots(tip, m) {
  if (tip.lm) return zonasLM(tip, m);
  const otra = parejaLM(tip); if (otra && (otra.lm.q || []).length) return zonasLM(otra, m);
  const out = [];
  await Promise.all(tip.links.slice(0, 4).map(async (l) => {
    const r = await resolveLink(l);
    if (!r || (!r.a && !r.o)) return;
    const [x, y] = toMap(m, r.a, r.o);
    if (x >= 0 && y >= 0 && x <= m.w && y <= m.h) out.push({ lat: r.a, lng: r.o, x, y, link: l, r });
  }));
  return out;
}

// Una para el repaso y otra para practicar: así dejar una a medias no borra la otra
const SESSION_KEY = "plonk_session_v1";
const snapKey = (mode) => SESSION_KEY + (mode === "daily" ? "_d" : "");
function saveSnapshot() {
  if (!session || ["juego", "racha", "tema"].includes(session.mode)) return;
  const { retryQueue, mode, done, right, wrong, firstRight, total, goal, pool, catId, level, countries, label, inRetry, shownFirst, conf, current, counted, meta, aprendidas, fallos, res, donde, liadas, sabidas, leccion, tema, pts, npts } = session;
  // La tarjeta que está en pantalla sin responder también se guarda
  const queue = current ? [current, ...session.queue] : session.queue;
  const shown = session.shown - (current && counted ? 1 : 0);
  try { localStorage.setItem(snapKey(mode), JSON.stringify({ v: 2, t: Date.now(), queue, retryQueue, mode, done, right, wrong, firstRight, shown, total, goal, pool, catId, level, countries, label, inRetry, shownFirst, conf, meta, aprendidas, fallos, res, donde, liadas, sabidas, leccion, tema, pts, npts })); } catch {}
}
function getSnapshot(mode) {
  try {
    // Hasta la v15 las dos compartían sitio
    const x = JSON.parse((mode === "daily" && localStorage.getItem(snapKey(mode))) || localStorage.getItem(SESSION_KEY));
    if (x && x.mode !== mode) return null;
    if (x && x.mode === "practice" && x.v !== 2) return null; // de antes de cambiar las preguntas
    if (x && Date.now() - x.t < 12 * 3600e3 && (x.queue.length || (x.retryQueue || []).length)) return x;
  } catch {}
  return null;
}
function clearSnapshot(mode) {
  for (const m of mode ? [mode] : ["daily", "practice"]) try {
    localStorage.removeItem(snapKey(m));
    const x = JSON.parse(localStorage.getItem(SESSION_KEY)); if (x && x.mode === m) localStorage.removeItem(SESSION_KEY);
  } catch {}
}
function snapshotLabel(x) {
  if (x.mode === "daily") return `Continuar repaso${x.meta ? ` (${x.aprendidas || 0} de ${x.meta})` : ""}`;
  if (x.inRetry) return `Continuar repaso de fallos · ${x.queue.length} restantes`;
  return `Continuar ${x.label || "práctica"} · ${x.shown}/${x.goal}`;
}
async function resumeSnapshot(mode) {
  const x = getSnapshot(mode);
  if (!x || starting || session) return;
  starting = true;
  try {
    loadingScreen("Preparando…");
    const slugs = [...new Set([...x.queue, ...(x.retryQueue || [])].map((q) => q.key.split("/")[0]).concat(x.pool || []))];
    const missing = [];
    for (const sl of slugs) if (!(await loadCountryLocal(sl))) missing.push(sl);
    if (missing.length) await loadMany(missing);
    await Promise.all([...new Set([...(x.countries && x.countries.length === 1 ? x.countries : []), ...[...x.queue, ...(x.retryQueue || [])].filter((q) => q.q === "mapa").map((q) => q.key.split("/")[0])])].map(countryMap));
    beginSession(x);
  } finally { starting = false; }
}

function beginSession(s) {
  session = Object.assign({ done: 0, right: 0, wrong: 0, firstRight: 0, shown: 0, fallos: 0, retryQueue: [], total: s.queue.length }, s);
  delete session.t;
  document.body.classList.add("in-session");
  if (!nav.s) hist("pushState", { s: 1, tab: currentTab === "pick" ? "practice" : currentTab, d: nav.d + 1, prev: nav.tab, pp: nav.prev, arg: nav.arg });
  prefetchSessionLocations();
  nextItem();
}

// Prepara las siguientes tarjetas (ubicaciones y traducciones) mientras respondes
function prefetchSessionLocations() {
  if (!session) return;
  for (const q of session.queue.slice(0, 4)) {
    const t = findTip(q.key.replace(/\|[plz]$/, ""));
    if (!t) continue;
    translateTip(t).catch(() => {});
    if (session.catId === "ubicacion") pueblosDe(t.slug); else for (const l of enlacesVia(t)) sitiosVia(t, l).catch(() => {});
    if (t.lm) { sitiosLM(t).catch(() => {}); const u = t.img && fotoLM(t.img.slice(3)); if (u) { const i = new Image(); i.referrerPolicy = "no-referrer"; i.src = u; } continue; }
    if (q.simple) { for (const k of [q.key]) { const x = k && findTip(k); if (x && x.img && /^\/images\/[\w\-./%() ]+$/.test(x.img)) new Image().src = imgURL(x.img); } continue; }
    if (q.q === "mapa" || q.learn) { t.links.slice(0, 4).forEach((l) => resolveLink(l)); continue; }
    if (session.catId !== "ubicacion") t.links.slice(0, 4).forEach((l) => resolveLink(l));
  }
}

const QUIT_MSG = "¿Salir? Lo que has respondido ya está guardado y podrás continuar luego.";
function quitSession() {
  if (!session) return;
  if (session.done && !confirm(session.mode === "racha" ? "¿Terminar la racha aquí?" : QUIT_MSG)) return;
  endSession(true);
}
// popped: se ha salido con el "atrás" del móvil, así que el historial ya está en la pantalla de antes
function endSession(paused, popped) {
  if (session && session.mode === "juego") return salJuego(popped);
  if (session && session.mode === "tema") return salTema(popped);
  cierraFinal();
  document.body.classList.remove("in-session", "answered", "explica", "fija");
  const s = session;
  if (s && s.done) apunta("s", s.mode, s.leccion ? s.leccion.slug + " " + s.leccion.id : s.label || "", s.right || 0, s.wrong || 0, paused ? 1 : 0);
  if (paused && s && s.done) saveSnapshot(); else if (s) clearSnapshot(s.mode);
  session = null;
  if (s && !s.done && s.total && !paused) toast(navigator.onLine ? "No se pudo cargar ninguna tarjeta" : "Sin conexión: prueba más tarde");
  if (s && s.mode === "racha" && s.done) finRacha(s);
  else if (s && s.leccion && s.done && !paused) finLeccion(s);
  else if (s && s.done) {
    apuntaDia();
    if (s.mode === "daily" && !paused) {
      S.history.push({ d: today(), right: s.right, wrong: s.wrong });
      S.history = S.history.slice(-200);
      save();
    }
    // Confusiones de esta ronda
    const pairs = Object.entries(s.conf || {}).sort((a, b) => b[1] - a[1]).slice(0, 2)
      .map(([k]) => pairBtn(...k.split(">")));
    const first = s.mode === "practice" ? `<div class="stat"><b>${s.firstRight}/${s.shownFirst || s.goal}</b><span>a la primera</span></div>` : `<div class="stat"><b>${s.aprendidas || 0}${s.meta ? "/" + s.meta : ""}</b><span>pistas aprendidas</span></div>`;
    app.innerHTML = `
      <h1>${paused ? "Sesión en pausa" : s.mode === "daily" ? "Sesión terminada" : "Práctica terminada"}</h1>
      <div class="stats">${first}<div class="stat"><b>${s.mode === "practice" ? s.fallos || 0 : s.wrong}</b><span>fallos</span></div>${s.npts ? `<div class="stat"><b>${miles(s.pts)}</b><span>de ${miles(s.npts * 5000)} puntos en el mapa</span></div>` : ""}</div>
      ${pairs.length ? `<div class="panel"><div class="small muted" style="margin-bottom:8px">Te has liado con estos. Tócalos para ver en qué se diferencian:</div><div class="chips wrap">${pairs.join("")}</div></div>` : ""}
      ${paused ? `<button class="btn" id="cont">Continuar</button><div style="height:10px"></div>` : ""}
      ${s.mode === "practice" && !paused ? `<div class="row"><button class="btn" id="again">Otra ronda</button><button class="btn ghost" id="mode">${s.countries?.length > 1 ? "Ver qué los separa" : "Cambiar modo"}</button></div><div style="height:10px"></div>` : ""}
      ${s.mode === "daily" && !paused && dueCards().length ? `<button class="btn" id="mas20">Otra tanda (quedan ${dueCards().length})</button><div style="height:10px"></div>` : ""}
      <button class="btn ghost" id="home">${s.mode === "daily" ? "Volver al inicio" : "Volver"}</button>`;
    if ($("#mas20")) $("#mas20").onclick = () => startDaily();
    if ($("#cont")) $("#cont").onclick = () => resumeSnapshot(s.mode);
    if ($("#again")) $("#again").onclick = () => (s.tema ? empezarTema(s.tema.slug, s.tema.tema) : s.countries ? startCountryPractice(s.countries) : startPractice(s.catId, s.level));
    if ($("#mode")) $("#mode").onclick = () => (s.countries?.length > 1 ? go("dif", s.countries.join("+")) : go("practice"));
    $("#home").onclick = () => go(s.mode === "daily" ? "home" : "practice");
  } else if (popped) show(nav.tab, nav.arg, true);
  else go(nav.prev && nav.prev !== "home" ? nav.prev : currentTab === "practice" || currentTab === "pick" ? "practice" : "home", nav.prev === "country" ? nav.arg : undefined);
  prefetchAll();
  prepareOffline();
}

// Botón o gesto "atrás" del móvil (y las flechas ← de la app, que hacen lo mismo)
function goBack() { if (nav.d > 0) history.back(); else go("home"); }
window.addEventListener("popstate", (e) => {
  if (skipPop) { skipPop--; if (e.state && e.state.tab) nav = e.state; return; }
  const stay = () => { skipPop++; history.forward(); };
  const box = [...document.querySelectorAll(".lightbox")].pop(); // la de encima: la foto antes que la comparación
  if (box) { box.remove(); return stay(); }
  if (session && session.done && session.mode !== "juego" && session.mode !== "tema" && !confirm(QUIT_MSG)) return stay();
  if (!session) cierraFinal();
  scrollPos[nav.tab] = window.scrollY;
  nav = e.state && e.state.tab ? e.state : { tab: "home", d: 0 };
  if (session) return endSession(true, true);
  show(nav.tab, nav.arg, true);
});

function requeue(item, gap) {
  // Si no quedan otras tarjetas, no repetirla seguida: vuelve en 10 minutos
  if (!session.queue.length) { const c = S.cards[item.key]; if (c) { c.due = Date.now() + 10 * 60000; save(); } return; }
  session.queue.splice(Math.min(session.queue.length, gap), 0, item);
  session.total++;
}

async function nextItem() {
  if (!session) return;
  cierraFinal();
  document.body.classList.remove("fija", "answered", "explica");
  window.scrollTo(0, 0);
  // Práctica: 20 tarjetas y después, aparte, el repaso de las falladas
  if (session.goal && (session.shown >= session.goal || !session.queue.length) && !session.inRetry) {
    session.shownFirst = session.shown;
    if (session.retryQueue.length) { session.inRetry = true; session.queue = session.retryQueue; session.retryQueue = []; }
    else return endSession();
  }
  const item = session.queue.shift();
  if (!item) return endSession();
  session.current = item; session.counted = false;
  saveSnapshot();
  prefetchSessionLocations();
  if (item.type === "intro" && item.learn && !item.simple) {
    // Si no se puede saber dónde está, ni se enseña ni se pregunta
    const s = session, t = findTip(item.key), m = t && (await countryMap(t.slug));
    const spots = m && navigator.onLine ? await Promise.race([mapSpots(t, m), sleep(9000).then(() => [])]) : [];
    if (session !== s) return;
    if (!spots.length) { session.queue = session.queue.filter((q) => q.key !== item.key); session.current = null; return nextItem(); }
    return showIntro(item, m, spots);
  }
  if (item.q === "foto") Object.assign(item, { q: "pais", among: [item.key, item.other].map((k) => k.split("/")[0]) }); // de sesiones a medias: antes eran dos fotos de la guía
  if (item.type === "intro") {
    const t = !navigator.onLine && findTip(item.key);
    if (t && t.img && !(await imgCached(t.img))) return nextItem(); // sin conexión y sin la foto: otro día
    return session && showIntro(item);
  }
  const tipKey = item.key.replace(/\|[plz]$/, "");
  const tip = findTip(tipKey);
  if (!tip) {
    // Solo se borra la tarjeta si Plonkit ha quitado la pista; si el país no se ha podido cargar, se deja como está
    // Las de tus mapas no se borran nunca: en este aparato puede faltar el archivo, y al sincronizar se perderían en todos
    if (S.cards[item.key] && DATA[tipKey.split("/")[0]] && !tipKey.includes("/lm:")) { delete S.cards[item.key]; save(); }
    return nextItem();
  }
  app.innerHTML = topbar() + `<div class="loading">Cargando ubicación…</div>`;
  bindQuit();
  if (item.q === "mapa") {
    const s = session, m = await countryMap(tip.slug); // en el repaso puede no estar aún
    if (session !== s) return;
    const spots = m && navigator.onLine ? await Promise.race([mapSpots(tip, m), sleep(9000).then(() => [])]) : [];
    if (session !== s) return;
    // Sin saber dónde está de verdad no se pregunta. Si es del repaso, se deja para otro día: si no, se quedaría pendiente para siempre
    const luego = () => { const c = item.type === "card" && navigator.onLine && S.cards[item.key]; if (c) { if (!tip.lm && tip.links.length && tip.links.every((l) => RES[l] === false)) S.hidden[tip.key] = 1; else c.due = Date.now() + DAY; save(); } session.current = null; return nextItem(); };
    if (!spots.length) return luego();
    if (!session.inRetry) { session.shown++; session.counted = true; }
    if (!(await mapaListo())) { session.current = null; return nextItem(); }
    if (session !== s) return;
    const sitio = await sitioZona(tip, m, spots);
    if (session !== s) return;
    if (!sitio) { if (session.counted) session.shown--; return luego(); }
    empiezaP(); if (enLista() && tip.cats.includes("telefonos") && preguntaZonaLista(item, tip, m, spots, sitio)) return;
    return preguntaZona(item, tip, m, spots, hintHTML(item, tip, sitio.r), sitio);
  }
  let loc = null;
  if (navigator.onLine && !item.foto) {
    const pick = sitioPara(tip, session.catId).catch(() => null);
    // Con mala cobertura no se espera eternamente si la pista tiene foto: se pregunta con ella
    loc = await (tip.img && !item.locOnly ? Promise.race([pick, sleep(12000).then(() => null)]) : pick);
  }
  if (!session) return;
  const noPhoto = !loc && !(tip.img && (navigator.onLine || (await imgCached(tip.img))));
  if (!session) return;
  // Practicando con internet, sin sitio no hay pregunta: una foto suelta no es estar en la calle
  const delata = item.q === "esono" && item.type === "card" && !item.foto && navigator.onLine; // su pareja sale en la calle: con foto se sabría la respuesta
  if (!loc && (item.locOnly || noPhoto || delata || (item.type === "practice" && navigator.onLine && !item.foto))) {
    if (item.type === "card" && S.cards[item.key]) {
      if (tip.links.length && !tip.lm && tip.links.every((l) => RES[l] === false)) S.hidden[tip.key] = 1; // ya no tiene ubicaciones
      else S.cards[item.key].due = Date.now() + 3600e3; // sin conexión: más tarde
      save();
    }
    return nextItem();
  }
  if (item.segunda && loc && yaVisto(loc)) { session.current = null; return nextItem(); } // no le quedaba otra calle: mejor otro país que la misma
  loc = haciaElCoche(tip, loc);
  if (loc) { lastLink[tip.key] = loc.link; estrena(loc); }
  const s = session, map = item.q !== "esono" && !item.among && conMapa() && BY_SLUG[tip.slug] && (await mapaListo()) && GEO[codigo(tip.slug)];
  if (session !== s) return;
  if (!session.inRetry) { session.shown++; session.counted = true; }
  empiezaP(); if (map) preguntaPais(item, tip, loc, hintHTML(item, tip, loc)); else showCard(item, tip, loc);
}

function topbar() {
  let pct, label;
  if (session.mode === "racha") { pct = Math.min(100, (session.right / Math.max(1, record("racha:" + session.level))) * 100); label = `Racha: ${session.right}`; }
  else if (session.meta) { pct = ((session.aprendidas || 0) / session.meta) * 100; label = `${session.aprendidas || 0} de ${session.meta} pistas`; }
  else if (session.inRetry) { const left = session.queue.length + 1; pct = 100; label = `Repaso de fallos · ${left}`; }
  else if (session.goal) { pct = (session.shown / session.goal) * 100; label = `${session.shown}/${session.goal}`; }
  else { const left = session.queue.length + 1; pct = (session.done / (session.done + left)) * 100; label = `${session.done} hechas · ${left} en cola`; }
  return `<div class="topbar"><button class="x" id="quit" aria-label="Salir">✕</button>
    <div class="progress"><i style="width:${pct}%"></i></div>
    <span class="small muted">${label}</span></div>`;
}
function bindQuit() { $("#quit").onclick = quitSession; }

function showIntro(item, m, spots) {
  const tip = findTip(item.key);
  if (!tip) return nextItem();
  app.innerHTML = `${topbar()}
    <div class="kind">${item.otraVez ? "Otra vez, con calma: esta se te resiste" : item.simple ? `Así se reconoce ${esc(countryName(tip.slug))}` : item.learn ? `Esto solo se ve en una parte de ${esc(countryName(tip.slug))}` : "Pista nueva"}</div>
    ${tip.lm ? fotosLM(tip, "clue", 0, 1) : tip.img ? `<div class="clue" data-zoom>${imgHTML(tip.img)}</div>` : ""}
    <div class="intro-head"><span class="flag">${flag(tip.slug)}</span><b>${esc(countryName(tip.slug))}</b></div>
    ${catsHTML(tip)}
    ${tip.links.length && !item.learn ? `<p class="small muted">Te lo preguntaré en Street View, en sitios donde se ve.</p>` : ""}
    ${tipTextHTML(tip)}${m && spots ? dondeHTML(tip, m, spots) : ""}${tip.lm ? fotosLM(tip, "clue", 1) : ""}${m && spots ? "" : mapitaHTML(null, tip.slug)}${autorHTML(tip)}
    <div class="spacer"></div>
    <div class="actionbar"><button class="btn" id="ok">Entendido</button>${item.salta ? `<button class="linkbtn muted" id="sinf">Preguntarme sin enseñar antes</button>` : ""}</div>`;
  empiezaP(); bindQuit(); if (!(m && spots)) ponMapita(null, tip.slug); if ($("#sinf")) $("#sinf").onclick = () => { S.settings.sinFichas = true; save(); session.queue = session.queue.filter((q) => q.type !== "intro"); session.current = null; toast("Hecho. Se cambia en Ajustes"); nextItem(); };
  fillTranslations(app, true);
  const ok = $("#ok");
  ok.disabled = true; setTimeout(() => (ok.disabled = false), 400);
  ok.onclick = () => {
    if (ok.dataset.used) return;
    ok.dataset.used = 1; apunta("f", tip.key, tardaP(), deLeccion());
    if (item.learn) { S.learned[tip.key] = 1; save(); session.current = null; return nextItem(); }
    S.introduced[tip.key] = today();
    S.newToday++;
    S.cards[tip.key + "|p"] = S.cards[tip.key + "|p"] || newCard();
    save();
    session.done++; session.current = null;
    requeue({ type: "card", key: tip.key + "|p" }, 4);
    nextItem();
  };
}

const hintOf = (tip) => CATS.find((c) => (c.re || c.lm) && c.id === tip.cats[0]);
// En un sitio cualquiera no se pide fijarse en nada: puede no estar
const PISTA_MIRAR = { matriculas: "Google las difumina: mira el color y la forma", coche: "Mira hacia abajo: solo asoman los bordes" };
const hintHTML = (item, tip, loc) => { if (item.sinPista) return ""; if (item.repasa) return `<span class="hint">De una lección anterior</span>`; const h = ["practice", "daily"].includes(session.mode) && session.catId !== "ubicacion" && (CATS.find((c) => c.id === session.catId && (c.re || c.lm)) || (item.q && hintOf(tip))); if (session.tema && h) return `<span class="hint">Fíjate en ${ic(session.tema.tema.icon)} ${esc(session.tema.tema.nombre.toLowerCase())}</span>`; return h && !(loc && loc.c && !loc.via) ? `<span class="hint">Fíjate en ${h.icon} ${esc(h.name.toLowerCase())}${PISTA_MIRAR[h.id] ? `<br><small>${PISTA_MIRAR[h.id]}</small>` : ""}</span>` : ""; };
function showCard(item, tip, loc) {
  cierraFinal();
  const isIt = item.q === "esono", igual = iguales(tip); // el que tiene la pista igual no sale de opción: no habría forma de saberlo
  const opts = isIt ? [] : item.among ? shuffle([tip.slug, ...shuffle(item.among.filter((x) => x !== tip.slug)).slice(0, 4)]) : options(tip.slug, (session.pool || COUNTRIES.map((c) => c.slug)).filter((s) => !igual.includes(s)));
  const ask = isIt ? `${flag(item.target)} ¿Esto es ${esc(countryName(item.target))}?` : item.among && item.among.length === 2 ? (loc ? "¿En cuál de los dos estás?" : "¿De cuál de los dos es?") : loc ? "¿En qué país estás?" : "¿De qué país es esta pista?";
  app.innerHTML = `<div class="cardscreen">${topbar()}
    <div class="kind">${ask}${hintHTML(item, tip, loc)}</div>
    <div class="media">${loc ? svHTML(loc) : `<div class="clue loading-img">${imgHTML(tip.img)}</div>`}</div>
    <div class="opts">${isIt ? [["si", "✓", "Sí"], ["no", "✕", "No, es otro"]].map(([v, i, n]) => `<button class="opt" data-s="${v}" ${loc ? "" : "disabled"}><span class="f">${i}</span><span class="n">${n}</span></button>`).join("") : opts.map((s) => `<button class="opt" data-s="${s}" ${loc ? "" : "disabled"}><span class="f">${flag(s)}</span><span class="n">${esc(countryName(s))}</span></button>`).join("")}</div>
    </div><div id="back"></div>`;
  document.body.classList.add("fija"); // la tarjeta cabe entera: sin desplazamiento
  bindQuit();
  let answered = false;
  // Si a los 7 s no ha cargado, se ofrece otra salida
  const media = app.querySelector(".media");
  const slow = setTimeout(() => {
    if (answered || !media.isConnected) return;
    const b = document.createElement("button");
    b.className = "rescue";
    b.textContent = "¿No carga? Saltar esta tarjeta";
    b.onclick = () => { if (answered || !session) return; skipCard(item, 10 * 60000); };
    media.appendChild(b);
  }, 7000);
  const loaded = () => { clearTimeout(slow); media.querySelector(".rescue")?.remove(); };
  if (loc) { media.querySelector("iframe")?.addEventListener("load", loaded); botonNegro(media, loc, () => (answered || !session ? false : (clearTimeout(slow), otroSitio(item)))); }
  else {
    // No dejar responder hasta ver la foto
    const img = app.querySelector(".clue img");
    const enable = () => { loaded(); app.querySelector(".clue")?.classList.remove("loading-img"); app.querySelectorAll(".opt").forEach((b) => (b.disabled = false)); };
    if (!img || (img.complete && img.naturalWidth)) enable();
    else {
      img.addEventListener("load", enable);
      // El primer error prueba la copia de Plonkit; si también falla, la tarjeta se deja para luego en vez de preguntar a ciegas
      let errors = 0;
      img.addEventListener("error", () => {
        if (++errors < 2 || answered || !session || !img.isConnected) return;
        toast("No se pudo cargar la foto: esa tarjeta queda para luego");
        skipCard(item, 3600e3);
      });
    }
  }
  app.querySelectorAll(".opt").forEach((b) => (b.onclick = () => { if (answered) return; answered = true; loaded(); answer(item, tip, loc, b.dataset.s); }));
}

// La misma pregunta en otro sitio
function otroSitio(item) {
  if (!session) return false;
  if (session.counted) session.shown--;
  session.current = null; session.queue.unshift(item);
  setTimeout(nextItem, 0); // primero se apunta que ese sitio está en negro
}
// Pasa a la siguiente sin contar esta como respondida
function skipCard(item, wait) {
  if (!session) return;
  if (item.type === "card" && S.cards[item.key]) { S.cards[item.key].due = Date.now() + wait; save(); }
  if (session.counted) session.shown--;
  session.current = null;
  nextItem();
}

// where: el resultado de una pregunta de mapa (acierto y a qué distancia)
function answer(item, tip, isLoc, chosen, where) {
  const isIt = item.q === "esono";
  const right = isIt ? (tip.slug === item.target ? "si" : "no") : tip.slug;
  const correct = where ? where.correct : chosen === right;
  app.querySelectorAll(".opt").forEach((b) => {
    b.disabled = true;
    if (b.dataset.s === right) b.classList.add("good");
    else if (b.dataset.s === chosen) b.classList.add("bad");
  });
  // En «¿Esto es Japón?» el país confundido es Japón, y solo si dijiste que sí a otro
  if (isIt) chosen = correct || tip.slug === item.target ? null : item.target;
  if (!correct && chosen) {
    const c = (S.confusion[tip.slug] = S.confusion[tip.slug] || {});
    c[chosen] = (c[chosen] || 0) + 1;
  }
  apuntaRespuesta(item, tip, isLoc, correct, correct ? "" : session.lio ? session.lio[1] : chosen);
  let again = false;
  if (item.type === "card") {
    if (!S.cards[item.key]) S.cards[item.key] = newCard();
    again = grade(item.key, correct);
    if (!again && session.liadas?.includes(item.key)) aManana(item.key, 1 / S.cards[item.key].ease); else if (!again) { session.aprendidas = (session.aprendidas || 0) + 1; (session.sabidas = session.sabidas || []).push(item.key); }
  }
  // Decir que otro país es el tuyo también es no saberse la pista: la tuya vuelve mañana
  if (!correct && item.suya && !item.retry && !session.inRetry) {
    const k = item.suya; if (S.cards[k] && !session.liadas?.includes(k)) aManana(k, .6); // confundir otro país con el tuyo es menos grave que no reconocer el tuyo
    (session.liadas = session.liadas || []).push(k);
    if (session.sabidas?.includes(k)) { session.sabidas = session.sabidas.filter((x) => x !== k); session.aprendidas--; }
    if (session.leccion) (session.res = session.res || {})[k.replace(/\|[pz]$/, "")] = false;
  }
  session.done++; session.current = null;
  if (correct) session.right++; else { session.wrong++; if (!session.inRetry) session.fallos = (session.fallos || 0) + 1; }
  if (!correct && session.mode === "racha") { session.queue = []; session.ultimo = [tip.slug, chosen]; }
  suena(correct ? "bien" : "mal");
  if (correct && !item.retry && !session.inRetry) session.firstRight++;
  if (!correct && chosen) { session.conf = session.conf || {}; const k = [tip.slug, chosen].sort().join(">"); session.conf[k] = (session.conf[k] || 0) + 1; }
  // En una lección se apunta qué has acertado a la primera
  if (session.leccion && tip.slug === session.leccion.slug && !item.retry && !session.inRetry) { session.res = session.res || {}; session.res[tip.key] = session.res[tip.key] !== false && correct; if (!correct && isLoc) (session.donde = session.donde || {})[tip.key] = isLoc; }
  // Si una se atraganta, no se insiste sin fin: a la tercera se deja para mañana
  if (!correct && again && (item.veces = (item.veces || 0) + 1) >= 3) { Object.assign(S.cards[item.key], { s: "review", step: 2, ivl: 1, due: Date.now() + DAY - 3 * 3600000 }); again = false; }
  // Lo que se pregunta en una lección y ya tocaba repasar cuenta como repasado
  const suya = S.cards[tip.key + (tip.main && item.q !== "mapa" ? "|p" : "|z")];
  if ((item.repasa || item.sinPista) && !item.retry && !session.inRetry && item.type === "practice" && suya && suya.due <= Date.now()) { grade(tip.key + (tip.main && item.q !== "mapa" ? "|p" : "|z"), correct); if (!correct) Object.assign(suya, { s: "review", step: 2, due: Date.now() + DAY - 3 * 3600000 }); }
  if (again) requeue(item, correct ? 4 : 3);
  // Si te has liado con otra que ya conoces, sale enseguida: verlas seguidas es lo que enseña a distinguirlas
  const [esta, otra] = session.lio || []; session.lio = null; const visto = (session.lios = session.lios || []);
  if (otra && ["daily", "practice"].includes(session.mode) && !session.inRetry && S.learned[otra] && !visto.includes(otra) && visto.length < 4 && !session.queue.slice(0, 3).some((q) => q.key.startsWith(otra))) {
    visto.push(otra, esta); const i = session.queue.findIndex((q) => q.key.replace(/\|z$/, "") === otra && q.type !== "intro"), q = i >= 0 ? session.queue.splice(i, 1)[0] : { type: "practice", key: otra, q: "mapa" };
    session.queue.splice(1, 0, q); if (i < 0) { session.total++; if (session.goal) session.goal++; }
  }
  if (!correct && item.type === "practice" && session.mode === "practice" && !item.retry && !session.inRetry && (porEstrenar(tip) || !navigator.onLine) && !session.retryQueue.some((q) => q.key === item.key)) session.retryQueue.push({ ...item, retry: true });
  // Si no le quedan más calles, volver a enseñar la misma foto no sirve: se explica otra vez, y mañana vuelve
  else if (!correct && session.leccion && item.type === "practice" && tip.slug === session.leccion.slug && !item.retry && !session.inRetry && !session.retryQueue.some((q) => q.key === tip.key)) session.retryQueue.push({ type: "intro", learn: true, simple: item.q !== "mapa", otraVez: true, key: tip.key });
  // Lo que se vuelve a fallar en el repaso de fallos se explica otra vez antes de preguntarlo por última vez
  if (!correct && session.inRetry && session.mode === "practice" && !item.otra) { if (session.leccion && tip.slug === session.leccion.slug) session.queue.push({ type: "intro", learn: true, simple: item.q !== "mapa", otraVez: true, key: tip.key }); session.queue.push({ ...item, otra: true }); }
  if (!correct && session.mode === "practice" && !item.retry && session0.fallos.length < 5 && !session0.fallos.includes(tip.key)) session0.fallos.push(tip.key);
  save();
  saveSnapshot();
  if (navigator.vibrate) try { navigator.vibrate(correct ? 15 : [30, 40, 30]); } catch {}
  // Hoja inferior: veredicto + Siguiente siempre a mano, explicación desplazable debajo
  const closed = false; // la pista sale siempre, sin tener que pedirla
  const era = `${flag(tip.slug)} ${esc(countryName(tip.slug))}`;
  $("#back").innerHTML = `<div class="sheet ${correct ? "good" : "bad"} ${closed ? "collapsed" : ""} ${where && !where.lista ? "where" : ""}">
      <div class="grab"></div>
      <div class="sheet-head">
        <div class="verdict ${correct ? "good" : "bad"}">${where ? `${where.title}<br><span class="small muted">${where.sub}</span>`
          : correct ? (isIt && right === "no" ? `✓ ¡Bien! Era ${era}` : `✓ ¡Correcto! ${era}`)
          : isIt ? (chosen ? `✗ No, era ${era}` : `✗ Sí que era ${era}`)
          : `<span class="small muted">Elegiste ${esc(countryName(chosen))}</span><br>✗ Era ${era}`}</div>
        <button class="btn" id="next">${session.mode === "racha" && !correct ? "Ver mi racha" : "Siguiente"}</button>
      </div>
      <button class="whybtn" id="why">${closed ? "Ver por qué ▾" : "Ocultar explicación ▴"}</button>
      <div class="sheet-body">
        ${where && !where.lista ? "" : mapitaHTML(isLoc, tip.slug)}
        ${calleHTML(tip.key, isLoc)}
        ${correct || !chosen || item.dif ? "" : `<button class="btn ghost small cmpbtn" data-cmp="${tip.slug}>${esc(chosen)}>${esc(tip.cats[0] || "")}">${ic("dif")} ${esc(countryName(tip.slug))} o ${esc(countryName(chosen))}: ver las diferencias</button>`}
        ${where?.contraste || ""}${varianteHTML(tip, isLoc)}${isLoc && delCoche(tip) ? `<p class="small muted">Google tapa con suelo el centro de su coche: en la calle solo asoman la antena y los bordes. En la foto se ve mejor.</p>` : ""}
        ${tip.lm ? explicaLM(tip) : tip.img && isLoc ? `<p class="small muted seek">${isLoc.c && !isLoc.via ? `Una pista de ${esc(countryName(tip.slug))}. Búscala en la calle; no siempre sale:` : varianteDe(tip, isLoc.link) ? "La foto de la guía, que puede ser de otra de las variantes:" : "La pista de este sitio:"}</p><div class="clue small-clue" data-zoom>${imgHTML(tip.img)}</div>` : ""}
        ${tip.lm ? "" : catsHTML(tip) + tipTextHTML(tip)}
        ${enCambioHTML(item, tip, chosen)}
        ${malHTML()}<button class="linkbtn muted" id="hide">No volver a mostrar esta tarjeta</button>
      </div>
    </div>`;
  ataMal(tip, isLoc); if (!where || where.lista) ponMapita(isLoc, tip.slug);
  $("#hide").onclick = () => {
    if (!confirm("¿Ocultar esta tarjeta? Puedes recuperarla en Ajustes.")) return;
    S.hidden[tip.key] = 1; save(); apunta("o", tip.key);
    const before = session.queue.length;
    session.queue = session.queue.filter((q) => q.key.replace(/\|[plz]$/, "") !== tip.key);
    session.retryQueue = session.retryQueue.filter((q) => q.key.replace(/\|[plz]$/, "") !== tip.key);
    session.total -= before - session.queue.length;
    toast("Tarjeta oculta");
  };
  document.body.classList.add("answered");
  const sheet = $("#back .sheet");
  document.body.classList.toggle("explica", !closed);
  const toggle = () => {
    document.body.classList.toggle("explica", !sheet.classList.toggle("collapsed"));
    $("#why").textContent = sheet.classList.contains("collapsed") ? "Ver por qué ▾" : "Ocultar explicación ▴";
  };
  $("#why").onclick = toggle;
  $("#back .grab").onclick = toggle;
  fillTranslations($("#back"), true);
  const nx = $("#next");
  nx.disabled = true; setTimeout(() => (nx.disabled = false), 350);
  nx.onclick = async () => {
    if (nx.dataset.used) return;
    nx.dataset.used = 1; apuntaLectura();
    document.body.classList.remove("answered", "explica");
    if (session.mode === "daily") await maybeUnlock();
    nextItem();
  };
}

/* ---------------- Pantallas ---------------- */

let currentTab = "home";
/* Historial: cada pantalla es una entrada con su profundidad (Inicio = 0), para que el botón o
   gesto "atrás" vuelva a la pantalla anterior y, desde Inicio, salga de la app a la primera. */
let nav = { tab: "home", d: 0 };
let skipPop = 0;
const scrollPos = {};
function hist(how, st) { nav = st; try { history[how](st, ""); } catch {} }
function go(tab, arg) {
  scrollPos[nav.tab] = window.scrollY;
  if (tab === "home" && nav.d > 0) { const n = nav.d; nav = { tab: "home", d: 0 }; skipPop++; history.go(-n); }
  else if (tab === nav.prev && (!arg || arg === nav.arg)) { nav = { tab, d: nav.d - 1, prev: nav.pp }; skipPop++; history.back(); return show(tab, arg, true); }
  else if (nav.d === 0 && tab !== "home" || (tab === "country" || tab === "pick" || tab === "mapas" || tab === "dif") && nav.tab !== tab && !nav.s)
    hist("pushState", { tab, arg, d: nav.d + 1, prev: nav.tab, pp: nav.prev });
  else hist("replaceState", { tab, arg, d: nav.d, prev: nav.prev, pp: nav.pp });
  return show(tab, arg);
}
async function show(tab, arg, back) {
  cierraFinal();
  currentTab = tab;
  document.body.dataset.tab = tab;
  if (trObserver) { trObserver.disconnect(); trObserver = null; }
  document.body.classList.remove("fija");
  document.querySelectorAll("#tabs button").forEach((b) => b.classList.toggle("on", b.dataset.tab === tab || (tab === "country" && b.dataset.tab === "countries") || ((tab === "pick" || tab === "mapas" || tab === "mecanicas") && b.dataset.tab === "practice")));
  window.scrollTo(0, 0);
  const screens = { home: renderHome, practice: renderPractice, mecanicas: renderMecanicas, countries: renderCountries, country: renderCountry, settings: renderSettings, pick: renderPick, mapas: renderMapas, dif: renderDif };
  await screens[tab](arg);
  // Al volver a una lista larga, se queda por donde ibas
  if (back && currentTab === tab && !session) window.scrollTo(0, scrollPos[tab] || 0);
}
document.querySelectorAll("#tabs button").forEach((b) => (b.onclick = () => { if (!session && !starting) go(b.dataset.tab); }));

async function renderHome() {
  rollDay();
  await Promise.all([...new Set([...S.unlocked, ...cursosEmpezados().slice(0, 12)])].map(loadCountryLocal));
  if (currentTab !== "home") return;
  if (!session) for (const s of Object.keys(S.curso || {})) if (DATA[s]) recupera(s);
  const due = dueCards().length, esperan = LM ? 0 : Object.entries(S.cards).filter(([k, c]) => k.includes("/lm:") && c.due <= Date.now()).length;
  const fresh = Math.min(newLeftToday(), newTipsAvailable(999).length || (S.unlocked.some((s) => !DATA[s]) ? newLeftToday() : 0));
  const daily = getSnapshot("daily"), prac = getSnapshot("practice"), part = juegoGuardado(), dias = diasSeguidos();
  const level = S.settings.level, clave = level + (conAnteriores(level) ? "+" : ""), rec = record("mundo:" + clave), n = due + fresh;
  const tipos = ["bolardos", "lineas", "postes", "senales", "matriculas", "arquitectura", "naturaleza", "coche"].map((id) => CATS.find((c) => c.id === id));
  app.innerHTML = `
    <section class="hero"><div class="vista"><div class="world"></div></div>
      <div class="hero-top"><b class="logo">Plonk</b>${dias ? `<span class="fuego">${ic("racha")}${dias} ${dias === 1 ? "día" : "días"}</span>` : ""}</div>
      <div class="hero-in"><h1>¿Dónde estás?</h1>
        <p class="lema">Cinco calles de verdad. Mira bien y márcalas en el mapa.</p>
        ${part ? `<button class="btn big" id="sigue">Seguir en la ronda ${Math.min(RONDAS, part.hechas + 1)} de ${RONDAS}</button><div style="height:10px"></div>` : ""}
        <button class="btn big ${part ? "ghost" : ""}" id="jugar">${part ? "Partida nueva" : "Jugar"}</button>
        ${nivelHTML(level)}
        <p class="rec">${esc(descNivel(level))}. ${rec ? `Tu récord: <b>${miles(rec)}</b>` : "Máximo: 25.000 puntos"}</p></div></section>
    <div class="lista tres">
      ${!LM && esperan ? filaHTML('id="faltan"', "mapa", "Faltan tus mapas en este aparato", `${esperan} ${esperan === 1 ? "pista de tu repaso espera" : "pistas de tu repaso esperan"} a que los cargues`) : ""}
      ${prac ? filaHTML('id="cont"', "libro", "Seguir practicando", esc(snapshotLabel(prac).replace(/^Continuar /, ""))) : ""}
      ${n || daily ? filaHTML('id="start"', "libro", daily ? "Seguir el repaso" : "Repaso de hoy", daily ? esc(snapshotLabel(daily)) : (n > TANDA + 5 ? `${n} pistas, de ${TANDA} en ${TANDA}` : `${n} ${n === 1 ? "pista" : "pistas"} de las que ya has visto`)) : ""}
      ${filaHTML('id="jpais"', "mapa", "Jugar en un país", "Las cinco rondas en el que elijas")}
      ${filaHTML('id="jracha"', "racha", "Racha de países", "Uno detrás de otro hasta que falles", record("racha:" + clave) || "")}
    </div>
    <div class="cabecera"><h2>Practica una cosa</h2><button class="enlace" id="todos">Ver todas</button></div>
    <div class="tira">${tipos.map((c) => fichaHTML(`data-c="${c.id}"`, c.id, c.name, "", fotoTipo(c.id))).join("")}</div>
    ${cursoHTML()}
    <div id="install" style="margin-top:14px">${installHTML(false)}</div>
    <p class="small muted" style="margin-top:40px">Contenido de Plonk It (plonkit.net), licencia CC BY-NC-SA 4.0. Panorámicas © Google. Mapas © OpenStreetMap, OpenMapTiles (con OpenFreeMap) y geoBoundaries (CC BY 4.0). Pueblos de GeoNames (CC BY 4.0) y prefijos de libphonenumber (Apache 2.0).</p>`;
  if ($("#faltan")) $("#faltan").onclick = () => { go("settings"); setTimeout(() => $("#lmimp")?.scrollIntoView({ block: "center" }), 400); };
  $("#todos").onclick = () => go("practice"); app.querySelectorAll("[data-c]").forEach((b) => (b.onclick = () => startPractice(b.dataset.c, S.settings.level)));
  setTimeout(() => ponPortada(app.querySelector(".hero .vista")), 60);
  drawWorld(app.querySelector(".world"));
  bindInstall();
  $("#jugar").onclick = () => { if (part && !confirm("¿Empezar otra? La que tienes a medias se pierde.")) return; olvidaJuego(); jugar({ level: S.settings.level }); };
  if ($("#sigue")) $("#sigue").onclick = () => jugar({ sigue: part });
  $("#jpais").onclick = () => go("pick"); $("#jracha").onclick = jugarRacha;
  ataNivel(() => { const y = scrollY; renderHome().then(() => scrollTo(0, y)); });
  ataCurso();
  if ($("#start")) $("#start").onclick = () => (daily ? resumeSnapshot("daily") : startDaily());
  if ($("#cont")) $("#cont").onclick = () => resumeSnapshot("practice");
}

function renderPractice() {
  const level = S.settings.level;
  const snap = getSnapshot("practice");
  const lp = S.settings.lastPractice;
  const pairs = confusedPairs().slice(0, 4);
  const lpLabel = lp ? (lp.countries ? lp.countries.filter((x) => BY_SLUG[x]).map(countryName).join(", ") : `${CATS.find((c) => c.id === lp.catId)?.name}, en ${LEVELS[lp.level]?.name.toLowerCase()}`) : "";
  const hay = (id) => { const c = CATS.find((x) => x.id === id); return c && (!c.lm || (LM && Object.values(LM.paises).some((p) => p.c?.[id]))) ? c : null; };
  // Siete por fila en el PC: cada grupo cabe en una
  const GRUPOS = [["En la carretera", ["bolardos", "lineas", "guardarrailes", "chevrons", "postes", "infraestructura", "rutas"]], ["Señales y letras", ["senales", "stop", "peatones", "escudos", "matriculas", "idioma", "telefonos"]],
    ["El sitio y lo que pasa por él", ["naturaleza", "vegetacion", "arquitectura", "ciudades", "paradas", "vehiculos", "coche"]]];
  app.innerHTML = `
    <div class="cabecera"><h1>Practicar</h1><div class="nivel">${nivelHTML(level)}<p class="small muted">${esc(descNivel(level))}</p></div></div>
    ${metasHTML(true)}
    <div class="lista tres">${filaHTML('id="mecs"', "coche", "Mecánicas", "Generaciones, cámaras, sol y lado de la calle")}${snap ? filaHTML('id="cont"', "libro", "Seguir donde lo dejaste", esc(snapshotLabel(snap).replace(/^Continuar /, ""))) : ""}${lp && lpLabel ? filaHTML('id="repeat"', "racha", "Repetir lo último", esc(lpLabel)) : ""}${["mezcla", "ubicacion"].slice(0, Math.max(0, 2 - !!snap - !!(lp && lpLabel)) || 1).map((id) => filaHTML(`data-c="${id}"`, id, id === "mezcla" ? "Todo mezclado" : "Sitios al azar", id === "mezcla" ? "Pistas de todos los tipos" : "Sin decirte en qué fijarte")).join("")}</div>
    ${GRUPOS.map(([n, ids]) => { const l = ids.map(hay).filter(Boolean); return l.length ? `<h3>${n}</h3><div class="fichas siete">${l.map((c) => fichaHTML(`data-c="${c.id}"`, c.id, c.name, "", fotoTipo(c.id))).join("")}</div>` : ""; }).join("")}
    <div class="cabecera"><h2>Un país</h2><button class="enlace" id="pickc">Elegir uno o varios</button></div>
    ${(S.settings.recent || []).length ? `<div class="chips recent">${S.settings.recent.filter((x) => BY_SLUG[x]).map((x) => `<button class="chip" data-rc="${x}">${flag(x)} ${esc(countryName(x))}</button>`).join("")}</div>` : `<p class="small muted">Con uno, eliges qué practicar dentro de él. Con dos o más, aprendes a distinguirlos.</p>`}
    ${pairs.length ? `<h3>Los que más confundes</h3><div class="chips wrap">${pairs.map(([a, b, n]) => pairBtn(a, b, ` <span class="muted">${n} fallos</span>`)).join("")}</div>` : ""}
    <section id="clases">${PORCLASE ? clasesHTML() : ""}</section>`;
  $("#mecs").onclick = () => go("mecanicas"); $("#pickc").onclick = () => go("pick"); ponClases($("#clases"));
  ataMetas("practice");
  if ($("#cont")) $("#cont").onclick = () => resumeSnapshot("practice");
  if ($("#repeat")) $("#repeat").onclick = () => { clearSnapshot("practice"); lp.countries ? startCountryPractice(lp.countries) : startPractice(lp.catId, lp.level); };
  app.querySelectorAll("[data-rc]").forEach((b) => (b.onclick = () => go("country", b.dataset.rc)));
  ataNivel(renderPractice);
  app.querySelectorAll("[data-c]").forEach((b) => (b.onclick = () => startPractice(b.dataset.c, S.settings.level)));
}

let pickSel = [];
function renderPick() {
  const order = unlockOrder();
  app.innerHTML = `
    <div class="topbar"><button class="x" id="b" aria-label="Volver">←</button><b>Elige país</b></div>
    <p class="small muted"><b>Jugar:</b> cinco sitios de un país y su mapa. <b>Practicar:</b> sus pistas y dónde se ven. <b>Diferenciar:</b> marca de dos a cinco y mira qué los separa.</p>
    <input id="q" class="search" type="search" placeholder="Buscar país…" autocomplete="off">
    <div class="clist" id="plist">${order.map((x) => `<label class="citem pick" data-name="${esc(countryName(x).toLowerCase() + " " + (BY_SLUG[x]?.title || "").toLowerCase())}">
      <span class="flag">${flag(x)}</span><span class="info"><b>${esc(countryName(x))}</b></span>
      <input type="checkbox" value="${x}" ${pickSel.includes(x) ? "checked" : ""}></label>`).join("")}</div>
    <div class="sticky row" ${pickSel.length ? "" : "hidden"}><button class="btn" id="play" ${pickSel.length === 1 ? "" : "hidden"}>Jugar</button><button class="btn dos" id="go">${pickSel.length > 1 ? `Diferenciar (${pickSel.length})` : "Practicar"}</button></div>`;
  $("#b").onclick = goBack;
  const norm = (x) => x.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  $("#q").oninput = (e) => {
    const q = norm(e.target.value.trim());
    app.querySelectorAll(".pick").forEach((el) => (el.style.display = !q || norm(el.dataset.name).includes(q) ? "" : "none"));
  };
  app.querySelectorAll(".pick input").forEach((cb) => (cb.onchange = () => {
    if (cb.checked && pickSel.length >= MAX_DIF) { cb.checked = false; return toast("Como mucho, cinco países"); }
    pickSel = cb.checked ? [...pickSel, cb.value] : pickSel.filter((x) => x !== cb.value);
    const g = $("#go");
    g.parentElement.hidden = !pickSel.length; $("#play").hidden = pickSel.length !== 1;
    g.textContent = pickSel.length > 1 ? `Diferenciar (${pickSel.length})` : "Practicar";
  }));
  $("#play").onclick = () => { const [slug] = pickSel; pickSel = []; jugar({ slug }); };
  $("#go").onclick = () => { const sel = pickSel; if (sel.length > 1) return go("dif", sel.join("+")); pickSel = []; startCountryPractice(sel); };
}

function countryItem(slug) {
  const unlocked = S.unlocked.includes(slug);
  const p = DATA[slug] ? countryProgress(slug) : null;
  const cur = S.curso && S.curso[slug] && Object.keys(S.curso[slug].h || {}).length, e = cur && DATA[slug] ? estadoCurso(slug) : null;
  const right = e ? `<span class="badge on">${e.n}/${e.total}</span>` : unlocked ? (p ? `<span class="badge on">${Math.round(p.pct * 100)}%</span>` : `<span class="badge on">✓</span>`) : `<span class="badge">+ Añadir</span>`;
  const CONT = { Europe: "Europa", Asia: "Asia", Africa: "África", "North America": "Norteamérica", "South America": "Sudamérica", Oceania: "Oceanía", Antarctica: "Antártida" };
  const sub = p && unlocked ? `${p.seen}/${p.total} vistas · ${p.mastered} dominadas` : (BY_SLUG[slug]?.cat || []).map((c) => CONT[c] || c).join(", ");
  return `<button class="citem ${unlocked ? "" : "locked"}" data-slug="${slug}">
    <span class="flag">${flag(slug)}</span>
    <span class="info"><b>${esc(countryName(slug))}</b><span class="small muted">${esc(sub)}</span>
    ${p && unlocked ? `<div class="progress" style="margin-top:6px"><i style="width:${p.pct * 100}%"></i></div>` : ""}</span>
    ${right}</button>`;
}
function bindCountryItems() {
  app.querySelectorAll(".citem").forEach((b) => (b.onclick = () => go("country", b.dataset.slug)));
}

async function renderCountries() {
  await Promise.all(S.unlocked.map(loadCountryLocal));
  if (currentTab !== "countries") return;
  const order = unlockOrder();
  const unl = order.filter((s) => S.unlocked.includes(s));
  const CONTS = [["Europe", "Europa"], ["Asia", "Asia"], ["Africa", "África"], ["North America", "Norteamérica"], ["South America", "Sudamérica"], ["Oceania", "Oceanía"], ["Antarctica", "Antártida"]];
  const byName = (a, b) => countryName(a).localeCompare(countryName(b), "es");
  const groups = CONTS.map(([id, name]) => [name, order.filter((x) => (BY_SLUG[x].cat || [])[0] === id).sort(byName)]).filter(([, l]) => l.length);
  const rest = order.filter((x) => !CONTS.some(([id]) => (BY_SLUG[x].cat || [])[0] === id));
  if (rest.length) groups.push(["Otros", rest]);
  app.innerHTML = `
    <h1>Países</h1>
    <input id="cq" class="search" type="search" placeholder="Un país, «postes de Brasil» o «Chequia y Eslovaquia»" autocomplete="off">
    <div id="cres" class="lista"></div>
    <div class="world"></div>
    <p class="small muted center">En amarillo, los ${unl.length} que ya están en tu repaso. Toca cualquiera para ver sus pistas.</p>
    ${groups.map(([name, l]) => `<h2 class="cont">${name}</h2><div class="clist">${l.map(countryItem).join("")}</div>`).join("")}`;
  drawWorld(app.querySelector(".world"));
  const norm = (x) => x.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  $("#cq").oninput = (e) => {
    const q = norm(e.target.value.trim());
    app.querySelectorAll(".citem").forEach((el) => (el.style.display = !q || norm(countryName(el.dataset.slug) + " " + (BY_SLUG[el.dataset.slug]?.title || "")).includes(q) ? "" : "none"));
    app.querySelectorAll("h2, .world, main > p").forEach((h) => (h.style.display = q ? "none" : "")); app.querySelectorAll(".clist").forEach((l) => (l.style.display = [...l.children].some((x) => x.style.display !== "none") ? "" : "none"));
    buscaMas(q, norm);
  };
  bindCountryItems();
}

// «postes de brasil» abre ese tema; «chequia y eslovaquia», su comparación; «bolardos», practicarlos
let buscaN = 0;
async function buscaMas(q, norm) {
  const yo = ++buscaN, c = $("#cres"); if (!c) return; if (q.length < 3) return (c.innerHTML = "");
  const ws = q.split(/[^a-z0-9]+/).filter((w) => w.length > 2 && !["del", "los", "las", "entre", "que", "diferencia", "como", "son", "para"].includes(w)), raiz = (w) => w.replace(/(es|s)$/, "");
  const casa = (n) => norm(n).split(/[^a-z0-9]+/).filter((w) => w.length > 2), paises = COUNTRIES.map((x) => [x.slug, casa(countryName(x.slug)).filter((w) => !["del", "las", "los", "islas"].includes(w))]).filter(([, n]) => n.length && n.every((w) => ws.some((v) => w === v || (v.length > 3 && w.startsWith(v))))).map(([s]) => s).slice(0, 3);
  const resto = ws.filter((v) => !paises.some((s) => casa(countryName(s)).some((w) => w.startsWith(v)))), de = (n) => resto.length > 0 && resto.every((v) => casa(n).some((w) => w.startsWith(v) || raiz(v) === raiz(w))), filas = [];
  if (paises.length > 1 && !resto.length) filas.push([filaHTML('data-r="0"', "dif", `Comparar ${esc(countryName(paises[0]))} y ${esc(countryName(paises[1]))}`, "Sus pistas, frente a frente"), () => openCompare(paises[0], paises[1])]);
  if (!paises.length) for (const x of CATS.filter((x) => (x.re || x.lm) && de(x.name)).slice(0, 3)) filas.push([filaHTML('data-r="0"', x.id, `Practicar ${esc(enMinuscula(x.name))}`, "En todos los países"), () => startPractice(x.id, S.settings.level)]);
  if (paises.length && resto.length) { const s = paises[0]; try { await loadCountry(s); } catch {} const temas = await temasDe(s).catch(() => []); if (yo !== buscaN || !$("#cres")) return;
    const cat = CATS.find((x) => (x.re || x.lm) && de(x.name)); for (const t of temas.filter((t) => de(t.nombre) || (cat && t.icon === cat.id)).slice(0, 8)) filas.push([filaHTML('data-r="0"', t.icon, `${esc(t.nombre)} de ${esc(countryName(s))}`, esc(t.desc)), () => abreTema(s, t)]); }
  if (yo !== buscaN) return; c.innerHTML = filas.map(([h], i) => h.replace('data-r="0"', `data-r="${i}"`)).join(""); c.querySelectorAll("[data-r]").forEach((b) => (b.onclick = filas[b.dataset.r][1]));
  if (!filas.length && ![...app.querySelectorAll(".citem")].some((e) => e.style.display !== "none")) c.innerHTML = `<p class="small muted">No hay nada con eso. Prueba con un país, un tipo de pista o las dos cosas: «postes de Brasil».</p>`;
}

// Mapa del mundo: tus países en color. Tocar uno abre su guía
let WORLD = null;
async function drawWorld(box) {
  if (!box) return;
  if (!WORLD) try { const r = await pide("/mapas/mundo.json", 10000); if (r.ok) WORLD = await r.json(); } catch {}
  if (!WORLD || !box.isConnected) return box.remove();
  const slugOf = {};
  for (const c of COUNTRIES) { const k = c.code.slice(0, 2).toUpperCase(); if (!slugOf[k] || c.code.length === 2) slugOf[k] = c.slug; }
  const cls = (k) => { const x = slugOf[k]; return !x ? "none" : !S.unlocked.includes(x) ? "yes" : DATA[x] && countryProgress(x).pct >= UNLOCK_THRESHOLD ? "mine done" : "mine"; };
  const at = (k) => (slugOf[k] ? ` data-slug="${slugOf[k]}"` : "");
  box.innerHTML = `<svg viewBox="0 0 ${WORLD.w} ${WORLD.h}" role="img" aria-label="Mapa del mundo con tus países">
    ${Object.entries(WORLD.p).map(([k, d]) => `<path class="${cls(k)}"${at(k)} d="${d}"/>`).join("")}
    ${Object.entries(WORLD.d).filter(([k]) => slugOf[k]).map(([k, [x, y]]) => `<circle class="${cls(k)}"${at(k)} cx="${x}" cy="${y}" r="3.5"/>`).join("")}</svg>`;
  box.onclick = (e) => { const x = e.target.closest("[data-slug]"); if (x) go("country", x.dataset.slug); };
}

let guideReq = 0;
async function renderCountry(slug) {
  const my = ++guideReq;
  loadingScreen(`Cargando ${countryName(slug)}…`);
  let d;
  try { d = await loadCountry(slug); }
  catch (e) {
    if (my !== guideReq) return;
    app.innerHTML = `<div class="panel">No se pudo cargar ${esc(countryName(slug))}. ${navigator.onLine ? "Inténtalo de nuevo en un rato." : "Parece que no tienes conexión."}</div><button class="btn ghost" id="b">Volver</button>`;
    $("#b").onclick = goBack; return;
  }
  if (currentTab !== "country" || my !== guideReq) return;
  const views = d.steps.flatMap((st) => st.tips.filter((t) => t.img && !t.graf));
  const cover = views.find((t) => t.main && t.cats.includes("naturaleza")) || views.find((t) => t.main && t.cats.includes("arquitectura")) || views.find((t) => t.main) || views[0];
  app.innerHTML = `
    <div class="cover">${cover ? imgHTML(cover.img) : ""}<button class="x" id="b" aria-label="Volver">←</button><h1>${esc(countryName(slug))} ${flag(slug)}</h1></div>
    <div class="row dosbtn"><button class="btn" id="pj">Jugar aquí</button><button class="btn dos" id="pc">De todo un poco</button></div>${record("pais:" + slug) ? `<p class="small muted center" style="margin-top:8px">Tu récord aquí: ${miles(record("pais:" + slug))} de 25.000</p>` : ""}
    ${BY_SLUG[slug]?.solo ? `<p class="small muted center" style="margin:12px 0">Plonk It aún no tiene guía de este país: todo sale de tus mapas.</p>` : `<div class="small muted" style="margin:12px 0 6px">¿En qué se diferencia de…?</div>`}
    <div class="chips wrap" style="margin-bottom:12px">${(BY_SLUG[slug]?.solo ? [] : lookalikes(slug, 4)).map((x) => `<button class="chip" data-cmp="${slug}>${x}">${flag(x)} ${esc(countryName(x))}</button>`).join("")}</div>
    ${(() => { const c = estadoCurso(slug); return c.sigue ? `<div class="lista">${filaHTML(`data-lec="${esc(c.sigue.id)}"`, "libro", c.n ? `Seguir el curso: ${esc(enMinuscula(c.sigue.nombre))}` : "Empezar el curso", c.n ? `Lección ${c.n + 1} de ${c.total}` : `De lo más básico a lo raro, en ${c.total} lecciones cortas`)}</div>` : ""; })()}
    <nav class="saltos">${[["s-practicar", "Practicar"], ["s-mapas", "Mapas"], ["s-curso", "Curso"], ...(BY_SLUG[slug]?.solo ? [] : [["s-guia", "Guía completa"]])].map(([id, n]) => `<button data-salto="${id}">${n}</button>`).join("")}</nav>
    <div id="temas"></div>
    ${rutaHTML(slug)}
    ${BY_SLUG[slug]?.solo ? "" : `<h2 id="s-guia">Guía completa</h2>`}
    <div class="steps">${(BY_SLUG[slug]?.solo ? [] : d.steps).map((st, i) => `<button class="step" data-go="${i}">${i + 1}. ${esc(stepTitle(st.title))}</button>`).join("")}</div>
    ${(BY_SLUG[slug]?.solo ? [] : d.steps).map((st, i) => `
      <details class="gsec" id="sec${i}">
        <summary>Paso ${i + 1} - ${esc(stepTitle(st.title))} <span class="muted small">(${st.tips.length})</span></summary>
        ${st.tips.map((t) => `<div class="guide-tip">
            ${t.img ? `<div class="clue" data-zoom>${imgHTML(t.img)}</div>` : ""}
            <div class="body">${t.sub ? `<div class="small muted">${esc(t.sub)}</div>` : ""}${catsHTML(t)}${tipTextHTML(withMeta(t, slug))}</div>
          </div>`).join("")}
      </details>`).join("")}
    <p class="small muted">Contenido de Plonk It (plonkit.net), licencia CC BY-NC-SA 4.0.</p>`;
  app.querySelectorAll("[data-go]").forEach((b) => (b.onclick = () => {
    const sec = $("#sec" + b.dataset.go); sec.open = true;
    sec.scrollIntoView({ block: "start" });
    setTimeout(() => sec.scrollIntoView({ block: "start" }), 400);
  }));
  $("#b").onclick = goBack;
  app.querySelectorAll("[data-salto]").forEach((b) => (b.onclick = () => document.getElementById(b.dataset.salto)?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })));
  $("#pc").onclick = () => startCountryPractice([slug]);
  temasDe(slug).then((l) => { const d = $("#temas"); if (d && my === guideReq && currentTab === "country") { d.innerHTML = temasHTML(slug, l); ataTemas(slug, l); } }).catch(() => {});
  $("#pj").onclick = () => jugar({ slug });
  app.querySelectorAll("[data-lec]").forEach((b) => (b.onclick = () => empezarLeccion(slug, b.dataset.lec)));
  fillTranslations();
}
function stepTitle(t) {
  if (/maps and resources/i.test(t)) return "Mapas";
  if (/^identif/i.test(t)) return "Cómo identificarlo";
  if (/spotlight/i.test(t)) return "Destacados";
  if (/regional|region|province|state|county|district/i.test(t)) return "Pistas regionales";
  if (/coverage/i.test(t)) return "Cobertura";
  return t;
}

async function renderSettings() {
  let cached = 0;
  cached = (await Promise.all(unlockOrder().map(loadCountryLocal))).filter(Boolean).length;
  const ready = await offlineReady();
  const tips = reviewTips(), photos = await photosSaved(tips);
  if (currentTab !== "settings") return;
  app.innerHTML = `
    <h1>Ajustes</h1>
    <div id="install">${installHTML(true)}</div>
    <div class="panel">
      <label class="set">Pistas nuevas en el repaso, al día
        <select id="npd">${[0, 5, 10, 15, 20, 30].map((n) => `<option value="${n}" ${n === S.settings.newPerDay ? "selected" : ""}>${n || "Ninguna"}</option>`).join("")}</select>
      </label>
      <label class="set">Textos en inglés (sin traducir)
        <input type="checkbox" class="switch" id="orig" ${S.settings.original ? "checked" : ""}>
      </label>
      <label class="set">Tiempo por ronda al jugar
        <select id="tiempo">${[[0, "Sin límite"], [30, "30 segundos"], [60, "1 minuto"], [120, "2 minutos"]].map(([v, n]) => `<option value="${v}" ${(S.settings.tiempo || 0) === v ? "selected" : ""}>${n}</option>`).join("")}</select>
      </label>
      <label class="set">Al practicar, contestar
        <select id="resp">${[["mapa", "Tocando el mapa"], ["opciones", "Con 4 opciones"]].map(([v, n]) => `<option value="${v}" ${(S.settings.resp || "mapa") === v ? "selected" : ""}>${n}</option>`).join("")}</select>
      </label>
      <label class="set">En fácil, enseñar antes de preguntar
        <input type="checkbox" class="switch" id="fichas" ${S.settings.sinFichas ? "" : "checked"}>
      </label>
      <label class="set">Sonidos
        <input type="checkbox" class="switch" id="sonido" ${S.settings.sound === false ? "" : "checked"}>
      </label>
      <label class="set">Tema
        <select id="theme">${[["auto", "Automático"], ["dark", "Oscuro"], ["light", "Claro"]].map(([v, n]) => `<option value="${v}" ${(S.settings.theme || "auto") === v ? "selected" : ""}>${n}</option>`).join("")}</select>
      </label>
      <label class="set">Tamaño del texto
        <select id="fsz">${[["n", "Normal"], ["l", "Grande"]].map(([v, n]) => `<option value="${v}" ${(S.settings.fsz || "n") === v ? "selected" : ""}>${n}</option>`).join("")}</select>
      </label>
    </div>
    <h2>PC y móvil</h2>
    <div id="sinc">${sinHTML()}</div>
    <h2>Datos sin conexión</h2>
    <p class="small muted">Países descargados: ${cached}/${COUNTRIES.length}. Se descargan solos poco a poco mientras usas la app.<br>Fotos de las próximas tarjetas listas sin conexión: ${ready.n}/${ready.total}. Las panorámicas de Street View sí necesitan internet; sin él se pregunta con la foto.</p>
    ${cached < COUNTRIES.length ? `<button class="btn ghost small" id="dl">Descargar todos ahora</button><div style="height:12px"></div>` : ""}
    <p class="small muted">Fotos de todo tu repaso guardadas: ${photos}/${tips.length}.</p>
    ${photos < tips.length ? `<button class="btn ghost small" id="pack">Guardar las fotos que faltan (${tips.length - photos})</button>` : ""}
    ${metasHTML()}
    <h2>Copia de seguridad</h2>
    <p class="small muted">${SIN ? "Tu progreso ya se guarda también fuera de aquí. Aun así, puedes exportar una copia." : "El progreso se guarda solo en este aparato. Exporta una copia de vez en cuando por si borras los datos del navegador."}</p>
    <div class="row">
      <button class="btn ghost small" id="exp">Exportar</button>
      <button class="btn ghost small" id="imp">Importar</button>
    </div>
    <input type="file" id="file" accept="application/json" hidden>
    ${datosHTML()}
    <h2>Repaso diario</h2>
    <p class="small muted">Tienes ${S.unlocked.length} de ${COUNTRIES.length} países en el repaso. Se añaden solos al dominar el 80 %.</p>
    ${S.unlocked.length < COUNTRIES.length ? `<button class="btn ghost small" id="all">Añadir todos los países</button>` : ""}
    ${Object.keys(S.hidden).length ? `<h2>Tarjetas ocultas</h2><p class="small muted">Has ocultado ${Object.keys(S.hidden).length}.</p><button class="btn ghost small" id="unhide">Volver a mostrarlas</button>` : ""}
    <h2>Avanzado</h2>
    <div class="row">
      <button class="btn ghost small" id="refresh">Actualizar pistas</button>
      <button class="btn ghost small" id="reset" style="color:var(--bad)">Borrar progreso</button>
    </div>
    <p class="small muted" style="margin-top:20px">Contenido de Plonk It (plonkit.net), licencia CC BY-NC-SA 4.0. Panorámicas © Google Street View. Traducción automática.</p>`;
  bindInstall(); ataMetas("settings"); ataSin();
  $("#npd").onchange = (e) => { S.settings.newPerDay = +e.target.value; save(); toast("Guardado"); };
  $("#orig").onchange = (e) => { S.settings.original = e.target.checked; save(); toast("Guardado"); };
  $("#tiempo").onchange = (e) => { S.settings.tiempo = +e.target.value; save(); toast("Guardado"); };
  $("#resp").onchange = (e) => { S.settings.resp = e.target.value; save(); toast("Guardado"); };
  $("#fichas").onchange = (e) => { S.settings.sinFichas = !e.target.checked; save(); toast("Guardado"); };
  $("#sonido").onchange = (e) => { S.settings.sound = e.target.checked; save(); suena("bien"); };
  $("#theme").onchange = (e) => { S.settings.theme = e.target.value; save(); applyLook(); };
  $("#fsz").onchange = (e) => { S.settings.fsz = e.target.value; save(); applyLook(); };
  if ($("#all")) $("#all").onclick = () => { if (confirm(`¿Añadir los ${COUNTRIES.length} países al repaso diario? Las pistas nuevas saldrán de todos.`)) { unlockAll(); go("settings"); } };
  if ($("#unhide")) $("#unhide").onclick = () => { S.hidden = {}; save(); toast("Listo"); go("settings"); };
  if ($("#dl")) $("#dl").onclick = async () => {
    const missing = [];
    for (const s of unlockOrder()) if (!(await loadCountryLocal(s))) missing.push(s);
    await loadMany(missing, (i, n) => loadingScreen(`Descargando países… ${i}/${n}`));
    toast("Listo");
    go("settings");
  };
  if ($("#pack")) $("#pack").onclick = async () => {
    if (!navigator.onLine) return toast("Ahora mismo no tienes conexión");
    const b = $("#pack"), n = tips.length - photos;
    if (n > 300 && !confirm(`Son ${n} fotos y pueden ocupar bastante. Mejor con wifi. ¿Seguir?`)) return;
    b.disabled = true;
    const res = await offlinePack(tips, (i, all) => { b.textContent = `Guardando… ${i}/${all}`; });
    if (res) toast(res.failed ? `Faltan ${res.failed}: prueba otra vez en un rato` : "Listo: ya puedes repasar sin conexión");
    if (currentTab === "settings" && !session) go("settings");
  };
  $("#exp").onclick = () => guardaArchivo(`plonk-progreso-${today()}.json`, JSON.stringify({ ...S, _b: undefined })); ataDatos();
  $("#imp").onclick = () => $("#file").click();
  $("#file").onchange = async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    e.target.value = "";
    try {
      const s = JSON.parse(await f.text());
      if (s.v !== 1 || !s.cards) throw new Error();
      if (!confirm("¿Sustituir tu progreso actual por el de la copia?")) return;
      localStorage.setItem(STORE_KEY, JSON.stringify({ ...s, _b: S._b }));
      S = loadState(); save();
      clearSnapshot(); applyLook();
      await initUnlocked();
      toast("Progreso importado");
      go("home");
    } catch { toast("Ese archivo no es una copia válida"); }
  };
  $("#refresh").onclick = async () => {
    if (!confirm("¿Volver a descargar las pistas de Plonkit? Tu progreso y las traducciones se mantienen.")) return;
    try {
      const c = await caches.open(DATA_CACHE);
      for (const r of await c.keys()) if (/\/__data\/(c_|countries)/.test(new URL(r.url).pathname)) await c.delete(r);
    } catch {}
    for (const k in DATA) delete DATA[k];
    toast("Se volverán a descargar al usarlas");
    go("settings");
  };
  $("#reset").onclick = async () => {
    if (!confirm(SIN ? "¿Seguro? Se borrará todo tu progreso, también en los aparatos unidos." : "¿Seguro? Se borrará todo tu progreso de este aparato.")) return;
    S = Object.assign(defaultState(), { _b: S._b }); save();
    clearSnapshot(); applyLook();
    await initUnlocked();
    toast("Progreso borrado");
    go("home");
  };
}

/* ---------------- Aplicación en el móvil ---------------- */

const INSTALLED = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
let installEvent = null;
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  installEvent = e;
  if (!session && (currentTab === "home" || currentTab === "settings") && $("#install")) $("#install").innerHTML = installHTML(currentTab === "settings"), bindInstall();
});
window.addEventListener("appinstalled", () => { installEvent = null; if ($("#install")) $("#install").innerHTML = ""; toast("Instalada: ya la tienes en la pantalla de inicio"); });
const lsGet = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch {} };

function installHTML(full) {
  if (INSTALLED || (!full && lsGet("plonk_noinstall"))) return "";
  const hasData = Object.keys(S.cards).length > 0;
  const how = installEvent ? `<button class="btn" id="doinst">Instalar</button>`
    : IOS ? `<p class="small">En Safari: botón <b>Compartir</b> → <b>Añadir a pantalla de inicio</b>.</p>${hasData ? `<p class="small muted">En iPhone la app instalada empieza de cero: antes usa <b>Exportar</b> en Ajustes y, ya dentro de la app nueva, <b>Importar</b>.</p>` : ""}`
    : `<p class="small">En Chrome: menú <b>⋮</b> → <b>Añadir a pantalla de inicio</b> → <b>Instalar</b>.</p>`;
  return `<div class="panel inst"><b>Ponla como app en el móvil</b>
    <p class="small muted">A pantalla completa, con su icono y con el repaso de hoy listo sin conexión.</p>${how}
    ${full ? "" : `<button class="linkbtn" id="noinst">Ahora no</button>`}</div>`;
}
function bindInstall() {
  if ($("#doinst")) $("#doinst").onclick = async () => { const ev = installEvent; installEvent = null; if (!ev) return; try { await ev.prompt(); } catch {} };
  if ($("#noinst")) $("#noinst").onclick = () => { lsSet("plonk_noinstall", "1"); $("#install").innerHTML = ""; };
}

// La insignia que Netlify pone abajo en las webs gratuitas: solo se le deja hueco si de verdad está
function watchBadge() {
  const root = document.documentElement;
  const set = (on) => { root.classList.toggle("sin-insignia", !on); };
  if (lsGet("plonk_insignia") === "0") set(false);
  const mine = (el) => /^(SCRIPT|STYLE|LINK|META|TITLE|NOSCRIPT|HEAD|BODY)$/.test(el.tagName) || el.id === "app" || el.id === "tabs" || el.id === "toast" || el.classList.contains("lightbox");
  const isBadge = (el) => {
    if (mine(el)) return false;
    if (/netlify/i.test(el.outerHTML.slice(0, 2000))) return true;
    const b = el.getBoundingClientRect();
    return b.height > 0 && b.height < 140 && b.bottom > innerHeight - 140 && getComputedStyle(el).position === "fixed";
  };
  const look = (sure) => {
    const on = [...document.body.children, ...root.children].some(isBadge);
    if (on) { set(true); lsSet("plonk_insignia", "1"); }
    else if (sure) { set(false); lsSet("plonk_insignia", "0"); }
  };
  new MutationObserver(() => look(false)).observe(document.body, { childList: true });
  new MutationObserver(() => look(false)).observe(root, { childList: true });
  look(false);
  setTimeout(() => { if (navigator.onLine) look(true); }, 5000);
}

/* Deja preparadas sin conexión las tarjetas de hoy y de mañana: fotos y traducciones */
const imgURL = (path) => "/pimg/" + path.replace(/^\/images\//, "").split("/").map(encodeURIComponent).join("/");
async function imgCached(path) {
  if (!path) return false;
  try { return !!(await caches.match(imgURL(path))); } catch { return false; }
}
function upcomingTips() {
  const soon = Date.now() + 36 * 3600e3;
  const due = Object.entries(S.cards).filter(([, c]) => c.due <= soon).sort((a, b) => a[1].due - b[1].due).map(([k]) => k.replace(/\|[plz]$/, ""));
  const keys = [...new Set([...due.slice(0, 120), ...newTipsAvailable(newLeftToday() + S.settings.newPerDay)])];
  return keys.filter((k) => S.unlocked.includes(k.split("/")[0]) && !S.hidden[k]).map(findTip).filter(Boolean);
}
let preparing = false;
async function prepareOffline() {
  const conn = navigator.connection;
  if (preparing || !navigator.onLine || (conn && conn.saveData) || !("serviceWorker" in navigator) || !navigator.serviceWorker.controller) return;
  preparing = true;
  try {
    // Primero, los países del repaso que aún no estén en el móvil (los que ya tienen tarjetas, y si no, los primeros)
    await Promise.all(S.unlocked.map(loadCountryLocal));
    const used = new Set(Object.keys(S.cards).map((k) => k.split("/")[0]));
    const missing = S.unlocked.filter((s) => !DATA[s]);
    for (const s of [...missing.filter((s) => used.has(s)), ...missing.filter((s) => !used.has(s)).slice(0, 6)]) { try { await loadCountry(s); } catch {} }
    for (const t of upcomingTips()) {
      while (session || userWaiting || document.hidden) await sleep(3000);
      if (!navigator.onLine) break;
      if (t.img && /^\/images\/[\w\-./%() ]+$/.test(t.img) && !(await imgCached(t.img))) { try { await pide(imgURL(t.img), 15000); } catch {} await sleep(250); }
      if (!S.settings.original) { try { await translateTip(t); } catch {} }
    }
  } finally { preparing = false; }
}
/* Todo el repaso sin conexión, a petición (botón en Ajustes): foto y traducción de cada pista de tus países */
const IMG_OFF = "plonk-off"; // el mismo nombre que en sw.js; esta caché no se recorta
const canSave = (t) => !!t.img && /^\/images\/[\w\-./%() ]+$/.test(t.img);
const reviewTips = () => S.unlocked.filter((s) => DATA[s]).flatMap(deckTips);
async function photosSaved(tips) {
  const have = new Set();
  try { for (const n of [IMG_OFF, "plonk-img"]) for (const k of await (await caches.open(n)).keys()) have.add(new URL(k.url).pathname); } catch {}
  return tips.filter((t) => !canSave(t) || have.has(new URL(imgURL(t.img), location.href).pathname)).length;
}
async function saveImg(path) {
  const u = imgURL(path), c = await caches.open(IMG_OFF);
  if (await c.match(u)) return true;
  let res = await caches.match(u); // vista hace poco: se copia a la caché que no se recorta
  if (!res) {
    res = await pide(u, 20000, { headers: { "x-plonk-guardar": "1" } });
    if (res.status === 429) { plonkCooldown = Date.now() + 60000; throw new Error("429"); }
    if (!res.ok || !(res.headers.get("content-type") || "").startsWith("image/")) return false;
  }
  await c.put(u, res);
  return true;
}
let packing = false;
async function offlinePack(tips, onProgress) {
  if (packing) return null;
  packing = true;
  const work = [...tips];
  let done = 0, failed = 0, stop = false;
  const worker = async () => {
    while (work.length && !stop) {
      const t = work.shift();
      try {
        if (canSave(t) && !(await saveImg(t.img))) failed++;
        if (!S.settings.original) await translateTip(t).catch(() => {});
      } catch { failed++; if (!navigator.onLine || Date.now() < plonkCooldown) stop = true; }
      onProgress(++done, tips.length);
      await sleep(120);
    }
  };
  try { await Promise.all([worker(), worker()]); return { failed: failed + work.length }; }
  finally { packing = false; }
}
async function offlineReady() {
  const tips = upcomingTips();
  const ok = await Promise.all(tips.map((t) => imgCached(t.img)));
  return { n: ok.filter(Boolean).length, total: tips.filter((t) => t.img).length };
}

/* ---------------- Utilidades ---------------- */

// Tocar una imagen de Plonkit la amplía
document.addEventListener("click", (e) => {
  const z = e.target.closest("[data-zoom] img");
  if (!z) return;
  const box = document.createElement("div");
  box.className = "lightbox";
  box.innerHTML = `<div class="lbimg"><img src="${esc(z.src)}" alt=""></div><button class="btn ghost" aria-label="Cerrar">Cerrar</button>`;
  // Un toque en la foto la acerca justo ahí (y se arrastra con el dedo); otro la devuelve a su tamaño
  const pane = box.firstChild, img = pane.firstChild;
  img.onclick = (ev) => {
    const b = img.getBoundingClientRect();
    const fx = (ev.clientX - b.left) / b.width, fy = (ev.clientY - b.top) / b.height;
    const on = pane.classList.toggle("near");
    img.style.width = on ? b.width * 2.5 + "px" : "";
    if (on) pane.scrollTo(fx * b.width * 2.5 - pane.clientWidth / 2, fy * b.height * 2.5 - pane.clientHeight / 2);
  };
  pane.onclick = (ev) => { if (ev.target === pane) box.remove(); };
  box.lastChild.onclick = () => box.remove();
  document.body.appendChild(box);
});

// La calle otra vez, como salió, con la foto de la pista al lado para ver qué era
const CALLES_V = [];
const calleHTML = (key, r, texto = "Ver la calle otra vez", clase = "btn ghost small") => (r && (r.p || r.a || r.o) ? `<button class="${clase} otravez" data-otravez="${CALLES_V.push([key, r]) - 1}">${ic("ubicacion")} ${texto}</button>` : "");
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-otravez]"), [key, r] = (b && CALLES_V[b.dataset.otravez]) || []; if (!r) return;
  if (!navigator.onLine) return toast("Para ver la calle hace falta internet");
  const t = findTip(key), v = t && varianteDe(t, r.link), box = document.createElement("div"); box.className = "lightbox vercalle"; apunta("v", key, panoDe(r));
  box.innerHTML = `${svHTML(r)}${t ? `<div class="chuletilla">${t.img ? `<div class="mini" data-zoom>${imgHTML(t.img)}</div>` : ""}<div><b>${flag(t.slug)} ${esc(countryName(t.slug))}</b><span class="small">${hintOf(t) ? `Busca: ${esc(enMinuscula(hintOf(t).name))}` : "Busca la pista"}${v ? `. ${esc(v)}` : ""}</span></div></div>` : ""}<button class="btn" id="vuelve">Volver a la explicación</button>`;
  box.querySelector("#vuelve").onclick = () => box.remove(); document.body.appendChild(box);
});

let toastT;
function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toastT);
  toastT = setTimeout(() => t.classList.remove("show"), 2600);
}

async function initUnlocked() {
  if (S.unlocked.length) return;
  for (const s of unlockOrder().slice(0, START_UNLOCKED)) await unlock(s, true);
}

/* ---------------- PIN ---------------- */
// SHA-256 del PIN. No es seguridad real: solo evita que alguien entre por casualidad.
const PIN_HASH = "03ac674216f3e15c761ee1a5e255f067953623c8b388b4459e13f978d7c846f4";

async function sha256(text) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
function pinGate() {
  if (localStorage.getItem("plonk_pin_ok") === PIN_HASH) return Promise.resolve();
  document.body.classList.add("in-session");
  return new Promise((resolve) => {
    let entered = "";
    const draw = (msg = "") => {
      app.innerHTML = `
        <div style="text-align:center;padding-top:10vh">
          <h1>Plonk</h1>
          <p class="muted">Introduce el PIN</p>
          <div class="pindots">${[0, 1, 2, 3].map((i) => `<i class="${i < entered.length ? "on" : ""}"></i>`).join("")}</div>
          <p style="color:var(--bad);min-height:1.4em">${msg}</p>
          <div class="opts" style="grid-template-columns:repeat(3,1fr);max-width:300px;margin:0 auto">
            ${[1, 2, 3, 4, 5, 6, 7, 8, 9, "", 0, "⌫"].map((k) => (k === "" ? "<span></span>" : `<button class="opt" data-k="${k}">${k}</button>`)).join("")}
          </div>
        </div>`;
      app.querySelectorAll("[data-k]").forEach((b) => (b.onclick = async () => {
        const k = b.dataset.k;
        if (k === "⌫") entered = entered.slice(0, -1);
        else if (entered.length < 4) entered += k;
        if (entered.length === 4) {
          if ((await sha256(entered)) === PIN_HASH) {
            localStorage.setItem("plonk_pin_ok", PIN_HASH);
            document.body.classList.remove("in-session");
            return resolve();
          }
          entered = "";
          if (navigator.vibrate) try { navigator.vibrate([40, 40, 40]); } catch {}
          return draw("PIN incorrecto");
        }
        draw();
      }));
    };
    draw();
  });
}

function applyLook() {
  const t = S.settings.theme || "auto";
  const light = t === "light" || (t === "auto" && window.matchMedia && matchMedia("(prefers-color-scheme: light)").matches);
  document.documentElement.classList.toggle("light", light);
  document.documentElement.classList.toggle("big", S.settings.fsz === "l");
  const m = document.querySelector('meta[name="theme-color"]');
  if (m) m.content = "#232527";
}
try { matchMedia("(prefers-color-scheme: light)").addEventListener("change", applyLook); } catch {}

// Instalada, la app se queda abierta días: al volver a ella se pone al día (cambio de día, tarjetas que ya tocan)
let hiddenAt = 0;
document.addEventListener("visibilitychange", () => {
  if (document.hidden) { hiddenAt = Date.now(); return; }
  if (session || starting || !COUNTRIES.length) return;
  if (currentTab === "home" && (S.day !== today() || Date.now() - hiddenAt > 10 * 60000)) show("home");
  prepareOffline();
});
window.addEventListener("online", () => { if (COUNTRIES.length) { prefetchAll(); prepareOffline(); } });

async function boot() {
  applyLook();
  watchBadge();
  if ("serviceWorker" in navigator) {
    // Cuando llega una versión nueva se pone sola: en el momento si no estás haciendo nada, y si no, al acabar
    if (navigator.serviceWorker.controller) navigator.serviceWorker.addEventListener("controllerchange", () => {
      const pone = () => (session || starting || document.querySelector(".lightbox") ? setTimeout(pone, 3000) : location.reload()); pone();
    }, { once: true });
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  }
  // Que el móvil no borre el progreso cuando le falte espacio
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  // Limpieza de la caché antigua (versión 1 guardaba los países en localStorage)
  try { Object.keys(localStorage).filter((k) => k.startsWith("plonk_c_") || k === "plonk_countries" || k === "plonk_res_v3").forEach((k) => localStorage.removeItem(k)); } catch {}
  await pinGate();
  try {
    loadingScreen("Cargando…");
    await loadCountries();
    await cargaCabecera(); ponSinGuia();
    await initUnlocked();
    hist("replaceState", nav);
    await show("home");
    const go2 = new URLSearchParams(location.search).get("ir"); // accesos directos del icono
    if (go2 === "repaso") startDaily(); else if (go2 === "practicar") go("practice"); else if (go2 === "jugar") jugar();
    if (go2) hist("replaceState", nav), history.replaceState(nav, "", "/");
    sincroniza();
    setTimeout(prefetchAll, 4000);
    setTimeout(prepareOffline, 6000);
  } catch (e) {
    app.innerHTML = `<h1>Plonk Tarjetas</h1><div class="panel">No se pudieron cargar los datos de Plonkit.<br><span class="small muted">${esc(e.message)}</span></div><button class="btn" onclick="location.reload()">Reintentar</button>`;
  }
}
boot();
