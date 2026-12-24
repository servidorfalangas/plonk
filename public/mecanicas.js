"use strict";
/* Mecánicas: lo que no es de ningún país (qué cámara hizo la foto, qué coche, hacia dónde mira el sol…) y sirve en todos.
   Los datos salen de las pistas de la guía de Plonk It que se citan en cada ficha: de ellas vienen también las fotos y las calles. */

// Google rellena con suelo el centro de su coche: en la calle solo asoman la antena, la baca o un borde de color, y hay que mirar hacia abajo.
// Por eso estas pistas se practican aparte («Coche y cámara») y no caen en partidas ni en lo mezclado, donde nadie sabría qué buscar
const DEL_COCHE = /\bantennas?\b|roof ?-?racks?|snorkel|side[- ](view )?mirrors?|\b(google|street view) (car|truck|vehicle)s?\b|\b(black|white|blue|red|gr[ae]y|silver|navy|striped|solid|unique|rare|visible) (\w+ ){0,3}(cars?|trucks?|pickups?|buggy|jeep)\b|car colou?rs?|truck bed|follow(ing)? cars?|police cars?|escort|\bno car\b|car meta/i;
const NO_ES_COCHE = /trekker|\brifts?\b|smudge|glitch|\bblur\b.*camera|landscape|weather|season/i;
// En los mapas manda el nombre: «Kalmykia» o «Bashkortostan May sample» son sitios de esa zona, aunque el texto hable del coche
const NOMBRE_COCHE = /\b(cars?|racecars?|trucks?|pickups?|buggy|antennas?|snorkels?|racks?|tape|cloth|mirrors?)\b/i;
function delCoche(tip) {
  if (!tip || tip.cats?.[0] !== "coche") return false;
  if (tip.lm) { const n = tip.lm.n || ""; return NOMBRE_COCHE.test(n) && !NO_ES_COCHE.test(n) && !/cam\b/i.test(n); }
  const x = tip.text.filter((l) => !/^\W*note/i.test(l)).join(" "), uno = String(tip.text[0] || "");
  return DEL_COCHE.test(x) && !NO_ES_COCHE.test(uno) && !/(small|low|shit)-?cam/i.test(x);
}
// Lo que se ve sin que te digan dónde mirar
const seVeEnCalle = (tip) => !delCoche(tip);
// Con qué mirada se ve cada cosa del coche: la antena hay que acercarla; la baca está casi debajo; el coche que te sigue va detrás
function haciaElCoche(tip, r) {
  if (!r || r.c || !delCoche(tip) || Math.abs(r.t || 0) > 25) return r;
  const x = tip.lm ? tip.lm.n + " " + (tip.lm.t || []).join(" ") : varianteDe(tip, r.link) || tip.text.join(" ");
  if (/follow(ing)? cars?|police car|escort/i.test(tip.lm ? tip.lm.n : x)) return { ...r, h: ((r.h || 0) + 180) % 360, t: -5, z: 1.5 };
  return { ...r, ...(/roof ?-?rack|\btape\b|\bbars?\b|tent/i.test(x) ? { t: -50, z: 0 } : /antenna/i.test(x) && !/(no|without( an?)?) (visible )?antenna/i.test(x) ? { t: -32, z: 2 } : { t: -36, z: .6 }) };
}

