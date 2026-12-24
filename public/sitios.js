"use strict";
/* Sitios de Street View. Dos clases:
   - Con pista: sitios donde se ve de verdad lo que se pregunta (los de la guía y otros de su misma carretera, ver vias.js).
   - Cualquiera: pueblos y ciudades de todo el país (public/mapas/pueblos, de GeoNames), para partidas y «Ubicación aleatoria».
   Ninguno se repite hasta gastarlos todos. */

const VISTOS_KEY = "plonk_vistos_v1", MAX_VISTOS = 12000;
const claveSitio = (a, o) => (+a).toFixed(3) + "," + (+o).toFixed(3);
let VISTOS = null, guardaVT = 0;
function vistos() {
  if (VISTOS) return VISTOS;
  try { const l = JSON.parse(localStorage.getItem(VISTOS_KEY)); if (Array.isArray(l)) VISTOS = new Set(l); } catch {}
  // La primera vez, los sitios de la guía que ya han salido cuentan como vistos
  if (!VISTOS) { VISTOS = new Set(Object.values(RES).filter((r) => r && (r.a || r.o)).map((r) => claveSitio(r.a, r.o))); guardaVistos(); }
  return VISTOS;
}
function guardaVistos() {
  clearTimeout(guardaVT);
  guardaVT = setTimeout(() => { try { const l = [...VISTOS]; localStorage.setItem(VISTOS_KEY, JSON.stringify(l.slice(-MAX_VISTOS))); } catch {} }, 400);
}
const yaVisto = (r) => vistos().has(claveSitio(r.a, r.o));
function apuntaVisto(r) { if (!r || !(r.a || r.o)) return; const k = claveSitio(r.a, r.o), v = vistos(); v.delete(k); v.add(k); guardaVistos(); }

const PUEBLOS = {};
async function pueblosDe(slug) {
  const k = (BY_SLUG[slug]?.code || "").toUpperCase(); if (!/^[A-Z]{2}(-[A-Z]{2})?$/.test(k)) return [];
  if (!PUEBLOS[k]) try { const r = await pide(`/mapas/pueblos/${k}.json`, 8000); if (r.ok) PUEBLOS[k] = await r.json(); else if (r.status === 404) PUEBLOS[k] = []; } catch {}
  const malos = S.sinCalle || {};
  return (PUEBLOS[k] || []).filter(([a, o]) => !malos[a + "," + o]);
}

// Países con muy poca calle fotografiada: en ellos casi todos los pueblos saldrían en negro y se tira de la guía.
// De los demás se aprende solo: si más de la mitad de los que salen están en negro, también
const SIN_CALLE = new Set("AF AQ BF BI BY CD CF CG CI CM CN CU DJ DZ EG ER ET GA GN GQ GW GY HN HT IQ IR KP LR LY MG ML MM MR MW MZ NE NI PG PK SA SD SO SS SY TD TG TJ TM TZ UZ VE YE ZM ZW".split(" "));
function hayCalle(slug) {
  const k = codigo(slug), [n, negros] = (S.calle || {})[k] || [0, 0];
  return negros >= 5 ? negros / n <= .6 : !SIN_CALLE.has(k);
}
// Donde Google fue solo a las ciudades (en Rusia, los pueblos salen en negro): ciudades, y más ejemplos de la guía sin estrenar
const A_TROZOS = new Set("RU KZ MN BO IN NA NP VN".split(" "));
function calleFloja(slug) {
  const k = codigo(slug), [n, negros] = (S.calle || {})[k] || [0, 0];
  return n >= 6 ? negros >= 3 && negros / n > .3 : A_TROZOS.has(k) || negros >= 3;
}
// Lo que se ve mejor en el campo y lo que se ve mejor en una ciudad
const DE_CAMPO = ["bolardos", "guardarrailes", "lineas", "naturaleza", "postes"], DE_CIUDAD = ["idioma", "matriculas", "senales"];
async function sitioNuevo(slug, { cat = "", vale = null } = {}) {
  let l = await pueblosDe(slug); if (vale) l = l.filter(vale);
  if (!l.length) return null;
  let libres = l.filter(([a, o]) => !yaVisto({ a, o }));
  // Gastados todos, vuelven a entrar los que hace más que no salen
  if (!libres.length) { const orden = new Map([...vistos()].map((k, i) => [k, i])); libres = [...l].sort((x, y) => orden.get(claveSitio(x[0], x[1])) - orden.get(claveSitio(y[0], y[1]))).slice(0, Math.max(1, Math.floor(l.length / 3))); }
  const floja = calleFloja(slug), gusta = floja ? (x) => x[2] === 2 : DE_CAMPO.includes(cat) ? (x) => x[2] === 0 : DE_CIUDAD.includes(cat) ? (x) => x[2] > 0 : null;
  const mejores = gusta ? libres.filter(gusta) : [], de = mejores.length && Math.random() < (floja ? 1 : .85) ? mejores : libres;
  const [a, o] = de[Math.floor(Math.random() * de.length)];
  return { a, o, h: Math.floor(Math.random() * 360), c: 1, link: a + "," + o, k: codigo(slug) };
}
// Se llama al enseñarlo: ya no vuelve a salir
function estrena(r) {
  if (r && r.lm && !yaVisto(r)) { (S.lmv = S.lmv || {})[r.lm] = (S.lmv[r.lm] || 0) + 1; save(); }
  apuntaVisto(r); if (!r || !r.c || !r.k) return;
  const c = ((S.calle = S.calle || {})[r.k] = S.calle[r.k] || [0, 0]); c[0]++; save();
}
// Google no tiene calle ahí: no vuelve a salir nunca
function enNegro(r) {
  (S.sinCalle = S.sinCalle || {})[r.link || r.a + "," + r.o] = 1;
  if (r.k) { const c = ((S.calle = S.calle || {})[r.k] = S.calle[r.k] || [1, 0]); c[1]++; }
  save();
}
function botonNegro(caja, r, otro) {
  if (!r || !(r.c || r.lm)) return;
  const b = document.createElement("button"); b.className = "chip cambia"; b.textContent = r.via || r.lm ? "¿No se ve? Otro sitio" : "¿En negro? Otro sitio";
  b.onclick = (e) => { e.stopPropagation(); if (b.dataset.used) return; b.dataset.used = 1; const k = session?.current?.key || juego?.rondas?.at(-1)?.key || ""; if (otro() !== false) { enNegro(r); apunta("n", k, panoDe(r)); } };
  caja.append(b);
}

