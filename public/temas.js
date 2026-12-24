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
const pistasZona = (slug, id) => todasTips(slug, true).filter((t) => !t.main && t.links.length && (id === "varios" ? VARIOS[slug]?.has(t.key) : subDe(t) === id));
const laminasDe = (slug, id) => deZona(slug).filter((t) => t.img && !t.links.length && subDe(t) === id).map((t) => withMeta(t, slug));
const VARIOS = {};
const recortes = (slug, id) => Object.entries(LAMINAS?.[paisMapa(slug)]?.l || {}).filter(([, l]) => l.t === id);
// Lo que hay que buscar con los ojos cuando te sueltan en una calle
const BUSCA = { codigos: "un teléfono en un cartel", "codigos-zona": "un teléfono en un cartel", regiones: "algo que delate la zona", placas: "la placa o el número de un poste", reflectantes: "las rayas del pie de los postes", tirantes: "los cables que sujetan los postes", pegatinas: "las pegatinas de los palos de las señales", transformadores: "los transformadores de los postes", aisladores: "los aisladores de los postes", remates: "la parte de arriba de los postes", postes: "los postes", farolas: "las farolas", escudos: "el número de la carretera", kilometros: "un poste kilométrico", calles: "una placa con el nombre de la calle", matriculas: "las matrículas", lineas: "las marcas de la carretera", tejados: "los tejados", casas: "las casas", suelo: "el color de la tierra", semaforos: "los semáforos", triciclos: "un triciclo o un taxi", bolardos: "los bolardos", cultivos: "los campos de cultivo", palmeras: "las palmeras", arboles: "los árboles", relieve: "el relieve", coche: "el coche de Google", idioma: "los carteles", paradas: "una parada de autobús", tiendas: "un supermercado o una gasolinera", vallas: "las vallas", nieve: "los palos de la nieve", guardarrailes: "los guardarraíles", pavimento: "el suelo de la calle", banderas: "una bandera", senales: "las señales", religion: "una iglesia o un templo" };
// Los temas que cada país tiene aparte de la guía (public/mapas/propios): números de carretera, matrículas, nombres de pueblos, ciudades en su alfabeto…
const PROPIOS = {};
async function cargaPropios(slug) { const k = paisMapa(slug); if (k && !PROPIOS[slug]) try { const r = await pide(`/mapas/propios/${k}.json`, 8000); if (r.ok) PROPIOS[slug] = await r.json(); else if (r.status === 404) PROPIOS[slug] = []; } catch {} return PROPIOS[slug] || []; }
const propio = (slug, tema) => (tema.id.startsWith("p:") ? PROPIOS[slug]?.find((t) => "p:" + t.id === tema.id) : null);
// Los paisajes traen sus propias zonas, que se usan en el mapa en lugar de las regiones
const conZona = (z, pr) => (pr?.r && z ? { ...z, r: pr.r } : z);
// Cómo se ve cada cosa en la calle: «CU-» → CU-110, «1xxx» → 1095, «28» → 28013
// Lo que no está aquí son cinco cifras seguidas
const FORMAS = { BE: "####", CH: "####", HU: "####", BG: "####", AR: "####", NZ: "####", CY: "####", IS: "###", GR: "### ##", RO: "######", IN: "### ###", JP: "〒###-####", BR: "#####-###", LT: "LT-#####", GB: "#0 0AA", DE: "#####", SK: "### ##", SI: "####", EE: "#####", PT: "####-###", SE: "### ##", NO: "####", DK: "####", PL: "##-###", LV: "####", CZ: "### ##", AT: "####", US: "#####", AU: "####", CA: "A#A #A#", FR: "#####" };
const cifra = () => Math.floor(Math.random() * 10);
// Cómo es una matrícula entera; el * es lo que hay que reconocer
const PLACAS = { RO: "* 00 AAA", BG: "* 0000 AA", UA: "* 0000 AA", HR: "* 000-AA", RS: "* 000-AA", ME: "* AA000", MK: "* 0000 AA", SI: "* A0-00A", RU: "A000AA *", KZ: "000 AAA *", KG: "* 000 AAA", TR: "* AA 000", IN: "* 00 AA 0000", ID: "* 0000 AA", PH: "*AA 0000", VN: "*A-000.00", LK: "* CAA-0000", BT: "BP-*-A0000", MN: "0000 *А", EC: "*AA-0000", GH: "* 0000-00", SN: "* 0000 A",
  IE: "191-*-0000", PL: "*A 00000", CZ: "0*0 0000", CH: "* 000 000", UY: "*AA 0000", MY: "*AA 0000", NA: "N 00000 *", LS: "* 0000", ES: "*-0000-AA", ZA: "AA 00 AA *" };
