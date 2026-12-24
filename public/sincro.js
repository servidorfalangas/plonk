"use strict";
/* El mismo progreso en varios aparatos. Cada uno sigue guardando en local; si están unidos, se baja lo del otro, se combina y se sube.
   Se combina a tres bandas: con lo último en lo que los dos estaban de acuerdo (base) se sabe qué ha cambiado cada uno, y así ninguno pisa al otro. */

const SINCRO_KEY = "plonk_sincro_v1"; // { clave, rev, t }
let SIN = null; try { SIN = JSON.parse(localStorage.getItem(SINCRO_KEY)); if (!SIN || !/^[0-9a-f]{32}$/.test(SIN.clave)) SIN = null; } catch {}
let sinT = 0, sinVa = null, sinMal = false;
const DE_AQUI = ["theme", "fsz", "sound", "mapaTam", "mapaFijo"]; // esto va por aparato
const guardaSin = () => { try { SIN ? localStorage.setItem(SINCRO_KEY, JSON.stringify(SIN)) : localStorage.removeItem(SINCRO_KEY); } catch {} };

const esObj = (x) => !!x && typeof x === "object" && !Array.isArray(x);
function igual(a, b) {
  if (a === b) return true;
  if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((x, i) => igual(x, b[i]));
  if (!esObj(a) || !esObj(b)) return false;
  const k = Object.keys(a); return k.length === Object.keys(b).length && k.every((x) => x in b && igual(a[x], b[x]));
}
// b: la base (undefined si no la hay); l: lo de aquí; r: lo del otro
function combina(b, l, r, via = []) {
  if (igual(l, r)) return l;
  if (b !== undefined && igual(l, b)) return r;
  if (b !== undefined && igual(r, b)) return l;
  if (l === undefined || r === undefined) return l === undefined ? r : l; // uno lo ha borrado y el otro lo ha cambiado: se queda
  const de = via[0];
  if (de === "cards" && via.length === 2) return (r.reps || 0) > (l.reps || 0) || ((r.reps || 0) === (l.reps || 0) && r.due > l.due) ? r : l;
  if (esObj(l) && esObj(r)) {
    const o = {}; for (const k of new Set([...Object.keys(r), ...Object.keys(l)])) { const v = combina(esObj(b) ? b[k] : undefined, l[k], r[k], [...via, k]); if (v !== undefined) o[k] = v; }
    return o;
  }
  if (Array.isArray(l) && Array.isArray(r)) {
    if (de === "calle") return l.map((x, i) => combina(b?.[i], x, r[i], ["calle", "", ""]));
    if (de === "unlocked") return [...new Set([...r, ...l])];
    if (de === "history") return [...new Map([...r, ...l].map((x) => [JSON.stringify(x), x])).values()].sort((x, y) => (x.d < y.d ? -1 : x.d > y.d ? 1 : 0)).slice(-200);
    return b === undefined ? r : l;
  }
  if (typeof l === "number" && typeof r === "number") {
    if (["records", "curso"].includes(de)) return Math.max(l, r);
    if (["lmv", "calle", "confusion", "temas", "lios"].includes(de)) return typeof b === "number" ? l + r - b : Math.max(l, r); // lo de uno más lo del otro
  }
  return b === undefined ? r : l;
}
function combinaTodo(b, l, r) {
  const { vistos: vl = [], ...sl } = l, { vistos: vr = [], ...sr } = r, { vistos, ...sb } = b || {}, o = combina(b ? sb : undefined, sl, sr);
  // Las pistas nuevas de hoy: si uno se quedó en ayer, vale lo del otro
  if (l.day !== r.day) { const m = l.day > r.day ? l : r; o.day = m.day; o.newToday = m.newToday; }
  else if (l.newToday !== r.newToday) o.newToday = b && b.day === l.day ? Math.max(l.newToday, r.newToday, l.newToday + r.newToday - b.newToday) : Math.max(l.newToday, r.newToday);
  const ya = new Set(vl), otros = vr.filter((x) => !ya.has(x));
  o.vistos = otros.length ? [...otros, ...vl].slice(-MAX_VISTOS) : vl; return o;
}
const igualTodo = (a, b) => { const { vistos: x = [], ...p } = a, { vistos: y = [], ...q } = b; if (x.length !== y.length || !igual(p, q)) return false; const s = new Set(y); return x.every((k) => s.has(k)); };
function fotoS() {
  const { _b, ...s } = JSON.parse(JSON.stringify(S)); for (const k of DE_AQUI) delete s.settings[k];
  s.vistos = [...vistos()].slice(-MAX_VISTOS); return s;
}
function guardaS() { try { localStorage.setItem(STORE_KEY, JSON.stringify(S)); } catch {} }
function aplicaS(d) {
  const { vistos: v, ...s } = JSON.parse(JSON.stringify(d)); s.settings = s.settings || {};
  for (const k of DE_AQUI) if (S.settings[k] !== undefined) s.settings[k] = S.settings[k];
  S = Object.assign(defaultState(), s, { _b: S._b }); S.settings = Object.assign(defaultState().settings, s.settings); VISTOS = new Set(v || []); guardaVistos(); guardaS();
}
const pasaPor = async (b, T) => new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new T("gzip"))).arrayBuffer());
const aprieta = (d) => pasaPor(JSON.stringify(d), CompressionStream), abreGz = async (b) => JSON.parse(new TextDecoder().decode(await pasaPor(b, DecompressionStream)));
const pideSin = (metodo, rev, body) => pide("/api/progreso", 20000, { method: metodo, cache: "no-store", body, keepalive: !!body && body.length < 60000, headers: { "x-clave": SIN.clave, ...(rev ? { "x-rev": encodeURIComponent(rev) } : {}) } });

