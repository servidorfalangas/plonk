"use strict";
/* Diferenciar países: eliges de dos a cinco y ves, tipo a tipo, qué tiene cada uno que no tengan los otros.
   Dos modos: «Lo que los separa» (solo esas pistas, las que valen en todo el país) y «Todo mezclado».
   Y el mapita: después de cada respuesta, el sitio exacto en el mapa. */
const MAX_DIF = 5, DIF_MODOS = { clave: ["Lo que los separa", "Solo las pistas que sirven para saber cuál es: matrículas, líneas, postes, señales…"], todo: ["Todo mezclado", "Cualquier pista de cada país, también paisajes, casas y rarezas."] };
const modoDif = () => (DIF_MODOS[S.settings.modoDif] ? S.settings.modoDif : "clave");
const TIPOS_DIF = new Set(["lineas", "matriculas", "postes", "bolardos", "senales", "stop", "chevrons", "peatones", "escudos", "guardarrailes", "idioma", "infraestructura", "rutas"]);
const paisesY = (l) => (l.length < 2 ? l.map(countryName).join("") : l.slice(0, -1).map(countryName).join(", ") + (/^h?i(?![aeou])/i.test(countryName(l.at(-1))) ? " e " : " y ") + countryName(l.at(-1)));
// «Malaysia» y «Malaysian»: así los nombra la guía
const nombraA = (x) => { const t = (BY_SLUG[x]?.title || "-").replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); return new RegExp(`(?<![A-Za-z])${t.length > 5 ? t.slice(0, -1) : t}`, "i"); };
const FRASES = (t) => textoDe({ text: t.text.map((l) => l + " .") }).split(/(?<=[.!?])\s+/);
// Si la guía dice que el otro la tiene igual, no sirve para separarlos. «También es negra, pero con tres partes» sí
const laComparte = (t, x) => iguales(t).includes(x) || FRASES(t).some((f) => nombraA(x).test(f) && /\b(also|similar\w*|same|too|as well|identical|shared?)\b/i.test(f) && !/\b(but|however|unlike|whereas|while|although|only|never|not|differ\w*)\b/i.test(f));
const loSepara = (t, x) => FRASES(t).some((f) => nombraA(x).test(f)) && !laComparte(t, x);
const UNICA = /\bunique\b|\bexclusive\b|\bonly (country|place|one|[A-Z])|\bthe only\b|\bunlike\b|as opposed to/;

