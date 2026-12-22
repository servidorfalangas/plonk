"use strict";
/* Mapas por tema de cada país: prefijos de teléfono, regiones y las pistas que cambian de una zona a otra (postes, matrículas, señales…).
   Cada uno tiene su chuleta, para estudiarla antes, y una ronda en la que se contesta en el mapa. Lo que más fallas sale más. */

let CODIGOS = null;
async function cargaCodigos() {
  if (!CODIGOS) try { const r = await pide("/mapas/codigos.json", 12000); if (r.ok) CODIGOS = await r.json(); } catch {}
  return CODIGOS || {};
}
const paisMapa = (slug) => (/^[A-Z]{2}$/.test(BY_SLUG[slug]?.code || "") ? BY_SLUG[slug].code : null);
// Pistas de regiones de un tipo: los postes de cada zona, las matrículas de cada zona…
const pistasZona = (slug, c) => allTips(slug, true).filter((t) => !t.main && t.links.length && t.cats.includes(c));
const NOMBRE_TEMA = { postes: "Postes por zonas", bolardos: "Bolardos por zonas", lineas: "Líneas por zonas", senales: "Señales por zonas", matriculas: "Matrículas por zonas", idioma: "Idiomas y letras por zonas", naturaleza: "Paisaje y plantas", arquitectura: "Casas por zonas", coche: "Coches y cámaras", guardarrailes: "Guardarraíles por zonas" };
async function temasDe(slug) {
  const k = paisMapa(slug), m = k && (await countryMap(slug)), cod = await cargaCodigos();
  if (!m) return [];
  const out = [];
  if (cod[k]) out.push({ id: "codigos", icon: "telefono", nombre: "Prefijos de teléfono", desc: `${cod[k].c.length} prefijos de los carteles` });
  const regs = m.r.filter(([n]) => n);
  if (regs.length >= 5) out.push({ id: "regiones", icon: "mapa", nombre: "Regiones", desc: `Dónde está cada una de las ${regs.length}` });
  for (const c of CATS.filter((c) => c.re)) { const n = pistasZona(slug, c.id); if (n.length >= 3) out.push({ id: "cat:" + c.id, icon: c.id, nombre: NOMBRE_TEMA[c.id] || c.name, desc: `${n.length} pistas, ${n.reduce((a, t) => a + t.links.length, 0)} sitios` }); }
  return out;
}
const temasHTML = (slug, l) => (l.length ? `<h2 class="center">Mapas por tema</h2><div class="temas">${l.map((t) => { const b = record(`tema:${slug}:${t.id}`); return `<button class="carta" data-tema="${t.id}">${ic(t.icon)}<b>${esc(t.nombre)}</b><span>${esc(t.desc)}${b ? `<br>Lo mejor: ${b} %` : ""}</span></button>`; }).join("")}</div>` : "");
function ataTemas(slug, l) { app.querySelectorAll("[data-tema]").forEach((b) => (b.onclick = () => abreTema(slug, l.find((t) => t.id === b.dataset.tema)))); }

