"use strict";
/* Mapas por tema de cada país: prefijos de teléfono, regiones y las pistas que cambian de una zona a otra (postes, matrículas, señales…).
   Cada uno tiene su chuleta, para estudiarla antes, y una ronda en la que se contesta en el mapa. Lo que más fallas sale más. */

let CODIGOS = null;
async function cargaCodigos() {
  if (!CODIGOS) try { const r = await pide("/mapas/codigos.json", 12000); if (r.ok) CODIGOS = await r.json(); } catch {}
  return CODIGOS || {};
}
const paisMapa = (slug) => (/^[A-Z]{2}$/.test(BY_SLUG[slug]?.code || "") ? BY_SLUG[slug].code : null);
// Láminas con recortes: cada placa o pegatina de la infografía, con su zona (public/mapas/laminas.json)
let LAMINAS = null, CIUDADES = null;
async function cargaLaminas() { if (!LAMINAS) try { const r = await pide("/mapas/laminas.json", 8000); if (r.ok) LAMINAS = await r.json(); } catch {} return LAMINAS || {}; }
async function cargaCiudades() { if (!CIUDADES) try { const r = await pide("/mapas/ciudades.json", 12000); if (r.ok) CIUDADES = await r.json(); } catch {} return CIUDADES || {}; }
const deZona = (slug) => DATA[slug].steps.flatMap((s) => s.tips).filter((t) => !t.main && !S.hidden[slug + "/" + t.id]);
const subDe = (t) => (t.sub2 === undefined ? (t.sub2 = subtemaDe(t.text)) : t.sub2);
// Las pistas de un subtema que tienen sitio en Street View, y las láminas (mapas e infografías) que lo explican
const pistasZona = (slug, id) => allTips(slug, true).filter((t) => !t.main && t.links.length && (id === "varios" ? VARIOS[slug]?.has(t.key) : subDe(t) === id));
const laminasDe = (slug, id) => deZona(slug).filter((t) => t.img && !t.links.length && subDe(t) === id).map((t) => withMeta(t, slug));
const VARIOS = {};
const recortes = (slug, id) => Object.entries(LAMINAS?.[paisMapa(slug)]?.l || {}).filter(([, l]) => l.t === id);
// Lo que hay que buscar con los ojos cuando te sueltan en una calle
const BUSCA = { codigos: "un teléfono en un cartel", "codigos-zona": "un teléfono en un cartel", regiones: "algo que delate la zona", placas: "la placa o el número de un poste", reflectantes: "las rayas del pie de los postes", tirantes: "los cables que sujetan los postes", pegatinas: "las pegatinas de los palos de las señales", transformadores: "los transformadores de los postes", aisladores: "los aisladores de los postes", remates: "la parte de arriba de los postes", postes: "los postes", farolas: "las farolas", escudos: "el número de la carretera", kilometros: "un poste kilométrico", calles: "una placa con el nombre de la calle", matriculas: "las matrículas", lineas: "las marcas de la carretera", tejados: "los tejados", casas: "las casas", suelo: "el color de la tierra", semaforos: "los semáforos", triciclos: "un triciclo o un taxi", bolardos: "los bolardos", cultivos: "los campos de cultivo", palmeras: "las palmeras", arboles: "los árboles", relieve: "el relieve", coche: "el coche de Google", idioma: "los carteles", paradas: "una parada de autobús", tiendas: "un supermercado o una gasolinera", vallas: "las vallas", nieve: "los palos de la nieve", guardarrailes: "los guardarraíles", pavimento: "el suelo de la calle", banderas: "una bandera", senales: "las señales", religion: "una iglesia o un templo" };
async function temasDe(slug) {
  const k = paisMapa(slug), m = k && (await countryMap(slug)), [cod] = await Promise.all([cargaCodigos(), cargaLaminas()]);
  if (!m) return [];
  const out = [], calle = (await pueblosDe(slug)).length > 0;
  if (cod[k]) out.push({ id: "codigos", icon: "telefono", nombre: "Prefijos de teléfono", desc: `${cod[k].c.length} prefijos de los carteles`, modos: ["calle", "numeros"] });
  const regs = m.r.filter(([n]) => n);
  if (regs.length >= 5) out.push({ id: "regiones", icon: "mapa", nombre: "Regiones", desc: `Dónde está cada una de las ${regs.length}`, modos: calle ? ["nombres", "calle"] : ["nombres"] });
  // Cada país enseña sus propios temas: primero los que más dan de sí. Los de una sola pista van juntos
  const sueltas = [], temas = [], todas = allTips(slug, true).filter((t) => !t.main && t.links.length);
  for (const [id, icon, nombre] of SUBTEMAS) {
    const l = todas.filter((t) => subDe(t) === id), lam = laminasDe(slug, id), rec = recortes(slug, id);
    if (l.length < 2 && !lam.length && !rec.length) { sueltas.push(...l); continue; }
    if (id === "codigos-zona" && cod[k] && l.length < 2) { sueltas.push(...l); continue; }
    const modos = [rec.length && "piezas", l.length >= 2 && "pistas", (lam.length || rec.length) && calle && "calle"].filter(Boolean);
    if (!modos.length) { sueltas.push(...l); continue; }
    const piezas = rec.reduce((a, [, x]) => a + x.r.length, 0), sitios = l.reduce((a, t) => a + t.links.length, 0);
    temas.push({ id: "st:" + id, icon, nombre, modos, peso: l.length + lam.length * 3 + piezas, desc: [piezas && `${piezas} para distinguir`, l.length && `${l.length} ${l.length === 1 ? "pista" : "pistas"}, ${sitios} ${sitios === 1 ? "sitio" : "sitios"}`, !piezas && lam.length && `${lam.length} ${lam.length === 1 ? "mapa" : "mapas"}`].filter(Boolean).join(" · ") });
  }
  out.push(...temas.sort((a, b) => b.peso - a.peso));
  sueltas.push(...todas.filter((t) => !subDe(t)));
  VARIOS[slug] = new Set(sueltas.map((t) => t.key));
  if (sueltas.length >= 2) out.push({ id: "st:varios", icon: "mezcla", nombre: "Cosas sueltas", desc: `${sueltas.length} pistas de un solo sitio`, modos: ["pistas"] });
  return out;
}
const temasHTML = (slug, l) => (l.length ? `<h2 class="center">Mapas por tema</h2><div class="temas">${l.map((t) => { const b = record(`tema:${slug}:${t.id}`); return `<button class="carta" data-tema="${t.id}">${ic(t.icon)}<b>${esc(t.nombre)}</b><span>${esc(t.desc)}${b ? `<br>Lo mejor: ${b} %` : ""}</span></button>`; }).join("")}</div>` : "");
function ataTemas(slug, l) { app.querySelectorAll("[data-tema]").forEach((b) => (b.onclick = () => abreTema(slug, l.find((t) => t.id === b.dataset.tema)))); }