// Devuelve true si se ha puesto al día. Con una partida o una práctica a medias no se toca nada de aquí: se espera a que acabe
function sincroniza() {
  if (!SIN || !navigator.onLine) return Promise.resolve(false);
  clearTimeout(sinT); sinT = 0;
  return (sinVa = sinVa || (async () => {
    let cambia = false; const clave = SIN.clave, mia = () => SIN && SIN.clave === clave;
    try {
      for (let v = 0; v < 4; v++) {
        const g = await dataGet("sincro"), base = g && g.clave === clave && g.rev === SIN.rev && S._b === SIN.rev ? g : null;
        const q = await pideSin("GET", base?.rev); if (!mia()) return false;
        if (![200, 204, 404].includes(q.status)) throw new Error("servidor " + q.status);
        const otro = q.status === 204 ? base.d : q.status === 200 ? await abreGz(await q.arrayBuffer()) : null; let rev = q.status === 204 ? base.rev : q.status === 200 ? decodeURIComponent(q.headers.get("x-rev") || "") : "";
        if (!mia()) return false;
        if (q.status === 200 && (session || starting)) { apuntaCambio(); return false; }
        const yo = fotoS(), junto = otro && q.status === 200 ? combinaTodo(base?.d, yo, otro) : yo;
        if (!igualTodo(junto, yo)) { aplicaS(junto); cambia = true; }
        if (!otro || !igualTodo(junto, otro)) {
          const r = await pideSin("PUT", rev, await aprieta(junto)); if (!mia()) return false;
          if (r.status === 412) continue; // el otro acaba de subir algo: otra vuelta
          if (r.status !== 204) throw new Error("servidor " + r.status);
          rev = decodeURIComponent(r.headers.get("x-rev") || "");
        }
        await dataSet("sincro", { clave, rev, d: junto }); if (!mia()) return false;
        SIN.rev = S._b = rev; SIN.t = Date.now(); guardaSin(); guardaS(); sinMal = false; return true;
      }
      apuntaCambio(); return false;
    } catch { sinMal = true; return false; }
    finally { sinVa = null; if (cambia) repinta(); else pintaSin(); }
  })());
}
function repinta() {
  if (session || starting || document.querySelector(".final, .lightbox")) return;
  const y = scrollY; if (currentTab === "home") renderHome().then(() => scrollTo(0, y)); else if (currentTab === "practice") renderPractice(), scrollTo(0, y); else pintaSin();
}
function apuntaCambio() { if (SIN && !sinT) sinT = setTimeout(() => { sinT = 0; sincroniza(); }, session ? 25000 : 4000); }
document.addEventListener("visibilitychange", () => { if (document.hidden ? sinT : SIN && Date.now() - (SIN.t || 0) > 15000) sincroniza(); });
window.addEventListener("online", () => sincroniza());