// lm: nombre de la pista en el mapa «Camera Generations»; guia: pistas de la guía con su foto y sus calles
const MECANICAS = [
  { id: "gen", n: "Generaciones", d: "Google ha usado cuatro cámaras. Mira primero el cielo y luego la nitidez.", l: [
    { id: "g4", n: "Generación 4", que: "La más nítida y con los colores más vivos.", mira: ["Se leen carteles lejanos y las hojas de los árboles se distinguen.", "Verdes y azules fuertes.", "Cielo limpio, sin círculos raros."], donde: "Está por medio mundo. En Alemania es casi lo único que hay.", lm: "Generation 4", guia: ["south-africa/ulWW", "brazil/l5MR"] },
    { id: "g3", n: "Generación 3", que: "Se ve bien, pero más apagada que la 4.", mira: ["Es nítida, pero fría: cielo azul grisáceo y verdes sin brillo.", "Sin aro de colores arriba: si lo hay, es la 2.", "El suelo no ayuda: la 3 y la 4 se parecen ahí."], donde: "La más repartida. Bolivia, Botsuana y Esuatini solo tienen esta.", lm: "Generation 3", guia: ["bolivia/jgzQ", "botswana/w9ul"] },
    { id: "g2", n: "Generación 2", que: "Tiene un halo de colores raros en el cielo, justo encima.", mira: ["Mira arriba del todo: arcos rosas, verdes o violetas, como un aro.", "Colores cargados y calidad floja.", "El suelo a tus pies sale estirado en rayas."], donde: "Bastante en Canadá (campo y zonas remotas), Sudáfrica, Alaska y Hawái. La isla de Man, Jersey y Macao solo tienen esta. En el resto de EE. UU. es rara.", lm: "Generation 2", guia: ["canada/jkB6", "south-africa/bF5N", "macau/Rskk"] },
    { id: "g1", n: "Generación 1", que: "La primera y la peor: borrosa de verdad.", mira: ["Los árboles parecen pintados, sin detalle.", "Contraste muy duro, o todo gris y apagado."], donde: "Casi no queda. Algún trozo de EE. UU., Canadá y Nueva Zelanda.", lm: "Generation 1", guia: [] } ] },
  { id: "cam", n: "Cámaras distintas", d: "No son una generación más, pero delatan muchos países.", l: [
    { id: "small", n: "Smallcam", que: "Calidad de generación 4, pero la cámara va más baja.", mira: ["Los coches y las vallas te quedan más a tu altura.", "Un borrón redondo y grande debajo, con un piquito por delante."], donde: "Casi toda Europa occidental y del sur. En Sudamérica, solo Brasil, Perú, Uruguay y Argentina. En Albania, Montenegro, Macedonia del Norte y la India, toda la generación 4 es así.", guia: ["brazil/bnN1", "albania/i4Ky", "spain/ejSh"] },
    { id: "low", n: "Lowcam", que: "La cámara baja a propósito: el suelo ocupa más.", mira: ["La carretera parece más ancha.", "Todo se ve desde más abajo.", "Un borrón mucho más grande a tus pies."], donde: "Suiza y Liechtenstein, siempre. También Japón y la generación 4 de Sri Lanka, y Alemania pegada a Suiza.", lm: "Lowcam", guia: ["switzerland/srYV", "japan/T1C7", "sri-lanka/QMG3"] },
    { id: "mala", n: "Cámara mala («shitcam»)", que: "Poca calidad y colores marrones o desteñidos, aunque la calle sea reciente.", mira: ["Se parece a la generación 2, pero sin halo en el cielo.", "El cielo tira a violeta y se quema hacia el sol."], donde: "La mayor parte de la India y las carreteras de Nepal. En África continental, solo Nigeria; en Oriente Medio, solo Líbano. También Camboya, Sri Lanka, Vietnam, Bangladés, Ecuador, Finlandia, España, Madeira y Santo Tomé.", lm: "Shitcam", guia: ["india/DXqu", "nigeria/6QNl", "nepal/djZd"] },
    { id: "pie", n: "Trekker", que: "La cámara va en la mochila de una persona, no en un coche.", mira: ["Estás en un sendero, una plaza o una playa, no en la calzada.", "A veces se ve la cabeza, el gorro o la sombra de quien la lleva."], donde: "Parques, islas y cascos antiguos de todas partes. Bielorrusia solo tiene uno, en el centro de Minsk, y Líbano está casi todo hecho así.", guia: ["belarus/Jq87", "lebanon/6bXU", "andorra/PGfc"] } ] },
  { id: "coche", n: "El coche de Google", d: "Mira hacia abajo. Google tapa el centro del coche con suelo, así que solo asoman la antena, la baca o un borde de color.", l: [
    { id: "larga", n: "Antena larga", donde: "Australia, Islandia, Rusia e Israel. La de Gibraltar lleva la punta plateada.", guia: ["australia/jYdQ", "russia/zl6d", "iceland/bPcD", "gibraltar/4qh7"] },
    { id: "espiral", n: "Antena corta con espiral", donde: "Brasil, México, Ecuador y Colombia. Con coche negro, solo Colombia.", guia: ["brazil/y0J7", "ecuador/HsDH", "mexico/SUto", "colombia/rkhV"] },
    { id: "cinta", n: "Antena con un trocito de cinta", donde: "Chequia, Eslovaquia, Hungría y Bulgaria.", guia: ["czechia/IhlL", "slovakia/5j6v", "hungary/jEV4", "bulgaria/yVXY"] },
    { id: "sin", n: "Coche sin antena", donde: "Blanco: Bolivia, Chile, Botsuana, Lesoto y Esuatini. En la generación 3 de Turquía y Macedonia del Norte tampoco la lleva nunca.", guia: ["bolivia/jgzQ", "chile/cQZV", "botswana/w9ul", "turkey/eWbd"] },
    { id: "baca", n: "Baca a la vista", donde: "Ghana, con cinta negra en la esquina. Senegal, Curazao, Guatemala, Reunión, las Feroe y los Emiratos.", guia: ["ghana/3ug2", "senegal/8e0Q", "guatemala/gZYw", "curacao/Nchv"] },
    { id: "snorkel", n: "Snorkel", donde: "El tubo que sobresale por delante: Kenia y Mongolia, y algún coche raro de Australia.", guia: ["kenya/pP7Q", "mongolia/qUOB"] },
    { id: "escolta", n: "Te sigue otro coche", donde: "La policía en Nigeria y un coche de escolta en Túnez. Gira la cámara hacia atrás.", guia: ["nigeria/yfEi", "tunisia/LVo2"] } ] },
  { id: "fallos", n: "Fallos de la foto", d: "Errores de la cámara que solo salen en unos pocos sitios.", l: [
    { id: "rift", n: "Cielo cortado («rifts»)", que: "Líneas donde las fotos no casan bien, sobre todo en el cielo.", mira: ["Mira arriba: nubes partidas o franjas de otro tono."], donde: "Montenegro, Albania, Senegal y los Emiratos.", guia: ["montenegro/gh0p", "albania/iM5P", "senegal/8e0Q", "united-arab-emirates/28Pr"] },
    { id: "mancha", n: "Mancha en la lente", que: "Una zona borrosa que no se mueve aunque avances.", mira: ["Compara el mismo punto de la imagen en dos calles seguidas."], donde: "En Amapá (Brasil), delante a la derecha. En la Ruta 4 de Bolivia, cuadrada y delante a la izquierda.", guia: ["brazil/6VbT", "bolivia/DNvg"] } ] },
  { id: "orienta", n: "Orientarte", d: "Lo primero que hay que mirar en cualquier ronda.", l: [
    { id: "sol", n: "El sol te dice el hemisferio", dibujo: "sol", que: "A mediodía, el sol está al sur en el hemisferio norte y al norte en el hemisferio sur.", mira: ["Busca el sol, o mira hacia dónde caen las sombras: señalan al lado contrario.", "Compáralo con la brújula: la punta roja es el norte.", "Cerca del ecuador, o a primera o última hora, no te fíes."], donde: "Sol al norte: el sur de Brasil, Argentina, Chile y Uruguay, el sur de África, Australia y Nueva Zelanda.", guia: [] },
    { id: "lado", n: "Por qué lado se conduce", dibujo: "lado", que: "Si es por la izquierda, te quedas con menos de la mitad del mundo.", mira: ["Mira por qué carril vienen los coches de frente.", "Si no hay coches: las señales, en el lado por el que se circula."], donde: "Por la izquierda: Reino Unido, Irlanda, Malta y Chipre; Sudáfrica y sus vecinos, Kenia, Uganda y Tanzania; India, Sri Lanka, Bangladés, Nepal, Bután y Pakistán; Tailandia, Malasia, Singapur, Indonesia, Japón y Hong Kong; Australia y Nueva Zelanda.", guia: [] } ] },
];
const MEC = Object.fromEntries(MECANICAS.flatMap((g) => g.l.map((x) => [x.id, { ...x, g }])));
const DIBUJOS = {
  sol: `<svg viewBox="0 0 640 250" role="img" aria-label="En el norte, el sol al sur; en el sur, al norte"><g fill="none" stroke="var(--line)" stroke-width="2"><path d="M20 190h280M340 190h280"/></g>${[[160, "Hemisferio norte", "Sol al SUR", 240, 100], [480, "Hemisferio sur", "Sol al NORTE", 400, 560]].map(([x, a, b, s, h]) => `<circle cx="${s}" cy="62" r="24" fill="#ffcf0d"/><path d="M${x} 190v-74" stroke="var(--text)" stroke-width="9" stroke-linecap="round"/><path d="M${x} 190L${h} 206" stroke="var(--muted)" stroke-width="9" stroke-linecap="round"/><g fill="var(--text)" font-family="Overpass, sans-serif" text-anchor="middle"><text x="${x}" y="24" font-size="17" font-weight="700">${a}</text><text x="${x}" y="240" font-size="17" font-weight="700">${b}</text></g><g fill="var(--muted)" font-family="Overpass, sans-serif" font-size="15"><text x="${x - 136}" y="184">N</text><text x="${x + 122}" y="184">S</text></g>`).join("")}</svg>`,
  lado: `<svg viewBox="0 0 640 230" role="img" aria-label="Por la derecha y por la izquierda">${[[160, "Por la derecha", 1], [480, "Por la izquierda", -1]].map(([x, a, s]) => `<path d="M${x - 34} 36h68l66 154h-200z" fill="var(--card2)"/><path d="M${x} 44v20M${x} 80v26M${x} 124v32M${x} 172v16" stroke="var(--text)" stroke-width="4"/><g transform="translate(${x + s * 44} 146)"><rect x="-22" y="-20" width="44" height="36" rx="7" fill="#ffcf0d"/><path d="M0 8v-18M-7 -4L0 -11l7 7" stroke="#1d2022" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g><g transform="translate(${x - s * 25} 88)"><rect x="-13" y="-12" width="26" height="22" rx="5" fill="var(--muted)"/><path d="M0 -6v11M-4 1L0 5l4 -4" stroke="var(--bg)" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g><text x="${x}" y="218" text-anchor="middle" fill="var(--text)" font-family="Overpass, sans-serif" font-size="17" font-weight="700">${a}</text>`).join("")}</svg>`,
};

