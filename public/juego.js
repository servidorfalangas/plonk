"use strict";
/* Jugar: 5 rondas en Street View. Marcas en un mapa de verdad dónde crees que estás y ganas hasta 5000 puntos por ronda.
   Se carga antes que app.js: aquí solo hay funciones, que usan las de app.js cuando ya está todo listo.
   Mapa: Leaflet (BSD) con OpenStreetMap; si no hay teselas, quedan los países dibujados de /mapas/mundo-geo.json. */

/* ---------------- Dibujos ---------------- */
// Un solo trazo para todos, en vez de emojis (que cambian en cada móvil)
const ICONOS = {
  mezcla: '<path d="M4 7h3.5l9 10H20M4 17h3.5l2.5-2.8M14 9.5 16.5 7H20M17.5 4.5 20 7l-2.5 2.5M17.5 14.5 20 17l-2.5 2.5"/>',
  ubicacion: '<path d="M12 21s7-6.200 7-11.5A7 7 0 0 0 5 9.5C5 14.800 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  bolardos: '<path d="M9 21V6.5a3 3 0 0 1 6 0V21M6 21h12M9 10.5h6M9 14h6"/>',
  postes: '<path d="M12 3v18M5 7h14M7 11h10M5 7v2M19 7v2M12 11l-4-4M12 11l4-4"/>',
  lineas: '<path d="M8 3 4 21M16 3l4 18M12 4v3M12 10.5v3M12 17v3"/>',
  senales: '<path d="M12 3.5 21 19H3zM12 9.5v4.5M12 16.5v.1"/>',
  matriculas: '<rect x="3" y="7.5" width="18" height="9" rx="2"/><path d="M7 14v-4M10.5 14v-4M10.5 10H12M14 10h3l-2.5 4"/>',
  idioma: '<path d="M3.5 6h9M8 4v2M10.5 6c-.8 4-3.5 6.5-6.5 8M5.5 9c1 2.300 3 4 5.5 5M12.5 20l4-10 4 10M14 16.700h5"/>',
  naturaleza: '<path d="M12 21v-6M12 15c-4.5 0-7-2.5-7-6 2-.2 4 .3 5.300 1.5C10 7.5 11 5 13.5 3c2 2.200 3 4.800 2.400 7.5 1-.7 2-1 3.600-1 0 3.5-3 5.5-7.5 5.5z"/>',
  arquitectura: '<path d="M4 11 12 4.5 20 11M6 9.5V20h12V9.5M10 20v-5.5h4V20"/>',
  coche: '<path d="M4 16v-3.5l2-5h9l3 5 2.5 1V16H4z"/><circle cx="8" cy="16.5" r="1.800"/><circle cx="16.5" cy="16.5" r="1.800"/><path d="M10.5 7.5V4M9 3.5h3"/>',
  guardarrailes: '<path d="M3 9h18M3 13h18M3 9v4M21 9v4M7 13v6M17 13v6"/>',
  prueba: '<path d="M5 21V4M5 4h13l-3 4.5 3 4.5H5"/>',
  dif: '<path d="M8 4 4 8l4 4M4 8h16M16 12l4 4-4 4M20 16H4"/>',
  mundo: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c5 5 5 12 0 17M12 3.5c-5 5-5 12 0 17"/>',
  racha: '<path d="M12 21c-4 0-6.5-2.700-6.5-6.300 0-3 2-4.700 3.200-6.700.5 1.200 1 1.900 2 2.300C10.5 7 11.5 4.5 14 3c0 3.200 4.5 5.700 4.5 11 0 4.200-2.5 7-6.5 7z"/>',
  mapa: '<path d="M3.5 6.5 9 4l6 2.5L20.5 4v13.5L15 20l-6-2.5L3.5 20zM9 4v13.5M15 6.5V20"/>',
  ojo: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.800"/>',
  sobre: '<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3.5 7l8.500 6.500L20.500 7"/>',
  carretera: '<path d="M12 3l7.500 2.500v6c0 4.500-3.200 7.800-7.500 9.500-4.300-1.700-7.500-5-7.500-9.500v-6z"/><path d="M9 10l1.500-1v6M14 9h1.500M13.500 12h2"/>',
  telefono: '<path d="M6 3.5h3l1.5 5-2 1.5a11 11 0 0 0 5.5 5.5l1.5-2 5 1.5v3c0 1.1-.9 2-2 2C10.5 20 4 13.5 4 5.5c0-1.1.9-2 2-2z"/>',
  ciudades: '<path d="M4 20V9h6v11M10 20V4h5v16M15 20v-8h5v8M3 20h18M6.500 12h1M6.500 15h1M12 7.500h1M12 11h1M12 14.500h1M17 15h1"/>',
  rutas: '<path d="M7 20c0-4 10-4 10-8S8 9 8 4M12 20c.5-2.500 8-3.500 8-8"/><circle cx="8" cy="4" r="1.500"/>',
  carteles: '<path d="M4 5h16v7H4zM8 12v8M16 12v8M7 8.500h10"/>',
  telefonos: '<path d="M6 3.500h3l1.500 5-2 1.500a11 11 0 0 0 5.500 5.500l1.500-2 5 1.500v3c0 1.100-.9 2-2 2C10.500 20 4 13.500 4 5.500c0-1.100.9-2 2-2z"/>',
  escudos: '<path d="M12 3l7.500 2.500v6c0 4.500-3.200 7.800-7.500 9.500-4.300-1.700-7.500-5-7.500-9.500v-6z"/><path d="M9 10l1.500-1v6M14 9h1.500M13.500 12h2"/>',
  infraestructura: '<path d="M5 20h14M8 20l2-15h4l2 15M9 12h6M8.500 16h7M9.500 8h5"/>',
  vegetacion: '<path d="M12 21v-8M12 13c0-4-3-6-7-6 0 4 3 6 7 6zM12 10c0-4 3-6 7-6 0 4-3 6-7 6zM5 21h14"/>',
  vehiculos: '<path d="M3 16V7h11v9M14 10h4l3 3.500V16H3"/><circle cx="7" cy="17" r="1.800"/><circle cx="17" cy="17" r="1.800"/>',
  paradas: '<rect x="5" y="4" width="14" height="13" rx="2"/><path d="M5 11h14M8 17v2.500M16 17v2.500M8 14h1M15 14h1"/>',
  chevrons: '<path d="M4 6l5 6-5 6M10 6l5 6-5 6M16 6l5 6-5 6"/>',
  stop: '<path d="M8.500 3.500h7l5 5v7l-5 5h-7l-5-5v-7zM8 12h8"/>',
  peatones: '<circle cx="12" cy="5" r="1.800"/><path d="M12 8.500v5M12 13.500 9 20M12 13.500l3 6.500M8.500 12l3.500-2.500 3.500 2.500"/>',
  agranda: '<path d="M13 5h6v6M19 5l-7 7M11 19H5v-6M5 19l7-7"/>',
  encoge: '<path d="M19 11h-6V5M13 11l6-6M5 13h6v6M11 13l-6 6"/>',
  fija: '<path d="M9 4h6l-1 6 3 3H7l3-3zM12 13v7"/>',
  libro: '<path d="M12 6.5C10 5 7 4.5 3.5 5v13.5c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5zM12 6.5V20"/>',
};
const ic = (n) => (ICONOS[n] ? `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICONOS[n]}</svg>` : "");
const miles = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");