/* ---------------- Ajustes ---------------- */
let sinCodigo = null;
function sinHTML() {
  if (!SIN) return `<p class="small muted">Lleva el mismo progreso en los dos: récords, cursos, repaso y los sitios que ya has visto. Saca un código en el que más hayas usado y escríbelo en el otro.</p>
    <button class="btn ghost small" id="sincrea">Sacar un código</button>
    <form class="uneme" id="sinune"><input id="sincod" aria-label="Código del otro aparato" placeholder="Código del otro" maxlength="8" autocomplete="off" autocapitalize="characters" spellcheck="false"><button class="btn ghost small">Unir</button></form>`;
  const m = SIN.t ? Math.round((Date.now() - SIN.t) / 60000) : null, hace = m === null ? "Todavía no se ha guardado nada." : m < 1 ? "Al día ahora mismo." : m < 60 ? `Al día hace ${m} min.` : m < 1440 ? `Al día hace ${Math.round(m / 60)} h.` : `Al día hace ${Math.round(m / 1440)} días.`;
  return `${sinCodigo && sinCodigo.hasta > Date.now() ? `<div class="codigo"><b>${sinCodigo.c.slice(0, 3)} ${sinCodigo.c.slice(3)}</b><span>Escríbelo en el otro aparato, en Ajustes. Vale diez minutos y una sola vez.</span></div>` : ""}
    <p class="small muted">Tu progreso se comparte. ${hace}${sinMal ? " Ahora no se puede conectar; se pondrá al día solo." : ""}${LM ? "" : " El archivo de mapas no se comparte: cárgalo también aquí."}</p>
    <div class="row"><button class="btn ghost small" id="sincrea">Unir otro aparato</button><button class="btn ghost small" id="sinfuera">Dejar de compartir</button></div>`;
}
function pintaSin() { const c = $("#sinc"); if (!c || c.contains(document.activeElement) && document.activeElement.id === "sincod") return; c.innerHTML = sinHTML(); ataSin(); }
const pideEnlace = (cuerpo, clave) => pide("/api/enlace", 15000, { method: "POST", cache: "no-store", headers: { "content-type": "application/json", ...(clave ? { "x-clave": clave } : {}) }, body: JSON.stringify(cuerpo) });
function ataSin() {
  if ($("#sincrea")) $("#sincrea").onclick = async (e) => {
    if (!navigator.onLine) return toast("Para esto hace falta internet"); e.target.disabled = true; const nueva = !SIN;
    if (nueva) { SIN = { clave: [...crypto.getRandomValues(new Uint8Array(16))].map((x) => x.toString(16).padStart(2, "0")).join("") }; guardaSin(); }
    try {
      if (!(await sincroniza())) throw 0;
      const r = await pideEnlace({}, SIN.clave); if (!r.ok) throw 0; sinCodigo = { c: (await r.json()).codigo, hasta: Date.now() + 10 * 60000 };
    } catch { if (nueva) { SIN = null; guardaSin(); } toast("No se pudo sacar el código. Prueba en un rato"); }
    pintaSin();
  };
  if ($("#sinune")) $("#sinune").onsubmit = async (e) => {
    e.preventDefault(); const codigo = $("#sincod").value.toUpperCase().replace(/[^A-Z0-9]/g, ""); if (codigo.length !== 6) return toast("El código son seis letras o números");
    if (!navigator.onLine) return toast("Para esto hace falta internet"); const b = $("#sinune button"); b.disabled = true;
    try {
      const r = await pideEnlace({ codigo }); if (r.status === 404) { b.disabled = false; return toast("Ese código no vale o ha caducado. Saca otro"); } if (!r.ok) throw 0;
      SIN = { clave: (await r.json()).clave }; delete S._b; guardaSin(); document.activeElement?.blur();
      toast((await sincroniza()) ? "Unidos: ya tienes el mismo progreso" : "Unidos. El progreso llegará en cuanto haya conexión");
    } catch { b.disabled = false; return toast("No se pudo unir. Prueba en un rato"); }
    pintaSin();
  };
  if ($("#sinfuera")) $("#sinfuera").onclick = () => { if (!confirm("¿Dejar de compartir? Cada aparato se queda con lo que tiene y sigue por su cuenta.")) return; SIN = null; sinCodigo = null; delete S._b; guardaSin(); guardaS(); pintaSin(); };
}