/* ---------------- La chuleta ---------------- */
const MODOS = { calle: "En Street View", numeros: "Con números", nombres: "Con los nombres", piezas: "Distinguirlas", pistas: "Pista a pista" };
// Un trozo de una lámina, ampliado
function recorteHTML(img, l, [x, y, w, h], alto) {
  const k = Math.min(alto / h, 280 / w), px = (n) => (n * k).toFixed(1) + "px";
  return `<span class="recorte" role="img" aria-label="Recorte" style="width:${px(w)};height:${px(h)};background-image:url('/pimg/${encodeURI(img)}');background-size:${px(l.w)} ${px(l.h)};background-position:-${px(x)} -${px(y)}"></span>`;
}
const TINTAS = ["#e4572e", "#17a398", "#3a6ea5", "#d9a400", "#8e4fb8", "#3c9d3c", "#d6457b", "#7a5c3e", "#0f86c4", "#6b7a1f"];
// El centro del trozo más grande de una región, para su etiqueta
function centro(aros) {
  const area = (a) => Math.abs(a.reduce((s, p, i) => { const q = a[(i + 1) % a.length]; return s + p[1] * q[0] - q[1] * p[0]; }, 0));
  const a = aros.reduce((x, y) => (area(y) > area(x) ? y : x));
  const la = a.map((p) => p[0]), lo = a.map((p) => p[1]); return [(Math.min(...la) + Math.max(...la)) / 2, (Math.min(...lo) + Math.max(...lo)) / 2];
}
// 011, 012, 013… → «011–016»
function juntaCodigos(t, l) {
  const n = [...l].sort((a, b) => (a < b ? -1 : 1)), out = [];
  for (const c of n) { const u = out[out.length - 1]; if (u && u[1].length === c.length && +c === +u[1] + 1) u[1] = c; else out.push([c, c]); }
  return out.map(([a, b]) => t + a + (a === b ? "" : "–" + t + b));
}
async function abreTema(slug, tema) {
  if (!tema || session || starting) return;
  if (!navigator.onLine) return toast("Los mapas por tema necesitan internet");
  const box = document.createElement("div");
  box.className = "lightbox cmp chuleta";
  box.innerHTML = `<div class="cmphead"><button class="x" aria-label="Cerrar">✕</button><b>${flag(slug)} ${esc(tema.nombre)}</b></div><div class="cuerpo"><div class="loading">Cargando…</div></div><div class="cmpfoot modos">${tema.modos.map((x, i) => `<button class="btn ${i ? "ghost" : ""}" data-modo="${x}">${MODOS[x]}</button>`).join("")}</div>`;
  let m = null;
  const quita = box.remove.bind(box); box.remove = () => { if (m) { m.stop(); m.off(); m.remove(); m = null; } quita(); };
  box.querySelector(".x").onclick = () => box.remove();
  box.querySelectorAll("[data-modo]").forEach((b) => (b.onclick = () => { box.remove(); empezarTema(slug, tema, b.dataset.modo); }));
  document.body.appendChild(box);
  const cuerpo = box.querySelector(".cuerpo");
  if (tema.id.startsWith("st:")) {
    const c = tema.id.slice(3), l = pistasZona(slug, c), rec = recortes(slug, c);
    // Los mapas de la guía sobre lo mismo van primero: son la mejor chuleta
    const hoja = (t) => `<div class="guide-tip">${t.img ? `<div class="clue" data-zoom>${imgHTML(t.img)}</div>` : ""}<div class="body">${tipTextHTML(t)}</div></div>`;
    cuerpo.innerHTML = `${rec.map(([img, x]) => `<div class="piezas">${x.r.map((q) => `<figure>${recorteHTML(img, x, q, 150)}<figcaption>${esc(q.slice(4).join(", "))}</figcaption></figure>`).join("")}</div>`).join("")}<div class="hojas">${[...laminasDe(slug, c), ...l].map(hoja).join("")}<p class="small muted">Contenido de Plonk It (plonkit.net), licencia CC BY-NC-SA 4.0.</p></div>`;
    return fillTranslations(cuerpo);
  }
  const ok = await mapaListo(), z = await countryMap(slug), cod = (await cargaCodigos())[paisMapa(slug)];
  if (!box.isConnected) return;
  if (!ok || !z) { cuerpo.innerHTML = `<div class="loading">No se pudo cargar el mapa. Prueba en un rato.</div>`; return; }
  cuerpo.innerHTML = `<div class="lienzo"></div>${tema.id === "codigos" ? `<p class="nota">El color va por la primera cifra${cod.t ? ` después del ${cod.t}` : ""}. Acércate para ver los prefijos de cada zona.</p>` : `<p class="nota">Acércate para leer todos los nombres.</p>`}`;
  m = creaMapa(cuerpo.querySelector(".lienzo"), slug); encuadra(m, slug);
  const regs = regiones(z), grupo = L.layerGroup().addTo(m), por = regs.map(() => []);
  if (tema.id === "codigos") cod.c.forEach(([n, rs]) => rs.forEach((i) => por[i].push(n)));
  regs.forEach((r, i) => {
    if (!r.nombre && tema.id === "regiones") return;
    const cifra = tema.id === "codigos" ? (por[i].length ? moda(por[i].map((n) => n[0])) : null) : null;
    const color = tema.id === "codigos" ? (cifra === null ? "#9aa0b5" : TINTAS[+cifra]) : TINTAS[i % TINTAS.length];
    L.polygon(r.aros, { color: "#fff", weight: 1, fillColor: color, fillOpacity: .55, interactive: false }).addTo(m);
    const j = tema.id === "codigos" ? juntaCodigos(cod.t, por[i]) : null;
    r.txt = tema.id === "codigos" ? (j.length > 4 ? [...j.slice(0, 4), "…"] : j).join("<br>") : esc(r.nombre);
    r.c = centro(r.aros);
  });
  // Etiquetas solo donde caben: al acercarse salen más
  const etiquetas = () => {
    grupo.clearLayers(); const ya = [];
    for (const r of [...regs].filter((r) => r.txt).sort((a, b) => b.aros.reduce((n, x) => n + x.length, 0) - a.aros.reduce((n, x) => n + x.length, 0))) {
      const p = m.latLngToContainerPoint(r.c), l = r.txt.split("<br>"), w = Math.max(...l.map((x) => x.length)) * 7.4 + 10, h = l.length * 16 + 4;
      if (p.x < 0 || p.y < 0 || p.x > m.getSize().x || p.y > m.getSize().y || ya.some((q) => Math.abs(q.x - p.x) < (q.w + w) / 2 && Math.abs(q.y - p.y) < (q.h + h) / 2)) continue;
      ya.push({ x: p.x, y: p.y, w, h });
      L.marker(r.c, { interactive: false, icon: L.divIcon({ className: "etq", html: `<span>${r.txt}</span>`, iconSize: [0, 0] }) }).addTo(grupo);
    }
  };
  m.on("moveend", etiquetas); etiquetas();
}
const moda = (l) => { const n = {}; l.forEach((x) => (n[x] = (n[x] || 0) + 1)); return Object.entries(n).sort((a, b) => b[1] - a[1])[0][0]; };