/* ---- La página ---- */
async function tipsMec(x) {
  const out = []; for (const k of x.guia || []) { const s = k.split("/")[0]; if (!BY_SLUG[s]) continue; if (!DATA[s]) try { await loadCountry(s); } catch { continue; } const t = findTip(k); if (t) out.push(t); }
  return out;
}
function renderMecanicas(salta) {
  app.innerHTML = `<div class="topbar"><button class="x" id="b" aria-label="Volver">←</button><b>Mecánicas</b></div>
    <h1>Lo que sirve en todos los países</h1>
    <p class="small muted">Qué cámara hizo la foto, hacia dónde está el sol, por qué lado van los coches. Con esto descartas medio mapa antes de buscar un cartel.</p>
    <div class="dosbtn"><button class="btn" id="mquiz">Practicar: ¿qué cámara es?</button></div>
    <nav class="saltos">${MECANICAS.map((g) => `<button data-s="${g.id}">${g.n}</button>`).join("")}</nav>
    ${MECANICAS.map((g) => `<section id="s-${g.id}" class="mgrupo"><h2>${g.n}</h2><p class="small muted">${g.d}</p><div class="mfichas">${g.l.map((x) => `<article class="mec" data-m="${x.id}">
      ${x.dibujo ? `<div class="dibujo">${DIBUJOS[x.dibujo]}</div>` : `<div class="mfotos"></div>`}
      <h3>${x.n}</h3>${x.que ? `<p>${x.que}</p>` : ""}
      ${x.mira ? `<ul>${x.mira.map((q) => `<li>${q}</li>`).join("")}</ul>` : ""}
      <p class="donde"><b>Dónde:</b> ${x.donde}</p>
      ${x.lm || x.guia.length ? `<button class="btn dos small" data-ver="${x.id}">Ver una calle así</button><div class="msv"></div>` : ""}</article>`).join("")}</div></section>`).join("")}
    <p class="small muted" style="margin-top:36px">Datos y fotos de las guías de Plonk It (CC BY-NC-SA 4.0).</p>`;
  $("#b").onclick = goBack; $("#mquiz").onclick = quizCamaras;
  app.querySelectorAll(".saltos [data-s]").forEach((b) => (b.onclick = () => $("#s-" + b.dataset.s).scrollIntoView({ behavior: "smooth" })));
  app.querySelectorAll("[data-ver]").forEach((b) => (b.onclick = () => verMec(MEC[b.dataset.ver], b)));
  // Las fotos se piden al acercarse: son de una treintena de países
  const pon = async (el) => {
    const x = MEC[el.dataset.m], c = el.querySelector(".mfotos"); if (!c) return; const l = (await tipsMec(x)).filter((t) => t.img && !t.graf); if (!c.isConnected) return;
    c.innerHTML = l.slice(0, 4).map((t) => `<figure data-zoom>${imgHTML(t.img)}<figcaption>${flag(t.slug)} ${esc(countryName(t.slug))}</figcaption></figure>`).join(""); if (!l.length) c.remove();
  };
  const o = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { o.unobserve(e.target); pon(e.target); } }), { rootMargin: "500px 0px" }); app.querySelectorAll(".mec").forEach((e) => o.observe(e));
  if (typeof salta === "string") $("#s-" + salta)?.scrollIntoView();
}
// Todas las calles que se tienen de una cámara: las de tu mapa «Camera Generations» y las de la guía
async function callesMec(x) {
  const out = [];
  if (LM && x.lm) for (const c of COUNTRIES) { await cargaMetas(c.slug); for (const t of LMT[c.slug] || []) if (t.lm.n === x.lm && /camera generations/i.test(LM.autores?.[t.lm.a]?.[0] || "")) out.push(...(await sitiosLM(t)).map((r) => ({ ...r, slug: c.slug, m: x.id }))); }
  for (const t of await tipsMec(x)) { const v = t.links.filter((l) => !CASA[x.id] || !varianteDe(t, l) || CASA[x.id].test(varianteDe(t, l))); for (const l of v.slice(0, 2)) out.push({ link: l, guia: 1, slug: t.slug, m: x.id, coche: delCoche(t) ? t.key : 0 }); }
  return out;
}
// Una pista con varios coches enlaza a todos: aquí solo valen los de lo que se está contando
const CASA = { espiral: /stubby|antenna/i, sin: /no antenna|without/i, larga: /long|antenna/i };
async function calleMec(r) { let q = r; if (r.guia) { q = await resolveLink(r.link); if (!q) return null; q = { ...q, link: r.link, slug: r.slug }; } if (!(await estaViva(q.p))) return null; return r.coche ? haciaElCoche(findTip(r.coche), q) : q; }
const CALLES_MEC = {};
async function verMec(x, b) {
  const caja = b.nextElementSibling; b.disabled = true; b.textContent = "Buscando…";
  const l = (CALLES_MEC[x.id] = CALLES_MEC[x.id] || shuffle(await callesMec(x))); let r = null;
  for (let i = 0; i < 4 && !r && l.length; i++) { const q = l.shift(); l.push(q); r = await calleMec(q); }
  if (!b.isConnected) return; b.disabled = false; b.textContent = r ? "Otra calle así" : "Ahora no se puede: prueba en un rato"; if (r) caja.innerHTML = svHTML(r) + `<p class="small muted">${flag(r.slug)} ${esc(countryName(r.slug))}</p>`;
}