// Las pistas de un país que lo separan de los otros elegidos, de más a menos útil
function clavesDe(slug, otros, tope = 8) {
  const curso = DATA[slug] ? cursoDe(slug).filter((l) => l.nivel === 1 && !l.prueba).flatMap((l) => l.tips) : [], huella = (t) => ({ w: palabrasClave(textoDe(t), slug), n: palabrasClave(t.lm ? t.lm.n || "" : "", slug), tipo: t.cats[0] || "otras" });
  const dentro = curso.map(huella), mapas = tipsLM(slug).filter((t) => t.img && dificultad(t) === 1 && sirvePais(t) && TIPOS_DIF.has(t.cats[0]) && t.lm.i !== "b" && !esDeZona(t, slug)).filter((t) => { const h = huella(t); if (dentro.some((x) => esLoMismo(h, x))) return false; dentro.push(h); return true; });
  const l = [...curso, ...mapas].filter((t) => t.img && !delCoche(t) && !otros.some((x) => laComparte(t, x))).map((t, i) => {
    const cita = otros.some((x) => loSepara(t, x)), unica = UNICA.test(textoDe(t)), tipo = TIPOS_DIF.has(t.cats[0]);
    return [t, (PESO_TIPO[t.cats[0]] || 2.5) + (cita ? 4 : 0) + (unica ? 2 : 0) + (tipo ? 1.5 : 0) + (t.links.length || t.lm ? 1 : 0) - i / 30, cita || unica || tipo];
  }).filter((x) => x[2]).sort((a, b) => b[1] - a[1]);
  const por = {}, out = [];
  for (const [t, n] of l) { const c = t.cats[0] || "otras"; if (out.length >= tope || (por[c] || 0) >= 2) continue; por[c] = (por[c] || 0) + 1; out.push({ ...t, nota: n }); }
  return out;
}
const clavesTodas = (slugs) => Object.fromEntries(slugs.map((x) => [x, clavesDe(x, slugs.filter((y) => y !== x), slugs.length > 3 ? 6 : 8)]));
// Tipo a tipo: primero los que tienen todos, que son los que se comparan de verdad
function filasDif(claves) {
  const m = new Map(), s = Object.keys(claves);
  for (const x of s) for (const t of claves[x]) { const c = t.cats[0] || "otras"; if (!m.has(c)) m.set(c, {}); (m.get(c)[x] = m.get(c)[x] || []).push(t); }
  const nota = (r) => Object.keys(r).length * 10 + Math.max(...Object.values(r).flat().map((t) => t.nota));
  return [...m].map(([c, r]) => ({ c, r })).sort((a, b) => nota(b.r) - nota(a.r));
}
// Los países, por turnos y con el mismo número de preguntas: que no se acierte diciendo siempre el que más pistas tiene
function colaDif(slugs, claves) {
  const l = slugs.map((x) => antesNuevas(claves[x].filter((t) => conCalle(t)))); if (l.some((x) => !x.length)) return [];
  const out = [], veces = (t) => (t.lm ? t.lm.k : t.links.filter((u) => RES[u] !== false).length + (parejaLM(t)?.lm.k || 0));
  for (let i = 0; out.length < 28 && i < 40; i++) {
    const ronda = l.map((x) => { const v = Math.floor(i / x.length), t = x[i % x.length]; return v < Math.min(4, veces(t)) ? { type: "practice", key: t.key, q: "pais", among: slugs, dif: true, ...(v ? { segunda: true } : {}) } : null; });
    if (ronda.every(Boolean)) out.push(...shuffle(ronda)); else if (i > Math.max(...l.map((x) => x.length)) * 4) break;
  }
  for (let i = 0; i < out.length; i += slugs.length * 2) out.splice(i, slugs.length * 2, ...shuffle(out.slice(i, i + slugs.length * 2)));
  return out;
}

/* ---- La pantalla ---- */
async function cargaDif(slugs) {
  for (const x of slugs) if (!(await loadCountryLocal(x))) try { await loadCountry(x); } catch {}
  return slugs.every((x) => DATA[x] || tipsLM(x).length);
}
async function renderDif(arg) {
  const slugs = String(arg || "").split("+").filter((x) => BY_SLUG[x]).slice(0, MAX_DIF); if (slugs.length < 2) return go("pick");
  const marco = (dentro) => `<div class="topbar"><button class="x" id="b" aria-label="Volver">←</button><b>${slugs.map((x) => flag(x)).join(" ")} Diferenciar</b></div>${dentro}`;
  app.innerHTML = marco(`<div class="loading">Preparando…</div>`); $("#b").onclick = goBack;
  const ok = await cargaDif(slugs); if (currentTab !== "dif" || nav.arg !== arg) return;
  if (!ok) { app.querySelector(".loading").textContent = navigator.onLine ? "No se pudieron cargar los países. Prueba en un rato." : "Sin conexión: alguno de estos países aún no está en este aparato."; return; }
  const claves = clavesTodas(slugs), filas = filasDif(claves);
  const carta = (t) => `<div class="clue" data-zoom>${imgHTML(t.img)}</div><div class="cmptext">${tipTextHTML(t)}</div>`;
  const pinta = () => {
    const modo = modoDif();
    app.innerHTML = marco(`<h1>${esc(paisesY(slugs))}</h1>
      <div class="seg dos" role="group" aria-label="Qué pistas">${Object.entries(DIF_MODOS).map(([k, [n]]) => `<button data-modo="${k}" class="${k === modo ? "on" : ""}" aria-pressed="${k === modo}">${n}</button>`).join("")}</div>
      <p class="small muted">${DIF_MODOS[modo][1]}</p>
      ${modo === "clave" ? filas.map(({ c, r }) => { const cat = CATS.find((z) => z.id === c); return `<h2 class="dtipo">${cat ? cat.icon + " " + esc(cat.name) : "Otras pistas"}</h2><div class="dfila n${slugs.length}">${slugs.map((x) => `<div class="dcarta ${r[x] ? "" : "nada"}"><b class="dpais">${flag(x)} ${esc(countryName(x))}</b>${(r[x] || []).map((t) => carta(t)).join("") || `<p class="small muted">Nada que lo delate aquí.</p>`}</div>`).join("")}</div>`; }).join("") || `<p>No hay pistas que los separen. Prueba con «Todo mezclado».</p>`
        : `<div class="lista">${slugs.length === 2 ? filaHTML('id="cara"', "dif", "Ver todas sus pistas, cara a cara", "Por tipos, con foto") : ""}</div>`}
      <div class="sticky row"><button class="btn" id="go">Practicar</button></div>`);
    $("#b").onclick = goBack; app.querySelectorAll("[data-modo]").forEach((b) => (b.onclick = () => { S.settings.modoDif = b.dataset.modo; save(); pinta(); }));
    if ($("#cara")) $("#cara").onclick = () => openCompare(...slugs);
    app.querySelectorAll(".cmptext").forEach((x) => (x.onclick = (e) => { if (!e.target.closest(".linkbtn")) x.classList.toggle("open"); }));
    $("#go").onclick = () => startCountryPractice(slugs); fillTranslations(app);
  };
  pinta();
}
// Al responder: qué tienen los otros en ese mismo tipo de pista. Primero el que has marcado por error
function enCambioHTML(item, tip, chosen) {
  if (!item.dif || !item.among) return "";
  const otros = item.among.filter((x) => x !== tip.slug).sort((a, b) => (b === chosen) - (a === chosen)), claves = clavesTodas(item.among);
  const l = otros.map((x) => [x, claves[x].find((t) => t.cats[0] === tip.cats[0])]).filter(([, t]) => t).slice(0, 2);
  return l.length ? `<div class="encambio"><h3>En cambio</h3>${l.map(([x, t]) => `<div class="fila2"><div class="clue small-clue" data-zoom>${imgHTML(t.img)}</div><div><b>${flag(x)} ${esc(countryName(x))}</b><div class="cmptext open">${tipTextHTML(t)}</div></div></div>`).join("")}</div>` : "";
}

