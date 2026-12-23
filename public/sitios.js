"use strict";
/* Sitios nuevos de Street View. Las preguntas ya no salen en los pocos enlaces de la guía, que se acaban reconociendo:
   salen en pueblos y ciudades de todo el país (public/mapas/pueblos, de GeoNames) y ninguno se repite hasta gastarlos todos. */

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
// Lo que en un sitio cualquiera puede no salir: ahí van antes los ejemplos de la guía que no hayas visto
const NO_SIEMPRE = ["bolardos", "guardarrailes"];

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
  if (!r || !r.c) return;
  const b = document.createElement("button"); b.className = "chip cambia"; b.textContent = "¿En negro? Otro sitio";
  b.onclick = (e) => { e.stopPropagation(); if (b.dataset.used) return; b.dataset.used = 1; if (otro() !== false) enNegro(r); };
  caja.append(b);
}

// Un ejemplo de la guía que no haya salido nunca. La foto de la pista no cuenta: es la que se enseña
async function ejemploNuevo(tip) {
  let n = 0;
  for (const l of shuffle(tip.links.filter((x) => x !== tip.imageLink))) {
    if (RES[l] === false || (RES[l] && yaVisto(RES[l]))) continue;
    if (!RES[l] && ++n > 2) break; // no hacer esperar
    const r = await resolveLink(l);
    if (r && !yaVisto(r)) return { ...r, link: l };
  }
  return null;
}
// El sitio de una pregunta de país
async function sitioPara(tip, cat) {
  const c = cat || tip.cats[0] || "", ejemplo = () => Promise.race([ejemploNuevo(tip), sleep(4000).then(() => null)]);
  const antes = !hayCalle(tip.slug) || NO_SIEMPRE.includes(c) || Math.random() < (calleFloja(tip.slug) ? .6 : .15);
  return (antes && (await ejemplo())) || (hayCalle(tip.slug) && (await sitioNuevo(tip.slug, { cat: c }))) || (!antes && (await ejemplo())) || pickLocation(tip, lastLink[tip.key]);
}
// El de una pregunta de mapa: en una de las regiones donde la guía dice que se ve la pista
async function sitioZona(tip, m, spots) {
  const nuevos = spots.filter((s) => s.link !== tip.imageLink && !yaVisto(s.r));
  // La primera vez, un ejemplo de verdad; después, cualquier sitio de la zona
  if (nuevos.length && (!hayCalle(tip.slug) || Math.random() < .4)) return shuffle(nuevos)[0];
  if (hayCalle(tip.slug)) {
    const regs = new Set(spots.map((s) => regionAt(m, s.x, s.y)).filter((i) => i >= 0)), lim = Math.min(60, mapMargin(m));
    const cerca = ([a, o]) => spots.some((s) => Math.abs(s.lat - a) < 1 && kmBetween([a, o], [s.lat, s.lng]) <= lim), dentroDe = ([a, o]) => regs.has(regionAt(m, ...toMap(m, a, o)));
    const r = (await sitioNuevo(tip.slug, { cat: tip.cats[0], vale: cerca })) , r2 = r && !yaVisto(r) ? r : (await sitioNuevo(tip.slug, { cat: tip.cats[0], vale: dentroDe })) || r;
    if (r2) { const [x, y] = toMap(m, r2.a, r2.o); return { lat: r2.a, lng: r2.o, x, y, link: r2.link, r: r2 }; }
  }
  return nuevos[0] || shuffle([...spots])[0];
}
