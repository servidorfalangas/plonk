"use strict";
/* Cursos: cada país se aprende por lecciones cortas, de lo que más ayuda a lo más raro.
   1. Reconocerlo: lo que se ve en todo el país.  2. Sus regiones: qué hay en cada zona, en el mapa.
   3. Para expertos: lo que depende del coche o la cámara y las rarezas.
   Cada lección pregunta primero algo de lecciones anteriores, enseña 2 pistas, las pregunta, enseña otras 2 y al final las mezcla todas.
   Cada pocas lecciones hay una prueba: sin enseñar nada y sin decir en qué fijarse. */

const POR_LECCION = 4;
const nombreCat = (id) => ({ coche: "Coche y cámara", lineas: "Líneas", idioma: "Idioma", naturaleza: "Paisaje" }[id] || (CATS.find((c) => c.id === id) || {}).name || "Otras pistas");
const enMinuscula = (s) => s[0].toLowerCase() + s.slice(1);

const PRUEBA_CADA = 4; // lecciones de regiones entre prueba y prueba
// Lo que más ayuda, primero: lo que se ve en casi todas las calles pesa más que lo que hay que tener suerte para encontrar
const PESO_TIPO = { idioma: 5, lineas: 5, postes: 4.5, matriculas: 4, bolardos: 4, senales: 4, naturaleza: 3.5, arquitectura: 3, coche: 2 };
const textoDe = (t) => t.text.join(" ").replace(/\]\([^)]*\)/g, "]").replace(/[*[\]]/g, "");
// ¿Es de una zona, aunque venga en un mapa del país entero? «Common in Belem», «northeast of Fortaleza», «in the far north»
const TODO_EL_PAIS = /\b(all over|throughout|across|in|of) (the )?(whole |entire )?(country|nation)\b|\bnationwide\b|\beverywhere\b/i;
const NO_ES_SITIO = /^(cyrillic|latin|brick|insulators?|poletop|pole|bollard|general|architecture|house|roof|sign|road|roadlines|chevrons?|guardrail|transformer|license|landscape|vegetation|camera|car|tree|winter|summer|unique|high|low|flat|green|red|white|black|grassy|rocky|rolling|barren|dry|large|distant|tall|small|open|sandy|bus|street|post|old|new|rural|typical|common|christian|muslim|wooden|concrete|metal|steel)/i;
function esDeZona(t, slug) {
  const suyo = BY_SLUG[slug]?.title || "-", nombre = t.lm ? t.lm.n || "" : "", pais = COUNTRIES.map((c) => c.title), txt = textoDe({ text: t.lm ? t.lm.t || [] : t.text }).split(/\bNOTE\b/)[0], uno = txt.split(/(?<=[.!])\s+/).slice(0, 2).join(" ");
  if (TODO_EL_PAIS.test(uno) || new RegExp(`\\b(all over|throughout|(most|parts) of|common(ly)?( \\w+){0,2} in|(seen|found|used) in|roads in|houses in) ${suyo.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`, "i").test(uno.split(/(?<=[.!])\s+/)[0])) return false;
  if (/\b(north|south|east|west|central)(ern|east|west|eastern|western)?\b(?! (america|africa|asia|europe|korea|macedonia|sudan))/i.test(uno) || LM_ZONAL.test(uno) || /\b(states?|provinces?|prefectures?|oblasts?|krai|counties|county|departments?|cit(y|ies)|islands?|coast(al)?) (of|with|in|where)\b|\bcities\b|\b(state|province|prefecture|oblast|krai|county|department|island)\b/i.test(uno)) return true;
  // «common in Belem», «found throughout the Amazon»: un nombre propio que no es un país
  for (const [, sitio] of uno.matchAll(/\b(?:common|commonly|found|seen|used|unique|exclusive|only)\b(?: \w+){0,3}? (?:in|to|for|throughout|around|near|across) (?:the )?([A-ZÀ-Þ][\wÀ-ÿ]+(?: [A-ZÀ-Þ][\wÀ-ÿ]+)?)/g)) if (!pais.some((c) => c.startsWith(sitio.split(" ")[0])) && !/^(Europe|America|Africa|Asia|Latin|Generation|Gen|Street|Google|Spanish|English)/.test(sitio)) return true;
  // «Toulouse - Architecture», «Monterrey Mountains», «Lake Van»
  const [antes, luego] = nombre.split(/ [-–] /); if (luego && /^[A-ZÀ-Þ]/.test(antes) && !NO_ES_SITIO.test(antes) && !pais.some((c) => antes.startsWith(c))) return true;
  if (/^(Lake|Mount) [A-Z]|^[A-ZÀ-Þ][\wÀ-ÿ]+ (Mountains?|Hills|Plains?|Valley|Desert|Volcano)$/.test(nombre) && !NO_ES_SITIO.test(nombre) && !nombre.startsWith(suyo.slice(0, 5))) return true;
  return LM_REGION.test(nombre.split(/ [-–:] |: /)[0]);
}
// Cuánto ocupan sus sitios, en km: la distancia al centro que deja dentro a casi todos
function ancho(q, parte) {
  const med = (l) => [...l].sort((a, b) => a - b)[l.length >> 1], c = [med(q.map((x) => x[0])), med(q.map((x) => x[1]))];
  return q.map((x) => kmBetween(c, x)).sort((a, b) => a - b)[Math.min(q.length - 1, Math.floor(q.length * parte))];
}
const RELLENO = new Set("the and with that have has are can this these those from which often most more than also very their they usually commonly common found seen there some many other into only will both where while when either sometimes especially throughout around".split(" "));
const palabrasClave = (x, slug) => { const fuera = normName(BY_SLUG[slug]?.title || "-").slice(0, 5); return new Set((normName(x).match(/[a-z]{4,}/g) || []).map((w) => w.replace(/(es|s)$/, "")).filter((w) => !RELLENO.has(w) && !w.startsWith(fuera))); };
// La misma cosa contada en dos mapas: con enseñarla una vez basta
function esLoMismo(a, b) {
  const comun = (x, y) => { let n = 0; for (const w of x) if (y.has(w)) n++; return n; }, m = Math.min(a.w.size, b.w.size), r = m ? comun(a.w, b.w) / m : 0;
  if (m >= 5 && r >= .6) return true;
  if (!a.n.size || !b.n.size) return false; const k = comun(a.n, b.n), corto = Math.min(a.n.size, b.n.size);
  return corto > 1 && k === corto && r >= .3 && a.tipo === b.tipo || (k === a.n.size && k === b.n.size && (corto > 1 || r >= .3));
}
const CURSOS = new Map();
function cursoDe(slug) {
  const d = DATA[slug];
  if (!d) return [];
  const ocultas = Object.keys(S.hidden).filter((k) => k.startsWith(slug + "/")).length, ya = CURSOS.get(slug);
  if (ya && ya.d === d && ya.lm === LMT[slug] && ya.ocultas === ocultas) return ya.l;
  const l = haceCurso(slug, d); CURSOS.set(slug, { d, lm: LMT[slug], ocultas, l }); return l;
}
function haceCurso(slug, d) {
  const vale = (t) => (t.img || t.links.length) && !t.graf && !S.hidden[slug + "/" + t.id];
  const pais = d.steps.flatMap((s) => s.tips.filter(vale).map((t) => ({ ...withMeta(t, slug), paso: s.title })));
  const generales = pais.filter((t) => t.main && t.img), tieneMapa = /^[A-Z]{2}$/.test(BY_SLUG[slug]?.code || "");
  const zonas = tieneMapa ? pais.filter((t) => !t.main && t.links.length && !/maps and resources/i.test(t.paso)) : [];
  const tipo = (t) => t.cats[0] || "otras", delCocheOCamara = (t) => t.cats[0] === "coche" || (t.cats.length === 1 && t.cats.includes("coche"));
  const raras = (t) => delCocheOCamara(t) || t.cats.includes("rutas") || /spotlight/i.test(t.paso || "");
  // De tus mapas, lo que la guía no cuenta. Los prefijos sueltos («el 18 está aquí») se aprenden mejor en su tema, con el mapa entero delante
  const { de, usadas } = parejas(slug), mapas = tipsLM(slug).filter((t) => t.img && t.lm.i !== "b" && !t.cats.includes("carteles") && !t.cats.includes("prefijos") && !usadas.has(t.key) && textoDe(t).length > 25);
  const sitios = (t) => (t.lm || de.get(t.key)?.lm || { k: t.links.length }).k, fuentes = (t) => { const m = t.lm || de.get(t.key)?.lm; return m ? 1 + (m.dup || []).length : 0; };
  const nota = (t) => (PESO_TIPO[t.cats[0]] || 2) + (/\bunique|\bonly (country|used|found)|exclusive|as opposed|unlike/i.test(textoDe(t)) ? 1.5 : 0) + Math.min(3, fuentes(t)) * .5 + Math.log2(1 + Math.min(60, sitios(t))) * (t.main ? .3 : .8) + (t.lm ? 0 : 2);
  const dentro = [], entra = (t) => { const x = { w: palabrasClave(textoDe(t), slug), n: palabrasClave(t.lm ? t.lm.n || "" : "", slug), tipo: tipo(t) }; if (dentro.some((y) => (t.lm || y.lm) && esLoMismo(x, y))) return false; dentro.push({ ...x, lm: !!t.lm }); return true; };
  const orden = (l) => l.map((t, i) => [t, nota(t) - (t.lm ? 0 : i / 40)]).sort((a, b) => b[1] - a[1]).map(([t]) => t);
  const g1 = orden(generales).filter(entra), g2 = orden(zonas.filter((t) => !raras(t))).filter(entra), g3 = orden(zonas.filter(raras)).filter(entra);
  // Del mapa de un país entero salen también cosas de una sola ciudad: esas van con las regiones. Y al revés
  const todos = mapas.flatMap((t) => (t.lm.q || []).slice(0, 12)), grande = todos.length > 30 ? ancho(todos, .85) : 0;
  const juntos = (t) => grande > 60 && (t.lm.q || []).length >= 4 && ancho(t.lm.q, .8) < grande * .25; // todos sus sitios caen en el mismo rincón
  const enZona = (t) => (t.main ? esDeZona(t, slug) || juntos(t) : !new RegExp(`^(\\W|the )*${(BY_SLUG[slug]?.title || "-").slice(0, 6)}\\w* (use|ha)`, "i").test(textoDe({ text: t.lm.t || [] })) || esDeZona(t, slug));
  const pocos = (l, porTipo, tope) => { const n = {}; const r = []; for (const t of orden(l)) { if (r.length >= tope) break; const c = tipo(t); if ((n[c] || 0) >= porTipo || !entra(t)) continue; n[c] = (n[c] || 0) + 1; r.push(t); } return r; };
  const deZona = new Set(mapas.filter(enZona)), delPais = mapas.filter((t) => !deZona.has(t) && t.main && sirvePais(t) && !raras(t) && (dificultad(t) === 1 || (dificultad(t) === 2 && t.lm.k >= 8)));
  const cuantasTiene = (c) => g1.filter((t) => tipo(t) === c).length;
  g1.push(...pocos(delPais.filter((t) => cuantasTiene(tipo(t)) < 3), 2, Math.max(4, 20 - g1.length)));
  if (tieneMapa) {
    const z = [...deZona].filter((t) => (t.lm.q || []).length && t.lm.k >= 4).map((t) => ({ ...t, main: false }));
    g2.push(...pocos(z.filter((t) => !raras(t)), 8, Math.max(8, 48 - g2.length))); g3.push(...pocos(z.filter(raras), 6, Math.max(4, 16 - g3.length)));
  }
  const lecciones = [];
  const parte = (nivel, lista) => {
    const tipos = new Map(), suyas = [];
    for (const t of orden(lista)) { const c = tipo(t); if (!tipos.has(c)) tipos.set(c, []); tipos.get(c).push(t); }
    // Por turnos: antes lo mejor de cada tipo que todo lo de uno solo
    const trozos = [...tipos].map(([c, l]) => { const n = Math.ceil(l.length / POR_LECCION); return Array.from({ length: n }, (_, i) => ({ c, l: l.slice(Math.round((i * l.length) / n), Math.round(((i + 1) * l.length) / n)) })); });
    let abierta = null; const cierra = () => { if (abierta) suyas.push(abierta); abierta = null; };
    for (let v = 0; trozos.some((x) => x[v]); v++) for (const x of trozos) if (x[v]) {
      const { c, l } = x[v]; if (abierta && (abierta.tips.length + l.length > POR_LECCION || abierta.cats.length > 1)) cierra();
      if (!abierta) abierta = { nivel, cats: [], tips: [] };
      if (!abierta.cats.includes(c)) abierta.cats.push(c); abierta.tips.push(...l);
    }
    cierra();
    let desde = 0, n = 0; const cada = nivel === 2 ? PRUEBA_CADA : 99;
    suyas.forEach((x, i) => {
      lecciones.push(x); const fin = i === suyas.length - 1;
      if (((i + 1) % cada === 0 && suyas.length - i > 2) || (fin && i > desde)) { lecciones.push({ nivel, prueba: ++n, cats: ["dif"], tips: suyas.slice(desde, i + 1).flatMap((y) => y.tips) }); desde = i + 1; }
    });
  };
  parte(1, g1); parte(2, g2); parte(3, g3);
  const veces = {};
  for (const l of lecciones) {
    if (l.prueba) { l.id = `${l.nivel}:prueba${l.prueba}`; l.nombre = l.nivel === 1 ? `Prueba: ¿es ${countryName(slug)} o no?` : l.nivel === 2 ? "Prueba en el mapa" + (l.prueba > 1 ? " " + l.prueba : "") : "Prueba de experto"; continue; }
    const n = l.cats.slice(0, 2).map(nombreCat), base = n.length > 1 ? `${n[0]} ${/^i(?!a)/i.test(n[1]) ? "e" : "y"} ${enMinuscula(n[1])}` : n[0], k = l.nivel + base;
    veces[k] = (veces[k] || 0) + 1;
    l.nombre = base + (veces[k] > 1 ? " " + veces[k] : ""); l.id = l.nivel + ":" + l.tips[0].id;
  }
  return lecciones;
}
const NIVELES = { 1: ["Reconocerlo", "Lo que se ve en todo el país"], 2: ["Sus regiones", "Qué hay en cada zona, en el mapa"], 3: ["Para expertos", "Coches, antenas y rarezas"] };
const hechasDe = (slug) => (S.curso && S.curso[slug] && S.curso[slug].h) || {};
// Hecha es la que has terminado, o aquella de la que ya te han enseñado y preguntado todo (en otra lección o en el repaso)
const hecha = (slug, l) => hechasDe(slug)[l.id] != null || (!l.prueba && l.tips.every((t) => S.introduced[t.key] && S.learned[t.key]));
function estadoCurso(slug) {
  const l = cursoDe(slug), n = l.filter((x) => hecha(slug, x)).length;
  return { lecciones: l, n, total: l.length || (S.curso?.[slug]?.t || 0), sigue: l.find((x) => !hecha(slug, x)) || null };
}
const cursosEmpezados = () => Object.entries(S.curso || {}).filter(([s, c]) => BY_SLUG[s] && c.u).sort((a, b) => b[1].u - a[1].u).map(([s]) => s);