/* ---- Fotos que Google ha retirado ---- */
// Si una panorámica ya no existe, el visor enseña sin avisar otra del mismo punto, de otro año y con otro coche o sin la pista.
// Se sabe porque su miniatura viene vacía (unos 240 bytes). Sin red o si tarda, se da por buena
const VIVAS = new Map();
function estaViva(p) {
  if (!p || !/^[\w-]{10,}$/.test(p)) return Promise.resolve(true); if (S.sinCalle?.["m:" + p]) return Promise.resolve(false);
  if (!VIVAS.has(p)) VIVAS.set(p, pide(`https://streetviewpixels-pa.googleapis.com/v1/thumbnail?cb_client=maps_sv.tactile&w=200&h=100&yaw=0&pitch=0&thumbfov=100&panoid=${p}`, 2500, { referrerPolicy: "no-referrer" })
    .then(async (r) => { const si = r.status !== 400 && r.status !== 404 && (!r.ok || (await r.arrayBuffer()).byteLength > 1500); if (!si) { (S.sinCalle = S.sinCalle || {})["m:" + p] = 1; save(); } return si; }).catch(() => { VIVAS.delete(p); return true; }));
  return VIVAS.get(p);
}
// De tres en tres, para no esperar: la primera de la lista que siga en pie
async function primeraViva(l) {
  for (let i = 0; i < Math.min(l.length, 12); i += 3) { const g = l.slice(i, i + 3), v = await Promise.all(g.map((r) => estaViva(r.p))), k = v.indexOf(true); if (k >= 0) return g[k]; }
  return null;
}