// Una fila puede llevar varias señas («72, 73, 74», «57–60», «GE, GI»): en el letrero sale una sola, como en la calle
const unaSena = (e) => {
  const q = e.split(", "), x = q[Math.floor(Math.random() * q.length)], m = x.match(/^(\d+)–(\d+)$/); if (!m) return x;
  return String(+m[1] + Math.floor(Math.random() * (+m[2] - +m[1] + 1))).padStart(m[1].length, "0");
};
const LARGO = { NO: 8, DK: 8, CY: 8, LB: 8, PA: 7, IS: 7 };   // cuántas cifras tiene un fijo; en los demás, unas nueve
function letreroHTML(p, k, e, ej) {
  const b = (x) => `<b>${esc(x)}</b>`;
  if (p.estilo === "tel" || p.estilo === "postal" || p.id === "matriculas2" || p.id === "siglas") e = unaSena(e);
  if (p.estilo === "tel") return `<div class="letrero tel"><span>☎</span>${b(e)}<i> ${Array.from({ length: LARGO[k] ? LARGO[k] - e.length : Math.max(5, 9 - e.length) }, cifra).join("").replace(/(\d+)(\d{4})$/, "$1 $2")}</i></div>`;
  if (p.estilo === "postal" || p.id === "departamentos") { let n = 0; const f = [...(k === "GB" ? "#".repeat(e.length) + "0 0AA" : FORMAS[k] || "#####")].map((c) => (/[#A0]/.test(c) ? (n < e.length && c !== "0" ? b(e[n++]) : `<i>${c === "0" ? 1 + (cifra() % 9) : c === "A" ? "ABCEGHJKLMNPRSTVWXYZ"[cifra() * 2] : cifra()}</i>`) : c)).join(""); return `<div class="letrero postal">${f}</div>`; }
  if (p.estilo === "pueblo" && ej) return `<div class="letrero pueblo ${k}">${b(ej)}<i>${esc(e)}</i></div>`;
  const delante = k === "ZA" && /…$/.test(e);   // Ciudad del Cabo (CA) y Durban (ND) llevan las letras delante
  if (delante) e = e[0] === "C" ? "CA" : "ND";
  const placa = delante ? "* 000-000" : (p.id === "matriculas2" || (p.id === "siglas" && k === "ES")) && PLACAS[k];
  if (placa) { const [a, z] = placa.split("*").map((q) => q.replace(/[A0]/g, (c) => (c === "A" ? "ABCEHKMPTX"[cifra()] : cifra()))); return `<div class="letrero placa">${a ? `<i>${a}</i>` : ""}${b(e)}${z ? `<i>${z}</i>` : ""}</div>`; }
  if (p.estilo === "placa") return `<div class="letrero placa">${b(p.id === "siglas" && k === "IT" ? `(${e})` : e)}</div>`;
  if (k === "RU" && p.estilo === "via") e = e.replace(/[МРА]/g, (c) => ({ М: "M", Р: "P", А: "A" })[c]);
  if (k === "CH" && p.estilo === "via") e = e.replace("A", "");   // en Suiza la señal roja lleva el número solo
  if (["via", "autopista", "interestatal"].includes(p.estilo)) return `<div class="letrero ${p.estilo} ${k}${/^E\d/.test(e) && ["NO", "DK"].includes(k) ? " europea" : ""}">${b(/x/.test(e) ? e.replace(/x/g, (_, i) => (/\s/.test(e[i - 1] || "") ? 1 + (cifra() % 9) : cifra())) : e.endsWith("-") ? e + (1 + (cifra() % 9)) + cifra() + cifra() : e)}</div>`;
  return `<div class="letrero ${p.estilo}">${b(e)}</div>`;
}
async function temasDe(slug) {
  const k = paisMapa(slug), m = k && (await countryMap(slug)), [cod, , propios] = await Promise.all([cargaCodigos(), cargaLaminas(), cargaPropios(slug)]);
  if (!m) return [];
  const out = [], calle = (await pueblosDe(slug)).length > 0;
  const suyos = propios.some((t) => t.id === "codigos2");   // los prefijos hechos a mano mandan sobre los automáticos
  if (cod[k] && !suyos) out.push({ id: "codigos", icon: "telefono", nombre: "Prefijos de teléfono", desc: `${cod[k].c.length} prefijos de los carteles`, modos: ["calle", "numeros"] });
  const ORDEN = ["codigos2", "carreteras", "interestatales", "postal", "matriculas2", "siglas", "departamentos", "letra", "delante", "escrito", "finales"], lugar = (t) => (ORDEN.indexOf(t.id) + 1 || 99);
  for (const t of [...propios].sort((a, b) => lugar(a) - lugar(b))) out.push({ id: "p:" + t.id, icon: t.icon, nombre: t.nombre, desc: t.desc, busca: t.busca, modos: !calle && !t.s ? ["tabla"] : t.r ? ["calle", "tabla"] : ["tabla", "calle"] });
  const regs = m.r.filter(([n]) => n);
  if (regs.length >= 5) out.push({ id: "regiones", icon: "mapa", nombre: "Regiones", desc: `Dónde está cada una de las ${regs.length}`, modos: calle ? ["nombres", "calle"] : ["nombres"] });
  // Cada país enseña sus propios temas: primero los que más dan de sí. Los de una sola pista van juntos
  const sueltas = [], temas = [], todas = todasTips(slug, true).filter((t) => !t.main && t.links.length);
  for (const [id, icon, nombre] of SUBTEMAS) {
    const l = todas.filter((t) => subDe(t) === id), lam = laminasDe(slug, id), rec = recortes(slug, id);
    if (l.length < 2 && !lam.length && !rec.length) { sueltas.push(...l); continue; }
    if (id === "codigos-zona" && (cod[k] || suyos) && l.length < 2) { sueltas.push(...l); continue; }
    const deLM = l.filter((t) => t.lm).length;
    // Con sitios elegidos a mano, a practicar en todos ellos. Soltarte en una calle cualquiera, solo si no hay otra cosa
    const modos = [l.length >= 2 && "sitios", rec.length && "piezas", l.length >= 2 && "pistas", !deLM && (lam.length || rec.length) && calle && "calle"].filter(Boolean);
    if (!modos.length) { sueltas.push(...l); continue; }
    const piezas = rec.reduce((a, [, x]) => a + x.r.length, 0), sitios = l.reduce((a, t) => a + (t.lm ? t.lm.k : t.links.length), 0);
    temas.push({ id: "st:" + id, icon, nombre, modos, foto: (l.find((t) => t.lm && t.img && /Major Bajor|Identify/.test(LM?.autores?.[t.lm.a]?.[0] || "")) || l.find((t) => t.img) || lam[0] || {}).img || null, peso: l.length + lam.length * 3 + piezas, desc: [piezas && `${piezas} para distinguir`, l.length && `${l.length} ${l.length === 1 ? "pista" : "pistas"}, ${miles(sitios)} ${sitios === 1 ? "sitio" : "sitios"}`, !piezas && lam.length && `${lam.length} ${lam.length === 1 ? "mapa" : "mapas"}`].filter(Boolean).join(", ") });
  }
  // Los prefijos de siempre se practican en los sitios donde se ve un teléfono, y no van dos veces
  const tel = temas.findIndex((t) => t.id === "st:codigos-zona"), cods = out.find((t) => t.id === "codigos" || t.id === "p:codigos2");
  if (cods && tel >= 0 && temas[tel].modos[0] === "sitios") { const t = temas.splice(tel, 1)[0]; cods.modos = ["sitios", ...cods.modos.filter((x) => x !== "calle")]; cods.foto = t.foto; cods.desc = t.desc; }
  out.push(...temas.sort((a, b) => b.peso - a.peso));
  sueltas.push(...todas.filter((t) => !subDe(t)));
  VARIOS[slug] = new Set(sueltas.map((t) => t.key));
  if (sueltas.length >= 2) out.push({ id: "st:varios", icon: "mezcla", nombre: "Cosas sueltas", desc: `${sueltas.length} pistas de un solo sitio`, modos: ["pistas"] });
  return out;
}
const temasHTML = (slug, l) => {
  if (!l.length) return "";
  const carta = (t) => { const b = record(`tema:${slug}:${t.id}`); return t.foto ? fichaHTML(`data-tema="${t.id}"`, t.icon, t.nombre, `${esc(t.desc)}${b ? `. Lo mejor: ${b} %` : ""}`, t.foto) : filaHTML(`data-tema="${t.id}"`, t.icon, t.nombre, esc(t.desc), b ? `${b} %` : ""); };
  const calle = l.filter((t) => t.foto), datos = l.filter((t) => !calle.includes(t));
  return `${calle.length ? `<h2 id="s-practicar">¿Qué quieres practicar?</h2><p class="small muted">En Street View, en sitios de ${esc(countryName(slug))} donde se ve.</p><div class="fichas ${calle.length > 8 ? "corta" : ""}">${calle.map(carta).join("")}</div>${calle.length > 8 ? `<button class="enlace" id="mast">Ver los ${calle.length} temas</button>` : ""}` : ""}${datos.length ? `<h2 id="s-mapas">Mapas para aprenderse</h2><div class="lista tres">${datos.map(carta).join("")}</div>` : ""}`;
};
function ataTemas(slug, l) { if ($("#mast")) $("#mast").onclick = (e) => { app.querySelector(".fichas.corta")?.classList.remove("corta"); e.target.remove(); }; app.querySelectorAll("[data-tema]").forEach((b) => (b.onclick = () => abreTema(slug, l.find((t) => t.id === b.dataset.tema)))); }

/* ---------------- Todos los mapas, por clase ---------------- */
const CLASES = [["carreteras", "carretera", "Números de carretera", "El número de una señal te dice la zona"], ["telefonos", "telefono", "Prefijos de teléfono", "Los de los carteles y las furgonetas"], ["matriculas", "matriculas", "Matrículas y siglas", "Letras y números que dicen la provincia"], ["postales", "sobre", "Códigos postales", "Las primeras cifras son la zona"], ["pueblos", "arquitectura", "Nombres de pueblos", "Cómo acaban o empiezan en cada zona"], ["escrito", "idioma", "Ciudades en su alfabeto", "Reconocer las grandes en una señal"], ["paisajes", "naturaleza", "Paisajes", "Las zonas de cada país a simple vista"]];
let PORCLASE = null;
async function cargaClases() { if (!PORCLASE) try { const r = await pide("/mapas/clases.json", 8000); if (r.ok) PORCLASE = await r.json(); } catch {} return PORCLASE || {}; }
// Los mapas de una clase, de los países que tienen guía: [slug, id del tema, cuántas cosas, cuántas te sabes]
function mapasDe(clase) {
  const l = []; for (const c of COUNTRIES) for (const [id, n] of (PORCLASE?.[clase] || {})[paisMapa(c.slug)] || []) l.push([c.slug, id, n, Object.values(S.temas?.[c.slug + ":" + id] || {}).filter((x) => x >= 1).length]);
  return l;
}
const clasesHTML = () => `<h2>Mapas para aprenderse</h2><p class="small muted">Prefijos, matrículas, carreteras… Primero la chuleta y luego a contestar.</p><div class="lista tres">${CLASES.map(([id, icon, nombre]) => { const l = mapasDe(id); return l.length ? filaHTML(`data-clase="${id}"`, icon, nombre, `${new Set(l.map(([s]) => s)).size} países`) : ""; }).join("")}</div>`;
async function ponClases(sitio) { await cargaClases(); if (!sitio.isConnected || !PORCLASE) return; sitio.innerHTML = clasesHTML(); sitio.querySelectorAll("[data-clase]").forEach((b) => (b.onclick = () => go("mapas", b.dataset.clase))); }
async function renderMapas(clase) {
  const [id, , nombre, que] = CLASES.find(([x]) => x === clase) || CLASES[0]; await cargaClases(); if (currentTab !== "mapas") return;
  // Arriba los que tienes a medias; luego, los países que más salen
  const orden = unlockOrder(), l = mapasDe(id).sort((a, b) => (b[3] > 0) - (a[3] > 0) || orden.indexOf(a[0]) - orden.indexOf(b[0]));
  const veces = {}; l.forEach(([s]) => (veces[s] = (veces[s] || 0) + 1));
  const NOMBRE = { "p:interestatales": "Autopistas interestatales", "p:delante": "¿Hay matrícula delante?", "p:siglas": "Siglas", "p:departamentos": "Departamentos" };
  app.innerHTML = `<div class="topbar"><button class="x" id="b" aria-label="Volver">←</button><b>${esc(nombre)}</b></div><p class="small muted">${esc(que)}. Al tocar un país ves su mapa entero; luego, a practicar.</p>
    <input id="q" class="search" type="search" placeholder="Buscar país…" autocomplete="off">
    <div class="clist">${l.map(([s, t, n, sabes], i) => `<button class="citem" data-i="${i}" data-name="${esc(countryName(s))}"><span class="flag">${flag(s)}</span><span class="info"><b>${esc(countryName(s))}</b>${veces[s] > 1 && NOMBRE[t] ? `<span class="small muted">${NOMBRE[t]}</span>` : ""}${sabes ? `<div class="progress" style="margin-top:6px"><i style="width:${Math.min(100, (sabes / n) * 100)}%"></i></div>` : ""}</span><span class="small muted cuantas">${sabes ? `${sabes} de ${n}` : n}</span></button>`).join("")}</div>${l.length ? "" : `<p class="muted">Ahora no se pueden cargar. Prueba con internet.</p>`}`;
  $("#b").onclick = goBack;
  const norm = (x) => x.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  $("#q").oninput = (e) => { const q = norm(e.target.value.trim()); app.querySelectorAll(".citem").forEach((el) => (el.style.display = !q || norm(el.dataset.name).includes(q) ? "" : "none")); };
  app.querySelectorAll("[data-i]").forEach((b) => (b.onclick = async () => {
    if (b.disabled) return; b.disabled = true; const [s, t] = l[+b.dataset.i];
    try { await loadCountry(s).catch(() => {}); const tema = (await temasDe(s)).find((x) => x.id === t); if (currentTab !== "mapas" || !b.isConnected) return; tema ? abreTema(s, tema) : toast("No se pudo cargar. Prueba en un rato"); } finally { b.disabled = false; }
  }));
}

/* ---------------- La chuleta ---------------- */
const MODOS = { sitios: "Practicar en Street View", calle: "En una calle cualquiera", numeros: "Con números", tabla: "¿De dónde es?", nombres: "Con los nombres", piezas: "Distinguirlas", pistas: "Aprenderlas de dos en dos" };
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
    // Antes de las rarezas, lo de siempre: el poste que vas a ver en todas partes
    const normal = CATS.some((x) => x.id === tema.icon) ? tipsPais(slug).filter((t) => t.cats[0] === tema.icon && t.img && dificultad(t) === 1).slice(0, 4) : [];
    // Los mapas de la guía sobre lo mismo van primero: son la mejor chuleta
    const hoja = (t) => `<div class="guide-tip">${t.img ? `<div class="clue" data-zoom>${imgHTML(t.img)}</div>` : ""}<div class="body">${tipTextHTML(t)}${autorHTML(t)}</div></div>`;
    cuerpo.innerHTML = `${rec.map(([img, x]) => `<div class="piezas">${x.r.map((q) => `<figure>${recorteHTML(img, x, q, 150)}<figcaption>${esc(q.slice(4).join(", "))}</figcaption></figure>`).join("")}</div>`).join("")}${normal.length ? `<h3 class="tit">Lo normal en todo el país</h3><div class="hojas">${normal.map(hoja).join("")}</div><h3 class="tit">Lo que solo sale en una zona</h3>` : ""}<div class="hojas">${[...laminasDe(slug, c), ...l].map(hoja).join("")}<p class="small muted">Contenido de Plonk It (plonkit.net), licencia CC BY-NC-SA 4.0.</p></div>`;
    return fillTranslations(cuerpo);
  }
  const ok = await mapaListo(), pr = propio(slug, tema), z = conZona(await countryMap(slug), pr), cod = pr ? null : (await cargaCodigos())[paisMapa(slug)];
  if (!box.isConnected) return;
  if (!ok || !z) { cuerpo.innerHTML = `<div class="loading">No se pudo cargar el mapa. Prueba en un rato.</div>`; return; }
  if (pr) box.classList.add("propia");
  cuerpo.innerHTML = pr ? `<div class="lienzo"></div><div class="filas"><p class="nota">${esc(pr.nota)}</p>${pr.c.length > 24 ? `<input class="search" id="qf" type="search" placeholder="Buscar en la lista…" autocomplete="off">` : ""}${pr.c.map(([e, r, x, n], i) => `<button data-f="${i}"><b class="${pr.estilo}">${pr.col ? `<i class="mancha" style="background:${pr.col[i]}"></i>` : ""}${esc(e)}</b><span>${pr.r ? "" : esc(nombresDe(z, r))}${x && x !== nombresDe(z, r) ? `<small>${esc(pr.id === "finales" ? "Como " + x : x)}</small>` : ""}</span></button>`).join("")}${pr.s ? `<p class="small muted">Nombres de GeoNames, licencia CC BY 4.0.</p>` : pr.r ? `<p class="small muted">Climas de Köppen-Geiger, del paquete kgcpy.</p>` : ""}</div>` : `<div class="lienzo"></div>${tema.id === "codigos" ? `<p class="nota">El color va por la primera cifra${cod.t ? ` después del ${cod.t}` : ""}. Acércate para ver los prefijos de cada zona.</p>` : `<p class="nota">Acércate para leer todos los nombres.</p>`}`;
  const regs = regiones(z), aros = enTema({ pr, regs });
  m = creaMapa(cuerpo.querySelector(".lienzo"), slug); encuadra(m, slug, false, aros); ponVistas(cuerpo.querySelector(".lienzo"), m, slug);
  const grupo = L.layerGroup().addTo(m), por = regs.map(() => []);
  if (tema.id === "codigos") cod.c.forEach(([n, rs]) => rs.forEach((i) => por[i].push(n)));
  if (pr) {
    pr.c.forEach(([e, rs], k) => rs.forEach((i) => por[i].push([e, k, rs.length])));
    // Cada fila de la lista enciende sus regiones
    const capa = L.layerGroup().addTo(m); let puesta = -1;
    cuerpo.querySelectorAll("[data-f]").forEach((b) => (b.onclick = () => {
      const k = +b.dataset.f; capa.clearLayers(); cuerpo.querySelectorAll(".filas .si").forEach((q) => q.classList.remove("si"));
      if (puesta === k) { puesta = -1; return encuadra(m, slug, false, aros); }
      puesta = k; b.classList.add("si"); const aros = pr.c[k][1].map((i) => regs[i].aros);
      aros.forEach((a) => L.polygon(a, { interactive: false, color: "#fff", weight: 2.5, fillColor: "#ffc400", fillOpacity: .8 }).addTo(capa));
      if (!b.callado) m.fitBounds(L.latLngBounds(aros.flat(2)), { maxZoom: 7, padding: [40, 40] }); b.callado = false;
    }));
    // Y al revés: al tocar el mapa se enciende la fila más concreta de esa región; si se toca otra vez, la siguiente
    m.on("click", (e) => { const i = regionAt(z, ...toMap(z, e.latlng.lat, e.latlng.lng)), l = i < 0 ? [] : por[i].sort((a, b) => a[2] - b[2]), k = l.length ? l[(l.findIndex((q) => q[1] === puesta) + 1) % l.length][1] : null; if (k == null) return; const b = cuerpo.querySelector(`[data-f="${k}"]`); if (!b || puesta === k) return; b.style.display = ""; b.callado = true; b.click(); b.scrollIntoView({ block: "center" }); });
    const llano = (x) => x.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(), qf = cuerpo.querySelector("#qf");
    if (qf) qf.oninput = () => { const q = llano(qf.value.trim()); cuerpo.querySelectorAll("[data-f]").forEach((b) => (b.style.display = !q || llano(b.textContent).includes(q) ? "" : "none")); };
  }
  regs.forEach((r, i) => {
    if (pr) {
      const l = por[i].sort((a, b) => a[2] - b[2]).map((q) => q[0]);
      L.polygon(r.aros, { color: "#fff", weight: 1, fillColor: pr.col ? pr.col[i] : l.length ? TINTAS[por[i][0][1] % TINTAS.length] : "#9aa0b5", fillOpacity: pr.col ? .72 : l.length ? .55 : .3, interactive: false }).addTo(m);
      r.txt = pr.r ? dosLineas(corto(r.nombre, 30)) : l.slice(0, 3).map(esc).join("<br>") + (l.length > 3 ? "<br>…" : ""); r.c = pr.lab ? fromMap(z, ...pr.lab[i]) : centro(r.aros); return;
    }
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
// «Sur: lagos y Chiloé» → «Sur»; en el mapa no cabe más
const dosLineas = (n) => { const a = n.split(" "), l = [""]; for (const w of a) { const u = l[l.length - 1]; if (u && (u + " " + w).length > 15) l.push(w); else l[l.length - 1] = u ? u + " " + w : w; } return l.map(esc).join("<br>"); };
const corto = (n, tope = 22) => { const a = n.split(/[:,(]/)[0].split(" "); let t = ""; for (const w of a) { if (t && (t + " " + w).length > tope) break; t += (t ? " " : "") + w; } return t.replace(/ (de|del|la|el|y|los|las|e|al)$/, ""); };
const nombresDe = (z, r, n = 6) => { const l = r.map((i) => z.r[i][0]).filter(Boolean); return l.slice(0, n).join(", ") + (l.length > n ? ` y ${l.length - n} más` : ""); };
const moda = (l) => { const n = {}; l.forEach((x) => (n[x] = (n[x] || 0) + 1)); return Object.entries(n).sort((a, b) => b[1] - a[1])[0][0]; };

/* ---------------- El mapa de un tema ---------------- */
// Botones para saltar a otra parte de los países enormes
function ponVistas(caja, m, slug) {
  const v = VISTAS[codigo(slug)]; if (!v || caja.querySelector(".vistas")) return;
  const d = document.createElement("div"); d.className = "vistas"; d.innerHTML = v.map(([n], i) => `<button class="chip ${i ? "" : "on"}" data-v="${i}">${n}</button>`).join("");
  d.onclick = (e) => { const b = e.target.closest("[data-v]"); if (!b) return; e.stopPropagation(); d.querySelectorAll(".chip").forEach((q) => q.classList.toggle("on", q === b)); m.fitBounds(v[+b.dataset.v][1], { padding: [8, 8], animate: false }); };
  L.DomEvent.disableClickPropagation(d); caja.append(d);
}
// Las regiones que se preguntan, con sus divisiones finas: sin ellas se toca un país vacío
function preparaMapa(m, t) {
  t.regs.forEach((r) => L.polygon(r.aros, { interactive: false, color: "#5b6aa8", weight: .8, opacity: .55, fill: false }).addTo(m));
}
const enTema = (t) => { const d = t.pr && !t.pr.r ? new Set(t.pr.c.flatMap(([, r]) => r)) : null; return t.regs.filter((r, i) => r.nombre && (!d || d.has(i))).flatMap((r) => r.aros); };
// Ha acertado si el dedo cae dentro. En el mar o en la misma raya se perdona lo que mide la yema, no kilómetros
function acierta(m, t, p, buenas) {
  const i = regionAt(t.z, ...toMap(t.z, ...p)); if (buenas.includes(i)) return [true, i];
  const q = m.latLngToContainerPoint(p); let d = Infinity, chica = false;
  for (const r of buenas) for (const a of t.regs[r].aros) {
    const l = a.map((c) => m.latLngToContainerPoint(c)); const xs = l.map((c) => c.x), ys = l.map((c) => c.y);
    if (Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) < 26) chica = true;
    for (let k = 0; k < l.length; k++) { const u = l[k], w = l[(k + 1) % l.length], dx = w.x - u.x, dy = w.y - u.y, f = Math.max(0, Math.min(1, ((q.x - u.x) * dx + (q.y - u.y) * dy) / (dx * dx + dy * dy || 1))); d = Math.min(d, Math.hypot(q.x - u.x - f * dx, q.y - u.y - f * dy)); }
  }
  return [d <= (i < 0 ? 26 : chica ? 14 : 7), i];
}
const nombreEn = (m, r, cls) => { if (r.nombre) L.marker(centro(r.aros), { interactive: false, icon: L.divIcon({ className: "etq " + cls, html: `<span>${esc(corto(r.nombre))}</span>`, iconSize: [0, 0] }) }).addTo(m); };
// El texto de los letreros encoge hasta que cabe: la seña no se puede quedar fuera
function ajustaLetrero(caja) {
  const l = caja.querySelector(".letrero"), b = l?.querySelector("b"); if (!b || l.classList.contains("pieza")) return;
  let n = parseFloat(getComputedStyle(b).fontSize); while (n > 15 && l.scrollWidth > l.clientWidth + 1) b.style.fontSize = (n -= 1.5) + "px";
}

/* ---------------- La ronda ---------------- */
const EN_RONDA = 10;
async function empezarTema(slug, tema, modo = tema.modos[0]) {
  if (starting || session) return;
  if (modo === "sitios") return empezarSitios(slug, tema);
  if (modo === "pistas") return empezarPistasZona(slug, tema);
  if (modo === "calle") return empezarCalle(slug, tema);
  starting = true; const tab = currentTab;
  try {
    loadingScreen("Preparando…");
    const [ok, z0, cods] = await Promise.all([mapaListo(), countryMap(slug), cargaCodigos(), cargaPropios(slug)]), pr = propio(slug, tema), z = conZona(z0, pr);
    if (currentTab !== tab) return;
    if (!ok || !z) { toast("No se pudo cargar el mapa. Prueba en un rato"); return go("country", slug); }
    const cod = cods[paisMapa(slug)];
    const LZ = LAMINAS?.[paisMapa(slug)]?.zonas || {}, idx = (n) => (LZ[n] || [n]).map((q) => z.r.findIndex(([r]) => r === q)).filter((i) => i >= 0);
    const todo = pr ? pr.c.map(([e, r, nota, parte], k) => ({ k: e, pone: e, r, nota, parte, ej: (pr.s || []).filter((q) => q[3] === k).map((q) => q[2]) })) : modo === "piezas" ? recortes(slug, tema.id.slice(3)).flatMap(([img, l]) => l.r.map((q) => ({ k: q.slice(4).join("/"), pone: q.slice(4).join(", "), r: q.slice(4).flatMap(idx), html: recorteHTML(img, l, q, 210) }))) : tema.id === "codigos" ? cod.c.map(([n, r, sitio]) => ({ k: n, pone: cod.t + n, r, sitio })) : z.r.map(([n], i) => ({ k: n, pone: n, r: [i] })).filter((x) => x.k);
    // Primero lo que no has visto o has fallado; lo que ya te sabes, de vez en cuando
    const sabe = ((S.temas = S.temas || {})[slug + ":" + tema.id] = S.temas[slug + ":" + tema.id] || {});
    const cola = shuffle([...todo]).map((x) => [x, (sabe[x.k] ?? 0) + Math.random() * 1.6]).sort((a, b) => a[1] - b[1]).slice(0, Math.min(EN_RONDA, todo.length)).map(([x]) => x);
    session = { mode: "tema", queue: [], retryQueue: [], done: 0 };
    document.body.classList.add("in-session");
    if (!nav.s) hist("pushState", { s: 1, tab: currentTab, d: nav.d + 1, prev: nav.tab, pp: nav.prev, arg: nav.arg });
    const t = { slug, tema, modo, todos: todo.length, items: todo, z, pr, regs: regiones(z), cola: shuffle(cola), total: cola.length, bien: 0, hechas: 0, sabe, fallos: [] };
    starting = false; preguntaTema(t);
  } finally { starting = false; }
}
function salTema(atras) {
  cierraFinal(); session = null;
  document.body.classList.remove("in-session", "answered", "explica", "fija");
  if (atras === true) show(nav.tab, nav.arg, true); else go(nav.prev || "home", nav.prev === "country" || nav.prev === "mapas" ? nav.arg : undefined);
}
function letreroTema(t, x) {
  const tel = t.tema.id === "codigos", ej = x.ej?.length && t.pr.estilo === "pueblo" ? x.ej[Math.floor(Math.random() * x.ej.length)] : null;
  // Con prefijos, un número entero como en un cartel: el resto de cifras da igual
  const resto = () => Array.from({ length: Math.max(4, 9 - x.k.length) }, () => Math.floor(Math.random() * 10)).join("").replace(/(\d+)(\d{4})$/, (_, a, b) => (a ? a + "-" : "") + b);
  return t.pr ? letreroHTML(t.pr, paisMapa(t.slug), t.pr.estilo === "paisaje" ? x.nota : x.pone, ej) : `<div class="letrero ${tel ? "tel" : x.html ? "pieza" : ""}">${x.html ? x.html : tel ? `<span>☎</span><b>${esc(x.pone)}</b><i>-${resto()}</i>` : `<b>${esc(x.pone)}</b>`}</div>`;
}
const primosDe = (t, x) => (t.tema.id === "codigos" ? t.regs.map((r, k) => k).filter((k) => CODIGOS[paisMapa(t.slug)].c.some(([n, rs]) => n[0] === x.k[0] && rs.includes(k))).map((k) => t.regs[k].nombre) : []);
// Todos los prefijos que empiezan igual, pintados a la vez y con sus números: lo que se queda es la regla (09, el norte), no el número suelto
const AMARILLO = "#e0a100";
function pintaFamilia(m, t, x, mala = []) {
  if (t.tema.id !== "codigos") return []; const c = CODIGOS[paisMapa(t.slug)], de = new Map();
  for (const [n, rs] of c.c) if (n[0] === x.k[0]) for (const r of rs) if (t.regs[r]) de.set(r, [...(de.get(r) || []), n]);
  if (de.size > 40) return [];
  for (const [r, ns] of de) {
    const suya = x.r.includes(r), fallada = mala.includes(r);
    if (!suya && !fallada) L.polygon(t.regs[r].aros, { interactive: false, color: AMARILLO, weight: 1.6, fillColor: "#ffce0b", fillOpacity: .45 }).addTo(m);
    if (de.size <= 14) nombreEn(m, { ...t.regs[r], nombre: `${(suya ? [x.k] : ns.slice(0, 3)).map((n) => c.t + n).join(" ")}${!suya && ns.length > 3 ? "…" : ""}` }, suya ? "verde" : fallada ? "roja" : "ama");
  }
  return [...de.keys()];
}
const dichoTema = (t, x, ok, i, nombres, lista, tel, primos) => `<p class="grande"><b>${esc(x.pone)}</b>${t.pr ? `${t.pr.r ? " está en verde." : t.pr.estilo === "escrito" && x.nota ? x.nota === lista ? ` es ${esc(lista)}.` : ` es ${esc(x.nota)}, en ${esc(lista)}.` : t.pr.id === "finales" ? ` es de ${esc(lista)}${x.parte ? `: ahí están ${x.parte} de cada 100` : ""}.` : t.pr.id === "delante" ? `: ${esc(lista)}.` : lista === x.pone ? " está en verde." : ` es de ${esc(lista)}.`}${!ok && i >= 0 && t.regs[i].nombre ? ` Has marcado ${esc(t.regs[i].nombre)}.` : ""}</p>${x.nota && t.pr.estilo !== "escrito" ? `<p class="small muted">${esc(t.pr.id === "finales" ? "Como " + x.nota : x.nota)}</p>` : ""}<p hidden>` : " "}${t.pr ? "" : x.html ? "es lo que has visto." : tel ? `es de ${esc(x.sitio && !nombres.includes(x.sitio) ? x.sitio + ", en " + lista : lista)}.` : "está en verde."}${!t.pr && !ok && i >= 0 && t.regs[i].nombre ? ` Has marcado ${esc(t.regs[i].nombre)}.` : ""}</p>
        ${primos.length ? `<p class="small muted">${primos.length > 1 ? `<i class="muestra"></i>` : ""}Los que empiezan por ${esc(CODIGOS[paisMapa(t.slug)].t + x.k[0])}: ${esc(primos.slice(0, 7).join(", "))}${primos.length > 7 ? "…" : ""}</p>` : ""}`;

/* ---- Contestar con una lista: en el móvil es más cómodo que buscar la zona en el mapa. El mapa sale después, con la zona pintada ---- */
const enLista = () => S.settings.enLista ?? matchMedia("(pointer: coarse)").matches;
const zonasTexto = (l, n = 3) => l.slice(0, n).join(", ") + (l.length > n ? "…" : "");
const nombresTema = (t, x) => [...new Set(x.r.map((r) => t.regs[r]?.nombre).filter(Boolean))];
// La buena, dos de cerca y una de lejos. Si el nombre de la zona ya está en la pregunta, no hay lista que valga: al mapa
function opcionesTema(t, x) {
  const suyos = nombresTema(t, x), bien = zonasTexto(suyos); if (!bien || t.pr?.r || suyos.includes(x.pone) || !t.items) return null;
  const vistos = new Set([bien]), c = centro(t.regs[x.r[0]].aros), otras = [];
  for (const y of shuffle([...t.items])) { if (!y.r.length || y.r.some((r) => x.r.includes(r))) continue; const l = zonasTexto(nombresTema(t, y)); if (l && !vistos.has(l)) { vistos.add(l); otras.push({ l, y, km: kmBetween(c, centro(t.regs[y.r[0]].aros)) }); } }
  if (otras.length < 2) return null; otras.sort((a, b) => a.km - b.km);
  const cerca = shuffle(otras.slice(0, 5)).slice(0, 2), lejos = shuffle(otras.filter((o) => !cerca.includes(o))).slice(0, 1); return shuffle([{ l: bien, y: x, si: true }, ...cerca, ...lejos]);
}
const cambiaModo = (lista, sigue) => { S.settings.enLista = lista; save(); sigue(); };
function preguntaEnLista(t, x, opts) {
  const s = session, tel = t.tema.id === "codigos"; cierraFinal(); document.body.classList.remove("answered", "explica"); document.body.classList.add("fija");
  app.innerHTML = `<div class="cardscreen enlista"><div class="topbar"><button class="x" id="quit" aria-label="Salir">✕</button><div class="progress"><i style="width:${(t.hechas / t.total) * 100}%"></i></div><span class="small muted">${t.repaso ? "Repaso" : `${t.hechas + 1}/${t.total}`}</span></div>
    <div class="kind">¿De dónde es?<button class="linkbtn" id="almapa">Marcarlo en el mapa</button></div>
    <div class="media calle">${letreroTema(t, x)}</div><div class="opts una">${opts.map((o, i) => `<button class="opt" data-i="${i}"><span class="n">${esc(o.l)}</span></button>`).join("")}</div></div><div id="back"></div>`;
  $("#quit").onclick = () => salTema(); $("#almapa").onclick = () => { t.cola.unshift(x); cambiaModo(false, () => preguntaTema(t)); };
  document.fonts?.ready.then(() => session === s && ajustaLetrero(app)); ajustaLetrero(app);
  app.querySelectorAll(".opt").forEach((b) => (b.onclick = () => {
    const o = opts[+b.dataset.i], ok = !!o.si, i = ok ? x.r[0] : o.y.r[0], nombres = nombresTema(t, x), lista = nombres.slice(0, 5).join(", ") + (nombres.length > 5 ? "…" : "");
    app.querySelectorAll(".opt").forEach((z, k) => { z.disabled = true; if (opts[k].si) z.classList.add("good"); else if (z === b) z.classList.add("bad"); });
    if (!t.repaso) { t.hechas++; if (ok) t.bien++; else t.fallos.push(x); t.sabe[x.k] = ok ? Math.min(6, (t.sabe[x.k] ?? 0) + 1) : 0; save(); } else if (!ok) t.cola.push(x);
    session.done++; suena(ok ? "bien" : "mal");
    $("#back").innerHTML = `<div class="sheet ${ok ? "good" : "bad"}"><div class="grab"></div><div class="sheet-head"><div class="verdict ${ok ? "good" : "bad"}">${ok ? "✓ ¡Bien!" : "✗ No es de ahí"}</div><button class="btn" id="next">Siguiente</button></div>
      <div class="sheet-body tema">${mapitaHTML(null, t.slug, zonasTexto(nombres, 2))}${dichoTema(t, x, ok, i, nombres, lista, tel, primosDe(t, x))}</div></div>`;
    document.body.classList.add("answered", "explica");
    const pinta = (m, r, slug, grande) => {
      preparaMapa(m, t); const zona = (r, c, f) => L.polygon(t.regs[r].aros, { interactive: false, color: c, weight: 2, fillColor: c, fillOpacity: f }).addTo(m);
      const mala = ok ? [] : o.y.r, fam = pintaFamilia(m, t, x, mala); x.r.forEach((r) => zona(r, "#1fae78", .5)); mala.forEach((r) => zona(r, "#ff4d5e", .32));
      if (!fam.length && x.r.length <= 3) x.r.forEach((r) => nombreEn(m, t.regs[r], "verde")); if (!ok && !mala.some((r) => fam.includes(r)) && mala.length <= 3) mala.slice(0, 1).forEach((r) => nombreEn(m, t.regs[r], "roja"));
      if (fam.length) m.fitBounds(L.latLngBounds([...x.r, ...mala, ...fam].flatMap((r) => t.regs[r].aros.flat())), { padding: [22, 22], animate: false, maxZoom: 8 }); else encuadra(m, t.slug, false, enTema(t));
    };
    ponMapita(null, t.slug, pinta); $("#next").onclick = () => { if (session === s) preguntaTema(t); };
  }));
}
function preguntaTema(t) {
  const x = t.cola.shift();
  if (!x) return finTema(t);
  const enL = enLista() && opcionesTema(t, x); if (enL) return preguntaEnLista(t, x, enL);
  document.body.classList.remove("fija", "answered", "explica");
  const tel = t.tema.id === "codigos", s = session;
  pantallaMapa({
    media: letreroTema(t, x), slug: t.slug, boton: "Es aquí", alSalir: () => salTema(),
    hud: `<div class="dato ancho"><span>${t.repaso ? "Las que has fallado" : `${t.hechas + 1} de ${t.total}`}</span><div class="progress"><i style="width:${(t.hechas / t.total) * 100}%"></i></div></div>`,
    pregunta: "", listo: (caja) => { caja.classList.add("detema"); if (opcionesTema(t, x)) { const b = document.createElement("button"); b.className = "chip alista"; b.textContent = "Elegir de una lista"; b.onclick = () => { t.cola.unshift(x); cambiaModo(true, () => preguntaTema(t)); }; caja.appendChild(b); } $("#aqui").textContent = "Toca en el mapa de dónde es"; document.fonts?.ready.then(() => ajustaLetrero(caja)); requestAnimationFrame(() => { ajustaLetrero(caja); $("#abre") && $("#abre").click(); }); },
    conMapa: (m, caja) => { preparaMapa(m, t); ponVistas(caja, m, t.slug); }, aros: enTema(t),
    alMarcar: (p, caja, m) => {
      const [ok, i] = acierta(m, t, p, x.r), nombres = x.r.map((r) => t.regs[r].nombre).filter(Boolean);
      x.r.forEach((r) => L.polygon(t.regs[r].aros, { interactive: false, color: "#1fae78", weight: 2, fillColor: "#1fae78", fillOpacity: .4 }).addTo(m));
      if (!ok && i >= 0) L.polygon(t.regs[i].aros, { interactive: false, color: "#ff4d5e", weight: 2, fillColor: "#ff4d5e", fillOpacity: .25 }).addTo(m);
      const fam = pintaFamilia(m, t, x, !ok && i >= 0 ? [i] : []);
      if (!ok && i >= 0 && !fam.includes(i)) nombreEn(m, t.regs[i], "roja"); if (x.r.length <= 3) x.r.forEach((r) => fam.includes(r) || nombreEn(m, t.regs[r], "verde"));
      const antesZ = m.getZoom();
      if (!t.repaso) { t.hechas++; if (ok) t.bien++; else t.fallos.push(x); t.sabe[x.k] = ok ? Math.min(6, (t.sabe[x.k] ?? 0) + 1) : 0; save(); } else if (!ok) t.cola.push(x);
      session.done++; suena(ok ? "bien" : "mal");
      const lista = nombres.slice(0, 5).join(", ") + (nombres.length > 5 ? "…" : "");
      // Los que empiezan igual, para que se quede la regla y no el número suelto
      const primos = primosDe(t, x);
      app.querySelector(".alista")?.remove();
      $("#back").innerHTML = `<div class="panelj"><div class="verdict ${ok ? "good" : "bad"}">${ok ? "✓ ¡Bien!" : "✗ No era ahí"}</div>
        ${dichoTema(t, x, ok, i, nombres, lista, tel, primos)}
        <button class="btn" id="next">Siguiente</button></div>`;
      $("#next").onclick = () => { if (session === s) preguntaTema(t); };
      const lugar = x.r.map((r) => centro(t.regs[r].aros)).sort((a, b) => kmBetween(a, p) - kmBetween(b, p))[0];
      requestAnimationFrame(() => {
        if (mapaJ !== m) return; m.invalidateSize();
        const caja2 = app.querySelector(".panelj"), pc = innerWidth >= 900;
        m.fitBounds(L.latLngBounds([p, lugar, ...[...x.r, ...fam].flatMap((r) => t.regs[r].aros.flat())]), { animate: false, maxZoom: Math.max(antesZ, 3) + 1.25, ...(pc ? { paddingTopLeft: [40, 90], paddingBottomRight: [470, 40] } : { paddingTopLeft: [24, 80], paddingBottomRight: [24, caja2.offsetHeight + 24] }) });
      });
    },
  });
}
function finTema(t) {
  if (!t.repaso && t.fallos.length) { t.repaso = true; t.cola = shuffle([...t.fallos]); return preguntaTema(t); }
  const pct = Math.round((t.bien / t.total) * 100), k = `tema:${t.slug}:${t.tema.id}`, antes = record(k), nuevo = bateRecord(k, pct);
  apuntaDia(); cierraFinal(); session = null; document.body.classList.remove("in-session", "answered", "explica", "fija"); document.body.dataset.tab = "final"; suena("fin");
  const visto = Object.values(t.sabe).filter((n) => n >= 1).length, todo = t.todos;
  app.innerHTML = `<div class="final"><div class="marcador"><span>${flag(t.slug)} ${esc(t.tema.nombre)}</span><b>${t.bien}/${t.total}</b><span>a la primera</span>${nuevo && antes ? "<em>¡Tu mejor ronda!</em>" : ""}</div>
    <div class="progress grande"><i style="width:${(visto / todo) * 100}%"></i></div><p class="small muted center">Te sabes ${visto} de ${todo}</p>
    ${t.fallos.length ? `<h2>Para repasar</h2><div class="chips wrap" style="margin-bottom:18px">${t.fallos.map((x) => `<span class="chip quieto"><b>${esc(x.pone)}</b> ${t.tema.id === "codigos" || (t.pr && !t.pr.r) ? esc(x.r.map((r) => t.regs[r].nombre).slice(0, 2).join(", ")) : ""}</span>`).join("")}</div>` : ""}
    <button class="btn" id="otra">Otra ronda</button><div style="height:12px"></div><div class="row"><button class="btn ghost" id="chu">Ver la chuleta</button><button class="btn ghost" id="home">Salir</button></div></div>`;
  $("#otra").onclick = () => empezarTema(t.slug, t.tema, t.modo); $("#chu").onclick = () => abreTema(t.slug, t.tema); $("#home").onclick = () => (nav.tab === "mapas" ? go("mapas", nav.arg) : go("country", t.slug));
}
// Todos los sitios de un tema, uno detrás de otro y sin repetir: «los aisladores de Brasil»
const POR_RONDA = 15;
async function empezarSitios(slug, tema) {
  if (starting || session) return;
  starting = true; const tab = currentTab;
  try {
    loadingScreen("Preparando…");
    if (!(await countryMap(slug)) || !(await mapaListo())) { toast("No se pudo cargar el mapa. Prueba en un rato"); return go("country", slug); }
    if (currentTab !== tab) return;
    const l = antesNuevas(shuffle(pistasZona(slug, tema.id.startsWith("st:") ? tema.id.slice(3) : "codigos-zona"))), cola = [], veces = new Map();
    for (let v = 0; cola.length < 40 && v < 20; v++) for (const t of l) { const n = t.lm ? t.lm.k - ((S.lmv || {})[t.key] || 0) : t.links.length; if (cola.length < 40 && (v === 0 || n > v)) cola.push(t); }
    if (!cola.length) { toast("No hay sitios de esto ahora mismo"); return go("country", slug); }
    beginSession({ mode: "practice", queue: cola.map((t) => ({ type: "practice", key: t.key, q: "mapa" })), pool: [slug], catId: CATS.some((c) => c.id === tema.icon) ? tema.icon : "mezcla", countries: [slug], tema: { slug, tema: { ...tema, modos: ["sitios"] } }, goal: Math.min(POR_RONDA, cola.length), label: `${countryName(slug)}: ${enMinuscula(tema.nombre)}` });
  } finally { starting = false; }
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
    queue.push(...shuffle(elegidas.filter((t) => (t.lm ? t.lm.k : t.links.length) > 1)).slice(0, 5).map((t) => ({ type: "practice", key: t.key, q: "mapa" })));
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
    const [ok, z0] = await Promise.all([mapaListo(), countryMap(slug), cargaCodigos(), cargaLaminas(), cargaPropios(slug)]), pr = propio(slug, tema), z = conZona(z0, pr);
    // Para los teléfonos, ciudades: hay más tiendas y más carteles
    const malos = S.sinCalle || {}, ciu = pr?.s ? pr.s.filter(([a, o]) => !malos[a + "," + o]) : tema.id === "codigos" || ["tel", "postal", "placa"].includes(pr?.estilo) || tema.id === "st:codigos-zona" ? ((await cargaCiudades())[paisMapa(slug)] || []).filter(([a, o]) => !malos[a + "," + o]) : [];
    const todos = ciu.length >= 8 ? ciu : (await pueblosDe(slug)).map(([a, o]) => [a, o]), con = pr && !pr.r && !pr.s ? new Set(pr.c.flatMap(([, r]) => r)) : null;
    // Si en esa región no hay ninguna fila de la chuleta, no hay nada que deducir: fuera
    const sitios = con ? todos.filter((x) => con.has(regionAt(z, ...toMap(z, x[0], x[1])))) : todos;
    if (currentTab !== tab) return;
    if (!ok || !z || !sitios.length) { toast("No se pudo cargar el mapa. Prueba en un rato"); return go("country", slug); }
    session = { mode: "calle", queue: [], retryQueue: [], done: 0 };
    document.body.classList.add("in-session");
    if (!nav.s) hist("pushState", { s: 1, tab: currentTab, d: nav.d + 1, prev: nav.tab, pp: nav.prev, arg: nav.arg });
    starting = false;
    const LZ = LAMINAS?.[paisMapa(slug)]?.zonas || {}, conZonas = !pr && tema.id !== "codigos" && tema.id !== "regiones" && recortes(slug, tema.id.slice(3)).length;
    preguntaCalle({ slug, tema, z, pr, regs: regiones(z), sitios: shuffle([...sitios]).sort((a, b) => yaVisto({ a: b[0], o: b[1] }) - yaVisto({ a: a[0], o: a[1] })), cerca: Math.min(25, kmBetween([Math.min(...sitios.map((x) => x[0])), Math.min(...sitios.map((x) => x[1]))], [Math.max(...sitios.map((x) => x[0])), Math.max(...sitios.map((x) => x[1]))]) / 40), hechas: 0, bien: 0, zonas: conZonas ? LZ : {} });
  } finally { starting = false; }
}
// Las regiones que cuentan como la misma: la zona entera si la pista va por zonas, o las que comparten prefijo
function mismaZona(t, i, k) {
  // De los temas propios, la seña más concreta que tiene esa región; con nombres de pueblos, la del pueblo que ha salido
  // Con teléfonos, postales y matrículas vale cualquier región que comparta seña: no se puede afinar más con lo que se ve
  if (t.pr && ["tel", "postal", "placa"].includes(t.pr.estilo)) return [...new Set([i, ...t.pr.c.filter(([, r]) => r.includes(i)).flatMap(([, r]) => r)])];
  if (t.pr) { const l = t.pr.id === "finales" ? t.pr.c[k]?.[1] : t.pr.r || t.pr.estilo === "escrito" ? [] : t.pr.c.filter(([, r]) => r.includes(i)).sort((a, b) => a[1].length - b[1].length)[0]?.[1]; return [...new Set([i, ...(l || [])])]; }
  if (t.tema.id === "codigos") { const c = CODIGOS[paisMapa(t.slug)].c.filter(([, r]) => r.includes(i)); return [...new Set([i, ...c.flatMap(([, r]) => r)])]; }
  const n = t.z.r[i][0], g = Object.values(t.zonas).find((l) => l.includes(n));
  return g ? g.map((q) => t.z.r.findIndex(([r]) => r === q)).filter((q) => q >= 0) : [i];
}
function preguntaCalle(t) {
  if (t.hechas >= EN_CALLE) return finCalle(t);
  let x, i = -1;
  while (t.sitios.length && i < 0) { x = t.sitios.pop(); i = regionAt(t.z, ...toMap(t.z, x[0], x[1])); if (i >= 0 && !t.z.r[i][0]) i = -1; }
  if (i < 0) return finCalle(t);
  const lugar = { a: x[0], o: x[1], h: Math.floor(Math.random() * 360), c: 1, link: x[0] + "," + x[1], k: codigo(t.slug) }; estrena(lugar);
  const s = session, id = t.tema.id.replace(/^st:/, "");
  pantallaMapa({
    media: svHTML(lugar), slug: t.slug, alSalir: () => salTema(),
    hud: `<div class="dato"><span>Sitio</span><b>${t.hechas + 1}/${EN_CALLE}</b></div><div class="dato ancho"><span>Busca</span><b>${esc(t.pr?.busca || BUSCA[id] || t.tema.nombre.toLowerCase())}</b></div>`,
    listo: (caja, hecho) => {
      botonNegro(caja, lugar, () => { if (hecho() || session !== s) return false; setTimeout(() => preguntaCalle(t), 0); });
    },
    conMapa: (m, caja) => { preparaMapa(m, t); ponVistas(caja, m, t.slug); }, aros: enTema(t),
    alMarcar: (p, caja, m) => {
      const buenas = mismaZona(t, i, x[3]), km = kmBetween(p, [x[0], x[1]]), a = m.latLngToContainerPoint(p), b0 = m.latLngToContainerPoint([x[0], x[1]]);
      const ok = acierta(m, t, p, buenas)[0] || km <= t.cerca || Math.hypot(a.x - b0.x, a.y - b0.y) <= 16;
      buenas.forEach((r) => L.polygon(t.regs[r].aros, { interactive: false, color: "#1fae78", weight: r === i ? 3 : 1, fillColor: "#1fae78", fillOpacity: r === i ? .4 : .2 }).addTo(m));
      t.hechas++; if (ok) t.bien++; session.done++; apuntaDia(); suena(ok ? "bien" : "mal");
      const zona = Object.entries(t.zonas).find(([, l]) => l.includes(t.z.r[i][0])), cod = CODIGOS?.[paisMapa(t.slug)], pre = id === "codigos" && cod ? juntaCodigos(cod.t, cod.c.filter(([, r]) => r.includes(i)).map(([n]) => n)) : [];
      const senas = !t.pr || t.pr.r ? [] : t.pr.s ? [t.pr.c[x[3]]?.[0]].filter(Boolean) : t.pr.c.filter(([, r]) => r.includes(i)).map(([e]) => e);
      const piezas = !t.pr && id !== "codigos" && id !== "regiones" ? recortes(t.slug, id).flatMap(([img, l]) => l.r.filter((q) => q.slice(4).some((n) => n === t.z.r[i][0] || (t.zonas[n] || []).includes(t.z.r[i][0]))).map((q) => recorteHTML(img, l, q, 120))) : [];
      const lam = !t.pr && id !== "codigos" && id !== "regiones" ? laminasDe(t.slug, id) : [];
      $("#back").innerHTML = `<div class="panelj"><div class="verdict ${ok ? "good" : "bad"}">${ok ? "✓ ¡Bien!" : "✗ No era ahí"}</div>
        <p class="grande">Estabas en <b>${esc([x[2], t.z.r[i][0]].filter((q, k, l) => q && l.indexOf(q) === k).join(", "))}</b>${zona ? ` (${esc(zona[0])})` : ""}, a ${kmTexto(km)} de tu marca.</p>
        ${pre.length ? `<p>Allí los teléfonos empiezan por <b>${esc(pre.slice(0, 6).join(", "))}${pre.length > 6 ? "…" : ""}</b></p>` : ""}
        ${t.pr?.r ? `<p>${esc(t.pr.c[i][2])}.</p>` : ""}
        ${senas.length ? `<p>${t.pr.id === "finales" ? "La seña era" : t.pr.estilo === "escrito" ? "En las señales pone" : "Ahí se ve"} <b>${esc(senas.slice(0, 8).join(", "))}${senas.length > 8 ? "…" : ""}</b></p>` : ""}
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
  $("#otra").onclick = () => empezarCalle(t.slug, t.tema); $("#chu").onclick = () => abreTema(t.slug, t.tema); $("#home").onclick = () => (nav.tab === "mapas" ? go("mapas", nav.arg) : go("country", t.slug));
}