async function empezarLeccion(slug, id) {
  if (starting || session) return;
  starting = true;
  const tab = currentTab;
  try {
    loadingScreen("Preparando la lección…");
    await loadCountry(slug);
    const c = estadoCurso(slug), l = c.lecciones.find((x) => x.id === id) || c.sigue || c.lecciones[0];
    if (!l) { toast("Este país no tiene pistas para un curso"); return go("country", slug); }
    recupera(slug); const zona = l.nivel > 1;
    if (zona && (!navigator.onLine || !(await countryMap(slug)) || !(await mapaListo()))) { toast("Esta lección usa el mapa: hace falta internet"); return go("country", slug); }
    // Parecidos, para preguntar «¿cuál es de aquí?» con el mismo tipo de pista
    const otros = lookalikes(slug, 5);
    if (!zona) await loadMany(otros.filter((x) => !DATA[x]));
    if (currentTab !== tab) return;
    if (!zona) for (const x of otros) await cargaMetas(x).catch(() => []);
    const queue = (l.prueba ? colaPrueba : colaLeccion)(slug, l, c.lecciones, otros.filter((x) => DATA[x]));
    S.curso = S.curso || {}; const m = (S.curso[slug] = S.curso[slug] || { h: {} }); m.u = Date.now(); m.t = c.total; save();
    beginSession({ mode: "practice", queue, pool: [slug, ...otros.filter((x) => DATA[x])], catId: "mezcla", countries: [slug], leccion: { slug, id: l.id }, goal: queue.filter((q) => q.type !== "intro").length, label: `${countryName(slug)}: ${enMinuscula(l.nombre)}` });
  } catch { toast(navigator.onLine ? "No se pudo cargar la lección. Prueba en un rato" : "Sin conexión"); go("country", slug); }
  finally { starting = false; }
}
// Otro país con el mismo tipo de pista. No vale uno del que la guía dice que la tiene igual: no habría forma de saberlo
function otrosDe(slug, otros) {
  const usadas = new Set(), l = otros.flatMap((x) => shuffle(tipsPais(x).filter((o) => o.links.length && seVeEnCalle(o) && !iguales(o).includes(slug))));
  const igual = (t, x) => new RegExp(`(also|similar|same|common)[^.]{0,60}\\b${BY_SLUG[x].title}\\b|\\b${BY_SLUG[x].title}\\b[^.]{0,60}(also|similar|same)`, "i").test(textoDe(t));
  return (t) => { const c = l.filter((o) => !usadas.has(o.key) && o.cats.some((k) => t.cats.includes(k)) && !igual(t, o.slug) && !iguales(t).includes(o.slug)), o = c[Math.floor(Math.random() * c.length)] || null; if (o) usadas.add(o.key); return o; };
}
// Sin calle donde verla (o el coche, que en la calle casi no asoma) se pregunta con la foto. Y entonces la del otro país también va con foto: si no, se delata
const conCalle = (t) => seVeEnCalle(t) && (!!t.lm || t.links.some((l) => RES[l] !== false) || !!parejaLM(t));
const fotoDe = (slug, otros) => { const usadas = new Set(), l = otros.flatMap((x) => shuffle(tipsPais(x).filter((o) => o.img && !o.graf && !iguales(o).includes(slug)))); return (t) => { const c = l.filter((o) => !usadas.has(o.key) && o.cats[0] === t.cats[0] && !iguales(t).includes(o.slug)), o = c[Math.floor(Math.random() * c.length)] || null; if (o) usadas.add(o.key); return o; }; };
const fuerza = (t) => { const c = S.cards[t.key + (t.main ? "|p" : "|z")]; return c ? c.ivl - c.lapses * 2 + Math.random() : Math.random() * 2; }; // cuánto te la sabes
function colaLeccion(slug, l, todas, otros) {
  const zona = (t) => !t.main, pareja = otrosDe(slug, otros), parejaFoto = fotoDe(slug, otros), k = (t) => t.key + (t.main ? "|p" : "|z");
  const suya = (t) => (zona(t) ? { type: "practice", key: t.key, q: "mapa" } : { type: "practice", key: t.key, q: "esono", target: slug, ...(conCalle(t) ? {} : { foto: true }) });
  const ajena = (t, o) => ({ type: "practice", key: o.key, q: "esono", target: slug, suya: k(t), ...(conCalle(t) ? {} : { foto: true }) });
  // Dos preguntas por pista. La suya sale siempre al menos una vez; en la otra, casi siempre, la de otro país: así ni se queda sin preguntar ni vale contestar que sí a todo
  const plan = new Map(), calles = (t) => (t.lm ? t.lm.k : t.links.filter((l) => RES[l] !== false).length);
  const pregunta = (t, vuelta) => {
    if (zona(t)) return suya(t);
    if (!plan.has(t.key)) { const x = Math.random(); plan.set(t.key, { o: conCalle(t) ? pareja(t) : parejaFoto(t), va: x < .4 ? 1 : x < .8 || calles(t) < 2 ? 2 : 0 }); }
    const { o, va } = plan.get(t.key), es = !o || va !== vuelta;
    if (vuelta === 1 && o && conCalle(t)) return { type: "practice", key: es ? t.key : o.key, q: "pais", among: [slug, o.slug], ...(es ? {} : { suya: k(t) }) };
    return es ? suya(t) : ajena(t, o);
  };
  const deAntes = (t) => { const o = !zona(t) && Math.random() < .5 && (conCalle(t) ? pareja(t) : parejaFoto(t)); return { ...(o ? ajena(t, o) : suya(t)), repasa: true }; };
  // Se empieza por lo que peor te sabes de lecciones anteriores: acordarse cuesta, y es lo que hace que se quede
  const antes = todas.slice(0, todas.indexOf(l)).filter((x) => !x.prueba && hecha(slug, x) && (x.nivel > 1) === (l.nivel > 1)).flatMap((x) => x.tips).map((t) => [t, fuerza(t)]).sort((a, b) => a[1] - b[1]).map(([t]) => t);
  const toca = (t) => (S.cards[t.key + (t.main ? "|p" : "|z")]?.due || 1e15) <= Date.now(), previas = S.lecHoy?.d === today() && S.lecHoy.n >= 2 ? 4 : 2; antes.sort((a, b) => toca(b) - toca(a));
  const cola = antes.slice(0, previas).map(deAntes);
  for (let i = 0; i < l.tips.length; i += 2) {
    const par = l.tips.slice(i, i + 2);
    for (const t of par) cola.push({ type: "intro", learn: true, simple: !zona(t), key: t.key });
    for (const t of shuffle([...par])) cola.push(pregunta(t, 1));
  }
  cola.push(...shuffle([...l.tips.map((t) => pregunta(t, 2)), ...antes.slice(previas, previas + 2).map(deAntes)]));
  return cola;
}
// La prueba: calles sin pista de en qué fijarse. En «¿es o no es?», mitad y mitad; en las regiones, en el mapa. Primero lo que peor te sabes
function colaPrueba(slug, l, todas, otros) {
  const peor = l.tips.map((t) => [t, fuerza(t)]).sort((a, b) => a[1] - b[1]).map(([t]) => t), sin = { type: "practice", sinPista: true };
  if (l.nivel > 1) return shuffle(peor.slice(0, 8)).map((t) => ({ ...sin, key: t.key, q: "mapa" }));
  const pareja = otrosDe(slug, otros), suyas = peor.filter(conCalle).slice(0, 6), ajenas = suyas.map((t) => [t, pareja(t)]).filter(([, o]) => o).slice(0, 5);
  return shuffle([...suyas.map((t) => ({ ...sin, key: t.key })), ...ajenas.map(([t, o]) => ({ ...sin, key: o.key, suya: t.key + "|p" }))]).map((q) => ({ ...q, q: "esono", target: slug }));
}
// Lo que se enseña en una lección vuelve mañana y, si aciertas, cada vez más tarde. Lo de una región se pregunta en su mapa
function alRepaso(t, bien) {
  const k = t.key + (t.main ? "|p" : "|z"); S.introduced[t.key] = S.introduced[t.key] || today(); S.learned[t.key] = 1;
  if (!S.cards[k] && (!t.main || t.links.length || t.img)) S.cards[k] = { ...newCard(), s: "review", step: 2, ivl: 1, ease: bien ? 2.5 : 2.2, due: Date.now() + DAY - 3 * 3600000 };
}

