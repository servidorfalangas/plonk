"use strict";
/* El diario: cada respuesta, lo que tardas y con qué te lías, para saber qué falla en los cursos.
   Se queda en este aparato; solo sale si guardas el archivo desde Ajustes. Cada línea: [segundos, qué, ...] */
const DIARIO_KEY = "plonk_diario_v1", MAX_DIARIO = 5000;
let DIARIO = null, guardaDT = 0, desdeP = 0, ocultoP = false;
function diario() {
  if (!DIARIO) { try { DIARIO = JSON.parse(localStorage.getItem(DIARIO_KEY)) || []; } catch {} if (!Array.isArray(DIARIO)) DIARIO = []; }
  return DIARIO;
}
const guardaDiario = () => { clearTimeout(guardaDT); guardaDT = 0; if (DIARIO) try { localStorage.setItem(DIARIO_KEY, JSON.stringify(DIARIO)); } catch {} };
function apunta(que, ...x) {
  try { const d = diario(); d.push([Math.round(Date.now() / 1000), que, ...x]); if (d.length > MAX_DIARIO) d.splice(0, d.length - MAX_DIARIO); if (!guardaDT) guardaDT = setTimeout(guardaDiario, 1500); } catch {}
}
// Cuánto llevas con lo que hay en pantalla. Si has salido de la app entre medias, no vale
const empiezaP = () => { desdeP = performance.now(); ocultoP = document.hidden; };
const tardaP = () => (desdeP && !ocultoP ? Math.min(600, Math.round((performance.now() - desdeP) / 100) / 10) : null);
document.addEventListener("visibilitychange", () => { if (document.hidden) { ocultoP = true; guardaDiario(); } });
addEventListener("pagehide", guardaDiario);
// Los fallos de la app también, sin repetir
const YA_ERROR = new Set(), apuntaError = (m) => { m = String(m || "").slice(0, 200); if (m && !YA_ERROR.has(m) && YA_ERROR.size < 20) { YA_ERROR.add(m); apunta("e", m); } };
addEventListener("error", (e) => e.message && apuntaError(e.message + " " + String(e.filename || "").split("/").pop() + ":" + e.lineno));
addEventListener("unhandledrejection", (e) => apuntaError(e.reason?.message || e.reason));

const deLeccion = () => (session?.leccion ? session.leccion.slug + " " + session.leccion.id : "");
const panoDe = (r) => (r ? r.p || (r.a || r.o ? (+r.a).toFixed(4) + "," + (+r.o).toFixed(4) : "") : "");
// p: pista, tipo de pregunta, modo, acierto, segundos, vuelta (1: repaso de fallos), con cuál la confundes, sitio, lección, días de intervalo del repaso, segundos leyendo la explicación
function apuntaRespuesta(item, tip, sitio, bien, otra) {
  const c = S.cards[item.key];
  apunta("p", tip.key, item.q || "pais", session.mode, bien ? 1 : 0, tardaP(), item.retry || session.inRetry ? 1 : 0, otra || "", panoDe(sitio), deLeccion(), item.type === "card" && c ? c.ivl : "", ""); empiezaP();
}
function apuntaLectura() { const u = diario().slice(-6).reverse().find((x) => x[1] === "p"); if (u && u[12] === "") { u[12] = tardaP() ?? ""; if (!guardaDT) guardaDT = setTimeout(guardaDiario, 1500); } }

/* ---- «Algo está mal» ---- */
const MALES = { nada: "No se ve la pista", otra: "Se ve otra cosa", sitio: "La respuesta está mal", texto: "El texto no se entiende" };
const malHTML = () => `<div class="malo"><button class="linkbtn muted" id="malo">Avisar de que algo está mal</button><div class="chips wrap" hidden>${Object.entries(MALES).map(([k, n]) => `<button class="chip" data-mal="${k}">${n}</button>`).join("")}</div></div>`;
function ataMal(tip, sitio) {
  const b = $("#malo"); if (!b) return; const l = b.nextElementSibling;
  b.onclick = () => { l.hidden = !l.hidden; l.scrollIntoView({ block: "nearest" }); };
  l.querySelectorAll("[data-mal]").forEach((x) => (x.onclick = () => {
    apunta("m", tip.key, x.dataset.mal, panoDe(sitio), deLeccion()); guardaDiario();
    if (["nada", "otra"].includes(x.dataset.mal) && sitio && (sitio.link || sitio.a)) enNegro(sitio); // esa calle no vuelve a salir
    l.parentElement.innerHTML = `<p class="small muted">Apuntado. Irá con tus datos, en Ajustes.</p>`;
  }));
}

/* ---- Guardar el archivo ---- */
function misDatos() {
  const { cards, introduced, learned, curso, confusion, lios, hidden, dias, records, history, unlocked, temas, lmv, sinCalle, settings } = S, { level, newPerDay, sinFichas, original, anteriores } = settings;
  return { plonk: 1, version: (document.querySelector('script[src*="?v="]')?.src.match(/v=(\d+)/) || [])[1], hecho: new Date().toISOString(), aparato: matchMedia("(pointer: coarse)").matches ? "móvil" : "ordenador", pantalla: [innerWidth, innerHeight], mapas: !!LM,
    diario: diario(), cards, introduced, learned: Object.keys(learned || {}), curso, confusion, lios, hidden, dias, records, history, unlocked, temas, lmv, sinCalle: Object.keys(sinCalle || {}).slice(-400), settings: { level, newPerDay, sinFichas, original, anteriores } };
}
async function guardaArchivo(name, texto) {
  const blob = new Blob([texto], { type: "application/json" });
  // En la app de iPhone no hay descargas normales: se usa el menú Compartir (Guardar en Archivos)
  if (IOS && navigator.canShare) {
    const file = new File([blob], name, { type: "application/json" });
    if (navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file] }); return true; } catch (e) { if (e.name === "AbortError") return false; } }
  }
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000); return true;
}
function datosHTML() {
  const n = diario().filter((x) => x[1] === "p").length, m = diario().filter((x) => x[1] === "m").length;
  return `<h2 id="s-datos">Datos para mejorar la app</h2><p class="small muted">Qué has contestado, cuánto tardas, con qué te lías y los avisos que has dado. No salen de este aparato hasta que guardas el archivo y lo mandas.</p>
    <p class="small">${n ? `${n} ${n === 1 ? "respuesta apuntada" : "respuestas apuntadas"}${m ? ` y ${m} ${m === 1 ? "aviso" : "avisos"}` : ""}.` : "Aún no hay respuestas apuntadas, pero lo que ya has aprendido también va."}</p>
    <button class="btn ghost small" id="datos">Guardar mis datos</button>`;
}
function ataDatos() { if ($("#datos")) $("#datos").onclick = async () => { guardaDiario(); if (await guardaArchivo(`plonk-datos-${today()}.json`, JSON.stringify(misDatos()))) toast("Guardado. Ya puedes mandarlo"); }; }