/* ---- Sitios donde se ve una pista ---- */
// Por la vía solo se busca lo que se ha comprobado que funciona: líneas, siempre; postes, guardarraíles y bolardos, solo los mirados a ojo.
// Lo demás (carteles, casas, paisaje…) sale en los sitios exactos de la guía
const A_OJO = ["bolardos", "postes", "guardarrailes"], SEGURAS = ["lineas"];
// El coche no se repite por la carretera: unos metros más allá Google enseña la foto más nueva, de otro año y con otro coche. Solo vale la panorámica exacta
const NO_SIGUE = /zebra|crosswalk|crossing|junction|intersection|stop line|give way|yield|arrow|bike lane|bus lane|parking/i; // marcas que están en un punto y no a lo largo
function viaDe(tip) {
  if (tip.lm) return "";
  if (OJO[tip.key]) return A_OJO.find((c) => tip.cats.includes(c)) || "";
  const c = tip.cats[0]; return SEGURAS.includes(c) && !(c === "lineas" && NO_SIGUE.test(String(tip.text[0] || ""))) ? c : "";
}
const POR_VIA = new Map();
function sitiosVia(tip, link) {
  const cat = viaDe(tip), k = tip.key + " " + link;
  if (!cat) return Promise.resolve([]);
  if (!POR_VIA.has(k)) {
    const va = (async () => {
      const r = await resolveLink(link); if (!r || !(r.a || r.o)) return [];
      const vista = VISTA[cat] || [r.t || 0, Math.max(0, Math.log2(90 / (r.f || 75)) - 0.3)];
      return (await sitiosPorVia({ a: r.a, o: r.o, h: r.h || 0, cat })).filter((s) => !OJO[tip.key] || OJO[tip.key].includes(s[3])).map(([a, o, h]) => ({ a, o, h, t: vista[0], z: vista[1], c: 1, via: 1, link: a + "," + o }));
    })();
    POR_VIA.set(k, va); va.catch(() => POR_VIA.delete(k));
  }
  return POR_VIA.get(k);
}
const enlacesVia = (tip) => (OJO[tip.key] ? tip.links.slice(0, 1) : viaDe(tip) ? tip.links.slice(0, 4) : []);
const conPrisa = (p, ms, si) => Promise.race([p.catch(() => si), sleep(ms).then(() => si)]);
const ordenVisto = (r) => { let n = 0; const k = claveSitio(r.a, r.o); for (const x of vistos()) { if (x === k) return n; n++; } return -1; };
// El sitio de una pregunta: siempre uno donde se ve la pista. Antes los que no han salido nunca; si no quedan, el que hace más que no sale
// Un enlace de la guía puede enseñar otro país para comparar: ese no sirve de pregunta
const enSuPais = (slug, r) => { const k = codigo(slug); return !GEO || !GEO[k] || !(r.a || r.o) || enPais(k, [r.a, r.o]) || juntoA(k, [r.a, r.o], 60); };
async function sitioPista(tip) {
  if (tip.lm) return sitioLM(tip);
  const varias = tip.links.filter((l) => varianteDe(tip, l)).length > 1, otra = !varias && !tip.cats.includes("coche") && parejaLM(tip); if (otra && quedanLM(otra)) { const r = await sitioLM(otra); if (r && !yaVisto(r)) return r; }
  const malos = S.sinCalle || {}, bueno = (r) => r && !malos[r.link] && enSuPais(tip.slug, r);
  const via = (await conPrisa(Promise.all(enlacesVia(tip).map((l) => sitiosVia(tip, l).catch(() => []))), 4500, [])).flat().filter(bueno), nuevos = via.filter((r) => !yaVisto(r));
  // El primer enlace es el de la foto de la guía: solo si no hay otra cosa
  const [foto, ...otros] = tip.links, guia = async (l) => { if (!l || RES[l] === false) return null; const r = await resolveLink(l); return r && (await estaViva(r.p)) ? { ...r, link: l } : null; };
  const ejemplos = (await conPrisa(Promise.all(shuffle([...otros]).slice(0, 4).map(guia)), 3500, [])).filter(bueno), frescos = ejemplos.filter((r) => !yaVisto(r));
  const elige = [...nuevos, ...frescos]; if (elige.length) return elige[Math.floor(Math.random() * elige.length)];
  const f = await conPrisa(guia(foto), 4000, null); if (f && !yaVisto(f)) return f;
  return [...via, ...ejemplos, f].filter(Boolean).sort((x, y) => ordenVisto(x) - ordenVisto(y))[0] || null;
}
// ¿Le queda algún sitio por estrenar? Sin preguntar a nadie: solo con lo que ya se sabe
const porEstrenar = (tip) => (tip.lm ? quedanLM(tip) : !!parejaLM(tip) && quedanLM(parejaLM(tip))) || !!viaDe(tip) || !tip.lm && tip.links.some((l) => RES[l] !== false && !(RES[l] && yaVisto(RES[l])));
// Primero las pistas con sitios sin estrenar, en el orden en que venían
const antesNuevas = (l) => { const si = l.filter(porEstrenar); return [...si, ...l.filter((t) => !si.includes(t))]; };

// El sitio de una pregunta de país
async function sitioPara(tip, cat) {
  // «Ubicación aleatoria» no promete ninguna pista: un pueblo o ciudad cualquiera
  if (cat === "ubicacion" && !tip.lm && hayCalle(tip.slug)) { const r = await sitioNuevo(tip.slug); if (r) return r; }
  return sitioPista(tip);
}
// El de una pregunta de mapa: la zona de la pista es donde está el sitio
async function sitioZona(tip, m, spots) {
  if (tip.lm) return sitioZonaLM(tip, m);
  const r = await sitioPista(tip);
  if (r) { const [x, y] = toMap(m, r.a, r.o); if (x >= 0 && y >= 0 && x <= m.w && y <= m.h) return { lat: r.a, lng: r.o, x, y, link: r.link, r }; }
  return shuffle([...spots])[0];
}