// Pistas de lecciones hechas que se quedaron sin tarjeta (las borraba un fallo si faltaban los mapas): vuelven, repartidas en varios días
function recupera(slug) {
  let n = 0; if (!Object.keys(hechasDe(slug)).length) return 0;
  for (const t of cursoDe(slug).filter((l) => !l.prueba && hechasDe(slug)[l.id] != null).flatMap((l) => l.tips)) {
    const k = t.key + (t.main ? "|p" : "|z"); if (S.cards[k] || !S.introduced[t.key]) continue;
    alRepaso(t, true); if (S.cards[k]) S.cards[k].due += (n++ % 5) * DAY;
  }
  if (n) { apunta("r", slug, n); save(); } return n;
}

const RECAP_MAX = 8, MUCHAS = 4; // a partir de cuatro lecciones en un día, casi todo lo nuevo se olvida
function recapHTML(l, res, donde = {}) {
  const l1 = l.tips.filter((t) => !l.prueba || res[t.key] != null).sort((a, b) => (res[a.key] !== false) - (res[b.key] !== false)).slice(0, RECAP_MAX);
  return l1.length ? `<div class="recap">${l1.map((t) => `<button class="${res[t.key] === false ? "mal" : "bien"}" data-abre>${t.img ? `<span class="mini">${imgHTML(t.img)}</span>` : ""}<span class="tiptext" data-tr="${esc(t.key)}">${textHTML(t.text)}</span><i aria-label="${res[t.key] === false ? "Fallada" : res[t.key] ? "Acertada" : "Sin preguntar"}">${res[t.key] === false ? "✗" : res[t.key] ? "✓" : "–"}</i></button>${calleHTML(t.key, donde[t.key], "Ver la calle que fallaste", "linkbtn")}`).join("")}</div>` : "";
}
function finLeccion(s) {
  const { slug, id } = s.leccion, n = s.shownFirst || s.goal, pct = n ? Math.round((s.firstRight / n) * 100) : 0, res = s.res || {};
  const m = (S.curso[slug] = S.curso[slug] || { h: {} }), l0 = cursoDe(slug).find((x) => x.id === id) || { tips: [] };
  m.h[id] = Math.max(m.h[id] || 0, pct); m.u = Date.now();
  if (!l0.prueba) for (const t of l0.tips) alRepaso(t, res[t.key] !== false);
  // Lo que se falla vuelve mañana, aunque no tocara: también lo de lecciones anteriores
  for (const t of cursoDe(slug).filter((x) => !x.prueba).flatMap((x) => x.tips)) if (res[t.key] === false) { alRepaso(t, false); aManana(t.key + (t.main ? "|p" : "|z")); }
  if (!S.unlocked.includes(slug)) S.unlocked.push(slug);
  if (S.lecHoy?.d !== today()) S.lecHoy = { d: today(), n: 0 }; if (!l0.prueba) S.lecHoy.n++;
  save(); apuntaDia(); const basta = !l0.prueba && S.lecHoy.n >= MUCHAS;
  const c = estadoCurso(slug), malas = Object.values(res).filter((x) => x === false).length, floja = l0.prueba && pct < 70; document.body.dataset.tab = "final"; suena("fin");
  app.innerHTML = `<div class="final"><div class="marcador"><span>${flag(slug)} ${esc(countryName(slug))}</span><h1>${floja ? "Aún no" : l0.prueba ? "¡Prueba superada!" : c.sigue ? "¡Lección hecha!" : "¡Curso terminado!"}</h1><b>${s.firstRight}/${n}</b><span>${l0.prueba ? "sin ayuda" : "a la primera"}</span></div>
    <div class="progress grande"><i style="width:${(c.n / Math.max(1, c.total)) * 100}%"></i></div><p class="small muted center">${c.n} de ${c.total} lecciones${malas ? `. Lo que has fallado vuelve mañana en el repaso` : ""}</p>
    ${floja ? `<button class="btn" id="otra">Repetir la prueba, con otras calles</button><div style="height:10px"></div>` : ""}
    ${basta && c.sigue ? `<p class="center basta"><b>Llevas ${S.lecHoy.n} lecciones hoy.</b> Lo nuevo se queda mejor si lo dejas aquí y mañana empiezas por el repaso.</p><button class="btn" id="basta">Dejarlo por hoy</button><div style="height:10px"></div>` : ""}
    ${c.sigue ? `<button class="btn ${floja || basta ? "ghost" : ""}" id="sigl">Siguiente: ${esc(c.sigue.prueba ? "prueba sin ayuda" : enMinuscula(c.sigue.nombre))}</button>` : `<button class="btn" id="jp">Jugar una partida en ${esc(countryName(slug))}</button>`}
    <div style="height:12px"></div><div class="row"><button class="btn ghost" id="vc">Ver el curso</button><button class="btn ghost" id="home">Salir</button></div>
    ${l0.tips.length ? `<h2>${l0.prueba ? "Lo que ha salido" : "Lo que has aprendido"}</h2>${recapHTML(l0, res, s.donde)}` : ""}</div>`;
  if ($("#sigl")) $("#sigl").onclick = () => empezarLeccion(slug, c.sigue.id);
  if ($("#basta")) $("#basta").onclick = () => go("home");
  if ($("#otra")) $("#otra").onclick = () => empezarLeccion(slug, id);
  if ($("#jp")) $("#jp").onclick = () => jugar({ slug });
  app.querySelectorAll("[data-abre]").forEach((b) => (b.onclick = () => b.classList.toggle("abierta"))); fillTranslations(app, true);
  $("#vc").onclick = () => go("country", slug); $("#home").onclick = () => go("home");
}

