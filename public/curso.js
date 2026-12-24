"use strict";
/* Cursos: cada país se aprende por lecciones cortas, de lo que más sale a lo más raro.
   1. Reconocerlo: las pistas generales de su guía, por tipos.  2. Sus regiones: qué hay en cada zona, en el mapa.
   3. Para expertos: lo que depende del coche o la cámara y las rarezas.
   Cada lección enseña 2 pistas, las pregunta, enseña otras 2 y al final las mezcla todas con alguna de lecciones anteriores. */

const POR_LECCION = 4;
const nombreCat = (id) => ({ coche: "Coche y cámara", lineas: "Líneas", idioma: "Idioma", naturaleza: "Paisaje" }[id] || (CATS.find((c) => c.id === id) || {}).name || "Otras pistas");
const enMinuscula = (s) => s[0].toLowerCase() + s.slice(1);

function cursoDe(slug) {
  const d = DATA[slug];
  if (!d) return [];
  const vale = (t) => (t.img || t.links.length) && !t.graf && !S.hidden[slug + "/" + t.id];
  const pais = d.steps.flatMap((s) => s.tips.filter(vale).map((t) => ({ ...withMeta(t, slug), paso: s.title })));
  const generales = pais.filter((t) => t.main && t.img), tieneMapa = /^[A-Z]{2}$/.test(BY_SLUG[slug]?.code || "");
  const zonas = tieneMapa ? pais.filter((t) => !t.main && t.links.length && !/maps and resources/i.test(t.paso)) : [];
  const raras = (t) => t.cats[0] === "coche" || (t.cats.length === 1 && t.cats.includes("coche")) || /spotlight/i.test(t.paso);
  const lecciones = [];
  const parte = (nivel, lista) => {
    // Junta las del mismo tipo sin perder el orden de la guía, y completa lecciones con los tipos que tienen pocas
    const tipos = new Map();
    for (const t of lista) { const c = t.cats[0] || "otras"; if (!tipos.has(c)) tipos.set(c, []); tipos.get(c).push(t); }
    let abierta = null;
    const cierra = () => { if (abierta && abierta.tips.length) lecciones.push(abierta); abierta = null; };
    for (const [c, l] of tipos) {
      const trozos = Math.ceil(l.length / POR_LECCION);
      for (let i = 0; i < trozos; i++) {
        const t = l.slice(Math.round((i * l.length) / trozos), Math.round(((i + 1) * l.length) / trozos));
        if (abierta && abierta.tips.length + t.length > POR_LECCION) cierra();
        if (!abierta) abierta = { nivel, cats: [], tips: [] };
        if (!abierta.cats.includes(c)) abierta.cats.push(c);
        abierta.tips.push(...t);
      }
    }
    cierra();
  };
  parte(1, generales); parte(2, zonas.filter((t) => !raras(t))); parte(3, zonas.filter(raras));
  // Detrás van las de tus mapas que la guía no cuenta: así las lecciones ya hechas siguen siendo las mismas
  const { usadas } = parejas(slug), mapas = tipsLM(slug).filter((t) => t.img && t.lm.i !== "b" && !t.cats.includes("carteles") && !usadas.has(t.key));
  // De cada tema, las que en más sitios salen: son las que más vas a ver
  const mejores = (l, de, n, tope) => { const m = new Map(); for (const t of [...l].sort((a, b) => b.lm.k - a.lm.k)) { const k = de(t); if (!m.has(k)) m.set(k, []); if (m.get(k).length < n) m.get(k).push(t); } return [...m.values()].sort((a, b) => b.reduce((s, t) => s + t.lm.k, 0) - a.reduce((s, t) => s + t.lm.k, 0)).flat().slice(0, tope); };
  const tipo = (t) => t.cats[0] || "otras";
  parte(1, mejores(mapas.filter((t) => t.main && sirvePais(t) && dificultad(t) < 3), tipo, 4, 24));
  if (tieneMapa) { parte(2, mejores(mapas.filter((t) => !t.main && !raras({ ...t, paso: "" }) && !t.cats.includes("rutas")), tipo, 4, 48)); parte(3, mejores(mapas.filter((t) => !t.main && (raras({ ...t, paso: "" }) || t.cats.includes("rutas"))), tipo, 8, 16)); }
  lecciones.sort((a, b) => a.nivel - b.nivel);
  const veces = {};
  for (const l of lecciones) {
    const n = l.cats.slice(0, 2).map(nombreCat), base = n.length > 1 ? `${n[0]} ${/^i(?!a)/i.test(n[1]) ? "e" : "y"} ${enMinuscula(n[1])}` : n[0], k = l.nivel + base;
    veces[k] = (veces[k] || 0) + 1;
    l.nombre = base + (veces[k] > 1 ? " " + veces[k] : ""); l.id = l.nivel + ":" + l.tips[0].id;
  }
  return lecciones;
}
const NIVELES = { 1: ["Reconocerlo", "Lo que se ve en todo el país"], 2: ["Sus regiones", "Qué hay en cada zona, en el mapa"], 3: ["Para expertos", "Coches, antenas y rarezas"] };
const hechasDe = (slug) => (S.curso && S.curso[slug] && S.curso[slug].h) || {};
function estadoCurso(slug) {
  const l = cursoDe(slug), h = hechasDe(slug), n = l.filter((x) => h[x.id] != null).length;
  return { lecciones: l, n, total: l.length || (S.curso?.[slug]?.t || 0), sigue: l.find((x) => h[x.id] == null) || null };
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
    const zona = l.nivel > 1;
    if (zona && (!navigator.onLine || !(await countryMap(slug)) || !(await mapaListo()))) { toast("Esta lección usa el mapa: hace falta internet"); return go("country", slug); }
    // Parecidos, para preguntar «¿cuál es de aquí?» con el mismo tipo de pista
    const otros = lookalikes(slug, 5);
    if (!zona) await loadMany(otros.filter((x) => !DATA[x]));
    if (currentTab !== tab) return;
    const queue = colaLeccion(slug, l, c.lecciones, otros.filter((x) => DATA[x]));
    S.curso = S.curso || {}; const m = (S.curso[slug] = S.curso[slug] || { h: {} }); m.u = Date.now(); m.t = c.total; save();
    beginSession({ mode: "practice", queue, pool: [slug, ...otros.filter((x) => DATA[x])], catId: "mezcla", countries: [slug], leccion: { slug, id: l.id }, goal: queue.filter((q) => q.type !== "intro").length, label: `${countryName(slug)}: ${enMinuscula(l.nombre)}` });
  } catch { toast(navigator.onLine ? "No se pudo cargar la lección. Prueba en un rato" : "Sin conexión"); go("country", slug); }
  finally { starting = false; }
}
function colaLeccion(slug, l, todas, otros) {
  const zona = (t) => !t.main, usadas = new Set();
  // Otro país con el mismo tipo de pista
  const pareja = (t) => {
    const cand = shuffle(otros.flatMap((x) => allTips(x).filter((o) => o.img && o.cats.some((c) => t.cats.includes(c)) && !usadas.has(o.key))));
    if (cand[0]) usadas.add(cand[0].key);
    return cand[0] || null;
  };
  const pregunta = (t, vuelta) => {
    if (zona(t) && seVeEnCalle(t)) return { type: "practice", key: t.key, q: "mapa" };
    const o = pareja(t);
    if (vuelta === 1 && o) return { type: "practice", key: (Math.random() < .5 ? t : o).key, q: "pais", among: [slug, o.slug] };
    // La segunda vez, a veces se enseña la del otro país: así no vale contestar siempre que sí
    return o && Math.random() < .5 ? { type: "practice", key: o.key, q: "esono", target: slug } : { type: "practice", key: t.key, q: "esono", target: slug };
  };
  const cola = [];
  for (let i = 0; i < l.tips.length; i += 2) {
    const par = l.tips.slice(i, i + 2);
    for (const t of par) cola.push({ type: "intro", learn: true, simple: !zona(t), key: t.key });
    for (const t of shuffle([...par])) cola.push(pregunta(t, 1));
  }
  const antes = todas.slice(0, todas.indexOf(l)).filter((x) => hechasDe(slug)[x.id] != null && (x.nivel > 1) === (l.nivel > 1)).flatMap((x) => x.tips);
  cola.push(...shuffle([...l.tips, ...shuffle(antes).slice(0, 2)]).map((t) => pregunta(t, 2)));
  return cola;
}