/* ---- ¿Qué cámara es? ---- */
async function quizCamaras() {
  if (starting) return; if (!navigator.onLine) return toast("Para esto hace falta internet"); starting = true; const tab = currentTab;
  try {
    loadingScreen("Buscando calles…"); const TIPOS = ["g4", "g3", "g2", "g1", "low", "mala", "small"], por = {};
    for (const id of TIPOS) por[id] = shuffle([...(CALLES_MEC[id] = CALLES_MEC[id] || await callesMec(MEC[id]))]);
    if (currentTab !== tab) return;
    // Por turnos, para que salgan todas; de la primera hay muy pocas
    const cola = []; for (let i = 0; i < 4; i++) for (const id of shuffle([...TIPOS])) if (por[id][i] && (id !== "g1" || !i)) cola.push(por[id][i]);
    if (!cola.length) { toast("No hay calles para esto ahora mismo"); return go("mecanicas"); }
    session = { mode: "tema", queue: [], retryQueue: [], done: 0 }; document.body.classList.add("in-session");
    if (!nav.s) hist("pushState", { s: 1, tab: currentTab, d: nav.d + 1, prev: nav.tab, pp: nav.prev, arg: nav.arg });
    starting = false; preguntaCamara({ cola: cola.slice(0, 15), total: Math.min(15, cola.length), hechas: 0, bien: 0, ids: TIPOS });
  } catch { toast("No se pudo cargar. Prueba en un rato"); go("mecanicas"); } finally { starting = false; }
}
async function preguntaCamara(t) {
  const s = session, q = t.cola.shift(); if (!q) return finCamara(t);
  const r = await calleMec(q); if (session !== s) return; if (!r) { t.total--; return preguntaCamara(t); }
  // Las que más se confunden con la buena, siempre entre las opciones
  const DUDA = { g4: ["g3", "small", "low"], g3: ["g4", "g2", "mala"], g2: ["mala", "g3", "g1"], g1: ["g2", "mala", "g3"], low: ["g4", "small", "g3"], small: ["low", "g4", "g3"], mala: ["g2", "g3", "g4"] }[q.m];
  const opts = t.ids.filter((id) => id === q.m || DUDA.includes(id));
  quitaMapita(); app.innerHTML = `<div class="cardscreen"><div class="topbar"><button class="x" id="quit" aria-label="Salir">✕</button><div class="progress"><i style="width:${(t.hechas / t.total) * 100}%"></i></div><span class="small muted">${t.hechas + 1}/${t.total}</span></div>
    <div class="kind">¿Qué cámara es?<span class="hint">Mira el cielo, los colores y a qué altura estás</span></div>
    <div class="media">${svHTML(r)}</div><div class="opts">${opts.map((id) => `<button class="opt" data-o="${id}"><span class="n">${MEC[id].n}</span></button>`).join("")}</div><div id="back"></div></div>`;
  document.body.classList.add("fija"); $("#quit").onclick = () => salTema();
  botonNegro(app.querySelector(".media"), { ...r, lm: r.lm || 1 }, () => { t.total--; preguntaCamara(t); });
  app.querySelectorAll(".opt").forEach((b) => (b.onclick = () => {
    const ok = b.dataset.o === q.m, x = MEC[q.m], y = MEC[b.dataset.o]; t.hechas++; if (ok) t.bien++; session.done++; suena(ok ? "bien" : "mal");
    app.querySelectorAll(".opt").forEach((o) => { o.disabled = true; if (o.dataset.o === q.m) o.classList.add("good"); else if (o === b) o.classList.add("bad"); });
    const cosas = (z) => `<h3>${z.n}</h3><p>${z.que}</p><ul>${z.mira.map((m) => `<li>${m}</li>`).join("")}</ul>`;
    $("#back").innerHTML = `<div class="sheet ${ok ? "good" : "bad"}"><div class="grab"></div><div class="sheet-head"><div class="verdict ${ok ? "good" : "bad"}">${ok ? "✓ ¡Bien!" : `✗ Era ${x.n[0].toLowerCase() + x.n.slice(1)}`}<br><span class="small muted">${flag(r.slug)} ${esc(countryName(r.slug))}</span></div><button class="btn" id="next">Siguiente</button></div>
      <div class="sheet-body mec">${mapitaHTML(r, r.slug)}${ok ? "" : `<p class="small muted">Vuelve a mirar la calle y compara:</p>`}${cosas(x)}${ok ? "" : cosas(y)}<p class="donde"><b>Dónde:</b> ${x.donde}</p></div></div>`;
    document.body.classList.add("answered", "explica"); ponMapita(r, r.slug); $("#next").onclick = () => { if (session !== s) return; document.body.classList.remove("answered", "explica"); preguntaCamara(t); };
  }));
}
function finCamara(t) {
  session = null; document.body.classList.remove("in-session", "answered", "explica", "fija"); apuntaDia(); document.body.dataset.tab = "final"; suena("fin");
  app.innerHTML = `<div class="final"><div class="marcador"><span>¿Qué cámara es?</span><b>${t.bien}</b><span>de ${t.hechas} calles</span></div><div class="row"><button class="btn" id="otra">Otra vez</button><button class="btn ghost" id="home">Volver</button></div></div>`;
  window.scrollTo(0, 0); $("#otra").onclick = () => { go("mecanicas"); quizCamaras(); }; $("#home").onclick = () => go("mecanicas");
}