// Dónde se ve una pista de región: las zonas donde caen sus sitios y las que nombra el texto
// Las regiones donde el texto afirma que se ve la pista. Nombrarla no basta: «no es tan común en León», «se parece a la de Iowa»,
// «California no usa…» o «todo menos Yamaguchi» no cuentan. Ante la duda, no: siempre quedan las de sus sitios de verdad
const ACOMPANA = /(?:^|[^\w])(In|The|Of|And|Or|Most|Mostly|Mainly|Only|Around|Near|Across|From|Also|While|Both|Rural|Central|(?:North|South|East|West)(?:ern|eastern|western)|State|Province|Region|Parts?)[ ]$/;
const LO_AFIRMA = /\b(common\w*|found|seen|exclusive\w*|unique\w*|typical\w*|most(ly)?|main(ly)?|usual\w*|concentrated|located|grown?|sight|hotspots?|only|use[sd]?|ha[sv]e?|often|known|frequent\w*|appear\w*|present|exists?|(states?|provinces?|regions?|prefectures?) (of|like))\b|\bwhere ?:/i;
const LO_COMPARA = /\b(except\w*|excluding|unlike|less(er)?|least|rare(ly)?|uncommon\w*|unusual|just like|names? of|similar\w*|similiar\w*|confus\w*|mistak\w*|mix(ed)? up|differ\w*|instead|alike|looks? like|looking|resembl\w*|compared?|elsewhere|rather than|as opposed|other than|apart from|aside from|outside|border(s|ing)? (of|with)|between|stands? for)\b/i;
const LO_NIEGA = /\b(not|no|never|none|nor|without|lacks?|absent|standard|normal|regular)\b|n['’]t\b/i;
function dichasEn(tip, m) {
  const sinTildes = (x) => String(x || "").normalize("NFD").replace(/[\u0300-\u036f]/g, ""), entero = sinTildes(textoDe({ text: tip.text.map((l) => l + " .\n") })).replace(/\bNOTES?\s*:[\s\S]*/i, "");
  // Primero los nombres largos, y se tapan: «Mato Grosso do Sul» no cuenta también como Mato Grosso
  let x = entero; const salen = [];
  for (const [i, n] of m.r.map(([n], i) => [i, sinTildes(n).trim()]).filter(([, n]) => n.length > 3).sort((a, b) => b[1].length - a[1].length)) {
    x = x.replace(new RegExp(`(?<![\\w-])${n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/[ -]/g, "[ -]")}(?![\\w-])`, "gi"), (v, pos) => {
      const antes = entero.slice(0, pos), luego = entero.slice(pos + v.length); if (!/^[A-Z]/.test(v)) return v;
      // Pegado a otro nombre es otra cosa: «Catalunya Nord», «West Virginia», «Riau Islands»
      const pegado = (/[A-Z][\w']*[ -]$/.test(antes) && !ACOMPANA.test(antes)) || (/^[ -][A-Z]/.test(luego) && !/^ (State|Province|Region|Oblast|Krai|Prefecture|County|Island|Republic|Department|District|And|Or)\b/.test(luego));
      if (!pegado) salen.push([pos, pos + v.length, i]); return "\u00b7".repeat(v.length);
    });
  }
  const out = new Set(); let previo = null;
  for (const [de, a, i] of salen.sort((p, q) => p[0] - q[0])) {
    const enLista = previo && /^\s*(,|and|or|&|,\s*(and|or))\s*(the )?((north|south|east|west)\w* )?$/i.test(entero.slice(previo.a, de));
    let si = enLista && previo.si;
    if (!enLista) {
      // La frase donde está, sin lo que haya al otro lado de un «pero» o un «mientras que»; «A diferencia de Bahía, …» solo afecta a Bahía
      const corte = /[.;\n()]|\b(but|however|while|whereas|although|though)\b/gi; let ini = 0, fin = entero.length; for (const c of entero.matchAll(corte)) { if (c.index < de) ini = c.index + c[0].length; else if (c.index >= a) { fin = c.index; break; } }
      let frase = entero.slice(ini, de); const coma = /^\s*(unlike|as opposed to|compared to|apart from|aside from|similar to)\b[^,]*,/i.exec(frase); if (coma) frase = frase.slice(coma[0].length); const tras = entero.slice(a, fin);
      si = LO_AFIRMA.test(frase + " " + tras) && !LO_COMPARA.test(frase + " " + tras) && !LO_NIEGA.test(frase.slice(frase.lastIndexOf(",") + 1).slice(-45)) && !LO_NIEGA.test(tras.slice(0, 25)) && !/\b(north|south|east|west)(east|west)? of $/i.test(frase.replace(/\b(in|across|throughout) the (north|south|east|west)\w* of $/i, "")) ;
    }
    if (si) out.add(i); previo = { a, si };
  }
  return [...out];
}
function zonasDe(tip, m, spots) {
  const n = new Map(), todos = spots.slice(0, 40).map((s) => [s, regionAt(m, s.x, s.y)]); for (const [, i] of todos) if (i >= 0) n.set(i, (n.get(i) || 0) + 1);
  const total = [...n.values()].reduce((a, b) => a + b, 0), dichas = dichasEn(tip, m);
  // Si el texto dice la zona («solo en Ceará»), manda él: otra solo cuenta si tiene muchos de los sitios
  const top = [...n].sort((a, b) => b[1] - a[1]).filter(([i, k]) => dichas.includes(i) || (k / total >= (dichas.some((d) => n.has(d)) ? .25 : .08) && (k > 1 || total < 6))).map(([i]) => i); top.push(...dichas.filter((i) => !top.includes(i)));
  const pts = todos.filter(([, i]) => i < 0 || !top.length || top.includes(i)).map(([s]) => s); // un sitio suelto lejos de los demás solo despista
  const nombres = top.map((i) => m.r[i][0]).filter(Boolean).slice(0, 4), lista = nombres.length > 1 ? nombres.slice(0, -1).join(", ") + (/^h?i(?!e)/i.test(nombres.at(-1)) ? " e " : " y ") + nombres.at(-1) : nombres[0] || "";
  return { top, pts, lista };
}
function dondeHTML(tip, m, spots) {
  const { top, pts, lista } = zonasDe(tip, m, spots), R = Math.max(m.w, m.h) / 90;
  return `<div class="donde"><svg viewBox="0 0 ${m.w} ${m.h}" role="img" aria-label="Dónde se ve${lista ? ": " + esc(lista) : ""}">${m.r.map(([, d], i) => `<path d="${d}"${top.includes(i) ? ' class="si"' : ""}/>`).join("")}${pts.map((s) => `<circle cx="${s.x.toFixed(1)}" cy="${s.y.toFixed(1)}" r="${R.toFixed(1)}"/>`).join("")}</svg><p><span class="small muted">Dónde se ve</span><b>${esc(lista)}</b></p></div>`;
}
// Los sitios que ya se saben de una pista, sin esperar a nada
const sitiosYa = (t, m) => (t.lm ? zonasLM(t, m) : t.links.flatMap((l) => { const r = RES[l]; if (!r || (!r.a && !r.o)) return []; const [x, y] = toMap(m, r.a, r.o); return [{ lat: r.a, lng: r.o, x, y }]; }));
// Has marcado justo donde se ve otra del mismo tipo: te has liado con ella. Mejor una que ya te hayan enseñado
function conCualTeLias(tip, m, p, lim) {
  const c = cursoDe(tip.slug).filter((l) => !l.prueba).flatMap((l) => l.tips).filter((t) => !t.main && t.key !== tip.key && t.img && t.cats[0] === tip.cats[0]);
  const cerca = c.map((t) => [t, Math.min(...sitiosYa(t, m).map((s) => kmBetween(p, [s.lat, s.lng])), 1e9)]).filter(([, km]) => km <= lim).sort((a, b) => !!S.learned[b[0].key] - !!S.learned[a[0].key] || a[1] - b[1]);
  return cerca[0]?.[0] || null;
}
function contrasteHTML(tip, otra, m) {
  const lado = (t, que) => `<div><div class="clue small-clue" data-zoom>${imgHTML(t.img)}</div><span class="small muted">${que}</span><b>${esc(zonasDe(t, m, sitiosYa(t, m)).lista)}</b></div>`;
  return `<div class="contraste"><p>${S.learned[otra.key] ? "Te has liado con otra que se parece" : "Donde has marcado se ve otra que se parece"}. Compáralas:</p><div class="dos">${lado(tip, "La de esta calle")}${lado(otra, "La de donde marcaste")}</div></div>`;
}
const parDe = (a, b) => [a, b].sort().join(">");
function apuntaLio(a, b) { const l = (S.lios = S.lios || {}), k = parDe(a, b); l[k] = (l[k] || 0) + 1; }
// En el repaso, las que confundes van seguidas: así se ve la diferencia
function juntaLios(claves) {
  const out = [], quedan = [...claves];
  while (quedan.length) { const k = quedan.shift(); out.push(k); if (!k.endsWith("|z")) continue; const i = quedan.findIndex((x) => x.endsWith("|z") && (S.lios || {})[parDe(k.slice(0, -2), x.slice(0, -2))]); if (i >= 0) out.push(...quedan.splice(i, 1)); }
  return out;
}

// La tarjeta de Inicio: por dónde vas en el último curso
function cursoHTML() {
  const mios = cursosEmpezados(), slug = mios[0] || (BY_SLUG[S.settings.primerCurso] ? S.settings.primerCurso : BY_SLUG.russia ? "russia" : unlockOrder()[0]);
  if (!slug) return "";
  const c = DATA[slug] ? estadoCurso(slug) : null, n = c ? c.n : Object.keys(hechasDe(slug)).length, total = c ? c.total : S.curso?.[slug]?.t || 0;
  const texto = !mios.length ? "Empieza por lo que más se ve y termina con lo más raro" : c && c.sigue ? `Lección ${c.n + 1} de ${c.total}: ${enMinuscula(c.sigue.nombre)}` : c && c.total ? "Curso terminado" : `${n} lecciones hechas`;
  const resto = [...new Set([...mios.slice(1), ...S.unlocked])].filter((x) => x !== slug).slice(0, 11);
  const anillo = (x) => { const e = DATA[x] ? estadoCurso(x) : null, k = e && e.total ? e.n / e.total : 0; return Math.round(k * 100); };
  return `<h2>Aprende un país</h2>
    <div class="curso"><button class="curso-p" data-slug="${slug}">${flag(slug)}<span><b>${esc(countryName(slug))}</b><small>${esc(texto)}</small></span></button>
      ${total ? `<div class="progress"><i style="width:${(n / total) * 100}%"></i></div>` : ""}
      <button class="btn dos" id="lec">${mios.length ? (c && !c.sigue && c.total ? "Repasar el curso" : "Seguir") : "Empezar el curso"}</button></div>
    <div class="banderas">${resto.map((x) => `<button class="bandera" data-slug="${x}" style="--p:${anillo(x)}"><span>${flag(x)}</span>${esc(countryName(x))}</button>`).join("")}<button class="bandera" id="otrop"><span class="mas">+</span>Otro país</button></div>`;
}
function ataCurso() {
  const p = app.querySelector(".curso-p"); if (!p) return;
  $("#lec").onclick = () => empezarLeccion(p.dataset.slug);
  $("#otrop").onclick = () => go("countries");
  app.querySelectorAll(".curso-p, .bandera[data-slug]").forEach((b) => (b.onclick = () => go("country", b.dataset.slug)));
}
// El recorrido, en la página del país: una ruta con una chincheta por lección
function rutaHTML(slug) {
  const c = estadoCurso(slug), h = hechasDe(slug), ya1 = (x) => hecha(slug, x);
  if (!c.total) return "";
  return `<h2 id="s-curso">Curso de ${esc(countryName(slug))}</h2><div class="progress grande"><i style="width:${(c.n / c.total) * 100}%"></i></div><p class="small muted">${c.n ? `${c.n} de ${c.total} lecciones` : `${c.total} ${c.total === 1 ? "lección" : "lecciones"} de unos minutos`}</p>
    <div class="ruta">${[1, 2, 3].map((v) => { const l = c.lecciones.filter((x) => x.nivel === v); if (!l.length) return ""; const ya = l.filter(ya1).length, abierto = c.sigue ? c.sigue.nivel === v : v === 1;
      return `<details ${abierto ? "open" : ""}><summary><b>${NIVELES[v][0]}</b><span class="small muted">${NIVELES[v][1]}</span><span class="badge ${ya === l.length ? "on" : ""}">${ya}/${l.length}</span></summary><ol>${l.map((x) => { const ok = ya1(x), toca = c.sigue === x, floja = x.prueba && ok && h[x.id] < 70; return `<li class="${floja ? "floja" : ok ? "ok" : toca ? "toca" : ""}${x.prueba ? " prueba" : ""}"><button data-lec="${esc(x.id)}"><span class="punto">${ok && !floja ? "✓" : ic(x.prueba ? "prueba" : x.cats[0]) || ic("ubicacion")}</span><span class="info"><b>${esc(x.nombre)}</b><span class="small muted">${ok ? (h[x.id] == null ? "Ya te las sabes" : floja ? `${h[x.id]} %: repítela cuando quieras` : `${h[x.id]} % ${x.prueba ? "sin ayuda" : "a la primera"}`) : x.prueba ? "Sin enseñar nada antes" : `${x.tips.length} ${x.tips.length === 1 ? "pista" : "pistas"}`}</span></span>${toca ? `<span class="ve">${c.n ? "Seguir" : "Empezar"}</span>` : ""}</button></li>`; }).join("")}</ol></details>`; }).join("")}</div>`;
}