/* ---------------- Sonidos ---------------- */
let audioCtx = null;
function suena(que) {
  if (S.settings.sound === false) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === "suspended") audioCtx.resume();
    const t0 = audioCtx.currentTime;
    const notas = { bien: [[660, 0], [990, .09]], mal: [[220, 0], [165, .12]], pin: [[520, 0]], fin: [[523, 0], [659, .12], [784, .24], [1047, .36]] }[que] || [];
    for (const [hz, d] of notas) {
      const o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.type = que === "mal" ? "triangle" : "sine"; o.frequency.value = hz;
      g.gain.setValueAtTime(0, t0 + d); g.gain.linearRampToValueAtTime(.09, t0 + d + .012); g.gain.exponentialRampToValueAtTime(.0008, t0 + d + (que === "pin" ? .09 : .26));
      o.connect(g).connect(audioCtx.destination); o.start(t0 + d); o.stop(t0 + d + .3);
    }
  } catch {}
}

/* ---------------- Días seguidos y récords ---------------- */
function apuntaDia() { S.dias = S.dias || {}; if (!S.dias[today()]) { S.dias[today()] = 1; save(); } }
function diasSeguidos() {
  const hay = new Set([...Object.keys(S.dias || {}), ...(S.history || []).map((h) => h.d)]);
  const d = new Date(), k = () => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  let n = 0;
  if (!hay.has(k())) d.setDate(d.getDate() - 1); // hoy aún no has jugado: la racha sigue viva
  while (hay.has(k())) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
const claveRecord = (g) => (g.slug ? "pais:" + g.slug : "mundo:" + g.level + (g.mas ? "+" : ""));
const record = (k) => (S.records || {})[k] || 0;
function bateRecord(k, n) { if (n <= record(k)) return false; (S.records = S.records || {})[k] = n; save(); return true; }

/* ---------------- Puntos ---------------- */
// La fórmula de GeoGuessr: en el mundo hay que estar a menos de 150 m para los 5000, y a 22 km son 4927
const puntos = (km, escala) => (km <= .025 ? 5000 : Math.round(5000 * Math.exp((-10 * km) / escala)));
const ESCALA_MUNDO = 14916.862;
const kmTexto = (km) => (km < 1 ? `${Math.max(1, Math.round(km * 1000))} m` : km < 10 ? `${km.toFixed(1).replace(".", ",")} km` : `${miles(km)} km`);

/* ---------------- Mapa ---------------- */
let GEO = null, leafletListo = null;
function cargaLeaflet() {
  return (leafletListo = leafletListo || new Promise((si, no) => {
    const c = document.createElement("link"); c.rel = "stylesheet"; c.href = "/lib/leaflet.css"; document.head.prepend(c);
    const s = document.createElement("script"); s.src = "/lib/leaflet.js"; s.onload = si; s.onerror = () => { leafletListo = null; s.remove(); no(new Error("mapa")); }; document.head.append(s);
  }));
}
async function cargaGeo() {
  if (!GEO) try { const r = await pide("/mapas/mundo-geo.json", 15000); if (r.ok) GEO = await r.json(); } catch {}
  return GEO;
}
const codigo = (slug) => (BY_SLUG[slug]?.code || "").slice(0, 2).toUpperCase();
// El país sin sus islas lejanas: para encuadrar y para la escala de los puntos
function limites(slug) {
  const aros = (GEO && GEO[codigo(slug)]) || [];
  const caja = (a) => { const la = a.map((p) => p[0]), lo = a.map((p) => p[1]); return [Math.min(...la), Math.min(...lo), Math.max(...la), Math.max(...lo)]; };
  const cajas = aros.map(caja), area = (c) => (c[2] - c[0]) * (c[3] - c[1]), max = Math.max(0, ...cajas.map(area));
  const b = cajas.filter((c) => area(c) >= max * .12);
  if (!b.length) return null;
  return [[Math.min(...b.map((c) => c[0])), Math.min(...b.map((c) => c[1]))], [Math.max(...b.map((c) => c[2])), Math.max(...b.map((c) => c[3]))]];
}
function escalaDe(slug) { const l = slug && limites(slug); return l ? Math.max(120, kmBetween(l[0], l[1])) : ESCALA_MUNDO; }
function creaMapa(el, slug, opts = {}) {
  const m = L.map(el, { zoomControl: false, attributionControl: true, worldCopyJump: true, minZoom: 1, ...opcionesMapa(), ...opts });
  if (m.attributionControl) m.attributionControl.setPrefix(false);
  // Al soltar los dos dedos, Leaflet no avisa de que el zoom ha acabado si no hay que redondearlo: las fronteras se quedaban con las medidas de antes, descolocadas del mapa
  { let enZoom = false; const acaba = m._moveEnd; m.on("zoomstart", () => (enZoom = true)); m.on("zoomend", () => (enZoom = false)); m._moveEnd = function (z) { return acaba.call(this, z || enZoom); }; }
  m.createPane("base").style.zIndex = 150;
  const pais = slug && codigo(slug);
  const base = GEO && L.polygon(Object.values(GEO), { pane: "base", renderer: L.canvas({ pane: "base" }), interactive: false, color: "#6b7683", weight: .7, fillColor: M_TIERRA, fillOpacity: 1 }).addTo(m);
  capaMapa(m); if (m.capaGL && base) m.whenReady(() => setTimeout(() => m.capaGL.getMaplibreMap()?.once("idle", () => { if (m._mapPane) base.remove(); })));
  if (pais && GEO && GEO[pais] && !window.maplibregl) L.polygon(GEO[pais], { interactive: false, color: "#2b46d6", weight: 1.5, opacity: .7, fill: false }).addTo(m);
  return m;
}
// Los países que en una pantalla de móvil no se ven de una vez: se empieza por la primera vista y las demás van en botones
const VISTAS = { RU: [["Parte europea", [[43, 28], [68, 62]]], ["Siberia", [[48, 58], [73, 140]]], ["Lejano Oriente", [[42, 118], [71, 180]]]], ES: [["Península", [[35.8, -9.4], [43.9, 4.4]]], ["Canarias", [[27.5, -18.3], [29.5, -13.3]]]], JP: [["Islas grandes", [[30.8, 129], [45.6, 146]]], ["Okinawa", [[24, 122.8], [28.6, 131.4]]]] };
function encuadra(m, slug, anima, aros) {
  const v = VISTAS[codigo(slug)];
  if (v && aros) return m.fitBounds(v[0][1], { padding: [8, 8], animate: !!anima });
  if (aros && aros.length) return m.fitBounds(L.latLngBounds(aros.flat(1)), { padding: [10, 10], animate: !!anima });
  const l = slug && limites(slug);
  if (l) m.fitBounds(l, { padding: [8, 8], animate: !!anima }); else m.fitBounds([[-52, -128], [70, 152]], { animate: !!anima });
}
const chincheta = (cls, html = "") => L.divIcon({ className: "", iconSize: [34, 44], iconAnchor: [17, 42], html: `<span class="chin ${cls}"><svg viewBox="0 0 34 44"><path d="M17 42C17 42 32 26 32 16A15 15 0 0 0 2 16C2 26 17 42 17 42z"/></svg><b>${html}</b></span>` });

/* ---------------- Partida ---------------- */
const JUEGO_KEY = "plonk_juego_v1";
const RONDAS = 5;
let juego = null, mapaJ = null, relojJ = 0;
function juegoGuardado() {
  try { const g = JSON.parse(localStorage.getItem(JUEGO_KEY)); if (g && g.v === 1 && Date.now() - g.t0 < 2 * DAY && g.hechas < RONDAS && (!g.slug || BY_SLUG[g.slug])) return g; } catch {}
  return null;
}
function guardaJuego() { if (juego) lsSet(JUEGO_KEY, JSON.stringify({ ...juego, hechas: juego.rondas.filter((r) => r.pts != null).length })); }
function olvidaJuego() { try { localStorage.removeItem(JUEGO_KEY); } catch {} }

async function jugar({ slug = null, level = S.settings.level, sigue = null } = {}) {
  if (starting || session) return;
  if (!navigator.onLine) return toast("Para jugar hace falta internet");
  starting = true;
  const tab = currentTab;
  try {
    loadingScreen("Preparando la partida…");
    if (sigue) { slug = sigue.slug; level = sigue.level; }
    await Promise.all([cargaLeaflet().then(cargaGL), cargaGeo()]);
    let pool = slug ? [slug] : levelCountries(level).filter((x) => codigo(x).length === 2);
    if (!slug) {
      // Con unos cuantos países ya se puede empezar; el resto se descarga por detrás
      for (const x of pool) await loadCountryLocal(x);
      const faltan = shuffle(pool.filter((x) => !DATA[x])), hay = pool.length - faltan.length;
      if (hay < 12) await loadMany(faltan.slice(0, 12 - hay), (i, n) => { if (currentTab === tab) loadingScreen(`Preparando países… ${i}/${n}\n(solo la primera vez)`); });
    } else await loadCountry(slug);
    if (currentTab !== tab) return;
    pool = pool.filter((x) => DATA[x]);
    juego = sigue ? { ...sigue } : { v: 1, t0: Date.now(), slug, level, mas: conAnteriores(level), tiempo: S.settings.tiempo || 0, rondas: [] };
    juego.pool = pool;
    if (!sigue) S.settings.lastGame = { slug, level }, save();
    session = { mode: "juego", queue: [], retryQueue: [], done: 0 };
    document.body.classList.add("in-session", "jugando");
    if (!nav.s) hist("pushState", { s: 1, tab: currentTab === "pick" ? "practice" : currentTab, d: nav.d + 1, prev: nav.tab, pp: nav.prev, arg: nav.arg });
  } catch (e) { toast("No se pudo preparar la partida. Prueba en un rato"); return go("home"); }
  finally { starting = false; }
  siguienteRonda();
}

// Un sitio real de Street View que no haya salido ya en la partida
async function buscaSitio() {
  const g = juego, usados = new Set(g.rondas.map((r) => r.link)), paises = g.rondas.map((r) => r.key.split("/")[0]);
  // Como en GeoGuessr, los países que más salen allí salen más; los pequeños, de vez en cuando
  const lista = unlockOrder(), peso = new Map(g.pool.map((x) => { const i = lista.indexOf(x); return [x, Math.random() ** (1 / (i < 25 ? 4 : i < 70 ? 2 : 1))]; }));
  const orden = [...g.pool].sort((a, b) => paises.includes(a) - paises.includes(b) || peso.get(b) - peso.get(a));
  let intentos = 0;
  // Con tus mapas, siempre un sitio elegido a mano donde se ve una pista, que se enseña al terminar. Primero se sortea el tipo, para que haya de todo
  for (const x of orden) {
    const l = tipsLM(x).filter((t) => sirvePais(t) && quedanLM(t) && seVeEnCalle(t) && (g.slug || delNivel(t, g.level, g.mas))); if (!l.length) continue;
    for (const t of porTurnos(shuffle([...l]), (q) => q.cats[0] || "").slice(0, 4)) { const r = await sitioLM(t); if (juego !== g) return null; if (r && !yaVisto(r)) return { key: t.key, link: r.link, r }; }
  }
  // Sin ellos: más de la mitad, un sitio cualquiera del país que no haya salido nunca, y a ratos los de la guía
  if (!LM && Math.random() < .6) for (const x of orden.slice(0, 6)) { if (!hayCalle(x)) continue; const p = await unPueblo(x); if (juego !== g) return null; if (p) return p; }
  for (let vuelta = 0; vuelta < (g.slug ? 1 : 2); vuelta++) for (const x of orden) {
    const pistas = shuffle(DATA[x].steps.flatMap((s) => s.tips).filter((t) => t.links.length && !t.graf && !S.hidden[x + "/" + t.id] && seVeEnCalle(t)));
    for (const t of pistas.slice(0, g.slug ? 40 : 2)) {
      const tm = withMeta(t, x), v = viaDe(tm) ? (await conPrisa(sitiosVia(tm, t.links[0]), 5000, [])).filter((r) => !yaVisto(r) && !(S.sinCalle || {})[r.link]) : [];
      if (juego !== g) return null;
      if (v.length) { const r = v[Math.floor(Math.random() * v.length)]; return { key: x + "/" + t.id, link: r.link, r }; }
      const l = shuffle(t.links.filter((u) => !usados.has(u) && RES[u] !== false && !(RES[u] && yaVisto(RES[u]))))[0];
      if (!l) continue;
      const r = await resolveLink(l);
      if (juego !== g) return null;
      // La guía también enlaza ejemplos de otros países («esto se parece a…»): no valen
      if (r && (r.a || r.o) && GEO && GEO[codigo(x)] && !enPais(codigo(x), [r.a, r.o]) && !juntoA(codigo(x), [r.a, r.o], 60)) continue;
      if (r && (r.a || r.o) && !yaVisto(r)) return { key: x + "/" + t.id, link: l, r };
      if (++intentos > 24) return unPueblo(orden[0]);
    }
  }
  return unPueblo(orden[0]);
}
async function unPueblo(slug) {
  const r = await sitioNuevo(slug);
  return r && { key: slug + "/pueblo", link: r.link, r };
}
// La calle de la portada: un sitio bonito y con pista, que será tu primera ronda si le das a Jugar
let PORTADA = null;
async function eligePortada() {
  const level = S.settings.level; if (!LM || !navigator.onLine) return null; if (PORTADA && PORTADA.level === level + conAnteriores(level)) return PORTADA;
  for (const x of shuffle(levelCountries(level)).slice(0, 12)) {
    await cargaMetas(x); const l = shuffle(tipsLM(x).filter((t) => sirvePais(t) && quedanLM(t) && t.cats.some((c) => c === "naturaleza" || c === "arquitectura") && delNivel(t, level)));
    for (const t of l.slice(0, 2)) { const r = await sitioLM(t); if (r && !yaVisto(r)) return (PORTADA = { level: level + conAnteriores(level), key: t.key, link: r.link, r }); }
  }
  return null;
}
async function ponPortada(caja) { const p = await eligePortada().catch(() => null); if (p && caja && caja.isConnected && !session) { caja.insertAdjacentHTML("beforeend", svHTML(p.r)); const t = $(".hero-in .lema"); if (t) t.textContent = "Esta calle es tu primera ronda. Mira bien, márcala en el mapa y sigue con otras cuatro."; } }
let sitioListo = null;
const preparaSitio = () => (sitioListo = buscaSitio().catch(() => null));

async function siguienteRonda() {
  const g = juego;
  cierraFinal(); document.body.classList.add("jugando");
  const abierta = g.rondas.find((r) => r.pts == null);
  if (!abierta && g.rondas.length >= RONDAS) return finJuego();
  let ronda = abierta;
  if (!ronda) {
    app.innerHTML = `<div class="juego"><div class="carga"><b>Ronda ${g.rondas.length + 1}</b><span>Viajando…</span></div></div>`;
    const suya = !g.rondas.length && !g.slug && PORTADA && PORTADA.level === g.level + !!g.mas && !yaVisto(PORTADA.r) ? { key: PORTADA.key, link: PORTADA.link, r: PORTADA.r } : null; if (suya) { PORTADA = null; await loadCountryLocal(suya.key.split("/")[0]); }
    const s = suya || (await (sitioListo || buscaSitio())); sitioListo = null;
    if (juego !== g) return;
    if (!s) { toast("No se encontró ningún sitio que funcione. Prueba en un rato"); return salJuego(); }
    ronda = s; g.rondas.push(ronda);
  }
  if (!abierta) estrena(ronda.r);
  guardaJuego();
  if (g.rondas.length < RONDAS) preparaSitio();
  pintaRonda(ronda, g.rondas.indexOf(ronda) + 1);
}
const totalJuego = () => juego.rondas.reduce((a, r) => a + (r.pts || 0), 0);

// La calle a pantalla completa y el mapa en una esquina, que se abre al tocarlo. La usan las partidas y la práctica.
// alMarcar(sitio | null, caja, chincheta) recibe [lat, lng], o null si se acaba el tiempo
function pantallaMapa({ media, hud, pregunta = "", slug, boton = "Es aquí", tiempo = 0, directo, alMarcar, alSalir, listo, conMapa, aros }) {
  cierraFinal();
  app.innerHTML = `<div class="juego"><div class="calle media">${media}</div>
    <div class="hud"><button class="x" id="quit" aria-label="Salir">✕</button>${hud}${tiempo ? `<div class="dato" id="reloj"><span>Tiempo</span><b>${tiempo}</b></div>` : ""}</div>
    ${pregunta ? `<div class="kind preg">${pregunta}</div>` : ""}
    <button class="fuera" aria-label="Volver a la calle"></button><div class="mapa"><div class="lienzo"></div><button class="abre" id="abre" aria-label="Abrir el mapa"><span>Marcar en el mapa</span></button>
      <div class="tam"><button id="mapmas" aria-label="Mapa más grande">${ic("agranda")}</button><button id="mapmenos" aria-label="Mapa más pequeño">${ic("encoge")}</button><button id="mapfijo" aria-label="Dejar el mapa abierto">${ic("fija")}</button></div>
      <div class="lupa"><button id="mas" aria-label="Acercar">+</button><button id="menos" aria-label="Alejar">−</button></div><button class="x" id="cierra" aria-label="Volver a la calle">✕</button></div>
    <button class="btn" id="aqui" disabled>Marca en el mapa dónde estás</button><div id="back"></div></div>`;
  $("#quit").onclick = alSalir;
  document.body.classList.add("jugando");
  const caja = app.querySelector(".juego"), aqui = $("#aqui"), m = (mapaJ = creaMapa(app.querySelector(".lienzo"), slug));
  encuadra(m, slug, false, aros); if (conMapa) conMapa(m, app.querySelector(".mapa"));
  let pin = null, hecho = false, visto = false, sale = 0, toque = 0;
  const abre = (si) => { if (hecho) return; caja.classList.toggle("abierto", si); requestAnimationFrame(() => { if (mapaJ !== m) return; m.invalidateSize(); if (si && !visto) { visto = true; encuadra(m, slug, false, aros); setTimeout(() => { if (mapaJ === m && !pin && !hecho) { m.invalidateSize(); encuadra(m, slug, false, aros); } }, 210); } }); };
  $("#abre").onclick = () => { if (!aqui.dataset.espera) abre(true); };
  $("#cierra").onclick = caja.querySelector(".fuera").onclick = () => abre(false);
  // Con ratón, como en un mapa de juego: se agranda al pasar por encima y se encoge al salir
  if (matchMedia("(hover: hover) and (pointer: fine)").matches && innerWidth >= 900) {
    const cajaMapa = caja.querySelector(".mapa"); caja.classList.add("raton");
    // Como en una partida: tres tamaños, que se recuerdan, y una chincheta para dejarlo abierto
    const TAM = [["38vw", "44vh"], ["52vw", "62vh"], ["68vw", "76vh"]], pon = (n) => { S.settings.mapaTam = Math.max(0, Math.min(2, n)); const [w, h] = TAM[S.settings.mapaTam]; caja.style.setProperty("--mw", w); caja.style.setProperty("--mh", h); $("#mapmas").disabled = S.settings.mapaTam === 2; $("#mapmenos").disabled = !S.settings.mapaTam; setTimeout(() => { if (mapaJ === m) m.invalidateSize(); }, 200); };
    pon(S.settings.mapaTam ?? 0); $("#mapmas").onclick = () => { pon(S.settings.mapaTam + 1); save(); }; $("#mapmenos").onclick = () => { pon(S.settings.mapaTam - 1); save(); };
    const fijo = () => $("#mapfijo").classList.toggle("on", !!S.settings.mapaFijo); fijo(); $("#mapfijo").onclick = () => { S.settings.mapaFijo = !S.settings.mapaFijo; save(); fijo(); };
    if (S.settings.mapaFijo) setTimeout(() => { if (mapaJ === m && !aqui.dataset.espera) abre(true); }, 60);
    cajaMapa.onmouseenter = () => { clearTimeout(sale); if (!aqui.dataset.espera) abre(true); };
    cajaMapa.onmouseleave = (e) => { if (e.buttons || S.settings.mapaFijo) return; sale = setTimeout(() => { if (!caja.classList.contains("detema") && !aqui.matches(":hover")) abre(false); }, 450); };
    aqui.onmouseenter = () => clearTimeout(sale);
  }
  $("#mas").onclick = () => m.zoomIn(1); $("#menos").onclick = () => m.zoomOut(1);
  m.on("click", (e) => {
    if (hecho || !caja.classList.contains("abierto")) return;
    if (pin) pin.setLatLng(e.latlng); else pin = L.marker(e.latlng, { icon: chincheta("mio"), draggable: true }).addTo(m);
    // Donde solo importa la zona, tocarla ya es contestar. Se espera un pelín por si es un doble toque para acercar
    clearTimeout(toque); toque = 0; if (directo) { aqui.disabled = true; if (directo([e.latlng.lat, e.latlng.lng], m)) toque = setTimeout(() => { toque = 0; fin(); }, 260); else { pin.remove(); pin = null; } return; }
    aqui.disabled = false; aqui.textContent = boton; suena("pin");
  });
  m.on("dblclick zoomstart movestart", () => { if (!toque) return; clearTimeout(toque); toque = 0; pin?.remove(); pin = null; });
  const fin = () => {
    if (hecho || mapaJ !== m || (!pin && !tiempo)) return;
    hecho = true; clearInterval(relojJ);
    const yo = pin ? pin.getLatLng().wrap() : null;
    caja.classList.remove("abierto"); caja.classList.add("visto");
    if (pin && pin.dragging) pin.dragging.disable();
    alMarcar(yo ? [yo.lat, yo.lng] : null, caja, m);
  };
  aqui.onclick = fin;
  clearInterval(relojJ);
  if (tiempo) {
    let queda = tiempo;
    relojJ = setInterval(() => {
      if (document.hidden) return;
      queda--; const r = $("#reloj"); if (!r) return clearInterval(relojJ);
      r.querySelector("b").textContent = Math.max(0, queda); r.classList.toggle("poco", queda <= 10);
      if (queda <= 0) fin();
    }, 1000);
  }
  if (listo) listo(caja, () => hecho);
  return m;
}
// El sitio de verdad, la línea hasta tu marca y el mapa encuadrado en los dos, sin que los tape la respuesta
function ensenaSitio(m, mio, sitio, tapa, otros = []) {
  requestAnimationFrame(() => {
    if (mapaJ !== m) return;
    m.invalidateSize();
    const caja = $(tapa), pc = innerWidth >= 900;
    const pad = pc ? { paddingTopLeft: [60, 90], paddingBottomRight: [caja.offsetWidth + 60, 60] } : { paddingTopLeft: [40, 100], paddingBottomRight: [40, caja.offsetHeight + 30] };
    for (const o of otros) L.marker(o, { icon: chincheta("real otro"), interactive: false }).addTo(m);
    const fin = mio ? trazo(m, mio, sitio, 700) : sitio;
    L.marker(fin, { icon: chincheta("real"), interactive: false }).addTo(m);
    m.fitBounds(L.latLngBounds(mio ? [mio, fin] : [fin, fin]), { ...pad, maxZoom: mio ? 8 : 5, animate: false });
  });
}

function pintaRonda(ronda, n) {
  const g = juego;
  // Un pueblo puede no tener calle fotografiada: se cambia por otro sin contar la ronda
  const cambia = (caja, hecho) => {
    botonNegro(caja, ronda.r, () => { if (hecho() || juego !== g) return false; g.rondas.pop(); setTimeout(siguienteRonda, 0); });
  };
  empiezaP(); pantallaMapa({ listo: cambia,
    media: svHTML(ronda.r), slug: g.slug, tiempo: g.tiempo, alSalir: salJuego,
    hud: `<div class="dato"><span>Ronda</span><b>${n}/${RONDAS}</b></div><div class="dato"><span>Puntos</span><b>${miles(totalJuego())}</b></div>`,
    alMarcar: (yo, caja, m) => {
      ronda.g = yo;
      ronda.km = yo ? kmBetween(yo, [ronda.r.a, ronda.r.o]) : null;
      ronda.pts = yo ? puntos(ronda.km, escalaDe(g.slug)) : 0;
      apunta("j", ronda.key || "", g.level || "", g.slug || "", yo ? Math.round(ronda.km) : "", ronda.pts, tardaP(), panoDe(ronda.r)); session.done++;
      guardaJuego(); apuntaDia();
      pintaResultado(ronda, n, m);
    },
  });
}

// Línea que se dibuja sola desde tu marca hasta el sitio de verdad
function trazo(m, a, b, ms) {
  let lo = b[1]; if (lo - a[1] > 180) lo -= 360; else if (a[1] - lo > 180) lo += 360; // por el lado corto del mundo
  const fin = [b[0], lo], l = L.polyline([a, a], { color: "#10163a", weight: 3, dashArray: "3 8", interactive: false }).addTo(m);
  const quieto = !ms || matchMedia("(prefers-reduced-motion: reduce)").matches, t0 = performance.now();
  const paso = (t) => { if (!l._map) return; const k = quieto ? 1 : Math.min(1, Math.max(0, (t - t0) / ms)), e = 1 - (1 - k) ** 3; l.setLatLngs([a, [a[0] + (fin[0] - a[0]) * e, a[1] + (fin[1] - a[1]) * e]]); if (k < 1) requestAnimationFrame(paso); };
  paso(t0); return fin;
}
function cuenta(el, hasta, ms = 800) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) { el.textContent = miles(hasta); return; }
  const t0 = performance.now(), paso = (t) => { const k = Math.min(1, Math.max(0, (t - t0) / ms)); el.textContent = miles(hasta * (1 - (1 - k) ** 3)); if (k < 1 && el.isConnected) requestAnimationFrame(paso); };
  requestAnimationFrame(paso); setTimeout(() => { el.textContent = miles(hasta); }, ms + 60);
}
const frase = (p) => (p >= 4990 ? "¡Clavado!" : p >= 4000 ? "¡Muy cerca!" : p >= 2500 ? "Bien visto" : p >= 1000 ? "Por la zona" : "Bastante lejos");
// Lo que delataba el sitio: la pista de la guía de donde sale
function pistaHTML(key, r) {
  const t = findTip(key);
  return t && t.lm ? explicaLM(t) : t ? `${varianteHTML(t, r)}<p class="small muted seek">La pista de este sitio:</p>${t.img ? `<div class="clue small-clue" data-zoom>${imgHTML(t.img)}</div>` : ""}${catsHTML(t)}${tipTextHTML(t)}` : "";
}
function pintaResultado(ronda, n, m) {
  const slug = ronda.key.split("/")[0], suyo = ronda.g && GEO && !juego?.slug ? paisDe(ronda.g) : null, otro = suyo && suyo !== slug && family(suyo) !== family(slug) ? suyo : null;
  $("#back").innerHTML = `<div class="panelj"><div class="cab"><div class="pts"><b id="pts">0</b><span>de 5.000 puntos</span></div>
      <div class="donde"><b>${flag(slug)} ${esc(countryName(slug))}</b><span>${ronda.g ? `${frase(ronda.pts)}${/[!]$/.test(frase(ronda.pts)) ? "" : "."} A ${kmTexto(ronda.km)}` : "Se acabó el tiempo"}</span></div></div>
      <div class="progress"><i style="width:0"></i></div>
      <button class="btn" id="next">${n < RONDAS ? "Siguiente ronda" : "Ver el resultado"}</button>
      ${otro ? `<button class="btn ghost small cmpbtn" data-cmp="${slug}>${otro}>${esc(findTip(ronda.key)?.cats[0] || "")}">Marcaste ${esc(countryName(otro))}: ver las diferencias</button>` : ""}
      ${calleHTML(ronda.key, ronda.r)}<div class="pista">${pistaHTML(ronda.key, ronda.r)}</div></div>`;
  cuenta($("#pts"), ronda.pts);
  requestAnimationFrame(() => requestAnimationFrame(() => { const i = app.querySelector(".panelj .progress i"); if (i) i.style.width = ronda.pts / 50 + "%"; }));
  suena(ronda.pts >= 2500 ? "bien" : "mal");
  if (navigator.vibrate) try { navigator.vibrate(ronda.pts >= 2500 ? 15 : 30); } catch {}
  fillTranslations(app.querySelector(".panelj .pista"), true);
  $("#next").onclick = siguienteRonda;
  ensenaSitio(m, ronda.g, [ronda.r.a, ronda.r.o], ".panelj");
}