/* ---------------- La chuleta ---------------- */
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
  box.innerHTML = `<div class="cmphead"><button class="x" aria-label="Cerrar">✕</button><b>${flag(slug)} ${esc(tema.nombre)}</b></div><div class="cuerpo"><div class="loading">Cargando…</div></div><div class="cmpfoot"><button class="btn" id="temago">Practicar</button></div>`;
  let m = null;
  const quita = box.remove.bind(box); box.remove = () => { if (m) { m.stop(); m.off(); m.remove(); m = null; } quita(); };
  box.querySelector(".x").onclick = () => box.remove();
  box.querySelector("#temago").onclick = () => { box.remove(); empezarTema(slug, tema); };
  document.body.appendChild(box);
  const cuerpo = box.querySelector(".cuerpo");
  if (tema.id.startsWith("cat:")) {
    const c = tema.id.slice(4), l = pistasZona(slug, c);
    // Los mapas de la guía sobre lo mismo van primero: son la mejor chuleta
    const mapas = DATA[slug].steps.flatMap((s) => s.tips).filter((t) => t.graf && t.img && t.cats.includes(c)).map((t) => withMeta(t, slug));
    cuerpo.innerHTML = `<div class="hojas">${[...mapas, ...l].map((t) => `<div class="guide-tip">${t.img ? `<div class="clue" data-zoom>${imgHTML(t.img)}</div>` : ""}<div class="body">${tipTextHTML(t)}</div></div>`).join("")}<p class="small muted">Contenido de Plonk It (plonkit.net), licencia CC BY-NC-SA 4.0.</p></div>`;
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
async function empezarTema(slug, tema) {
  if (starting || session) return;
  if (tema.id.startsWith("cat:")) return empezarPistasZona(slug, tema);
  starting = true; const tab = currentTab;
  try {
    loadingScreen("Preparando…");
    const [ok, z, cods] = await Promise.all([mapaListo(), countryMap(slug), cargaCodigos()]);
    if (currentTab !== tab) return;
    if (!ok || !z) { toast("No se pudo cargar el mapa. Prueba en un rato"); return go("country", slug); }
    const cod = cods[paisMapa(slug)];
    const todo = tema.id === "codigos" ? cod.c.map(([n, r, sitio]) => ({ k: n, pone: cod.t + n, r, sitio })) : z.r.map(([n], i) => ({ k: n, pone: n, r: [i] })).filter((x) => x.k);
    // Primero lo que no has visto o has fallado; lo que ya te sabes, de vez en cuando
    const sabe = ((S.temas = S.temas || {})[slug + ":" + tema.id] = S.temas[slug + ":" + tema.id] || {});
    const cola = shuffle([...todo]).map((x) => [x, (sabe[x.k] ?? 0) + Math.random() * 1.6]).sort((a, b) => a[1] - b[1]).slice(0, Math.min(EN_RONDA, todo.length)).map(([x]) => x);
    session = { mode: "tema", queue: [], retryQueue: [], done: 0 };
    document.body.classList.add("in-session");
    if (!nav.s) hist("pushState", { s: 1, tab: currentTab, d: nav.d + 1, prev: nav.tab, pp: nav.prev, arg: nav.arg });
    const t = { slug, tema, z, regs: regiones(z), cola: shuffle(cola), total: cola.length, bien: 0, hechas: 0, sabe, fallos: [] };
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
    media: `<div class="letrero ${tel ? "tel" : ""}">${tel ? `<span>☎</span><b>${esc(x.pone)}</b><i>-${resto()}</i>` : `<b>${esc(x.pone)}</b>`}</div>`, slug: t.slug, boton: "Es aquí", alSalir: () => salTema(),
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
        <p class="grande"><b>${esc(x.pone)}</b> ${tel ? `es de ${esc(x.sitio && !nombres.includes(x.sitio) ? x.sitio + ", en " + lista : lista)}.` : "está en verde."}${!ok && i >= 0 && t.regs[i].nombre ? ` Has marcado ${esc(t.regs[i].nombre)}.` : ""}</p>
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
  const visto = Object.values(t.sabe).filter((n) => n >= 2).length, todo = t.tema.id === "codigos" ? CODIGOS[paisMapa(t.slug)].c.length : t.z.r.filter(([n]) => n).length;
  app.innerHTML = `<div class="final"><div class="marcador"><span>${flag(t.slug)} ${esc(t.tema.nombre)}</span><b>${t.bien}/${t.total}</b><span>a la primera</span>${nuevo && antes ? "<em>¡Tu mejor ronda!</em>" : ""}</div>
    <div class="progress grande"><i style="width:${(visto / todo) * 100}%"></i></div><p class="small muted center">Te sabes ${visto} de ${todo}</p>
    ${t.fallos.length ? `<h2>Para repasar</h2><div class="chips wrap" style="margin-bottom:18px">${t.fallos.map((x) => `<span class="chip quieto"><b>${esc(x.pone)}</b> ${t.tema.id === "codigos" ? esc(x.r.map((r) => t.regs[r].nombre).slice(0, 2).join(", ")) : ""}</span>`).join("")}</div>` : ""}
    <button class="btn" id="otra">Otra ronda</button><div style="height:12px"></div><div class="row"><button class="btn ghost" id="chu">Ver la chuleta</button><button class="btn ghost" id="home">Salir</button></div></div>`;
  $("#otra").onclick = () => empezarTema(t.slug, t.tema); $("#chu").onclick = () => abreTema(t.slug, t.tema); $("#home").onclick = () => go("country", t.slug);
}
// Las pistas de zona de un tipo, en Street View: cada una sale en varios de sus sitios
async function empezarPistasZona(slug, tema) {
  if (starting || session) return;
  starting = true; const tab = currentTab;
  try {
    loadingScreen("Preparando…");
    if (!(await countryMap(slug)) || !(await mapaListo())) { toast("No se pudo cargar el mapa. Prueba en un rato"); return go("country", slug); }
    if (currentTab !== tab) return;
    const l = shuffle(pistasZona(slug, tema.id.slice(4))), nuevas = l.filter((t) => !S.learned[t.key]).slice(0, 5), viejas = l.filter((t) => S.learned[t.key]);
    const elegidas = [...nuevas, ...viejas].slice(0, 7), queue = [];
    for (let i = 0; i < elegidas.length; i += 2) {
      const par = elegidas.slice(i, i + 2);
      for (const t of par) if (!S.learned[t.key]) queue.push({ type: "intro", learn: true, key: t.key });
      queue.push(...shuffle([...par]).map((t) => ({ type: "practice", key: t.key, q: "mapa" })));
    }
    queue.push(...shuffle(elegidas.filter((t) => t.links.length > 1)).slice(0, 5).map((t) => ({ type: "practice", key: t.key, q: "mapa" })));
    beginSession({ mode: "practice", queue, pool: [slug], catId: tema.id.slice(4), countries: [slug], tema: { slug, tema }, goal: queue.filter((q) => q.type !== "intro").length, label: `${countryName(slug)}: ${enMinuscula(tema.nombre)}` });
  } finally { starting = false; }
}