/* ---- El mapita ---- */
let mapaR = null, mapitaN = 0;
function quitaMapita() { mapitaN++; if (mapaR) { try { mapaR.stop(); mapaR.off(); mapaR.remove(); } catch {} mapaR = null; } }
const tieneSitio = (r) => !!r && Number.isFinite(+r.a) && Number.isFinite(+r.o) && !!(+r.a || +r.o);
const mapitaHTML = (r, slug, lugar = "") => `<button class="mapita" id="mapita" aria-label="Ver el sitio en el mapa grande"><span class="lienzo"></span><span class="lugar"><b>${flag(slug)} ${lugar ? esc(lugar) + ", " : ""}${esc(countryName(slug))}</b>${tieneSitio(r) ? `<i class="pin"></i>` : ""}</span><span class="amplia">${ic("agranda")}</span></button>`;
function pintaSitio(m, r, slug) {
  const aros = GEO[codigo(slug)]; if (aros) L.polygon(aros, { interactive: false, color: "#1fae78", weight: 2, fillColor: "#1fae78", fillOpacity: .16 }).addTo(m);
  encuadra(m, slug); if (!tieneSitio(r)) return;
  const p = L.latLng(+r.a, +r.o); L.marker(p, { icon: chincheta("real"), interactive: false }).addTo(m);
  if (!m.getBounds().pad(-.08).contains(p)) m.fitBounds(m.getBounds().extend(p), { padding: [24, 24], animate: false }); // una isla lejana del dibujo principal
}
async function ponMapita(r, slug, pinta = pintaSitio) {
  const b = $("#mapita"); if (!b) return; quitaMapita(); const n = mapitaN;
  if (!(await mapaListo()) || n !== mapitaN || !b.isConnected) { if (b.isConnected && n === mapitaN) b.remove(); return; }
  const m = (mapaR = creaMapa(b.querySelector(".lienzo"), slug, { dragging: false, touchZoom: false, scrollWheelZoom: false, doubleClickZoom: false, boxZoom: false, keyboard: false, attributionControl: false }));
  m.invalidateSize(); pinta(m, r, slug);
  b.onclick = () => mapaGrande(r, slug, pinta);
  const z = tieneSitio(r) && (await countryMap(slug).catch(() => null)); if (!z || !b.isConnected || n !== mapitaN) return;
  const i = regionAt(z, ...toMap(z, +r.a, +r.o)), reg = i >= 0 && z.r[i][0]; if (reg) { b.dataset.region = reg; b.querySelector(".lugar b").innerHTML = `${flag(slug)} ${esc(reg)}, ${esc(countryName(slug))}`; }
}
function mapaGrande(r, slug, pinta = pintaSitio) {
  const box = document.createElement("div"); box.className = "lightbox mapagrande"; const reg = $("#mapita")?.dataset.region;
  box.innerHTML = `<div class="lienzo"></div><div class="lupa"><button aria-label="Acercar" data-z="1">+</button><button aria-label="Alejar" data-z="-1">−</button></div><b class="rotulo">${flag(slug)} ${reg ? esc(reg) + ", " : ""}${esc(countryName(slug))}</b><button class="btn" id="vuelve">Volver</button>`;
  document.body.appendChild(box); const m = creaMapa(box.querySelector(".lienzo"), slug); m.invalidateSize(); pinta(m, r, slug, true);
  box.querySelectorAll("[data-z]").forEach((b) => (b.onclick = () => { const z = m.getZoom() + +b.dataset.z; tieneSitio(r) && b.dataset.z > 0 ? m.setView([+r.a, +r.o], z) : m.setZoom(z); }));
  const fuera = new MutationObserver(() => { if (!box.isConnected) { fuera.disconnect(); try { m.remove(); } catch {} } }); fuera.observe(document.body, { childList: true });
  box.querySelector("#vuelve").onclick = () => box.remove();
}