function finJuego() {
  const g = juego, total = totalJuego(), k = claveRecord(g), antes = record(k), nuevo = bateRecord(k, total);
  olvidaJuego(); session = null; juego = null; sitioListo = null;
  document.body.classList.remove("in-session", "jugando"); document.body.dataset.tab = "final";
  const nombre = g.slug ? countryName(g.slug) : `Mundo, ${LEVELS[g.level].name.toLowerCase()}`;
  app.innerHTML = `<div class="final"><div class="marcador"><span>${g.slug ? flag(g.slug) + " " : ""}${esc(nombre)}</span><b id="total">0</b><span>de 25.000 puntos</span>${nuevo ? `<em>${antes ? `¡Récord! Antes ${miles(antes)}` : "Tu primera marca"}</em>` : `<span>Tu récord: ${miles(antes)}</span>`}</div>
    <div class="lienzo fijo"></div>
    <div class="row"><button class="btn" id="otra">Otra partida</button><button class="btn ghost" id="home">Salir</button></div>
    <h2>Ronda a ronda</h2><div class="rondas">${g.rondas.map((r, i) => { const s = r.key.split("/")[0]; return `<details><summary><span class="num">${i + 1}</span><span class="info"><b>${flag(s)} ${esc(countryName(s))}</b><span class="small muted">${r.g ? "A " + kmTexto(r.km) : "Sin marcar"}</span></span><b class="p">${miles(r.pts)}</b></summary><div class="pista">${calleHTML(r.key, r.r)}${pistaHTML(r.key, r.r) || `<p class="small muted">Un pueblo cualquiera, sin pista de la guía.</p>`}</div></details>`; }).join("")}</div></div>`;
  window.scrollTo(0, 0);
  cuenta($("#total"), total, 1200); suena("fin");
  $("#otra").onclick = () => { cierraFinal(); jugar({ slug: g.slug, level: g.level }); };
  $("#home").onclick = () => { cierraFinal(); go("home"); };
  app.querySelectorAll("details").forEach((d) => (d.ontoggle = () => { if (d.open) fillTranslations(d, true); }));
  mapaJ = creaMapa(app.querySelector(".fijo"), g.slug, { dragging: innerWidth >= 900, scrollWheelZoom: false });
  const todo = [];
  g.rondas.forEach((r, i) => {
    const sitio = [r.r.a, r.r.o]; let fin = sitio;
    if (r.g) { mapaJ.setView(sitio, 2); fin = trazo(mapaJ, r.g, sitio, 0); L.marker(r.g, { icon: chincheta("mio"), interactive: false }).addTo(mapaJ); todo.push(r.g); }
    L.marker(fin, { icon: chincheta("real", i + 1), interactive: false }).addTo(mapaJ); todo.push(fin);
  });
  mapaJ.fitBounds(todo, { padding: [36, 36], maxZoom: 9, animate: false });
  prefetchAll(); prepareOffline();
}
function cierraFinal() { clearInterval(relojJ); quitaMapita(); document.body.classList.remove("jugando"); if (mapaJ) { mapaJ.stop(); mapaJ.off(); mapaJ.remove(); mapaJ = null; } }
// Salir a medias: la partida queda guardada
function salJuego(atras) {
  clearInterval(relojJ); cierraFinal();
  if (juego && juego.rondas.length) { guardaJuego(); toast("Partida guardada: puedes seguirla desde Inicio"); }
  juego = null; session = null; sitioListo = null;
  document.body.classList.remove("in-session", "jugando", "answered", "fija");
  if (atras === true) show(nav.tab, nav.arg, true);
  else go(nav.prev && nav.prev !== "home" ? nav.prev : "home", nav.prev === "country" ? nav.arg : undefined);
}