/* ---------------- La ronda ---------------- */
const EN_RONDA = 10;
async function empezarTema(slug, tema, modo = tema.modos[0]) {
  if (starting || session) return;
  if (modo === "pistas") return empezarPistasZona(slug, tema);
  if (modo === "calle") return empezarCalle(slug, tema);
  starting = true; const tab = currentTab;
  try {
    loadingScreen("Preparando…");
    const [ok, z, cods] = await Promise.all([mapaListo(), countryMap(slug), cargaCodigos()]);
    if (currentTab !== tab) return;
    if (!ok || !z) { toast("No se pudo cargar el mapa. Prueba en un rato"); return go("country", slug); }
    const cod = cods[paisMapa(slug)];
    const LZ = LAMINAS?.[paisMapa(slug)]?.zonas || {}, idx = (n) => (LZ[n] || [n]).map((q) => z.r.findIndex(([r]) => r === q)).filter((i) => i >= 0);
    const todo = modo === "piezas" ? recortes(slug, tema.id.slice(3)).flatMap(([img, l]) => l.r.map((q) => ({ k: q.slice(4).join("/"), pone: q.slice(4).join(", "), r: q.slice(4).flatMap(idx), html: recorteHTML(img, l, q, 210) }))) : tema.id === "codigos" ? cod.c.map(([n, r, sitio]) => ({ k: n, pone: cod.t + n, r, sitio })) : z.r.map(([n], i) => ({ k: n, pone: n, r: [i] })).filter((x) => x.k);
    // Primero lo que no has visto o has fallado; lo que ya te sabes, de vez en cuando
    const sabe = ((S.temas = S.temas || {})[slug + ":" + tema.id] = S.temas[slug + ":" + tema.id] || {});
    const cola = shuffle([...todo]).map((x) => [x, (sabe[x.k] ?? 0) + Math.random() * 1.6]).sort((a, b) => a[1] - b[1]).slice(0, Math.min(EN_RONDA, todo.length)).map(([x]) => x);
    session = { mode: "tema", queue: [], retryQueue: [], done: 0 };
    document.body.classList.add("in-session");
    if (!nav.s) hist("pushState", { s: 1, tab: currentTab, d: nav.d + 1, prev: nav.tab, pp: nav.prev, arg: nav.arg });
    const t = { slug, tema, modo, todos: todo.length, z, regs: regiones(z), cola: shuffle(cola), total: cola.length, bien: 0, hechas: 0, sabe, fallos: [] };
    starting = false; preguntaTema(t);
  } finally { starting = false; }
}
function salTema(atras) {
  cierraFinal(); session = null;
  document.body.classList.remove("in-session", "answered", "explica", "fija");
  if (atras === true) show(nav.tab, nav.arg, true); else go(nav.prev || "home", nav.prev === "country" ? nav.arg : undefined);
}
function preguntaTema(t) {
  const x = t.cola.shift();
  if (!x) return finTema(t);
  const tel = t.tema.id === "codigos", s = session;
  // Con prefijos, un número entero como en un cartel: el resto de cifras da igual
  const resto = () => Array.from({ length: Math.max(4, 9 - x.k.length) }, () => Math.floor(Math.random() * 10)).join("").replace(/(\d+)(\d{4})$/, (_, a, b) => (a ? a + "-" : "") + b);
  pantallaMapa({
    media: `<div class="letrero ${tel ? "tel" : x.html ? "pieza" : ""}">${x.html ? x.html : tel ? `<span>☎</span><b>${esc(x.pone)}</b><i>-${resto()}</i>` : `<b>${esc(x.pone)}</b>`}</div>`, slug: t.slug, boton: "Es aquí", alSalir: () => salTema(),
    hud: `<div class="dato ancho"><span>${t.repaso ? "Las que has fallado" : `${t.hechas + 1} de ${t.total}`}</span><div class="progress"><i style="width:${(t.hechas / t.total) * 100}%"></i></div></div>`,
    pregunta: "", listo: (caja) => { caja.classList.add("detema"); requestAnimationFrame(() => $("#abre") && $("#abre").click()); },
    alMarcar: (p, caja, m) => {
      const i = regionAt(t.z, ...toMap(t.z, ...p)), lim = mapMargin(t.z) * .35;
      const cerca = () => x.r.some((r) => t.regs[r].aros.some((a) => a.some((q) => kmBetween(q, p) <= lim)));
      const ok = x.r.includes(i) || cerca(), nombres = x.r.map((r) => t.regs[r].nombre).filter(Boolean);
      x.r.forEach((r) => L.polygon(t.regs[r].aros, { interactive: false, color: "#1fae78", weight: 2, fillColor: "#1fae78", fillOpacity: .4 }).addTo(m));
      if (!ok && i >= 0) L.polygon(t.regs[i].aros, { interactive: false, color: "#ff4d5e", weight: 2, fillColor: "#ff4d5e", fillOpacity: .25 }).addTo(m);
      if (!t.repaso) { t.hechas++; if (ok) t.bien++; else t.fallos.push(x); t.sabe[x.k] = ok ? Math.min(6, (t.sabe[x.k] ?? 0) + 1) : 0; save(); } else if (!ok) t.cola.push(x);
      session.done++; suena(ok ? "bien" : "mal");
      const lista = nombres.slice(0, 5).join(", ") + (nombres.length > 5 ? "…" : "");
      // Los que empiezan igual, para que se quede la regla y no el número suelto
      const primos = tel ? t.regs.map((r, k) => k).filter((k) => CODIGOS[paisMapa(t.slug)].c.some(([n, rs]) => n[0] === x.k[0] && rs.includes(k))).map((k) => t.regs[k].nombre) : [];
      $("#back").innerHTML = `<div class="panelj"><div class="verdict ${ok ? "good" : "bad"}">${ok ? "✓ ¡Bien!" : "✗ No era ahí"}</div>
        <p class="grande"><b>${esc(x.pone)}</b> ${x.html ? "es lo que has visto." : tel ? `es de ${esc(x.sitio && !nombres.includes(x.sitio) ? x.sitio + ", en " + lista : lista)}.` : "está en verde."}${!ok && i >= 0 && t.regs[i].nombre ? ` Has marcado ${esc(t.regs[i].nombre)}.` : ""}</p>
        ${primos.length ? `<p class="small muted">Los que empiezan por ${esc(CODIGOS[paisMapa(t.slug)].t + x.k[0])}: ${esc(primos.slice(0, 7).join(", "))}${primos.length > 7 ? "…" : ""}</p>` : ""}
        <button class="btn" id="next">Siguiente</button></div>`;
      $("#next").onclick = () => { if (session === s) preguntaTema(t); };
      const lugar = x.r.map((r) => centro(t.regs[r].aros)).sort((a, b) => kmBetween(a, p) - kmBetween(b, p))[0];
      requestAnimationFrame(() => {
        if (mapaJ !== m) return; m.invalidateSize();
        const caja2 = app.querySelector(".panelj"), pc = innerWidth >= 900;
        m.fitBounds(L.latLngBounds([p, lugar, ...x.r.flatMap((r) => t.regs[r].aros.flat())]), { animate: false, maxZoom: 8, ...(pc ? { paddingTopLeft: [40, 90], paddingBottomRight: [470, 40] } : { paddingTopLeft: [24, 80], paddingBottomRight: [24, caja2.offsetHeight + 24] }) });
      });
    },
  });
}
function finTema(t) {
  if (!t.repaso && t.fallos.length) { t.repaso = true; t.cola = shuffle([...t.fallos]); return preguntaTema(t); }
  const pct = Math.round((t.bien / t.total) * 100), k = `tema:${t.slug}:${t.tema.id}`, antes = record(k), nuevo = bateRecord(k, pct);
  apuntaDia(); cierraFinal(); session = null; document.body.classList.remove("in-session"); document.body.dataset.tab = "final"; suena("fin");
  const visto = Object.values(t.sabe).filter((n) => n >= 2).length, todo = t.todos;
  app.innerHTML = `<div class="final"><div class="marcador"><span>${flag(t.slug)} ${esc(t.tema.nombre)}</span><b>${t.bien}/${t.total}</b><span>a la primera</span>${nuevo && antes ? "<em>¡Tu mejor ronda!</em>" : ""}</div>
    <div class="progress grande"><i style="width:${(visto / todo) * 100}%"></i></div><p class="small muted center">Te sabes ${visto} de ${todo}</p>
    ${t.fallos.length ? `<h2>Para repasar</h2><div class="chips wrap" style="margin-bottom:18px">${t.fallos.map((x) => `<span class="chip quieto"><b>${esc(x.pone)}</b> ${t.tema.id === "codigos" ? esc(x.r.map((r) => t.regs[r].nombre).slice(0, 2).join(", ")) : ""}</span>`).join("")}</div>` : ""}
    <button class="btn" id="otra">Otra ronda</button><div style="height:12px"></div><div class="row"><button class="btn ghost" id="chu">Ver la chuleta</button><button class="btn ghost" id="home">Salir</button></div></div>`;
  $("#otra").onclick = () => empezarTema(t.slug, t.tema, t.modo); $("#chu").onclick = () => abreTema(t.slug, t.tema); $("#home").onclick = () => go("country", t.slug);
}
// Las pistas de zona de un tema, en Street View: cada una sale en varios de sus sitios
async function empezarPistasZona(slug, tema) {
  if (starting || session) return;
  starting = true; const tab = currentTab;
  try {
    loadingScreen("Preparando…");
    if (!(await countryMap(slug)) || !(await mapaListo())) { toast("No se pudo cargar el mapa. Prueba en un rato"); return go("country", slug); }
    if (currentTab !== tab) return;
    const l = shuffle(pistasZona(slug, tema.id.slice(3))), nuevas = l.filter((t) => !S.learned[t.key]).slice(0, 5), viejas = l.filter((t) => S.learned[t.key]);
    const elegidas = [...nuevas, ...viejas].slice(0, 7), queue = [];
    for (let i = 0; i < elegidas.length; i += 2) {
      const par = elegidas.slice(i, i + 2);
      for (const t of par) if (!S.learned[t.key]) queue.push({ type: "intro", learn: true, key: t.key });
      queue.push(...shuffle([...par]).map((t) => ({ type: "practice", key: t.key, q: "mapa" })));
    }
    queue.push(...shuffle(elegidas.filter((t) => t.links.length > 1)).slice(0, 5).map((t) => ({ type: "practice", key: t.key, q: "mapa" })));
    beginSession({ mode: "practice", queue, pool: [slug], catId: CATS.some((c) => c.id === tema.icon) ? tema.icon : "mezcla", countries: [slug], tema: { slug, tema }, goal: queue.filter((q) => q.type !== "intro").length, label: `${countryName(slug)}: ${enMinuscula(tema.nombre)}` });
  } finally { starting = false; }
}