/* ---- Un prefijo en la calle, con lista ---- */
function preguntaZonaLista(item, tip, m, spots, sitio) {
  const reg = regionAt(m, ...toMap(m, sitio.lat, sitio.lng)), nombre = (i) => m.r[i]?.[0]; if (reg < 0 || !nombre(reg)) return false;
  const suyas = new Set([reg, ...zonasDe(tip, m, spots).top]), regs = regiones(m), c = centro(regs[reg].aros);
  const otras = m.r.map((_, i) => i).filter((i) => !suyas.has(i) && nombre(i) && nombre(i) !== nombre(reg)).map((i) => [i, kmBetween(c, centro(regs[i].aros))]).sort((a, b) => a[1] - b[1]).map(([i]) => i); if (otras.length < 2) return false;
  const cerca = shuffle(otras.slice(0, 5)).slice(0, 2), opts = shuffle([reg, ...cerca, ...shuffle(otras.filter((i) => !cerca.includes(i))).slice(0, 1)]);
  cierraFinal(); lastLink[tip.key] = sitio.link; estrena(sitio.r);
  app.innerHTML = `<div class="cardscreen">${topbar()}<div class="kind">¿De qué zona es el teléfono?<button class="linkbtn" id="almapa">Marcarlo en el mapa</button></div>
    <div class="media">${svHTML(sitio.r)}</div><div class="opts">${opts.map((i) => `<button class="opt" data-i="${i}"><span class="n">${esc(nombre(i))}</span></button>`).join("")}</div></div><div id="back"></div>`;
  document.body.classList.add("fija"); bindQuit(); let hecho = false; const s = session; botonNegro(app.querySelector(".media"), sitio.r, () => (hecho || !session ? false : otroSitio(item)));
  $("#almapa").onclick = () => cambiaModo(false, () => { document.body.classList.remove("fija"); preguntaZona(item, tip, m, spots, "", sitio); });
  app.querySelectorAll(".opt").forEach((b) => (b.onclick = () => {
    if (hecho || session !== s) return; hecho = true; const i = +b.dataset.i, ok = i === reg;
    answer(item, tip, sitio.r, null, { lista: true, correct: ok, title: ok ? "✓ ¡Bien!" : "✗ No es de ahí", sub: `Es de ${esc(nombre(reg))}` });
    app.querySelectorAll(".opt").forEach((o) => { if (+o.dataset.i === reg) o.classList.add("good"); else if (o === b) o.classList.add("bad"); });
  }));
  return true;
}