/* ---------------- Racha de países ---------------- */
// Países seguidos hasta el primer fallo
async function jugarRacha() {
  if (starting || session) return;
  if (!navigator.onLine) return toast("Para jugar hace falta internet");
  starting = true; const tab = currentTab;
  try {
    loadingScreen("Preparando…");
    const level = S.settings.level, slugs = levelCountries(level);
    for (const x of slugs) await loadCountryLocal(x);
    const faltan = shuffle(slugs.filter((x) => !DATA[x])), hay = slugs.length - faltan.length;
    if (hay < 12) await loadMany(faltan.slice(0, 12 - hay), (i, n) => { if (currentTab === tab) loadingScreen(`Preparando países… ${i}/${n}\n(solo la primera vez)`); });
    if (currentTab !== tab) return;
    const pool = slugs.filter((x) => DATA[x]), cola = [];
    // Primero lo del nivel; si se queda corta, sigue con lo demás para que la racha no se corte sola
    for (const suyo of [true, false]) {
      if (cola.length >= 60) break;
      const listas = shuffle(pool.map((x) => shuffle((LM && tipsLM(x).length ? tipsLM(x).filter(sirvePais) : allTips(x, true)).filter((t) => t.links.length && seVeEnCalle(t) && delNivel(t, level) === suyo))));
      while (cola.length < 150 && listas.some((l) => l.length)) for (const l of listas) if (l.length) cola.push(l.shift());
    }
    if (!cola.length) { toast("No hay sitios para jugar ahora mismo"); return go("home"); }
    beginSession({ mode: "racha", level: level + (conAnteriores(level) ? "+" : ""), pool, queue: cola.map((t) => ({ type: "practice", key: t.key, q: "pais", locOnly: true })) });
  } finally { starting = false; }
}
function finRacha(s) {
  const n = s.right, k = "racha:" + s.level, antes = record(k), nuevo = bateRecord(k, n);
  if (n || s.done) apuntaDia();
  document.body.dataset.tab = "final"; suena("fin");
  app.innerHTML = `<div class="final"><div class="marcador"><span>Racha de países</span><b>${n}</b><span>${n === 1 ? "país seguido" : "países seguidos"}</span>${nuevo ? `<em>¡Récord!${antes ? ` Antes ${antes}` : ""}</em>` : `<span>Tu récord: ${antes}</span>`}</div>
    ${s.ultimo && s.ultimo[1] ? `<div class="panel"><div class="small muted" style="margin-bottom:8px">Te ha parado este. Mira en qué se diferencian:</div><div class="chips wrap">${pairBtn(...s.ultimo)}</div></div>` : ""}
    <div class="row"><button class="btn" id="otra">Otra racha</button><button class="btn ghost" id="home">Salir</button></div></div>`;
  $("#otra").onclick = jugarRacha; $("#home").onclick = () => go("home");
}