function finLeccion(s) {
  const { slug, id } = s.leccion, n = s.shownFirst || s.goal, pct = n ? Math.round((s.firstRight / n) * 100) : 0;
  const m = (S.curso[slug] = S.curso[slug] || { h: {} }), l0 = cursoDe(slug).find((x) => x.id === id);
  m.h[id] = Math.max(m.h[id] || 0, pct); m.u = Date.now();
  // Lo aprendido pasa al repaso: vuelve a salir mañana y cada vez más espaciado
  for (const t of (l0 || { tips: [] }).tips) {
    S.learned[t.key] = 1; S.introduced[t.key] = S.introduced[t.key] || today();
    if (t.main && !S.cards[t.key + "|p"]) S.cards[t.key + "|p"] = { ...newCard(), s: "review", step: 2, ivl: 1, due: Date.now() + DAY - 3 * 3600000 };
  }
  if (!S.unlocked.includes(slug)) S.unlocked.push(slug);
  save(); apuntaDia();
  const c = estadoCurso(slug); document.body.dataset.tab = "final"; suena("fin");
  app.innerHTML = `<div class="final"><div class="marcador"><span>${flag(slug)} ${esc(countryName(slug))}</span><h1>${c.sigue ? "¡Lección hecha!" : "¡Curso terminado!"}</h1><b>${s.firstRight}/${n}</b><span>a la primera</span></div>
    <div class="progress grande"><i style="width:${(c.n / Math.max(1, c.total)) * 100}%"></i></div><p class="small muted center">${c.n} de ${c.total} lecciones</p>
    ${c.sigue ? `<button class="btn" id="sigl">Siguiente: ${esc(enMinuscula(c.sigue.nombre))}</button>` : `<button class="btn" id="jp">Jugar una partida en ${esc(countryName(slug))}</button>`}
    <div style="height:12px"></div><div class="row"><button class="btn ghost" id="vc">Ver el curso</button><button class="btn ghost" id="home">Salir</button></div></div>`;
  if ($("#sigl")) $("#sigl").onclick = () => empezarLeccion(slug, c.sigue.id);
  if ($("#jp")) $("#jp").onclick = () => jugar({ slug });
  $("#vc").onclick = () => go("country", slug); $("#home").onclick = () => go("home");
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
  const c = estadoCurso(slug), h = hechasDe(slug);
  if (!c.total) return "";
  return `<h2 id="s-curso">Curso de ${esc(countryName(slug))}</h2><div class="progress grande"><i style="width:${(c.n / c.total) * 100}%"></i></div><p class="small muted">${c.n ? `${c.n} de ${c.total} lecciones` : `${c.total} ${c.total === 1 ? "lección" : "lecciones"} de unos minutos`}</p>
    <div class="ruta">${[1, 2, 3].map((v) => { const l = c.lecciones.filter((x) => x.nivel === v); if (!l.length) return ""; const ya = l.filter((x) => h[x.id] != null).length, abierto = c.sigue ? c.sigue.nivel === v : v === 1;
      return `<details ${abierto ? "open" : ""}><summary><b>${NIVELES[v][0]}</b><span class="small muted">${NIVELES[v][1]}</span><span class="badge ${ya === l.length ? "on" : ""}">${ya}/${l.length}</span></summary><ol>${l.map((x) => { const ok = h[x.id] != null, toca = c.sigue === x; return `<li class="${ok ? "ok" : toca ? "toca" : ""}"><button data-lec="${esc(x.id)}"><span class="punto">${ok ? "✓" : ic(x.cats[0]) || ic("ubicacion")}</span><span class="info"><b>${esc(x.nombre)}</b><span class="small muted">${ok ? `${h[x.id]} % a la primera` : `${x.tips.length} ${x.tips.length === 1 ? "pista" : "pistas"}`}</span></span>${toca ? `<span class="ve">${c.n ? "Seguir" : "Empezar"}</span>` : ""}</button></li>`; }).join("")}</ol></details>`; }).join("")}</div>`;
}