/* ---------------- En la calle ---------------- */
// Te suelta en un sitio cualquiera del país, como en un mapa de GeoGuessr, y hay que decir la zona buscando una sola cosa
const EN_CALLE = 6;
async function empezarCalle(slug, tema) {
  if (starting || session) return;
  starting = true; const tab = currentTab;
  try {
    loadingScreen("Preparando…");
    const [ok, z] = await Promise.all([mapaListo(), countryMap(slug), cargaCodigos(), cargaLaminas()]);
    // Para los teléfonos, ciudades: hay más tiendas y más carteles
    const malos = S.sinCalle || {}, ciu = tema.id === "codigos" || tema.id === "st:codigos-zona" ? ((await cargaCiudades())[paisMapa(slug)] || []).filter(([a, o]) => !malos[a + "," + o]) : [];
    const sitios = ciu.length >= 8 ? ciu : await pueblosDe(slug);
    if (currentTab !== tab) return;
    if (!ok || !z || !sitios.length) { toast("No se pudo cargar el mapa. Prueba en un rato"); return go("country", slug); }
    session = { mode: "calle", queue: [], retryQueue: [], done: 0 };
    document.body.classList.add("in-session");
    if (!nav.s) hist("pushState", { s: 1, tab: currentTab, d: nav.d + 1, prev: nav.tab, pp: nav.prev, arg: nav.arg });
    starting = false;
    const LZ = LAMINAS?.[paisMapa(slug)]?.zonas || {}, conZonas = tema.id !== "codigos" && tema.id !== "regiones" && recortes(slug, tema.id.slice(3)).length;
    preguntaCalle({ slug, tema, z, regs: regiones(z), sitios: shuffle([...sitios]), hechas: 0, bien: 0, zonas: conZonas ? LZ : {} });
  } finally { starting = false; }
}
// Las regiones que cuentan como la misma: la zona entera si la pista va por zonas, o las que comparten prefijo
function mismaZona(t, i) {
  if (t.tema.id === "codigos") { const c = CODIGOS[paisMapa(t.slug)].c.filter(([, r]) => r.includes(i)); return [...new Set([i, ...c.flatMap(([, r]) => r)])]; }
  const n = t.z.r[i][0], g = Object.values(t.zonas).find((l) => l.includes(n));
  return g ? g.map((q) => t.z.r.findIndex(([r]) => r === q)).filter((q) => q >= 0) : [i];
}
function preguntaCalle(t) {
  if (t.hechas >= EN_CALLE) return finCalle(t);
  let x, i = -1;
  while (t.sitios.length && i < 0) { x = t.sitios.pop(); i = regionAt(t.z, ...toMap(t.z, x[0], x[1])); if (i >= 0 && !t.z.r[i][0]) i = -1; }
  if (i < 0) return finCalle(t);
  const s = session, id = t.tema.id.replace(/^st:/, "");
  pantallaMapa({
    media: svHTML({ a: x[0], o: x[1], h: Math.floor(Math.random() * 360), c: 1 }), slug: t.slug, alSalir: () => salTema(),
    hud: `<div class="dato"><span>Sitio</span><b>${t.hechas + 1}/${EN_CALLE}</b></div><div class="dato ancho"><span>Busca</span><b>${esc(BUSCA[id] || t.tema.nombre.toLowerCase())}</b></div>`,
    listo: (caja, hecho) => {
      const b = document.createElement("button"); b.className = "chip cambia"; b.textContent = "¿En negro o no hay nada? Otro sitio";
      b.onclick = () => { if (hecho() || session !== s) return; preguntaCalle(t); };
      caja.append(b);
    },
    alMarcar: (p, caja, m) => {
      const buenas = mismaZona(t, i), j = regionAt(t.z, ...toMap(t.z, ...p)), km = kmBetween(p, [x[0], x[1]]), lim = Math.max(25, mapMargin(t.z) * .35);
      const ok = buenas.includes(j) || km <= lim || buenas.some((r) => t.regs[r].aros.some((a) => a.some((q) => kmBetween(q, p) <= lim)));
      buenas.forEach((r) => L.polygon(t.regs[r].aros, { interactive: false, color: "#1fae78", weight: r === i ? 3 : 1, fillColor: "#1fae78", fillOpacity: r === i ? .4 : .2 }).addTo(m));
      t.hechas++; if (ok) t.bien++; session.done++; apuntaDia(); suena(ok ? "bien" : "mal");
      const zona = Object.entries(t.zonas).find(([, l]) => l.includes(t.z.r[i][0])), cod = CODIGOS?.[paisMapa(t.slug)], pre = id === "codigos" && cod ? juntaCodigos(cod.t, cod.c.filter(([, r]) => r.includes(i)).map(([n]) => n)) : [];
      const piezas = id !== "codigos" && id !== "regiones" ? recortes(t.slug, id).flatMap(([img, l]) => l.r.filter((q) => q.slice(4).some((n) => n === t.z.r[i][0] || (t.zonas[n] || []).includes(t.z.r[i][0]))).map((q) => recorteHTML(img, l, q, 120))) : [];
      const lam = id !== "codigos" && id !== "regiones" ? laminasDe(t.slug, id) : [];
      $("#back").innerHTML = `<div class="panelj"><div class="verdict ${ok ? "good" : "bad"}">${ok ? "✓ ¡Bien!" : "✗ No era ahí"}</div>
        <p class="grande">Estabas en <b>${esc([x[2], t.z.r[i][0]].filter((q, k, l) => q && l.indexOf(q) === k).join(", "))}</b>${zona ? ` (${esc(zona[0])})` : ""}, a ${kmTexto(km)} de tu marca.</p>
        ${pre.length ? `<p>Allí los teléfonos empiezan por <b>${esc(pre.slice(0, 6).join(", "))}${pre.length > 6 ? "…" : ""}</b></p>` : ""}
        ${piezas.length ? `<div class="piezas">${piezas.join("")}</div>` : ""}
        ${lam.map((q) => `<div class="clue small-clue" data-zoom>${imgHTML(q.img)}</div>`).join("")}
        <button class="btn" id="next">${t.hechas < EN_CALLE ? "Siguiente sitio" : "Ver el resultado"}</button></div>`;
      $("#next").onclick = () => { if (session === s) preguntaCalle(t); };
      ensenaSitio(m, p, [x[0], x[1]], ".panelj");
    },
  });
}
function finCalle(t) {
  const k = `calle:${t.slug}:${t.tema.id}`, antes = record(k), nuevo = t.hechas ? bateRecord(k, Math.round((t.bien / t.hechas) * 100)) : false;
  cierraFinal(); session = null; document.body.classList.remove("in-session"); document.body.dataset.tab = "final"; suena("fin");
  app.innerHTML = `<div class="final"><div class="marcador"><span>${flag(t.slug)} ${esc(t.tema.nombre)}, en la calle</span><b>${t.bien}/${t.hechas}</b><span>zonas acertadas</span>${nuevo && antes ? "<em>¡Tu mejor ronda!</em>" : ""}</div>
    <button class="btn" id="otra">Otra ronda</button><div style="height:12px"></div><div class="row"><button class="btn ghost" id="chu">Ver la chuleta</button><button class="btn ghost" id="home">Salir</button></div></div>`;
  $("#otra").onclick = () => empezarCalle(t.slug, t.tema); $("#chu").onclick = () => abreTema(t.slug, t.tema); $("#home").onclick = () => go("country", t.slug);
}