/* ---------------- Teclado (en el PC) ---------------- */
document.addEventListener("keydown", (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
  const pulsa = (s) => { const b = document.querySelector(s); if (b && !b.disabled && b.offsetParent) { e.preventDefault(); b.click(); return true; } return false; };
  if (e.key === "Escape") { const cajas = document.querySelectorAll(".lightbox"); if (cajas.length) { e.preventDefault(); return cajas[cajas.length - 1].remove(); } return pulsa("#cierra"); }
  if (!session || document.querySelector(".lightbox")) return;
  if (/^[1-4]$/.test(e.key)) { const b = document.querySelectorAll(".opt")[+e.key - 1]; if (b && !b.disabled) b.click(); return; }
  const l = e.key.toLowerCase();
  if (l === "s" && pulsa('.opt[data-s="si"]') || l === "n" && pulsa('.opt[data-s="no"]')) return;
  if (l === "m") return pulsa(".juego.abierto #cierra") || pulsa("#abre") ;
  if ((e.key === "Enter" || e.key === " ") && !(e.target.closest && e.target.closest("button:not(#next):not(#aqui):not(#ok), summary, a"))) return pulsa("#next") || pulsa("#aqui") || pulsa("#ok");
});

/* ---------------- Practicar marcando en el mapa ---------------- */
const conMapa = () => S.settings.resp !== "opciones" && navigator.onLine;
async function mapaListo() { try { await Promise.all([cargaLeaflet().then(cargaGL), cargaGeo()]); return !!(window.L && GEO); } catch { return false; } }
const dentro = (aro, la, lo) => { let d = false; for (let i = 0, j = aro.length - 1; i < aro.length; j = i++) { const [a, o] = aro[i], [b, p] = aro[j]; if (a > la !== b > la && lo < ((p - o) * (la - a)) / (b - a) + o) d = !d; } return d; };
const enPais = (k, [la, lo]) => (GEO[k] || []).some((aro) => dentro(aro, la, lo));
// Cerca de la frontera o en la costa también vale: el dibujo de los países no es exacto
const juntoA = (k, p, km) => (GEO[k] || []).some((aro) => aro.some((q) => Math.abs(q[0] - p[0]) < 2 && kmBetween(q, p) <= km));
function paisDe(p) {
  const k = Object.keys(GEO).find((x) => enPais(x, p)) || Object.keys(GEO).find((x) => juntoA(x, p, 60));
  if (!k) return null;
  const suyos = COUNTRIES.filter((c) => c.code.slice(0, 2).toUpperCase() === k);
  return (suyos.find((c) => c.code.length === 2) || suyos[0] || {}).slug || null;
}
const pinta = (m, k, color) => GEO[k] && L.polygon(GEO[k], { interactive: false, color, weight: 2, fillColor: color, fillOpacity: .28 }).addTo(m);
const hudSesion = () => { const t = topbar().match(/width:([\d.]+)%[\s\S]*muted">([^<]*)</); return `<div class="dato ancho"><span>${t ? t[2] : ""}</span><div class="progress"><i style="width:${t ? t[1] : 0}%"></i></div></div>${session.npts ? `<div class="dato"><span>Puntos</span><b>${miles(session.pts)}</b></div>` : ""}`; };

// «¿En qué país estás?»: se toca el país en el mapa del mundo
function preguntaPais(item, tip, loc, hint) {
  const k = codigo(tip.slug);
  pantallaMapa({
    media: loc ? svHTML(loc) : `<div class="clue loading-img">${imgHTML(tip.img)}</div>`, hud: hudSesion(), alSalir: quitSession,
    pregunta: `${loc ? "¿En qué país estás?" : "¿De qué país es esta pista?"}${hint}`, boton: "Es este país", listo: vigilaMedia(item, tip, loc),
    alMarcar: (p, caja, m) => {
      const g = iguales(tip).find((x) => enPais(codigo(x), p)), suyo = enPais(k, p) || juntoA(k, p, 60), delGemelo = !suyo && !!g, ok = suyo || delGemelo, otro = ok ? null : paisDe(p);
      const l = limites(tip.slug), sitio = loc && (loc.a || loc.o) ? [loc.a, loc.o] : l ? [(l[0][0] + l[1][0]) / 2, (l[0][1] + l[1][1]) / 2] : p;
      pinta(m, k, "#1fae78"); if (otro) pinta(m, codigo(otro), "#ff4d5e");
      answer(item, tip, loc, ok ? tip.slug : otro, { correct: ok, title: `${ok ? "✓" : "✗ Era"} ${flag(tip.slug)} ${esc(countryName(tip.slug))}`, sub: delGemelo ? `Te vale: en ${esc(countryName(g))} es igual` : ok ? "¡Bien!" : otro ? `Marcaste ${esc(countryName(otro))}` : "Marcaste fuera de los países de la guía" });
      ensenaSitio(m, ok ? null : p, sitio, "#back .sheet");
    },
  });
}
// Las regiones de un país, con sus coordenadas, a partir de su dibujo
function regiones(m) {
  return m.r.map(([nombre, d]) => {
    const aros = []; let x = 0, y = 0, aro = null, x0 = 0, y0 = 0;
    for (const [, c, n] of d.matchAll(/([a-zA-Z])([^a-zA-Z]*)/g)) {
      const v = (n.match(/-?\d+(?:\.\d+)?/g) || []).map(Number);
      if (c === "M") { [x, y] = v; x0 = x; y0 = y; aros.push((aro = [[x, y]])); }
      else if (c === "l") for (let i = 0; i < v.length; i += 2) aro.push([(x += v[i]), (y += v[i + 1])]);
      else if (c === "h") for (const q of v) aro.push([(x += q), y]);
      else if (c === "v") for (const q of v) aro.push([x, (y += q)]);
      else if (c === "z") { x = x0; y = y0; }
    }
    return { nombre, aros: aros.map((a) => a.map(([a1, b1]) => fromMap(m, a1, b1))) };
  });
}
// «¿En qué parte de Japón estás?». Se enseña Street View y no la foto de la guía, que suele llevar un mapita con la solución
function preguntaZona(item, tip, zona, spots, hint, sitio) {
  sitio.r = haciaElCoche(tip, sitio.r); lastLink[tip.key] = sitio.link; estrena(sitio.r);
  const regs = regiones(zona), escala = kmBetween(fromMap(zona, 0, 0), fromMap(zona, zona.w, zona.h));
  const m = pantallaMapa({
    directo: tip.cats.includes("telefonos") ? (p) => regionAt(zona, ...toMap(zona, ...p)) >= 0 : null,
    media: svHTML(sitio.r), slug: tip.slug, hud: hudSesion(), alSalir: quitSession, listo: vigilaMedia(item, tip, sitio.r),
    pregunta: `¿En qué parte de ${esc(countryName(tip.slug))} estás?${hint}`,
    alMarcar: (p, caja, m) => {
      const mia = regionAt(zona, ...toMap(zona, ...p)), lim = mapMargin(zona);
      // Acertar la región vale, pero en las enormes (Siberia) hay que quedarse además algo cerca
      const vale = (s) => { const km = kmBetween(p, [s.lat, s.lng]); return km <= lim || (km <= lim * 3 && mia >= 0 && mia === regionAt(zona, s.x, s.y)); };
      // También vale otro sitio donde la guía dice que se ve la misma pista
      const cerca = vale(sitio) ? sitio : spots.find(vale), mejor = cerca || sitio, dicha = !cerca && mia >= 0 && dichasEn(tip, zona).includes(mia), da = cerca || dicha, km = kmBetween(p, [mejor.lat, mejor.lng]), ptsKm = dicha ? Math.min(km, lim) : km, reg = regionAt(zona, mejor.x, mejor.y);
      for (const reg1 of dicha && mia !== reg ? [mia] : []) L.polygon(regs[reg1].aros, { interactive: false, color: "#1fae78", weight: 2, fillColor: "#1fae78", fillOpacity: .28 }).addTo(m);
      if (reg >= 0) L.polygon(regs[reg].aros, { interactive: false, color: "#1fae78", weight: 2, fillColor: "#1fae78", fillOpacity: .28 }).addTo(m);
      if (!item.retry && !session.inRetry) { session.pts = (session.pts || 0) + puntos(ptsKm, escala); session.npts = (session.npts || 0) + 1; }
      const otra = da ? null : conCualTeLias(tip, zona, p, lim); if (otra) { apuntaLio(tip.key, otra.key); session.lio = [tip.key, otra.key]; }
      answer(item, tip, sitio.r, null, { contraste: otra ? contrasteHTML(tip, otra, zona) : "", correct: !!da, title: da ? "✓ ¡Bien!" : "✗ No era ahí", sub: `${dicha ? `En ${esc(regs[mia].nombre)} también se ve. Esta calle: ` : ""}${reg >= 0 && regs[reg].nombre ? esc(regs[reg].nombre) + ", a" : "A"} ${kmTexto(km)}. ${miles(puntos(ptsKm, escala))} puntos` });
      ensenaSitio(m, p, [mejor.lat, mejor.lng], "#back .sheet", spots.filter((s) => s !== mejor && kmBetween([s.lat, s.lng], [mejor.lat, mejor.lng]) > escala / 60).slice(0, 12).map((s) => [s.lat, s.lng]));
    },
  });
  if (!window.maplibregl) L.polygon(regs.flatMap((r) => r.aros), { interactive: false, color: "#5a6bc4", weight: .8, opacity: .7, fill: false }).addTo(m); // el mapa nuevo ya trae las regiones
}
// Si la calle o la foto no cargan, a los 7 s se ofrece otra salida; con foto no se deja marcar hasta que se ve
function vigilaMedia(item, tip, loc) {
  return (caja, hecho) => {
    const media = caja.querySelector(".media"), aqui = $("#aqui");
    const lento = setTimeout(() => {
      if (hecho() || !media.isConnected) return;
      const b = document.createElement("button");
      b.className = "rescue"; b.textContent = "¿No carga? Saltar esta tarjeta";
      b.onclick = () => { if (hecho() || !session) return; skipCard(item, item.q === "mapa" ? 0 : 10 * 60000); };
      media.appendChild(b);
    }, 7000);
    const visto = () => { clearTimeout(lento); media.querySelector(".rescue")?.remove(); delete aqui.dataset.espera; caja.querySelector(".clue")?.classList.remove("loading-img"); };
    if (loc) { botonNegro(caja, loc, () => (hecho() || !session ? false : (clearTimeout(lento), otroSitio(item)))); return media.querySelector("iframe")?.addEventListener("load", visto); }
    const img = media.querySelector("img"); let errores = 0;
    if (!img || (img.complete && img.naturalWidth)) return visto();
    aqui.dataset.espera = 1; img.addEventListener("load", visto);
    img.addEventListener("error", () => { if (++errores < 2 || hecho() || !session || !img.isConnected) return; toast("No se pudo cargar la foto: esa tarjeta queda para luego"); skipCard(item, 3600e3); });
  };
}
