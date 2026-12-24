// Pruebas de la app en tamaño móvil, con el servidor de mentira.
//   node dev/pruebas.mjs [carpeta para las capturas]
// Necesita Playwright con Chromium (npm i -g playwright && npx playwright install chromium).
import { gzipSync } from "node:zlib";
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { crearServidor } from "./servidor.mjs";
const { chromium, devices } = createRequire(import.meta.url)("playwright");

const FOTOS = process.argv[2];
if (FOTOS) mkdirSync(FOTOS, { recursive: true });
let fallos = 0;
const ok = (cond, que, extra = "") => { if (!cond) fallos++; console.log(`${cond ? "  ✓" : "  ✗ FALLA:"} ${que}${extra !== "" ? ` (${extra})` : ""}`); };

/* --- Coherencia de versiones: sw.js debe guardar justo los archivos que pide index.html --- */
const leer = (f) => readFile(new URL("../public/" + f, import.meta.url), "utf8");
const [html, sw, manifest] = await Promise.all(["index.html", "sw.js", "manifest.webmanifest"].map(leer));
console.log("Archivos");
for (const f of [...html.matchAll(/(?:src|href)="(\/[^"]+\?v=\d+)"/g)].map((m) => m[1])) ok(sw.includes(`"${f}"`), `sw.js guarda ${f}`);
const man = JSON.parse(manifest);
ok(man.icons.some((i) => i.purpose === "maskable"), "el manifest tiene icono adaptable");

const PIN_OK = "03ac674216f3e15c761ee1a5e255f067953623c8b388b4459e13f978d7c846f4";
const srv = crearServidor();
await new Promise((r) => srv.listen(0, r));
const URL0 = "http://localhost:" + srv.address().port;
const nav = await chromium.launch();

const MOVILES = {
  android: { ...devices["Pixel 7"], margenes: { top: 28, bottom: 16 } },
  iphone: { ...devices["iPhone 14"], margenes: { top: 47, bottom: 34 } },
  "iphone-se": { ...devices["iPhone SE"], margenes: { top: 20, bottom: 0 } },
  estrecho: { ...devices["Pixel 7"], viewport: { width: 320, height: 640 }, margenes: { top: 24, bottom: 0 } },
};
async function abrir(nombre, { pin = true, estado, tema = "dark", mapa = false } = {}) {
  // Casi todas las pruebas contestan con 4 botones; las del mapa piden mapa: true
  estado = { v: 1, curso: {}, ...estado, settings: { newPerDay: mapa ? 0 : 10, sinFichas: true, ...(estado || {}).settings } }; // las fichas de «fácil» se prueban aparte
  if (!mapa) estado = { v: 1, curso: {}, ...estado, settings: { newPerDay: 10, ...(estado || {}).settings, resp: "opciones" } };
  const { margenes, defaultBrowserType, ...disp } = MOVILES[nombre];
  const ctx = await nav.newContext({ ...disp, locale: "es-ES", colorScheme: tema });
  await ctx.route(/openfreemap/, (r) => r.abort()); // sin vías: tiene que tirar de los ejemplos de la guía
  await ctx.route(/tile\.openstreetmap/, (r) => r.abort()); // sin teselas: tiene que servir igual con los países dibujados
  await ctx.route(/^https:\/\/[^/]*(google|gstatic)/, (r) => {
    const u = r.request().url(); if (u.includes("/thumbnail")) return r.fulfill({ headers: { "access-control-allow-origin": "*" }, contentType: "image/jpeg", body: Buffer.alloc(5000) });
    if (u.includes("translate_a/single")) {
      const l = new URL(u).searchParams.get("q").split("\n");
      return r.fulfill({ json: [l.map((x, i) => ["(es) " + x + (i < l.length - 1 ? "\n" : "")])] });
    }
    return r.fulfill({ contentType: "text/html", body: "<body style='margin:0;background:#7a9'><h2 style='padding-top:90px;text-align:center'>Street View</h2>" });
  });
  await ctx.addInitScript(([p, e]) => {
    if (p) localStorage.setItem("plonk_pin_ok", p);
    if (e && !localStorage.getItem("plonk_state_v1")) localStorage.setItem("plonk_state_v1", JSON.stringify(e));
  }, [pin && PIN_OK, estado]);
  const p = await ctx.newPage();
  p.errores = [];
  p.on("pageerror", (e) => p.errores.push(e.message));
  p.on("dialog", (d) => d.accept());
  const cdp = await ctx.newCDPSession(p);
  await cdp.send("Emulation.setSafeAreaInsetsOverride", { insets: margenes }).catch(() => console.log("  (este Chromium no simula los bordes)"));
  p.cdp = cdp; p.ctx = ctx; p.nombre = nombre;
  await p.goto(URL0);
  return p;
}
const foto = (p, n) => FOTOS && p.waitForTimeout(350).then(() => p.screenshot({ path: `${FOTOS}/${p.nombre}-${n}.png` }));
const inicio = (p) => p.waitForSelector("#jugar", { timeout: 30000 });
const desborda = (p) => p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
const pestana = (p) => p.evaluate(() => currentTab);
async function hastaTarjeta(p) {
  for (let i = 0; i < 30; i++) {
    await p.waitForSelector("#ok, .opt");
    if (await p.$(".opt")) return p.waitForSelector(".opt:enabled");
    await p.click("#ok:enabled");
    await p.waitForTimeout(60);
  }
}
async function responder(p) {
  await p.click(".opt:enabled");
  await p.waitForSelector("#next");
}

for (const n of Object.keys(MOVILES)) {
  console.log("Pantallas en " + n);
  const p = await abrir(n);
  await inicio(p); await foto(p, "1-inicio");
  ok((await desborda(p)) <= 0, "Inicio no se desplaza de lado");
  for (const [t, sel] of [["practice", ".ficha"], ["countries", "#cq"], ["settings", "#npd"]]) {
    await p.click(`#tabs [data-tab=${t}]`); await p.waitForSelector(sel); await foto(p, "2-" + t);
    ok((await desborda(p)) <= 0, t + " no se desplaza de lado");
  }
  const chicos = await p.evaluate(() => [...document.querySelectorAll("button, select, summary, label.set")].filter((b) => b.offsetParent && b.getBoundingClientRect().height < 40).map((b) => b.id || b.textContent.trim().slice(0, 20)));
  ok(!chicos.length, "todos los botones miden al menos 40 px de alto", chicos.join(", "));
  await p.click("#tabs [data-tab=countries]"); await p.waitForSelector(".citem");
  await p.click('.citem[data-slug="spain"]'); await p.waitForSelector(".gsec"); await p.click(".gsec summary"); await foto(p, "3-guia");
  ok((await desborda(p)) <= 0, "la guía no se desplaza de lado");
  await p.click("[data-zoom] img"); await p.click(".lbimg img"); await foto(p, "4-foto-ampliada");
  ok(await p.evaluate(() => { const e = document.querySelector(".lbimg"); return e.scrollWidth > e.clientWidth * 1.5; }), "tocar la foto la acerca");
  await p.goBack(); ok(!(await p.$(".lightbox")) && (await pestana(p)) === "country", "«atrás» cierra la foto y sigue en la guía");
  await p.click("#tabs [data-tab=home]"); await inicio(p);
  await p.click("#start"); await p.waitForSelector("#ok:enabled"); await foto(p, "5-pista-nueva");
  await hastaTarjeta(p); await foto(p, "6-tarjeta");
  const m = await p.evaluate(() => { const o = [...document.querySelectorAll(".opt")].at(-1).getBoundingClientRect(), media = document.querySelector(".media").getBoundingClientRect(); return { fin: o.bottom, alto: innerHeight, scroll: document.documentElement.scrollHeight - innerHeight, media: media.height }; });
  ok(m.fin <= m.alto && m.scroll <= 0, "la tarjeta cabe entera sin desplazarse", `foto ${Math.round(m.media)} px`);
  await responder(p); await foto(p, "7-respuesta");
  if (await p.$(".sheet.collapsed")) { await p.click("#why"); await foto(p, "8-explicacion"); }
  ok(await p.evaluate(() => { const b = document.querySelector("#next").getBoundingClientRect(); return b.height >= 48 && b.bottom < innerHeight; }), "«Siguiente» es grande y se ve");
  ok(!p.errores.length, "sin errores de JavaScript", p.errores.join("; "));
  await p.ctx.close();
}

console.log("Tema claro y letra grande");
{
  const p = await abrir("iphone", { tema: "light", estado: { v: 1, unlocked: ["spain", "japan"], cards: {}, introduced: {}, settings: { fsz: "l" } } });
  await inicio(p); await foto(p, "9-claro-inicio"); ok((await desborda(p)) <= 0, "no se desplaza de lado");
  await p.click("#tabs [data-tab=settings]"); await p.waitForSelector("#npd"); await foto(p, "9-claro-ajustes"); ok((await desborda(p)) <= 0, "Ajustes no se desplaza de lado");
  await p.ctx.close();
}

console.log("Botón «atrás»");
{
  const p = await abrir("android"); await inicio(p);
  const largo = await p.evaluate(() => history.length);
  for (const t of ["practice", "countries", "settings", "countries"]) { await p.click(`#tabs [data-tab=${t}]`); await p.waitForTimeout(150); }
  await p.waitForSelector("#cq");
  await p.evaluate(() => scrollTo(0, 1500)); await p.waitForTimeout(100);
  const y = await p.evaluate(() => scrollY);
  await p.evaluate(() => [...document.querySelectorAll(".citem")].find((b) => b.getBoundingClientRect().top > 100).click()); await p.waitForSelector(".gsec");
  await p.goBack(); await p.waitForSelector("#cq"); await p.waitForTimeout(200);
  ok(Math.abs((await p.evaluate(() => scrollY)) - y) < 5, "al volver de un país, la lista sigue por donde iba");
  await p.goBack(); await p.waitForTimeout(200);
  ok((await pestana(p)) === "home" && (await p.evaluate(() => nav.d)) === 0, "otro «atrás» lleva a Inicio y el siguiente sale de la app", `entradas: ${largo} → ${await p.evaluate(() => history.length)}`);
  await p.click("#tabs [data-tab=practice]"); await p.waitForSelector("[data-c=mezcla]"); await p.click("[data-c=mezcla]");
  await p.waitForSelector(".opt:enabled", { timeout: 60000 }); await responder(p);
  await p.goBack(); await p.waitForSelector("#cont"); ok((await p.textContent("h1")).includes("pausa"), "«atrás» en mitad de la práctica la deja en pausa");
  await p.click("#cont"); await p.waitForSelector(".opt"); await p.click("#quit"); await p.waitForSelector("#home"); await p.click("#home"); await p.waitForTimeout(250);
  ok((await pestana(p)) === "practice" && (await p.evaluate(() => nav.d)) === 1, "al salir vuelve a Practicar", JSON.stringify(await p.evaluate(() => nav)));
  await p.goBack(); await p.waitForTimeout(200); ok((await pestana(p)) === "home", "y de ahí a Inicio");
  ok(!p.errores.length, "sin errores de JavaScript", p.errores.join("; "));
  await p.ctx.close();
}

console.log("Preguntas con sentido");
{
  const p = await abrir("android"); await inicio(p);
  const cola = () => p.evaluate(() => [session.current, ...session.queue].filter((q) => q && q.type !== "intro").map((q) => { const t = findTip(q.key.replace(/\|[pl]$/, "")); return { q: q.q, slug: t.slug, main: t.main, graf: t.graf, among: q.among }; }));
  const salir = async () => { await p.evaluate(() => { endSession(); go("practice"); }); await p.waitForSelector("#pickc"); };
  await p.click("#tabs [data-tab=practice]"); await p.waitForSelector("[data-c=postes]"); await p.click("[data-c=postes]");
  await p.waitForSelector(".opt:enabled", { timeout: 60000 });
  let c = await cola();
  ok(c.length > 5 && c.every((x) => x.q === "pais" && x.main && !x.graf), "por tipo: «¿qué país es?» nunca con mapas ni pistas de una región", `${c.length} pistas`);
  await salir();
  await p.evaluate(() => startCountryPractice(["japan"])); await p.waitForSelector("#abre, .opt:enabled, #ok", { timeout: 30000 });
  c = await cola();
  ok(!!(await p.$("#ok")) && (await p.textContent(".kind")).includes("solo se ve en una parte"), "un país: primero enseña la pista y luego la pregunta"); await foto(p, "10-aprende");
  const e = c.filter((x) => x.q === "esono"), si = e.filter((x) => x.slug === "japan").length;
  ok(c.every((x) => x.q === "mapa" || x.q === "esono"), "un país: nunca pregunta qué país es");
  ok(c.some((x) => x.q === "mapa") && c.filter((x) => x.q === "mapa").every((x) => x.slug === "japan" && !x.main && !x.graf), "un país: el mapa es para las pistas de sus regiones");
  ok(si > 0 && Math.abs(si - e.length / 2) <= 3, "un país: la mitad son de allí y la mitad no", `${si} de ${e.length}`);
  const ver = (q) => p.evaluate(async (q) => { cierraFinal(); const it = session.current?.q === q ? session.current : session.queue.splice(session.queue.findIndex((x) => x.q === q), 1)[0]; session.queue.unshift(it); document.body.classList.remove("answered"); await nextItem(); }, q);
  const tocar = async (lat, lng) => {
    const [x, y] = await p.evaluate(([a, o]) => { mapaJ.setView([a, o], mapaJ.getZoom(), { animate: false }); const q = mapaJ.latLngToContainerPoint([a, o]), r = mapaJ.getContainer().getBoundingClientRect(); return [q.x + r.x, q.y + r.y]; }, [lat, lng]);
    await p.touchscreen.tap(x, y); await p.waitForSelector("#aqui:enabled");
  };
  await ver("mapa"); await p.waitForSelector("#abre"); await p.waitForTimeout(300); await foto(p, "10-mapa");
  ok(await p.evaluate(() => !!document.querySelector(".juego .calle iframe") && !document.querySelector(".juego .calle img")), "el mapa enseña Street View, no la foto con la solución");
  ok(await p.evaluate(() => { const a = document.querySelector(".calle").getBoundingClientRect(), b = document.querySelector(".mapa").getBoundingClientRect(); return a.height >= innerHeight * .95 && b.width * b.height < a.width * a.height * .2; }), "Street View ocupa toda la pantalla y el mapa va pequeño encima");
  await p.click("#abre"); await p.waitForTimeout(400); await foto(p, "10-mapa-abierto");
  ok(await p.evaluate(() => document.querySelector("#aqui").disabled && document.querySelector(".mapa").getBoundingClientRect().height > innerHeight * .5), "al tocarlo se abre, y no deja confirmar sin marcar");
  const z = await p.evaluate(() => mapaJ.getZoom()); await p.click("#mas"); await p.waitForTimeout(400); ok((await p.evaluate(() => mapaJ.getZoom())) > z, "el mapa se acerca");
  await tocar(33.8, 133.2); await foto(p, "10-mapa-marcado"); await p.click("#aqui"); await p.waitForSelector("#next"); await p.waitForTimeout(900); await foto(p, "10-mapa-bien");
  ok((await p.textContent(".verdict")).includes("Bien"), "tocar donde es: acierto", (await p.textContent(".verdict")).trim());
  ok(await p.evaluate(() => { const c = document.querySelector(".chin.real:not(.otro)").getBoundingClientRect(), s = document.querySelector(".sheet").getBoundingClientRect(); return c.bottom < s.top + 8 && c.top > 0; }), "el sitio de verdad se ve por encima de la respuesta");
  await ver("mapa"); await p.waitForSelector("#abre"); await p.waitForTimeout(200);
  await p.click("#abre"); await p.waitForTimeout(400); await tocar(43.3, 142.8); await p.click("#aqui"); await p.waitForSelector("#next"); await foto(p, "10-mapa-mal");
  ok(await p.evaluate(() => /No era ahí/.test(document.querySelector(".verdict").textContent) && session.retryQueue.length === 1), "tocar en la otra punta: fallo, y vuelve al final", (await p.textContent(".verdict")).trim());
  ok(await p.evaluate(() => { const i = document.querySelector(".sheet .small-clue"), t = document.querySelector(".sheet .tiptext"); return !i ? !document.querySelector(".sheet img") : i.getBoundingClientRect().top < innerHeight - 60 && i.compareDocumentPosition(t) & 4; }), "al responder se ve la foto de la pista, antes que el texto");
  await ver("esono"); await p.waitForSelector(".opt:enabled"); await foto(p, "11-es-o-no");
  ok((await p.$$(".opt")).length === 2 && (await p.textContent(".kind")).includes("¿Esto es Japón?"), "«¿Esto es Japón?» con Sí y No");
  const esJ = await p.evaluate(() => findTip(session.current.key).slug === "japan");
  await p.click(`.opt[data-s=${esJ ? "no" : "si"}]`); await p.waitForSelector("#next"); await foto(p, "11-es-o-no-mal");
  ok((await p.textContent(".verdict")).includes(esJ ? "Sí que era" : "No, era"), "al fallar dice de dónde era", (await p.textContent(".verdict")).trim());
  await salir();
  await p.evaluate(() => startCountryPractice(["spain", "japan"])); await p.waitForSelector(".opt:enabled");
  c = await cola();
  ok((await p.$$(".opt")).length === 2 && c.every((x) => x.main && !x.graf && ["spain", "japan"].includes(x.slug)), "dos países: solo esos dos y dos botones"); await foto(p, "12-dos");
  await salir();
  await p.evaluate(() => startCountryPractice(["spain", "japan", "chile"])); await p.waitForSelector(".opt:enabled");
  ok((await p.$$(".opt")).length === 3, "tres países: solo esos tres");
  await salir();
  await p.evaluate(() => startCountryPractice(["spain"])); await p.waitForSelector("#abre, .opt:enabled, #ok");
  await ver("mapa"); await p.waitForSelector("#abre"); await foto(p, "13-espana");
  ok(await p.evaluate(() => { const m = MAPS.ES, [x, y] = toMap(m, 28.1, -15.4), [a, o] = fromMap(m, x, y); return x > 0 && y < m.h && Math.abs(a - 28.1) < .01 && Math.abs(o + 15.4) < .01 && m.r[regionAt(m, x, y)]?.[0] === "Las Palmas"; }), "Canarias, en su recuadro");
  await salir();
  await p.evaluate(() => startCountryPractice(["russia"])); await p.waitForSelector("#abre, .opt:enabled, #ok"); await ver("mapa"); await p.waitForSelector("#abre");
  ok(await p.evaluate(() => { const m = MAPS.RU, [x] = toMap(m, 66, -172); return x > 0 && x < m.w; }), "Rusia no se parte por la línea de fecha");
  await salir();
  await p.evaluate(() => startCountryPractice(["alaska"])); await p.waitForSelector(".opt:enabled", { timeout: 30000 });
  ok((await cola()).every((x) => x.q === "esono"), "sin mapa propio: solo «¿es o no es?»");
  await salir();
  ok(await p.evaluate(() => { S.cards["spain/mapa-1|p"] = { ...newCard(), due: 0 }; return !dueCards().some((k) => k.includes("mapa-1")) && !deckTips("spain").some((t) => t.graf); }), "el repaso diario tampoco pregunta por mapas");
  ok(!p.errores.length, "sin errores de JavaScript", p.errores.join("; "));
  await p.ctx.close();
}

console.log("Instalación, sin conexión y progreso");
{
  // Progreso como lo guardaba la versión anterior: tiene que seguir valiendo
  const hoy = Date.now();
  const viejo = { v: 1, unlocked: ["spain", "japan"], introduced: { "spain/id-0": "2026-11-20" }, confusion: {}, hidden: {}, day: "2026-11-20", newToday: 3,
    cards: { "spain/id-0|p": { s: "review", step: 2, ivl: 5, ease: 2.5, due: hoy - 1000, reps: 4, lapses: 0 }, "france/id-1|p": { s: "review", step: 2, ivl: 9, ease: 2.5, due: hoy + 9e8, reps: 6, lapses: 1 } },
    settings: { newPerDay: 5, level: "medio", original: false }, history: [] };
  const p = await abrir("android", { estado: viejo }); await inicio(p);
  ok(await p.evaluate(() => S.cards["spain/id-0|p"].ivl === 5 && S.settings.newPerDay === 5), "lee el progreso guardado por la versión anterior");
  const inst = await p.cdp.send("Page.getInstallabilityErrors");
  ok(!inst.installabilityErrors.length, "Chrome la considera instalable", inst.installabilityErrors.map((e) => e.errorId).join(", "));
  const mf = await p.cdp.send("Page.getAppManifest"); ok(!mf.errors.length, "manifest sin errores", mf.errors.map((e) => e.message).join(", "));
  await p.waitForFunction(() => navigator.serviceWorker.controller);
  // La preparación sin conexión va sola a los 6 s; aquí se lanza ya y se espera a que acabe
  await p.waitForTimeout(500); await p.evaluate(() => prepareOffline());
  const listo = await p.evaluate(() => offlineReady()); ok(listo.n === listo.total && listo.total > 0, "deja guardadas las fotos de las próximas tarjetas", `${listo.n}/${listo.total}`);
  await p.ctx.setOffline(true);
  await p.reload(); await inicio(p); ok(true, "abre sin conexión");
  await p.click("#start"); await p.waitForSelector("#ok, .opt"); let vistas = 0;
  for (let i = 0; i < 6; i++) {
    await p.waitForSelector("#ok, .opt");
    if (await p.$("#ok")) { await p.click("#ok:enabled"); } else {
      await p.waitForSelector(".opt:enabled");
      ok(await p.evaluate(() => { const i = document.querySelector(".media img"); return !!i && i.complete && i.naturalWidth > 0; }), "la tarjeta enseña su foto sin conexión"); vistas++;
      await responder(p); await p.click("#next:enabled");
    }
    await p.waitForTimeout(80);
  }
  await foto(p, "10-sin-conexion"); ok(vistas > 0, "se puede repasar sin conexión", vistas + " tarjetas");
  ok(await p.evaluate(() => !!JSON.parse(localStorage.getItem("plonk_state_v1")).cards["france/id-1|p"]), "no pierde las tarjetas de países sin descargar");
  await p.ctx.setOffline(false);
  await p.goto(URL0 + "/?ir=practicar"); await p.waitForSelector("#pickc"); ok(new URL(p.url()).search === "", "el acceso directo «Practicar» funciona");
  ok(!p.errores.length, "sin errores de JavaScript", p.errores.join("; "));
  // Con la red muy lenta abre con lo guardado
  srv.retraso = 3000; const t = Date.now(); await p.goto(URL0, { waitUntil: "commit" }); await inicio(p); ok(Date.now() - t < 1500, "con red muy lenta abre al momento", Date.now() - t + " ms"); srv.retraso = 0;
  await p.ctx.close();
}

console.log("Mala cobertura");
{
  const p = await abrir("android"); await inicio(p); await p.click("#start"); await hastaTarjeta(p); await p.click("#quit"); await p.waitForSelector("#home"); await p.click("#home"); await inicio(p);
  // Las direcciones de Street View no contestan: se pregunta con la foto sin esperar demasiado
  await p.ctx.route(/api\/resolve/, () => {}); await p.evaluate(() => { RES = {}; });
  let t = Date.now(); await p.click("#start"); await p.waitForSelector(".opt, #ok", { timeout: 20000 }); await hastaTarjeta(p);
  ok(Date.now() - t < 9000, "si Street View no contesta, sale la foto en unos segundos", Date.now() - t + " ms");
  // Las fotos fallan: no se pregunta a ciegas ni se pierde la tarjeta
  await p.ctx.unroute(/api\/resolve/); await p.ctx.route(/api\/resolve/, (r) => r.fulfill({ json: { dead: true } }));
  await p.ctx.route(/plonkit\.net/, (r) => r.abort()); srv.sinFotos = true;
  await p.evaluate(() => { RES = {}; localStorage.removeItem(RES_KEY); return caches.delete("plonk-img"); }); await p.reload(); await inicio(p); await p.click("#start");
for (let i = 0; i < 40 && !(await p.$("h1")); i++) { const b = await p.$("#ok:enabled"); if (b) await b.click().catch(() => {}); await p.waitForTimeout(250); }
  const antes = 5; // las pistas que ya se habían visto
  ok(await p.evaluate((n) => Object.keys(S.cards).length >= n && !session && Object.values(S.cards).every((c) => !c.reps), antes), "si las fotos fallan, las tarjetas quedan para luego"); srv.sinFotos = false;
  ok(!p.errores.length, "sin errores de JavaScript", p.errores.join("; "));
  await p.ctx.close();
}

console.log("Cerrar la app a medias");
{
  const p = await abrir("android"); await inicio(p); await p.click("#start"); await hastaTarjeta(p);
  const antes = await p.evaluate(() => ({ k: session.current.key, n: session.queue.length }));
  await p.reload(); await inicio(p); ok((await p.textContent("#start")).includes("Continuar repaso (0 de 10)"), "el repaso a medias se sigue desde su botón"); await p.click("#start"); await p.waitForSelector(".opt:enabled");
  const luego = await p.evaluate(() => ({ k: session.current.key, n: session.queue.length }));
  ok(antes.k === luego.k && antes.n === luego.n, "al cerrar y volver sigue la misma tarjeta y no se pierde ninguna", antes.k);
  await p.click("#quit"); await p.waitForSelector("#home"); await p.click("#home"); await inicio(p);
  // Repaso de fallos de la práctica: se fallan 3 tarjetas y se cierra en mitad del repaso
  await p.click("#tabs [data-tab=practice]"); await p.waitForSelector("[data-c=mezcla]"); await p.click("[data-c=mezcla]"); await p.waitForSelector(".opt:enabled", { timeout: 60000 });
  await p.evaluate(() => { session.goal = 3; });
  for (let i = 0; i < 3; i++) {
    await p.waitForSelector(".opt:enabled"); const mal = await p.evaluate(() => [...document.querySelectorAll(".opt")].find((b) => b.dataset.s !== session.current.key.split("/")[0]).dataset.s);
    await p.click(`.opt[data-s="${mal}"]`); await p.click("#next");
  }
  await p.waitForSelector(".opt:enabled"); const a = await p.evaluate(() => ({ r: session.inRetry, n: session.queue.length, s: session.shown }));
  await p.reload(); await p.waitForSelector("#cont"); const texto = await p.textContent("#cont"); await p.click("#cont"); await p.waitForSelector(".opt:enabled");
  const b = await p.evaluate(() => ({ r: session.inRetry, n: session.queue.length, s: session.shown }));
  ok(a.r && b.r && a.n === b.n && a.s === b.s, "el repaso de fallos continúa donde estaba", JSON.stringify(b)); ok(texto.includes("fallos · 3"), "y el botón lo dice", texto.trim());
  ok(await p.evaluate(() => !!getSnapshot("daily")), "practicar no borra el repaso que estaba a medias");
  ok(!p.errores.length, "sin errores de JavaScript", p.errores.join("; "));
  await p.ctx.close();
}

console.log("Guardar todas las fotos y Street View que no carga");
{
  const p = await abrir("android"); await inicio(p); await p.waitForFunction(() => navigator.serviceWorker.controller);
  await p.evaluate(async () => { for (const s of S.unlocked) await loadCountry(s); });
  await p.click("#tabs [data-tab=settings]"); await p.waitForSelector("#pack"); await p.click("#pack");
  await p.waitForFunction(() => !document.querySelector("#pack") && document.querySelector("#npd"), null, { timeout: 60000 });
  const t = await p.evaluate(async () => { const x = reviewTips(); return { n: await photosSaved(x), total: x.length, off: (await (await caches.open("plonk-off")).keys()).length }; });
  ok(t.n === t.total && t.off > 0, "guarda las fotos de todo el repaso", `${t.off} fotos`); await foto(p, "13-fotos-guardadas");
  await p.evaluate(() => caches.delete("plonk-img")); await p.ctx.setOffline(true);
  ok(await p.evaluate(async () => (await fetch(imgURL(reviewTips().find(canSave).img))).ok), "y se ven sin conexión"); await p.ctx.setOffline(false);
  await p.click("#tabs [data-tab=practice]"); await p.waitForSelector("[data-c=ubicacion]");
  await p.ctx.unroute(/google|gstatic/); await p.ctx.route((u) => /google|gstatic/.test(u.hostname), () => {}); // Street View no contesta
  await p.click("[data-c=ubicacion]"); await p.waitForSelector(".media iframe", { timeout: 60000 });
  await p.waitForSelector(".rescue", { timeout: 9000 }); await foto(p, "14-no-carga"); await p.evaluate(() => { window.trabado = document.querySelector(".media iframe"); }); await p.click(".rescue"); await p.waitForTimeout(400);
  ok(await p.evaluate(() => !window.trabado.isConnected), "si Street View no carga, un botón enseña la foto o salta la tarjeta");
  ok(!p.errores.length, "sin errores de JavaScript", p.errores.join("; "));
  await p.ctx.close();
}

console.log("Comparar dos países");
for (const n of ["android", "estrecho"]) {
  const p = await abrir(n, { estado: { v: 1, unlocked: ["spain", "japan", "italy"], cards: {}, introduced: {}, confusion: { spain: { portugal: 3 }, portugal: { spain: 2 }, japan: { "south-korea": 1 } } } });
  await inicio(p); await p.click("#tabs [data-tab=practice]"); await p.waitForSelector("[data-cmp]");
  ok((await p.locator("[data-cmp]").count()) === 1 && (await p.textContent("[data-cmp]")).includes("5 fallos"), "Practicar enseña con cuáles te lías (suma los dos sentidos)", (await p.textContent("[data-cmp]")).trim());
  await foto(p, "15-los-que-confundes"); await p.click("[data-cmp]"); await p.waitForSelector(".cmptip");
  await foto(p, "16-comparar");
  const g = await p.evaluate(() => [...document.querySelectorAll(".cmpcats .chip")].map((b) => b.textContent.trim()));
  ok(g.some((x) => x.includes("Bolardos")), "compara por tipo de pista", g.join(", "));
  await p.evaluate(() => [...document.querySelectorAll(".cmpcats .chip")].find((b) => b.textContent.includes("Bolardos")).click()); await p.waitForTimeout(300);
  const cols = await p.evaluate(() => [0, 1].map((k) => { const c = [...document.querySelectorAll(".cmpcell")].filter((_, i) => i % 2 === k); return [c[0].getBoundingClientRect().width | 0, c.filter((x) => x.querySelector(".cmptip")).length, new Set(c.flatMap((x) => [...x.querySelectorAll("[data-tr]")]).map((t) => t.dataset.tr.split("/")[0])).size]; }));
  ok(cols.length === 2 && Math.abs(cols[0][0] - cols[1][0]) < 2 && cols.every((c) => c[1] > 0 && c[2] === 1), "un país en cada columna", JSON.stringify(cols));
  ok((await desborda(p)) <= 0 && await p.evaluate(() => document.querySelector(".cmpscroll").scrollWidth <= document.querySelector(".cmpscroll").clientWidth), "no se desplaza de lado"); await foto(p, "17-comparar-bolardos");
  await p.click(".cmptext"); ok(await p.evaluate(() => document.querySelector(".cmptext").classList.contains("open")), "tocar un texto lo abre entero");
  await p.click(".cmptip [data-zoom] img"); await p.waitForSelector(".lbimg"); await p.goBack(); await p.waitForTimeout(150);
  ok(!(await p.$(".lbimg")) && !!(await p.$(".cmp")), "«atrás» cierra primero la foto"); await p.goBack(); await p.waitForTimeout(150);
  ok(!(await p.$(".cmp")) && (await pestana(p)) === "practice", "y luego la comparación, sin salir de Practicar");
  const dif = await p.evaluate(() => { // la guía de uno que nombra al otro va delante; el nombre dentro de un enlace no cuenta
    const t = DATA.spain.steps[1].tips; t[0].text = ["Unlike Portugal, the bollards have no reflector."]; t[1].text = ["See [here](https://x.com/Portugal)."]; t[2].text = ["Portuguese is not spoken."];
    const g = compareGroups("portugal", "spain")[0]; return [g.id, g.b.map((x) => x.id).join()]; });
  ok(dif[0] === "dif" && dif[1].split(",")[0] === "re-0", "cara a cara: primero, lo que la guía dice de las diferencias entre los dos", dif.join(" "));
  ok(await p.evaluate(() => compareGroups("portugal", "spain")[0].rows.every((r) => r.a.cats.includes(r.cat.id) && r.b.cats.includes(r.cat.id))), "cara a cara: siempre el mismo tipo de pista a los dos lados");
  await p.evaluate(() => { S.settings.modoDif = "todo"; }); await p.click("[data-cmp]"); await p.click("#cmpgo"); await p.waitForSelector(".opt:enabled", { timeout: 60000 });
  ok(await p.evaluate(() => session.countries.join() === "portugal,spain"), "«Practicar los dos» empieza la ronda");
  const mal = await p.evaluate(() => [...document.querySelectorAll(".opt")].find((b) => b.dataset.s !== session.current.key.split("/")[0]).dataset.s);
  await p.click(`.opt[data-s="${mal}"]`); await p.waitForSelector(".cmpbtn"); await foto(p, "18-fallo"); await p.click(".cmpbtn"); await p.waitForSelector(".cmptip, .cmp .loading");
  ok(!(await p.$("#cmpgo")), "a mitad de una ronda no ofrece empezar otra"); await p.goBack(); await p.waitForTimeout(150);
  ok(await p.evaluate(() => !!session && !document.querySelector(".cmp")), "al cerrar sigue la ronda donde estaba"); await p.click("#next:enabled"); await p.waitForSelector(".opt, #ok, h1");
  await p.evaluate(() => { session.goal = 1; session.shown = 1; session.retryQueue = []; session.current = null; nextItem(); }); await p.waitForSelector("h1"); await foto(p, "19-final");
  ok((await p.locator("[data-cmp]").count()) === 1, "al terminar la ronda también se puede comparar");
  ok(!p.errores.length, "sin errores de JavaScript", p.errores.join("; "));
  await p.ctx.close();
}

console.log("Cursos");
{
  const p = await abrir("android", { mapa: true }); await inicio(p);
  ok((await p.textContent(".curso-p")).includes("Rusia") && !(await p.$("#start")), "Inicio propone un curso, y sin nada aprendido no hay repaso"); await foto(p, "20-inicio");
  await p.click(".curso-p"); await p.waitForSelector(".ruta"); await foto(p, "20-ruta"); ok((await desborda(p)) <= 0, "la página del curso no se desplaza de lado");
  const c = await p.evaluate(() => { const l0 = cursoDe("russia"), l = l0.filter((x) => !x.prueba), t = l.flatMap((x) => x.tips); return { pruebas: l0.filter((x) => x.prueba).map((x) => x.nivel).join(""), n: l.length, max: Math.max(...l.map((x) => x.tips.length)), unicas: new Set(t.map((x) => x.key)).size === t.length, niveles: l.map((x) => x.nivel).join(""), graf: t.some((x) => x.graf), main: l.filter((x) => x.nivel === 1).every((x) => x.tips.every((y) => y.main)), ids: new Set(l.map((x) => x.id)).size === l.length, nombres: l.map((x) => x.nombre) }; });
  ok(c.n > 5 && c.max <= 4 && c.unicas && c.ids && !c.graf && c.main && /^1+2+3+$/.test(c.niveles) && /^12+3$/.test(c.pruebas), "lecciones cortas, con sus pruebas, sin repetir pistas y de fácil a difícil", `${c.n}: ${c.nombres.slice(0, 4).join(", ")}…`);
  await p.click(".toca button"); await p.waitForSelector("#ok"); ok((await p.textContent(".kind")).includes("Así se reconoce"), "primero enseña la pista"); await foto(p, "21-aprende");
  const vistas = new Set(); let conFoto = 0;
  const paso = async (bien) => { // contesta lo que salga; devuelve false al terminar
    await p.waitForSelector("#ok:enabled, .opt:enabled, #abre, #vc", { timeout: 30000 });
    if (await p.$("#vc")) return false;
    if (await p.$("#ok")) { if (await p.$(".donde")) { if (!vistas.has("donde")) await foto(p, "22-donde"); vistas.add("donde"); } await p.click("#ok"); await p.waitForTimeout(60); return true; }
    const q = await p.evaluate(() => session.current.q); conFoto += await p.evaluate(() => document.querySelectorAll(".media .clue, .opt.foto").length); if (!vistas.has(q)) { vistas.add(q); await foto(p, "22-" + q); }
    if (q === "mapa") { await p.click("#abre"); await p.waitForTimeout(250); await p.evaluate((b) => { const k = lastLink[session.current.key.replace(/\|z$/, "")], r = RES[k] || { a: +k.split(",")[0], o: +k.split(",")[1] }; mapaJ.fire("click", { latlng: b ? L.latLng(r.a, r.o) : L.latLng(-50, -140) }); }, bien); await p.click("#aqui"); }
    else { const s = await p.evaluate((b) => { const it = session.current, v = it.q === "esono" ? (it.key.startsWith(it.target + "/") ? "si" : "no") : it.key.split("/")[0]; const o = [...document.querySelectorAll(".opt")].map((x) => x.dataset.s); return b ? v : o.find((x) => x !== v); }, bien); await p.click(`.opt[data-s="${s}"]`); }
    await p.waitForSelector("#next:enabled"); if (!bien) await foto(p, "23-mal-" + q); await p.click("#next"); return true;
  };
  await p.click("#ok:enabled"); await paso(true); await paso(false);
  while (await paso(true)); await foto(p, "24-hecha");
  const f = await p.evaluate(() => { const h = Object.values(S.curso.russia.h); return { n: h.length, pct: h[0], cartas: Object.keys(S.cards).filter((k) => k.startsWith("russia/")).length, due: dueCards().length }; });
  ok(f.n === 1 && f.pct < 100 && f.cartas > 0 && f.due === 0, "al terminar: lección hecha, y lo aprendido vuelve mañana en el repaso", JSON.stringify(f));
  ok(vistas.has("pais") && conFoto === 0, "pregunta siempre en Street View, nunca con la foto de la guía", [...vistas].join(", "));
  await p.click("#sigl"); await p.waitForSelector("#ok, .opt, #abre"); ok(await p.evaluate(() => session.leccion.id === cursoDe("russia")[1].id), "«Siguiente» lleva a la segunda lección"); await p.click("#quit"); await p.waitForTimeout(300);
  await p.evaluate(() => { const l = cursoDe("russia").find((x) => x.nivel === 2); return empezarLeccion("russia", l.id); }); while (await paso(true)); ok(vistas.has("mapa"), "las regiones se preguntan en el mapa"); ok(vistas.has("donde"), "y la ficha enseña antes dónde se ve"); await foto(p, "24-region-hecha");
  ok(await p.evaluate(() => Object.keys(S.cards).some((k) => k.endsWith("|z"))), "lo aprendido de una región también va al repaso");
  // Repasar una de región: en su mapa. Y acertarla la aleja
  const z = await p.evaluate(() => { const k = Object.keys(S.cards).find((x) => x.endsWith("|z")); for (const x in S.cards) S.cards[x].due = x === k ? 0 : Date.now() + 9e8; S.settings.newPerDay = 0; save(); return k; }); await p.reload(); await inicio(p); await p.evaluate(() => { startDaily(); }); // recién abierta, sin el mapa cargado
  await p.waitForSelector("#abre", { timeout: 30000 }); ok(await p.evaluate((k) => session.mode === "daily" && session.current.key === k && session.current.q === "mapa", z), "en el repaso se pregunta en el mapa"); await paso(true); await p.waitForTimeout(300); ok(await p.evaluate((k) => S.cards[k].ivl > 1 && S.cards[k].due > Date.now() + 1e8, z), "y si aciertas, tarda más en volver"); await p.evaluate(() => { if (session) endSession(true); });
  await p.evaluate(() => { let n = 0; for (const x in S.cards) { const pais = x.startsWith("russia/") && x.endsWith("|p"); S.cards[x].due = pais && n++ < 4 ? 0 : Date.now() + 9e8; } save(); startDaily(); });
  await p.waitForSelector(".opt:enabled"); let mal = 0; while (await p.evaluate(() => !!session) && mal < 40) { await paso(false); mal++; await p.waitForTimeout(150); } ok(mal <= 12 && mal > 3 && (await p.evaluate(() => dueCards().length)) === 0, "lo que se atraganta no se repite sin fin: vuelve mañana", String(mal));
  // Si marcas donde se ve otra parecida, te enseña las dos juntas y te la pregunta enseguida
  const lio = await p.evaluate(async () => {
    await loadCountry("russia"); const m = await countryMap("russia"), z = cursoDe("russia").filter((x) => !x.prueba && x.nivel === 2).flatMap((x) => x.tips); for (const t of z) await mapSpots(t, m);
    for (const a of z) for (const b of z) { if (a !== b && a.cats[0] === b.cats[0] && RES[b.links[0]]) for (const l of b.links) if (RES[l]) RES[l] = { ...RES[l], a: 66, o: 129 }; /* las de mentira caen todas juntas */ const sa = sitiosYa(a, m), sb = sitiosYa(b, m); if (a === b || a.cats[0] !== b.cats[0] || !sa.length || !sb.length) continue; if (Math.min(...sa.flatMap((x) => sb.map((y) => kmBetween([x.lat, x.lng], [y.lat, y.lng])))) < mapMargin(m) * 1.2) continue;
      S.learned[a.key] = S.learned[b.key] = 1; const tres = z.filter((t) => t !== a && t !== b).slice(0, 4).map((t) => ({ type: "practice", key: t.key, q: "mapa" })); beginSession({ mode: "practice", queue: [{ type: "practice", key: a.key, q: "mapa" }, ...tres], pool: ["russia"], catId: "mezcla", goal: 5, label: "x" }); return { b: b.key, en: [sb[0].lat, sb[0].lng] }; }
    return null; });
  if (lio) { await p.waitForSelector("#abre", { timeout: 30000 }); await p.click("#abre"); await p.waitForTimeout(250); await p.evaluate((q) => mapaJ.fire("click", { latlng: L.latLng(...q) }), lio.en); await p.click("#aqui"); await p.waitForSelector(".contraste"); await p.waitForTimeout(400); await foto(p, "28-contraste");
    ok((await p.$$(".contraste img")).length === 2 && (await p.evaluate((k) => session.queue.slice(0, 2).some((q) => q.key === k) && Object.keys(S.lios).length === 1, lio.b)), "si la confundes con otra, las compara y esa sale enseguida"); await p.evaluate(() => { document.body.classList.remove("answered"); endSession(true); }); } else ok(false, "hay dos pistas de región del mismo tipo para probar");
  // Con mucho atrasado, de veinte en veinte
  const at = await p.evaluate(async () => { const antes = JSON.stringify(S.cards); for (const s of ["russia", "spain", "france", "japan"]) { if (!S.unlocked.includes(s)) S.unlocked.push(s); await loadCountry(s); for (const t of deckTips(s)) S.cards[t.key + "|p"] = { ...newCard(), s: "review", ivl: 3, due: Date.now() - 864e5 }; } const n = dueCards().length; await startDaily(); const q = [session.current, ...session.queue].filter((x) => x.type === "card").length; endSession(true); S.cards = JSON.parse(antes); save(); return { n, q }; });
  ok(at.n > 25 && at.q === 20, "con mucho atrasado, el repaso va de veinte en veinte", JSON.stringify(at));
  await p.evaluate(() => { S.lecHoy = { d: today(), n: 3 }; const l = cursoDe("russia")[0]; session = null; finLeccion({ leccion: { slug: "russia", id: l.id }, goal: 4, firstRight: 4, res: {} }); }); ok(!!(await p.$("#basta")) && !!(await p.$("#sigl")), "a la cuarta lección del día aconseja parar, sin impedirlo"); await foto(p, "29-basta");
  // La calle otra vez después de fallar, avisar de un fallo y guardar los datos
  await p.evaluate(() => { document.body.classList.remove("answered"); empezarLeccion("russia", cursoDe("russia").find((x) => !x.prueba && x.nivel === 1).id); }); await p.waitForSelector("#ok:enabled, .opt:enabled"); while (await p.$("#ok")) { await p.waitForSelector("#ok:enabled"); await p.click("#ok"); await p.waitForTimeout(150); }
  await p.waitForSelector(".opt:enabled"); await p.waitForTimeout(300); { const s = await p.evaluate(() => { const it = session.current, v = it.q === "esono" ? (it.key.startsWith(it.target + "/") ? "si" : "no") : it.key.split("/")[0]; return [...document.querySelectorAll(".opt")].map((x) => x.dataset.s).find((x) => x !== v); }); await p.click(`.opt[data-s="${s}"]`); }
  const origen = await p.evaluate(() => document.querySelector(".media iframe").src); await p.click("#back .otravez"); await p.waitForSelector(".vercalle iframe"); await p.waitForTimeout(300); await foto(p, "31-ver-calle");
  ok((await p.evaluate(() => document.querySelector(".vercalle iframe").src)) === origen && !!(await p.$(".chuletilla")), "tras responder se puede volver a ver la misma calle, con la foto de la pista"); await p.click("#vuelve"); ok(!(await p.$(".vercalle")) && !!(await p.$("#next")), "y al cerrarla sigues en la explicación");
  await p.click("#malo"); await p.click('[data-mal="nada"]'); await p.click("#next"); await p.waitForTimeout(200); await p.evaluate(() => endSession(true)); await p.waitForTimeout(200);
  const dat = await p.evaluate(() => { const m = misDatos(), u = m.diario.filter((x) => x[1] === "p").at(-1); return { p: u, tipos: [...new Set(m.diario.map((x) => x[1]))].join(""), sin: JSON.stringify(m).includes("clave\"") || "pin" in m, txt: JSON.stringify(m) }; });
  ok(dat.p[5] === 0 && typeof dat.p[6] === "number" && dat.p[9] && dat.p[10].startsWith("russia ") && typeof dat.p[12] === "number", "el diario apunta acierto, tiempo, sitio, lección y lectura", JSON.stringify(dat.p)); ok(["f", "p", "m", "v", "s"].every((x) => dat.tipos.includes(x)) && !dat.sin, "y los avisos, las fichas y las sesiones, sin claves", dat.tipos);
  { const { writeFileSync } = await import("node:fs"), { execFileSync } = await import("node:child_process"); writeFileSync("/tmp/plonk-datos.json", dat.txt); const r = execFileSync("node", [new URL("analiza.mjs", import.meta.url).pathname, "/tmp/plonk-datos.json"]).toString(); ok(/Por lección/.test(r) && /Avisos: algo está mal: 1/.test(r), "y el análisis los lee"); }
  await p.evaluate(() => go("settings")); await p.waitForSelector("#datos"); await p.evaluate(() => document.querySelector("#s-datos").scrollIntoView()); await foto(p, "30-datos"); const [baja] = await Promise.all([p.waitForEvent("download"), p.click("#datos")]); ok(/^plonk-datos-.*json$/.test(baja.suggestedFilename()), "«Guardar mis datos» baja un archivo");
  // La prueba: ni fichas ni «Fíjate en…». Con menos del 70 % se puede repetir, sin cortar el paso
  await p.evaluate(() => empezarLeccion("russia", "1:prueba1")); await p.waitForSelector(".opt:enabled"); const e = await p.evaluate(() => ({ q: [session.current, ...session.queue].map((x) => [x.type, x.q, x.key.startsWith("russia/")]), hint: !!document.querySelector(".hint") })); await foto(p, "26-prueba");
  ok(!e.hint && e.q.every((x) => x[0] === "practice" && x[1] === "esono") && e.q.some((x) => x[2]) && e.q.some((x) => !x[2]), "la prueba no da pistas y mezcla el país con sus parecidos", JSON.stringify(e.q.map((x) => x[2])));
  while (await paso(false)); await foto(p, "27-prueba-floja"); ok((await p.textContent("h1")).includes("Aún no") && (await p.$("#otra")) && (await p.$("#sigl")), "si va mal se puede repetir o seguir"); ok((await p.$$(".recap button.mal")).length > 2, "y enseña lo que ha fallado");
  await p.click("#home"); await inicio(p); ok((await p.textContent(".curso-p")).includes("Lección"), "Inicio enseña por dónde vas", (await p.textContent(".curso-p")).trim()); await foto(p, "25-inicio-con-curso");
  await p.evaluate(() => { for (const c of Object.values(S.cards)) c.due = 0; save(); }); await p.click("#tabs [data-tab=practice]"); await p.click("#tabs [data-tab=home]"); await p.waitForSelector("#start"); ok(/repaso.*\d+ pistas/i.test(await p.textContent("#start")), "cuando toca, aparece el repaso de lo aprendido", (await p.textContent("#start")).trim());
  ok(!p.errores.length, "sin errores de JavaScript", p.errores.join("; "));
  await p.ctx.close();
}

console.log("Mapas por tema");
{
  // Los prefijos que se ven en los carteles, comprobados a mano
  const cod = JSON.parse(await leer("mapas/codigos.json")), de = async (k, n) => { const m = JSON.parse(await leer(`mapas/${k}.json`)); return (cod[k].c.find((x) => x[0] === n) || [0, []])[1].map((i) => m.r[i][0]).join("/"); };
  const saben = [["JP", "3", "Tokio"], ["JP", "11", "Hokkaido"], ["JP", "6", "Osaka"], ["JP", "988", "Okinawa"], ["BR", "11", "São Paulo"], ["BR", "71", "Bahia"], ["BR", "92", "Amazonas"], ["ID", "361", ""], ["TR", "312", "Ankara"], ["RU", "423", "Primorie (Vladivostok)"], ["ES", "988", "Ourense"], ["US", "305", "Florida"], ["MX", "33", "Jalisco"]];
  const mal = []; for (const [k, n, r] of saben) if (r && (await de(k, n)) !== r) mal.push(`${k} ${n}: ${await de(k, n)}`);
  ok(!mal.length, "los prefijos caen en su región", mal.join("; "));
  let fuera = 0; for (const [k, v] of Object.entries(cod)) { const m = JSON.parse(await leer(`mapas/${k}.json`)); fuera += v.c.filter(([n, r]) => !/^\d+$/.test(n) || !r.length || r.some((i) => !m.r[i])).length; } ok(!fuera, "todos apuntan a regiones que existen", Object.keys(cod).length + " países");
  const p = await abrir("android", { mapa: true }); await inicio(p);
  await p.evaluate(() => go("country", "japan")); await p.waitForSelector("[data-tema=codigos]", { timeout: 30000 }); ok((await desborda(p)) <= 0, "la página del país no se desplaza de lado");
  await p.click("[data-tema=codigos]"); await p.waitForSelector(".etq span"); await p.waitForTimeout(400); await foto(p, "30-chuleta"); ok((await p.textContent(".chuleta")).includes("011–01"), "la chuleta junta los prefijos seguidos");
  await p.goBack(); await p.waitForTimeout(200); ok(!(await p.$(".chuleta")) && (await pestana(p)) === "country", "«atrás» cierra la chuleta"); await p.click("[data-tema=codigos]"); await p.click("[data-modo=numeros]");
  const contesta = async (bien) => { await p.waitForSelector(".letrero"); await p.waitForTimeout(150); await p.evaluate((b) => { const n = document.querySelector(".letrero b").textContent, x = CODIGOS.JP.c.find(([k]) => "0" + k === n), r = regiones(MAPS.JP)[x[1][0]].aros.sort((u, v) => v.length - u.length)[0]; const lejos = regiones(MAPS.JP).filter((z, i) => !x[1].includes(i)).map((z) => centro(z.aros)).sort((u, v) => kmBetween(v, r[0]) - kmBetween(u, r[0]))[0]; mapaJ.fire("click", { latlng: b ? L.latLng(r[0]) : L.latLng(lejos) }); }, bien); await p.waitForSelector("#next"); };
  await contesta(false); await foto(p, "31-prefijo-mal"); ok((await p.textContent(".panelj")).includes("No era ahí"), "fuera de la región: fallo, y dice de dónde es", (await p.textContent(".panelj .grande")).trim());
  await p.click("#next"); for (let k = 0; k < 9; k++) { await contesta(true); await p.click("#next"); } ok((await p.textContent(".hud")).includes("fallado"), "al final repite las falladas"); await contesta(true); await p.click("#next"); await p.waitForSelector("#otra");
  ok((await p.textContent(".marcador")).includes("9/10") && await p.evaluate(() => Object.keys(S.temas["japan:codigos"]).length === 10 && !session), "resultado, y recuerda los que te sabes"); await p.click("#home"); await p.waitForSelector("[data-tema=regiones]");
  await p.click("[data-tema=regiones]"); await p.click("[data-modo=nombres]"); await p.waitForSelector(".letrero"); await p.goBack(); await p.waitForSelector("[data-tema=regiones]"); ok(await p.evaluate(() => !session && !document.body.classList.contains("jugando")), "«atrás» en mitad de una ronda vuelve al país");
  await p.click("[data-tema='st:postes']"); await p.waitForSelector(".hojas .guide-tip"); await p.click("[data-modo=pistas]"); await p.waitForSelector("#ok, #abre"); ok(await p.evaluate(() => [session.current, ...session.queue].every((q) => { const t = findTip(q.key); return t.slug === "japan" && !t.main && subDe(t) === "postes"; })), "postes por zonas: solo postes de las regiones de Japón"); await p.click("#quit"); await p.waitForTimeout(200);
  await p.waitForSelector("[data-tema='st:placas']"); await p.click("[data-tema='st:placas']"); await p.waitForSelector(".piezas figure"); ok((await p.locator(".piezas figure").count()) === 10 && (await p.textContent(".piezas")).includes("Hokuriku"), "Japón: las placas de los postes de cada zona, recortadas"); await foto(p, "32-placas");
  await p.click("[data-modo=piezas]"); await p.waitForSelector(".letrero .recorte"); await foto(p, "33-placa-suelta"); await p.evaluate(() => { const q = document.querySelector(".letrero .recorte").getAttribute("style"); window.zonaPieza = q; mapaJ.fire("click", { latlng: L.latLng(43.2, 142.9) }); }); await p.waitForSelector(".panelj"); ok(/Es lo que has visto|es lo que has visto/.test(await p.textContent(".panelj")), "dice de dónde es la placa", (await p.textContent(".panelj .grande")).trim()); await p.click("#quit"); await p.waitForSelector("[data-tema='st:placas']");
  await p.click("[data-tema=codigos]"); await p.click("[data-modo=calle]"); await p.waitForSelector(".cambia"); ok((await p.textContent(".hud")).includes("un teléfono") && (await p.getAttribute(".sv iframe", "src")).includes("!2m2!1d"), "prefijos en Street View: te suelta en una ciudad a buscar un teléfono"); await foto(p, "34-calle");
  for (let k = 0; k < 6; k++) { await p.waitForSelector("#abre"); await p.click("#abre"); await p.waitForTimeout(150); await p.evaluate((k) => { const q = document.querySelector(".sv iframe").src.match(/1d([-\d.]+)!2d([-\d.]+)/); mapaJ.fire("click", { latlng: k ? L.latLng(+q[1], +q[2]) : L.latLng(regiones(MAPS[codigo(session.slug || nav.arg)] || MAPS.JP).map((z) => centro(z.aros)).sort((u, v) => kmBetween(v, [+q[1], +q[2]]) - kmBetween(u, [+q[1], +q[2]]))[0]) }); }, k); await p.waitForSelector(".panelj"); if (!k) { ok(/teléfonos empiezan por 0/.test(await p.textContent(".panelj")) && (await p.textContent(".verdict")).includes("No era"), "al fallar, dice la ciudad y sus prefijos", (await p.textContent(".panelj .grande")).trim()); await foto(p, "35-calle-mal"); } await p.click("#next"); }
  await p.waitForSelector("#otra"); ok((await p.textContent(".marcador")).includes("5/6"), "resultado de la ronda en la calle"); await p.click("#home"); await p.waitForSelector("[data-tema=codigos]");
  await p.click("[data-tema='st:placas']"); await p.click("[data-modo=calle]"); await p.waitForSelector(".cambia"); await p.click("#abre"); await p.waitForTimeout(150); await p.evaluate(() => mapaJ.fire("click", { latlng: L.latLng(35.6, 139.6) })); await p.waitForSelector(".panelj .recorte"); ok(true, "en la calle, después enseña la placa de esa zona"); await foto(p, "36-calle-placa"); await p.click("#quit"); await p.waitForSelector("[data-tema=codigos]");
  // Temas propios: paisajes en la calle, nombres de pueblos con números y lista que enciende el mapa
  await p.evaluate(() => go("country", "bolivia")); await p.waitForSelector("[data-tema='p:paisajes']"); await p.click("[data-tema='p:paisajes']"); await p.waitForSelector(".etq span"); await p.click(".filas [data-f='2']"); ok((await p.locator(".filas .si").count()) === 1 && /Altiplano/.test(await p.textContent(".filas .si")), "la lista enciende su zona en el mapa"); await foto(p, "37-paisajes");
  await p.click("[data-modo=calle]"); await p.waitForSelector(".cambia"); await p.click("#abre"); await p.waitForTimeout(150); await p.evaluate(() => { const q = document.querySelector(".sv iframe").src.match(/1d([-\d.]+)!2d([-\d.]+)/); mapaJ.fire("click", { latlng: L.latLng(+q[1], +q[2]) }); }); await p.waitForSelector(".panelj"); ok((await p.textContent(".verdict")).includes("Bien") && (await p.locator(".panelj p").count()) >= 2, "paisajes en la calle: acierta y cuenta qué se ve", (await p.textContent(".panelj .grande")).trim()); await foto(p, "38-paisaje-calle"); await p.click("#quit"); await p.waitForSelector("[data-tema='p:carreteras']");
  await p.evaluate(() => go("country", "germany")); await p.waitForSelector("[data-tema='p:finales']"); await p.click("[data-tema='p:finales']"); await p.waitForSelector(".etq span"); await p.click("[data-modo=tabla]"); await p.waitForSelector(".letrero.pueblo"); await p.evaluate(() => mapaJ.fire("click", { latlng: L.latLng(51, 10) })); await p.waitForSelector(".panelj"); ok(/es de .+ de cada 100/.test(await p.textContent(".panelj .grande")), "nombres de pueblos: dice la zona y cuántos hay", (await p.textContent(".panelj .grande")).trim()); await p.click("#quit"); await p.waitForSelector("[data-tema='p:finales']");
  // Los mapas de todos los países, por clase
  await p.click("#tabs [data-tab=practice]"); await p.waitForSelector("[data-clase]"); ok((await p.locator("[data-clase]").count()) === 7, "Practicar enseña las siete clases de mapas"); await p.click("[data-clase=paisajes]"); await p.waitForSelector("[data-i]"); await foto(p, "39-clases");
  await p.fill("#q", "bolí"); ok((await p.locator("[data-i]:visible").count()) === 1, "se puede buscar un país"); await p.click("[data-i]:visible"); await p.waitForSelector(".chuleta .etq span"); await p.click("[data-modo=tabla]"); await p.waitForSelector(".letrero"); await p.click("#quit"); await p.waitForSelector("[data-i]"); ok((await p.textContent(".topbar")).includes("Paisajes"), "al salir de la ronda vuelve a la lista de mapas"); await p.goBack(); await p.waitForSelector("[data-clase]"); ok(true, "y «atrás» vuelve a Practicar");
  // Tocar la región de al lado es fallo; en el mar, pegado a la costa, vale
  await p.evaluate(() => go("country", "japan")); await p.waitForSelector("[data-tema='p:kanji']"); await p.click("[data-tema='p:kanji']"); await p.waitForSelector(".etq span"); await p.click("[data-modo=tabla]"); await p.waitForSelector(".letrero"); await p.waitForTimeout(400);
  ok(await p.evaluate(async () => { const z = await countryMap("japan"), t = { z, regs: regiones(z) }, n = (q) => t.regs.findIndex((r) => r.nombre === q); return acierta(mapaJ, t, [36.4, 138.3], [n("Gifu")])[0] === false && acierta(mapaJ, t, [36.4, 138.3], [n("Nagano")])[0] === true && acierta(mapaJ, t, [33.55, 132.9], [n("Hokkaido")])[0] === false; }), "la región de al lado no cuenta como acierto");
  ok(await p.evaluate(() => { const b = document.querySelector(".letrero"); return b.scrollWidth <= b.clientWidth + 1; }), "el letrero cabe entero"); await p.click("#quit"); await p.waitForTimeout(300);
  { // Todas las filas de los temas propios apuntan a regiones que existen
    const { readdirSync } = await import("node:fs"), dir = new URL("../public/mapas/propios/", import.meta.url); let mal = [], n = 0, paises = 0;
    for (const f of readdirSync(dir)) { paises++; const r = JSON.parse(await leer("mapas/" + f)).r.length; for (const t of JSON.parse(await leer("mapas/propios/" + f))) { const tope = t.r ? t.r.length : r; if (!t.nombre || !t.nota || !t.busca || t.c.length < 2 || new Set(t.c.map((x) => x[0])).size !== t.c.length || (t.r && (t.col.length !== tope || t.lab.length !== tope))) mal.push(f + t.id); for (const x of t.c) { n++; if (!x[0] || !x[1].length || x[1].some((i) => !(i >= 0 && i < tope))) mal.push(f + t.id + x[0]); } for (const q of t.s || []) if (!t.c[q[3]]) mal.push(f + t.id + q[2]); } }
    ok(!mal.length, "los temas propios de cada país cuadran con su mapa", mal.length ? mal.slice(0, 6).join() : `${paises} países, ${n} filas`); }
  { // Todos los recortes de las láminas apuntan a zonas que existen
    const lam = JSON.parse(await leer("mapas/laminas.json")); let mal = 0, n = 0; for (const [k, v] of Object.entries(lam)) { const m = JSON.parse(await leer(`mapas/${k}.json`)).r.map((r) => r[0]); for (const l of Object.values(v.l)) for (const [x, y, w, h, ...z] of l.r) { n++; if (x + w > l.w || y + h > l.h || !z.length || z.some((q) => !(v.zonas[q] || [q]).every((r) => m.includes(r)))) mal++; } } ok(!mal, "los recortes de las láminas caen dentro y en zonas que existen", n + " recortes"); }
  // Un pueblo sin Street View se cambia y no vuelve a salir
  await p.evaluate(async () => { const real = Math.random; Math.random = () => .01; await jugar({ slug: "japan" }); Math.random = real; }); await p.waitForSelector(".cambia"); const antes = await p.evaluate(() => juego.rondas[0].link); await p.click(".cambia"); await p.waitForFunction((a) => juego.rondas.length === 1 && juego.rondas[0].link !== a, antes); ok(await p.evaluate((a) => S.sinCalle[a] === 1, antes), "si un pueblo sale en negro, se cambia sin perder la ronda");
  await p.waitForSelector("#abre"); await p.click("#abre"); await p.waitForTimeout(250); await p.mouse.click(200, 160); await p.waitForTimeout(150); ok(await p.evaluate(() => !document.querySelector(".juego").classList.contains("abierto")), "tocar la calle cierra el mapa");
  ok(!p.errores.length, "sin errores de JavaScript", p.errores.join("; "));
  await p.ctx.close();
}

console.log("Jugar");
{
  const p = await abrir("android", { mapa: true }); await inicio(p);
  const marca = async (dx) => { await p.waitForSelector("#abre", { timeout: 60000 }); await p.click("#abre"); await p.waitForTimeout(350); const m = await p.locator(".lienzo").boundingBox(); await p.touchscreen.tap(m.x + m.width * dx, m.y + m.height * .4); await p.waitForSelector("#aqui:enabled"); await p.click("#aqui"); await p.waitForSelector("#next"); };
  await p.click("#jugar"); await marca(.5);
  ok(await p.evaluate(() => { const r = juego.rondas[0]; return r.pts === puntos(r.km, ESCALA_MUNDO) && r.pts >= 0 && r.pts <= 5000; }), "los puntos salen de la distancia");
  ok(await p.evaluate(() => puntos(0, ESCALA_MUNDO) === 5000 && puntos(.14, ESCALA_MUNDO) === 5000 && puntos(22, ESCALA_MUNDO) === 4927 && puntos(1000, ESCALA_MUNDO) > puntos(3000, ESCALA_MUNDO)), "5000 si lo clavas y menos cuanto más lejos");
  await p.click("#next"); await p.waitForSelector("#abre"); await p.reload(); await p.waitForSelector("#sigue"); ok((await p.textContent("#sigue")).includes("ronda 2"), "al cerrar la app, la partida sigue donde estaba");
  await p.click("#sigue"); await marca(.3); ok((await p.evaluate(() => juego.rondas.length)) === 2, "y no repite la ronda");
  await p.goBack(); await p.waitForSelector("#sigue"); ok((await pestana(p)) === "home", "«atrás» deja la partida guardada"); await p.click("#sigue");
  for (let k = 0; k < 3; k++) { await marca(.2 + k * .2); await p.click("#next"); }
  await p.waitForSelector("#otra"); ok(await p.evaluate(() => document.querySelectorAll(".rondas details").length === 5 && !session && !juego && record("mundo:facil") > 0 && diasSeguidos() === 1), "al final: las 5 rondas, récord y día apuntado");
  ok((await desborda(p)) <= 0, "el resultado no se desplaza de lado"); await p.click("#home"); await inicio(p); ok(!(await p.$("#sigue")), "ya no queda partida a medias");
  await p.evaluate(() => jugar({ slug: "japan" })); await marca(.5); ok(await p.evaluate(() => juego.rondas[0].key.startsWith("japan/")), "jugar un país: solo sitios de ese país"); await p.click("#quit"); await inicio(p);
  await p.click("#jracha"); await p.waitForSelector("#abre", { timeout: 60000 });
  const pon = async (bien) => { await p.waitForSelector("#abre"); await p.click("#abre"); await p.waitForTimeout(300); await p.evaluate((b) => { const s = session.current.key.split("/")[0]; const k = lastLink[session.current.key.replace(/\|z$/, "")], r = RES[k] || { a: +k.split(",")[0], o: +k.split(",")[1] }; mapaJ.fire("click", { latlng: b ? L.latLng(r.a, r.o) : L.latLng(-50, -140) }); }, bien); await p.click("#aqui"); await p.waitForSelector("#next:enabled"); };
  await pon(true); ok((await p.textContent(".verdict")).includes("✓"), "tocar el país bueno en el mapa: acierto"); await p.click("#next"); await pon(true); await p.click("#next"); await pon(false); await p.click("#next"); await p.waitForSelector("#otra");
  ok(await p.evaluate(() => record("racha:facil")) === 2, "la racha acaba al primer fallo y guarda el récord");
  ok(!p.errores.length, "sin errores de JavaScript", p.errores.join("; "));
  await p.ctx.close();
}

console.log("Que no dé por sabido lo que no sabes");
{
  const p = await abrir("android", { mapa: true }); await inicio(p);
  // Las tarjetas de tus mapas, sin el archivo
  const b = await p.evaluate(async () => { await loadCountry("spain"); if (!S.unlocked.includes("spain")) S.unlocked.push("spain"); S.settings.newPerDay = 0; S.cards = { "spain/lm:1|p": { ...newCard(), s: "review", ivl: 5, due: 1 }, "spain/lm:2|z": { ...newCard(), s: "review", ivl: 5, due: 1 }, "spain/noexiste|p": { ...newCard(), s: "review", ivl: 5, due: 1 } }; save(); const n = dueCards().length; session = { mode: "daily", queue: Object.keys(S.cards).map(tarjeta), retryQueue: [], done: 0, total: 3 }; await nextItem(); return { n, k: Object.keys(S.cards) }; });
  ok(b.k.length === 2 && b.k.every((x) => x.includes("lm:")) && b.n === 1, "sin el archivo de mapas, sus tarjetas esperan: ni se borran ni salen", JSON.stringify(b));
  // Las preguntas de una lección, generadas muchas veces
  const l = await p.evaluate(async () => {
    const otros = lookalikes("spain", 5); await loadMany(otros.filter((x) => !DATA[x])); const c = cursoDe("spain"), uno = c.filter((x) => x.nivel === 1 && !x.prueba), r = { sin: 0, si: 0, no: 0, rsi: 0, rno: 0, malas: 0 }; S.curso = { spain: { h: { [uno[0].id]: 100, [uno[1].id]: 100 } } };
    for (let i = 0; i < 200; i++) for (const x of uno) { const q = colaLeccion("spain", x, c, otros).filter((y) => y.type !== "intro"); for (const t of x.tips) if (!q.some((y) => y.key === t.key)) r.sin++; for (const y of q) { const es = y.key.startsWith("spain/"); if (!es && !y.suya) r.malas++; if (y.repasa) es ? r.rsi++ : r.rno++; else es ? r.si++ : r.no++; } }
    S.curso = {}; return r; });
  ok(l.sin === 0 && l.malas === 0, "en una lección se pregunta por todas sus pistas", JSON.stringify(l)); ok(l.no / (l.si + l.no) > .25 && l.rno / (l.rsi + l.rno) > .3, "y no vale contestar siempre que sí, tampoco en lo de lecciones anteriores");
  // Repaso de un solo país diciendo que sí a todo
  const s0 = await p.evaluate(async () => { S.cards = {}; for (const t of deckTips("spain").slice(0, 6)) S.cards[t.key + "|p"] = { ...newCard(), s: "review", step: 2, ivl: 5, due: 1 }; save(); startDaily(); return Object.keys(S.cards).length; });
  for (let i = 0; i < 40 && (await p.evaluate(() => !!session)); i++) { await p.waitForSelector(".opt:enabled, #abre, #home", { timeout: 30000 }); if (await p.$("#home")) break; if (await p.$("#abre")) { await p.click("#abre"); await p.waitForTimeout(250); await p.evaluate(() => mapaJ.fire("click", { latlng: L.latLng(40.4, -3.7) })); await p.click("#aqui"); await p.waitForSelector("#next:enabled"); await p.click("#next"); await p.waitForTimeout(80); continue; } const si = await p.$('.opt[data-s="si"]:enabled'); await (si || (await p.$('.opt[data-s="spain"]')) || (await p.$(".opt"))).click(); await p.waitForSelector("#next:enabled"); await p.click("#next"); await p.waitForTimeout(80); }
  const s1 = await p.evaluate(() => ({ iv: Object.values(S.cards).map((c) => c.ivl), pronto: Object.values(S.cards).filter((c) => c.due < Date.now() + DAY).length, txt: document.querySelector(".stat b")?.textContent })); ok(s1.pronto >= 3 && s1.txt !== `${s0}/${s0}`, "diciendo que sí a todo no se aprueba el repaso", JSON.stringify(s1));
  // Fallar en una lección algo que ya estaba en el repaso
  const f = await p.evaluate(() => { const x = cursoDe("spain").find((y) => !y.prueba), res = {}; S.cards = {}; for (const t of x.tips) { S.cards[t.key + (t.main ? "|p" : "|z")] = { ...newCard(), s: "review", ivl: 20, due: Date.now() + 20 * DAY }; res[t.key] = false; } session = null; finLeccion({ leccion: { slug: "spain", id: x.id }, goal: 4, firstRight: 0, res }); return Object.values(S.cards).map((c) => Math.round((c.due - Date.now()) / DAY)); });
  ok(f.every((x) => x === 1), "lo que fallas en una lección vuelve mañana, aunque no tocara", f.join());
  const rec = await p.evaluate(() => { const x = cursoDe("spain").filter((y) => !y.prueba)[0]; S.cards = {}; S.curso = { spain: { h: { [x.id]: 90 } } }; for (const t of x.tips) S.introduced[t.key] = "2026-12-20"; const n = recupera("spain"); return [n, x.tips.length, Object.keys(S.cards).length, recupera("spain"), dueCards().length]; });
  ok(rec[0] === rec[1] && rec[2] === rec[1] && rec[3] === 0 && rec[4] === 0, "las tarjetas que se borraron de lecciones hechas vuelven, sin amontonarse", rec.join());
  // Un despiste no borra meses de repaso
  const des = await p.evaluate(() => { const c = (x) => (S.cards.x = { ...newCard(), s: "review", step: 2, ivl: 60, due: Date.now() + x * DAY }), v = []; c(9); aManana("x", .6); v.push(S.cards.x.ivl, Math.round((S.cards.x.due - Date.now()) / DAY)); aManana("x", .6); v.push(S.cards.x.ivl); c(9); aManana("x"); v.push(S.cards.x.ivl); delete S.cards.x; return v; }); ok(des.join() === "36,1,36,24", "confundir un país baja menos que fallar la pista, y ninguna de las dos vuelve a cero", des.join());
  // Pistas sin calle: se preguntan en su lección, y con foto las dos
  const ft = await p.evaluate(async () => { const c = cursoDe("spain"), x = c.find((y) => !y.prueba && y.nivel === 1), otros = lookalikes("spain", 5), t = x.tips[0], y = DATA.spain.steps.flatMap((s) => s.tips).find((q) => q.id === t.id), antes = [t.links, y.links]; t.links = []; y.links = []; let falta = 0, mal = 0, no = 0; for (let i = 0; i < 100; i++) { const q = colaLeccion("spain", x, c, otros).filter((z) => z.type !== "intro"); if (!q.some((z) => z.key === t.key)) falta++; for (const z of q) { const suyo = z.key === t.key || z.suya === t.key + "|p"; if (suyo !== !!z.foto) mal++; if (z.foto && z.key !== t.key) no++; } }
    const m = await mezclaRepaso(c.filter((z) => z.nivel === 1 && !z.prueba).flatMap((z) => z.tips).slice(0, 4).map((z) => ({ type: "card", key: z.key + "|p" }))); const a = m.find((z) => z.key === t.key + "|p"), b = m.find((z) => z.suya === t.key + "|p"); const par = !b ? !a.foto : a.foto && b.foto; session = null; document.body.classList.remove("answered"); beginSession({ mode: "practice", queue: [{ type: "practice", key: t.key, q: "esono", target: "spain", foto: true }], pool: ["spain"], catId: "mezcla", goal: 1, label: "x" }); await sleep(900); const sale = !!document.querySelector(".media .clue img") && document.querySelectorAll(".opt").length === 2; endSession(true); [t.links, y.links] = antes; return { falta, mal, no, par, sale }; });
  ok(ft.falta === 0 && ft.mal === 0 && ft.no > 20 && ft.par && ft.sale, "las pistas sin calle se preguntan con foto, y las de otros países también: no se delatan", JSON.stringify(ft));
  // Inicio: recupera las borradas y avisa de que faltan los mapas
  await p.evaluate(() => { const x = cursoDe("spain").filter((y) => !y.prueba)[0]; S.cards = { "spain/lm:9|p": { ...newCard(), s: "review", ivl: 5, due: 1 } }; S.curso = { spain: { h: { [x.id]: 90 }, u: 1 } }; for (const t of x.tips) S.introduced[t.key] = "2026-12-20"; save(); go("home"); }); await p.waitForSelector("#faltan"); ok(/1 pista/.test(await p.textContent("#faltan")) && (await p.evaluate(() => Object.keys(S.cards).length)) > 2, "Inicio avisa de que faltan tus mapas y recupera las tarjetas borradas"); await foto(p, "33-faltan");
  // Regiones que dice el texto
  const z = await p.evaluate(async () => { const di = async (s, t) => { const m = await countryMap(s); return dichasEn({ text: [t] }, m).map((i) => m.r[i][0]).sort().join("|"); }; const br = await countryMap("brazil");
    return { jp: await di("japan", "Found all over Chugoku, except in Yamaguchi."), fr: await di("france", "Catalan is spoken in Catalunya Nord."), eu: await di("france", "Common in Eure-et-Loir."), no: await di("france", "Red brick houses are common in Nord."), br: await di("brazil", "These poles are exclusive to Ceará and Rondônia."), ms: await di("brazil", "Common in Mato Grosso do Sul, Paraná and Rio Grande do Sul. Unlike Bahia, Acre has none."), mal: [await di("spain", "This landscape is not as common in Castilla y León or Madrid."), await di("spain", "The normal bollard is used in Madrid, though. It can be confused with the one in Madrid."), await di("japan", "Hokkaido has a similar sign, but it is distinct."), await di("brazil", "Goiás uses similar paint, but Bahia doesn't."), await di("brazil", "Poles found north of Goiás.")].join(""), bien: await di("brazil", "A crossbar with no supports, exclusive to Ceará. NOTE: Goiás has them too."), t: br.r.length }; });
  ok(z.jp === "" && z.fr === "" && !z.eu.split("|").includes("Eure") && z.no === "Nord" && z.br === "Ceará|Rondônia" && z.ms === "Mato Grosso do Sul|Paraná|Rio Grande do Sul" && z.mal === "" && z.bien === "Ceará", "entiende qué regiones dice el texto, con «excepto» y con nombres dentro de otros", JSON.stringify(z));
  const v = await p.evaluate(async () => { await loadCountry("brazil"); const m = await countryMap("brazil"), t = cursoDe("brazil").filter((x) => x.nivel === 2 && !x.prueba)[0].tips[0], g = findTip(t.key); DATA.brazil.steps.forEach((s) => s.tips.forEach((y) => { if (y.id === t.id) y.text = ["These poles are exclusive to Ceará and Rondônia."]; })); CURSOS.clear(); await mapaListo(); session = null; beginSession({ mode: "practice", queue: [{ type: "practice", key: g.key, q: "mapa" }], pool: ["brazil"], catId: "mezcla", goal: 1, label: "x" }); return g.key; });
  await p.waitForSelector("#abre", { timeout: 30000 }); await p.click("#abre"); await p.waitForTimeout(250); await p.evaluate(() => mapaJ.fire("click", { latlng: L.latLng(-10.9, -62.8) })); await p.click("#aqui"); await p.waitForSelector(".verdict"); ok((await p.textContent(".verdict")).includes("¡Bien!") && (await p.textContent(".verdict")).includes("también se ve"), "marcar otra región que la pista nombra vale", (await p.textContent(".verdict")).trim()); await p.evaluate(() => { document.body.classList.remove("answered"); endSession(true); }); await p.waitForTimeout(200);
  // Una de región con los enlaces muertos no se queda pendiente para siempre
  const m = await p.evaluate(async () => { const t = cursoDe("spain").filter((x) => x.nivel === 2 && !x.prueba)[0].tips[0]; t.links.forEach((l) => (RES[l] = false)); S.cards = { [t.key + "|z"]: { ...newCard(), s: "review", ivl: 3, due: 1 } }; S.hidden = {}; save(); await startDaily(); await sleep(400); return dueCards().length; }); ok(m === 0, "una pista de región sin calles ya no se queda pendiente para siempre");
  ok(!p.errores.length, "sin errores de JavaScript", p.errores.join("; ")); await p.ctx.close();
}

console.log("Diferenciar países, el mapa y los prefijos");
{
  const p = await abrir("android", { mapa: true }); await inicio(p);
  await p.evaluate(() => go("pick")); await p.waitForSelector(".pick input"); for (const x of ["spain", "portugal", "france", "italy", "germany", "poland"]) await p.evaluate((x) => { const c = document.querySelector(`.pick input[value="${x}"]`); c.checked = true; c.onchange(); }, x);
  ok((await p.evaluate(() => pickSel.length)) === 5 && /Diferenciar \(5\)/.test(await p.textContent("#go")), "se eligen hasta cinco países"); await p.evaluate(() => { pickSel = ["spain", "portugal"]; }); await p.click("#go"); await p.waitForSelector(".dfila", { timeout: 60000 }); await foto(p, "34-diferenciar");
  ok((await p.$$(".dfila")).length >= 3 && (await p.$$eval(".dfila", (l) => l.every((x) => x.children.length === 2))), "enseña, tipo a tipo, qué separa a los dos"); await p.click('[data-modo="todo"]'); ok((await p.$$(".dfila")).length === 0 && (await p.evaluate(() => S.settings.modoDif)) === "todo", "con un botón se cambia a todo mezclado"); await p.click('[data-modo="clave"]');
  const cl = await p.evaluate(() => { const c = clavesTodas(["spain", "portugal"]), q = colaDif(["spain", "portugal"], c), n = q.slice(0, 20).filter((x) => x.key.startsWith("spain/")).length; const t = (x) => ({ ...c.spain[0], text: [x], lm: null }); return { zona: Object.values(c).flat().filter((x) => !x.main).length, n, igual: laComparte(t("These signs are also common in Portugal."), "portugal"), dif: laComparte(t("Portuguese plates are also white, but Portugal has a yellow strip."), "portugal"), sep: loSepara(t("Unlike Portugal, the lines are yellow."), "portugal") }; });
  ok(cl.zona === 0 && cl.n >= 8 && cl.n <= 12, "solo pistas de todo el país, y las mismas preguntas de cada uno", JSON.stringify(cl)); ok(cl.igual && !cl.dif && cl.sep, "fuera las que la guía dice que tienen los dos");
  await p.click("#go"); await p.waitForSelector(".opt:enabled", { timeout: 40000 }); ok(await p.evaluate(() => session.queue.every((x) => x.dif && x.among.join() === "spain,portugal")), "y al practicar solo salen esas"); const mal = await p.evaluate(() => [...document.querySelectorAll(".opt")].find((b) => b.dataset.s !== session.current.key.split("/")[0]).dataset.s); await p.click(`.opt[data-s="${mal}"]`); await p.waitForSelector("#mapita .chin", { timeout: 20000 });
  ok(await p.evaluate(() => { const r = lastLink && document.querySelector("#mapita").getBoundingClientRect(); return r.height > 120 && r.top < innerHeight - 60; }), "al responder sale el sitio exacto en el mapa, sin bajar"); await p.waitForTimeout(700); await foto(p, "35-mapita"); await p.click("#mapita"); await p.waitForSelector(".mapagrande .chin"); await foto(p, "36-mapa-grande"); await p.click("#vuelve"); ok(!(await p.$(".mapagrande")) && !!(await p.$("#next")), "y se puede ampliar y volver");
  await p.waitForSelector("#next:enabled"); await p.click("#next"); await p.waitForTimeout(300); ok(await p.evaluate(() => !mapaR), "el mapita se quita al seguir"); await p.evaluate(() => { document.body.classList.remove("answered", "explica"); endSession(true); }); await p.waitForTimeout(400);
  // Prefijos: tocar el estado ya es contestar, y se pinta toda la familia
  await p.evaluate(async () => { await loadCountry("brazil"); const f = preguntaTema; preguntaTema = (t) => { if (!t._f) { t._f = 1; const [n, r] = CODIGOS.BR.c.find((x) => x[0] === "92"); t.cola = [{ k: n, pone: CODIGOS.BR.t + n, r }, ...t.cola.filter((x) => x.k !== "92")]; } return f(t); }; const t = (await temasDe("brazil")).find((x) => x.id === "codigos"); await empezarTema("brazil", t, "numeros"); }); await p.waitForSelector(".juego.abierto"); await p.waitForTimeout(900);
  await p.evaluate(() => mapaJ.fire("click", { latlng: L.latLng(-20, -20) })); await p.waitForTimeout(500); ok(!(await p.$(".panelj")) && !(await p.$(".chin.mio")), "tocar el mar no cuenta"); await p.evaluate(() => { const c = L.latLng(-5, -53); mapaJ.fire("click", { latlng: c }); mapaJ.zoomIn(1); }); await p.waitForTimeout(700); ok(!(await p.$(".panelj")) && !(await p.$(".chin.mio")), "acercar con doble toque tampoco");
  await p.evaluate(() => mapaJ.fire("click", { latlng: L.latLng(-5, -53) })); await p.waitForSelector(".panelj"); await p.waitForTimeout(700); await foto(p, "37-familia"); ok(/Has marcado Pará/.test(await p.textContent(".panelj")), "tocar el estado ya es contestar, sin otro botón");
  ok(await p.evaluate(() => { const v = [...document.querySelectorAll(".juego .etq")].map((x) => (x.className.match(/verde|roja|ama/) || [""])[0] + ":" + x.textContent); return v.some((x) => /verde:092$/.test(x)) && v.some((x) => /roja:09/.test(x)) && v.filter((x) => /ama:09/.test(x)).length === 3; }), "y se pintan todos los que empiezan por 09, el bueno en verde y el tuyo en rojo"); await p.click("#next"); await p.waitForSelector(".juego.abierto");
  // El pellizco: el mapa y las fronteras, juntos
  await p.waitForTimeout(1500); const cd = await p.context().newCDPSession(p), c = await p.evaluate(() => { const r = document.querySelector(".mapa").getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }), T = (type, l) => cd.send("Input.dispatchTouchEvent", { type, touchPoints: l.map(([x, y], id) => ({ x, y, id })) }); let fines = 0; await p.evaluate(() => { window.fz = 0; mapaJ.on("zoomend", () => window.fz++); });
  for (const k of [6, -2]) { await T("touchStart", [[c[0] - 40, c[1]], [c[0] + 40, c[1]]]); for (let i = 1; i <= 8; i++) { await T("touchMove", [[c[0] - 40 - i * k, c[1]], [c[0] + 40 + i * k, c[1] + i * 2]]); await p.waitForTimeout(16); } await T("touchEnd", []); await p.waitForTimeout(150); await T("touchStart", [[c[0], c[1]]]); for (let i = 1; i <= 6; i++) { await T("touchMove", [[c[0] + i * 8, c[1] + i * 7]]); await p.waitForTimeout(16); } await T("touchEnd", []); await p.waitForTimeout(300); }
  const des = await p.evaluate(() => { const m = mapaJ, g = m.capaGL?.getMaplibreMap(), pt = L.latLng(-13, -38.5); if (!g) return { gl: false, fz }; const r = m.getContainer().getBoundingClientRect(), le = m.latLngToContainerPoint(pt), cv = g.getCanvas().getBoundingClientRect(), q = g.project([pt.lng, pt.lat]); return { gl: true, fz, d: Math.round(Math.hypot(cv.left - r.left + q.x - le.x, cv.top - r.top + q.y - le.y)) }; }); ok(des.fz >= 2 && (!des.gl || des.d <= 2), "tras el zoom con dos dedos, el mapa y las fronteras siguen juntos", JSON.stringify(des)); await p.evaluate(() => salTema()); await p.waitForTimeout(300);
  ok(!p.errores.length, "sin errores de JavaScript", p.errores.join("; ")); await p.ctx.close();
}

console.log("Sitios que no se repiten");
{
  const p = await abrir("android", { mapa: true }); await inicio(p);
  await p.evaluate(() => { window.salen = []; const e = estrena; estrena = (r) => { salen.push(claveSitio(r.a, r.o)); e(r); }; });
  const contesta = async () => { // cualquier pregunta, da igual acertar
    await p.waitForSelector("#ok:enabled, .opt:enabled, #abre, #again, #otra", { timeout: 30000 }); if (await p.$("#again, #otra")) return false;
    if (await p.$("#ok")) { await p.click("#ok"); await p.waitForTimeout(50); return true; }
    if (await p.$("#abre")) { await p.click("#abre"); await p.waitForTimeout(250); await p.evaluate(() => mapaJ.fire("click", { latlng: L.latLng(10, 10) })); await p.click("#aqui"); } else await p.click(".opt:enabled");
    await p.waitForSelector("#next:enabled"); await p.click("#next"); await p.waitForTimeout(40); return true;
  };
  const cierra = async () => { await p.evaluate(() => endSession(true)); await p.waitForTimeout(400); };
  for (const [que, fn, n] of [["un país", () => startCountryPractice(["spain"]), 18], ["el mismo país otra vez", () => startCountryPractice(["spain"]), 18], ["postes", () => startPractice("postes", "facil"), 14], ["bolardos", () => startPractice("bolardos", "facil"), 14], ["varios países", () => startCountryPractice(["kenya", "peru", "greece"]), 14]]) {
    const antes = await p.evaluate(() => salen.length); await p.evaluate(fn); let k = 0; while (k < n && (await contesta())) k++;
    const r = await p.evaluate((a) => ({ n: salen.length - a, rep: salen.length - new Set(salen).size }), antes); ok(r.n >= 8 && !r.rep, `${que}: ningún sitio repetido`, `${r.n} sitios`); await cierra();
  }
  // Siguiendo la vía: mismo ángulo respecto a la carretera, pasando de un tramo a otro, y sin meterse por la calle que cruza
  const v = await p.evaluate(async () => { const real = tesela; tesela = async () => ({ vias: [{ c: "primary", pts: [[40, 0], [40.01, 0]] }, { c: "primary", pts: [[40.03, 0.02], [40.01, 0]] }, { c: "minor", pts: [[40.01, 0], [40.03, -0.001]] }] }); const r = await sitiosPorVia({ a: 40.008, o: 0.00004, h: 20, cat: "coche" }); tesela = real; return r; });
  ok(v.length > 5 && v.some(([, o]) => o > 0.005) && v.every(([a, o, h]) => (a <= 40.01 ? Math.abs(h - 20) <= 1 : o > 0 && Math.abs(h - 57) <= 2)), "sigue la misma carretera y mira en el mismo ángulo", v.length + " sitios");
  ok(await p.evaluate(() => Object.entries(OJO).every(([k, l]) => /^[a-z-]+\/[\w-]{4}$/.test(k) && /^[0-9a-j]+$/.test(l)) && Object.keys(OJO).length > 80), "la lista de sitios mirados a ojo está bien escrita");
  { const r = await p.evaluate(async () => { const real = tesela; tesela = async () => ({ vias: [{ c: "primary", pts: [[-60, 0], [60, 0]] }] }); const t = allTips("spain", true).find((x) => x.cats[0] === "lineas"); t.links.forEach((l) => (RES[l] = { p: "PANO_x_abcdefghij", a: 40 + Math.random() / 5, o: 0, h: 0, t: 0, f: 75 })); POR_VIA.clear(); const l = []; for (let i = 0; i < 12; i++) { const s = await sitioPista(t); estrena(s); l.push(s.link); } tesela = real; return { n: new Set(l).size, via: l.filter((x) => /^-?\d/.test(x)).length }; }); ok(r.n === 12 && r.via > 6, "una pista de líneas da muchos sitios distintos de su carretera", JSON.stringify(r)); }
  const g = await p.evaluate(async () => { const l = []; for (let i = 0; i < 900; i++) { const r = await sitioNuevo("spain", { cat: "postes" }); estrena(r); l.push(r.link); } return new Set(l).size; }); ok(g > 850, "900 sitios seguidos en España sin repetir", g);
  await p.evaluate(() => startPractice("ubicacion", "facil")); await p.waitForSelector("#abre"); await p.waitForSelector(".cambia"); const a = await p.evaluate(() => lastLink[session.current.key]); await foto(p, "30-negro"); await p.click(".cambia"); await p.waitForFunction((x) => session.current && lastLink[session.current.key] !== x && document.querySelector("#abre"), a); ok(await p.evaluate((x) => S.sinCalle[x] === 1 && session.shown === 1, a), "en la práctica, un sitio en negro se cambia y no cuenta");
  ok(!p.errores.length, "sin errores de JavaScript", p.errores.join("; ")); await p.ctx.close();
}

console.log("Tus mapas");
{
  const p = await abrir("android", { mapa: true }); await inicio(p);
  const pano = (k, i, n) => `PANO_${k}_${i}_${String(n).padStart(4, "0")}`, sitios = (k, i, n, a, o, d = .02) => Array.from({ length: n }, (_, x) => [pano(k, i, x), +(a + x * d).toFixed(4), +(o + x * d).toFixed(4), 90, 0, 0]);
  const pista = (i, n, c, k, mas = {}) => ({ i, n, t: ["Una **pista** inventada", "- con dos partes"], g: ["foto" + i + ".avif"], c, k, a: 0, b: 0, f: "Fuente inventada", ...mas });
  const pais = {
    ES: { m: [pista(1, "Bolardo de España", ["bolardos"], 30), pista(2, "Teja de Galicia", ["arquitectura"], 12, { z: 1, q: [[42.8, -8.2]] }), pista(5, "Lugo", ["ciudades"], 12, { z: 1, q: [[43, -7.5]] })], s: { 1: sitios("ES", 1, 30, 39, -4), 2: sitios("ES", 2, 12, 42.7, -8.2), 5: sitios("ES", 5, 12, 43, -7.5, .005) } },
    CZ: { m: [pista(3, "Bolardo negro", ["bolardos"], 40, { p: ["SK"] })], s: { 3: sitios("CZ", 3, 40, 49.3, 14.5) } },
    SK: { m: [pista(3, "Bolardo negro", ["bolardos"], 20, { p: ["CZ"] })], s: { 3: sitios("SK", 3, 20, 48.6, 18.8) } },
    FR: { m: [pista(4, "De medio mundo", ["bolardos"], 10, { p: ["ES", "CZ", "SK", "DE", "IT"] })], s: { 4: sitios("FR", 4, 10, 46.5, 2.5) } },
  };
  const cab = { plonk: "metas", v: 1, sitios: 124, metas: 5, autores: [["Un mapa <b>", "Alguien"]], paises: Object.fromEntries(Object.entries(pais).map(([k, x]) => [k, { m: x.m.length, c: Object.fromEntries(x.m.flatMap((m) => m.c.map((c) => [c, 1]))) }])) };
  const lineas = [cab, ...Object.entries(pais).flatMap(([k, x]) => [{ k: "m_" + k, d: x.m }, { k: `s_${k}_0`, d: x.s }]), { k: "../mal", d: 1 }].map((x) => JSON.stringify(x)).join("\n") + "\n";
  await p.evaluate(() => go("practice")); await p.waitForSelector("#lmimp"); ok(!(await p.$('[data-c="ciudades"]')), "sin tus mapas, los tipos que dependen de ellos no salen");
  await p.setInputFiles("#lmfile", { name: "x.json", mimeType: "application/json", buffer: Buffer.from('{"v":1}') }); await p.waitForSelector("#lmimp"); ok(await p.evaluate(() => LM === null), "un archivo que no es, no rompe nada");
  await p.setInputFiles("#lmfile", { name: "plonk-mapas.json.gz", mimeType: "application/gzip", buffer: gzipSync(lineas) }); await p.waitForSelector('[data-c="ciudades"]');
  ok(await p.evaluate(async () => LM.sitios === 124 && (await dataGet("lm/m_ES")).length === 3 && !(await caches.open(DATA_CACHE).then((c) => c.match("/__data/lm/../mal")))), "carga el archivo comprimido, y al cargarlo salen los tipos nuevos"); await foto(p, "31-practicar"); ok((await desborda(p)) <= 0, "Practicar no se desplaza de lado");
  await p.reload(); await inicio(p); ok(await p.evaluate(() => LM && LM.sitios === 124), "sigue ahí al volver a abrir");
  await p.evaluate(() => { S.settings.level = "medio"; window.salen = []; const e = estrena; estrena = (r) => { salen.push(r); e(r); }; return startPractice("bolardos", "medio"); });
  const contesta = async (la, lo) => { await p.waitForSelector("#abre", { timeout: 30000 }); await p.click("#abre"); await p.waitForTimeout(250); await p.evaluate(([a, o]) => mapaJ.fire("click", { latlng: L.latLng(a, o) }), [la, lo]); await p.click("#aqui"); await p.waitForSelector("#next:enabled"); };
  await p.waitForSelector("#abre"); ok(!(await p.evaluate(() => [session.current, ...session.queue].some((q) => q.key === "france/lm:4"))), "la que es igual en medio mundo no se pregunta");
  await p.evaluate(() => { session.queue = Array.from({ length: 25 }, (_, i) => ({ type: "practice", key: i % 2 ? "spain/lm:1" : "czechia/lm:3", q: "pais" })); session.goal = 20; session.current = null; nextItem(); });
  await p.waitForFunction(() => /PANO_/.test(document.querySelector(".sv iframe")?.src || "")); ok((await p.$(".cambia")) && (await p.textContent(".preg")).includes("bolardos"), "pregunta en tus sitios, en su panorámica exacta"); await foto(p, "32-tus-mapas");
  await contesta(48.7, 19.5); ok((await p.textContent(".verdict")).includes("es igual"), "si la pista es igual en dos países, valen los dos"); await p.click("#next");
  await contesta(10, 10); ok(await p.evaluate(() => { const b = document.querySelector(".sheet-body"); return /learnablemeta\.com\/images\/foto1\.avif/.test(b.innerHTML) && /«Un mapa <b>», de Alguien/.test(b.textContent) && !b.querySelector("p b b"); }), "al contestar salen su foto, su texto y su autor"); await foto(p, "33-tus-mapas-mal"); await p.click("#next");
  for (let i = 0; i < 8; i++) { await contesta(10, 10); await p.click("#next"); }
  ok(await p.evaluate(() => { const l = salen.filter((r) => r.lm); return l.length >= 10 && new Set(l.map((r) => r.p)).size === l.length && S.lmv["spain/lm:1"] >= 4; }), "sin repetir sitio");
  await p.evaluate(() => endSession(true)); await p.waitForTimeout(400);
  await p.evaluate(() => { clearSnapshot(); return startPractice("ciudades", "medio"); }); await p.waitForSelector("#abre"); ok((await p.textContent(".preg")).includes("España"), "una ciudad se busca en el mapa de su país"); await contesta(43.05, -7.4);
  ok(await p.evaluate(() => /puntos/.test(document.querySelector(".verdict").textContent) && session.pts > 3500 && session.npts === 1), "da puntos por distancia, como en GeoGuessr"); await foto(p, "34-ciudad"); await p.evaluate(() => endSession(true)); await p.waitForTimeout(400);
  ok(await p.evaluate(async () => { await loadCountry("spain"); await countryMap("spain"); const k = Array.from({ length: 12 }, () => oneCountryQueue("spain", [], MAPS.ES)).flat().filter((x) => x.q === "mapa").map((x) => x.key); return k.includes("spain/lm:2") && !k.includes("spain/lm:1"); }), "practicar un país: en el mapa solo entran las pistas de una zona");
  ok(await p.evaluate(() => { const a = LM.autores; LM.autores = [["A Learnable World - Identify Every Country", "x"]]; const T = (i, n, x = {}) => ({ ...LMT.spain[0], id: "lm:" + i, key: "spain/lm:" + i, cats: ["bolardos"], lm: { i, n, a: 0, k: 9, t: [], ...x } }), l = nivelesDe([T(1, "Bollards"), T(2, "Bollard", { k: 30 }), T(3, "Red bollard"), T(4, "Galicia - Bollard"), T(5, "Odd", { z: 1 })]); LM.autores = a; return [1, 2, 3, 4, 5].map((i) => l.get("lm:" + i)).join("") === "11233"; }), "fácil, el bolardo de siempre; medio, el menos común; difícil, el de una región");
  ok(await p.evaluate(() => { const v = S.settings.anteriores, t = findTip("spain/lm:2"), d = dificultad(t); S.settings.anteriores = false; const solo = ["facil", "medio", "dificil"].filter((n) => delNivel(t, n)).length; S.settings.anteriores = true; const con = delNivel(t, "dificil"); S.settings.anteriores = v; return d === 3 && solo === 1 && con; }), "cada nivel va por su cuenta, salvo que se incluyan los anteriores");
  await p.evaluate(() => { clearSnapshot(); const t = { ...LMT.spain[1], id: "lm:9", key: "spain/lm:9", lm: { ...LMT.spain[1].lm } }; LMT.spain.push(t); return jugar({ slug: "spain" }); }); await p.waitForSelector("#abre");
  ok(await p.evaluate(() => juego.rondas[0].key.includes("/lm:")), "las partidas salen en sitios con pista, no en un pueblo cualquiera"); await contesta(40, -4).catch(() => {}); await p.waitForSelector(".panelj"); ok(await p.isVisible(".panelj .pista .tiptext"), "al contestar, la pista sale sin tener que pedirla"); await p.evaluate(() => salJuego()); await p.waitForTimeout(400);
  const tema = await p.evaluate(async () => (await temasDe("spain")).filter((t) => t.modos[0] === "sitios").map((t) => t.id)); ok(tema.length > 0, "los temas de un país se practican en todos sus sitios", tema.join());
  await p.evaluate(async (id) => empezarTema("spain", (await temasDe("spain")).find((t) => t.id === id)), tema[0]); await p.waitForSelector("#abre"); ok(await p.evaluate(() => session.queue.every((q) => q.q === "mapa")), "sin lecciones de por medio: directo a la calle"); await p.evaluate(() => endSession(true)); await p.waitForTimeout(400);
  await p.evaluate(() => go("settings")); await p.waitForSelector("#lmquita"); await p.click("#lmquita"); await p.waitForSelector("#lmquita", { state: "detached" }); await p.waitForSelector("#lmimp"); ok(await p.evaluate(async () => (await (await caches.open(DATA_CACHE)).keys()).every((r) => !r.url.includes("/lm/"))), "se pueden quitar");
  ok(!p.errores.length, "sin errores de JavaScript", p.errores.join("; ")); await p.ctx.close();
}

console.log("Mismo progreso en dos aparatos");
{
  const est = (x) => ({ v: 1, curso: {}, unlocked: ["spain"], ...x });
  const a = await abrir("android", { estado: est({ records: { "mundo:facil": 9000 }, lmv: { "spain/lm:1": 2 }, confusion: { spain: { italy: 2 } }, dias: { "2026-01-01": 1 }, settings: { theme: "dark", level: "medio" } }) }), b = await abrir("iphone", { estado: est({ records: { "mundo:facil": 12000, "racha:facil": 4 }, dias: { "2026-01-02": 1 }, settings: { theme: "light", level: "facil" } }) });
  await inicio(a); await inicio(b); await a.evaluate(() => apuntaVisto({ a: 1, o: 1 })); await b.evaluate(() => apuntaVisto({ a: 2, o: 2 }));
  await a.evaluate(() => go("settings")); await a.click("#sincrea"); const cod = (await a.textContent(".codigo b")).trim(); ok(/^[A-Z2-9]{3} [A-Z2-9]{3}$/.test(cod), "da un código corto"); await foto(a, "35-codigo"); ok((await desborda(a)) <= 0, "sin desplazarse de lado");
  await b.evaluate(() => go("settings")); await b.fill("#sincod", "AAAAAA"); await b.click("#sinune button"); await b.waitForFunction(() => /no vale/.test(document.body.textContent)); ok(await b.evaluate(() => SIN === null), "un código inventado no vale");
  await b.fill("#sincod", cod.toLowerCase()); await b.click("#sinune button"); await b.waitForSelector("#sinfuera"); await foto(b, "36-unido");
  ok(await b.evaluate(() => record("mundo:facil") === 12000 && record("racha:facil") === 4 && S.lmv["spain/lm:1"] === 2 && Object.keys(S.dias).length === 2 && yaVisto({ a: 1, o: 1 }) && yaVisto({ a: 2, o: 2 }) && S.settings.theme === "light"), "al unirse se junta lo de los dos, y el tema es de cada uno");
  const gastado = await b.evaluate((c) => pideEnlace({ codigo: c }).then((r) => r.status), cod.replace(" ", "")); ok(gastado === 404, "el código vale una sola vez");
  await a.evaluate(() => sincroniza()); ok(await a.evaluate(() => record("mundo:facil") === 12000 && yaVisto({ a: 2, o: 2 }) && S.settings.theme === "dark"), "y el otro lo recibe");
  // Los dos juegan a la vez sin conexión
  await a.ctx.setOffline(true); await b.ctx.setOffline(true);
  await a.evaluate(() => { S.lmv["spain/lm:1"] += 3; S.confusion.spain.italy++; S.records["mundo:facil"] = 15000; S.hidden["spain/id-1"] = 1; S.cards["spain/id-0|p"] = { ...newCard(), reps: 1 }; apuntaVisto({ a: 3, o: 3 }); save(); });
  await b.evaluate(() => { S.lmv["spain/lm:1"] += 1; S.confusion.spain.italy += 2; delete S.dias["2026-01-01"]; S.cards["spain/id-0|p"] = { ...newCard(), reps: 4 }; save(); });
  ok(!(await a.evaluate(() => sincroniza())), "sin conexión no pasa nada"); await a.ctx.setOffline(false); await b.ctx.setOffline(false);
  await Promise.all([a.evaluate(() => sincroniza()), b.evaluate(() => sincroniza())]); for (const x of [a, b, a, b]) await x.evaluate(async () => { while (sinVa) await sinVa; await sincroniza(); });
  const fin = (x) => x.evaluate(() => JSON.stringify([S.lmv["spain/lm:1"], S.confusion.spain.italy, record("mundo:facil"), S.hidden["spain/id-1"], S.cards["spain/id-0|p"].reps, Object.keys(S.dias).length, yaVisto({ a: 3, o: 3 })])); const fa = await fin(a), fb = await fin(b);
  ok(fa === fb && fa === "[6,5,15000,1,4,1,true]", "se suma lo de los dos sin pisarse", fa + " " + fb);
  await a.evaluate(() => go("home")); await a.waitForSelector("#jugar"); const n = srv.cuenta["/api/progreso"]; await a.evaluate(() => { S.records["racha:facil"] = 9; save(); save(); save(); }); await a.waitForTimeout(5500); ok(srv.cuenta["/api/progreso"] - n === 2, "guarda solo a los pocos segundos, y una vez", srv.cuenta["/api/progreso"] - n);
  await b.evaluate(() => { go("home"); session = { mode: "x" }; }); await b.evaluate(() => sincroniza()); ok(await b.evaluate(() => record("racha:facil") === 4), "a media partida no se toca nada"); await b.evaluate(() => { session = null; return sincroniza(); }); ok(await b.evaluate(() => record("racha:facil") === 9), "y al acabar llega");
  await b.reload(); await inicio(b); await b.waitForFunction(() => SIN && Date.now() - SIN.t < 4000); ok(await b.evaluate(() => record("racha:facil") === 9 && !/_b/.test(JSON.stringify(fotoS()))), "sigue unido al volver a abrir");
  await a.evaluate(() => { localStorage.removeItem("plonk_state_v1"); }); await a.reload(); await inicio(a); await a.waitForFunction(() => record("racha:facil") === 9, null, { timeout: 9000 }).catch(() => {}); ok(await a.evaluate(() => record("racha:facil") === 9) && await b.evaluate(async () => { await sincroniza(); return record("racha:facil") === 9; }), "si un aparato pierde sus datos, los recupera en vez de borrar los del otro");
  await a.evaluate(() => go("settings")); await a.click("#sinfuera"); ok(await a.evaluate(() => SIN === null && record("racha:facil") === 9), "se puede dejar de compartir sin perder nada");
  ok([...srv.caja.keys()].every((k) => k.startsWith("p/")) && !a.errores.length && !b.errores.length, "sin errores", [...a.errores, ...b.errores].join("; ")); await a.ctx.close(); await b.ctx.close();
}

console.log("Mecánicas y coche");
{
  const p = await abrir("android", { estado: { v: 1, curso: {}, unlocked: ["spain"] } }); await inicio(p); await p.evaluate(() => loadCountry("spain")); await p.evaluate(() => loadCountry("brazil"));
  const pon = (id, text, extra = {}) => p.evaluate(([id, text, extra]) => { const t = { id, sub: null, text, img: "/images/brazil/x.png", imageLink: null, links: [], tags: [], ...extra }; idStep(DATA.brazil).tips.push(t); enrich(DATA.brazil); }, [id, text, extra]);
  const G = (n) => `https://www.google.com/maps/@-15.8,-47.9,3a,75y,120h,90t/data=!3m6!1e1!3m4!1sPANO_brazil_${n.charCodeAt(0) * 10 + +n[1]}_abcdef!2e0`;
  await pon("var", ["In Generation 3 coverage, you can see two different cars:", `- A white car with a [**stubby antenna**](${G("a1")}).`, `- A white car with [**no antenna**](${G("a2")}).`]);
  ok(await p.evaluate(() => { const t = findTip("brazil/var"); return t.links.length === 2 && /no antenna/.test(varianteDe(t, t.links[1])) && /stubby/.test(varianteDe(t, t.links[0])) && /no antenna/.test(findTip("brazil/var~1").text[0]) && /En esta calle/.test(varianteHTML(t, { link: t.links[1] })); }), "si la pista cuenta dos cosas, dice cuál es la de esta calle");
  await pon("contra", ["Dead-end signs with a white upside down T are unique to this place.", `Most countries in Europe use [this sign](${G("c1")}).`, `- Switzerland car coverage is always [low-cam](${G("c2")}).`, `They are found [here](${G("c3")}).`]);
  ok(await p.evaluate(() => { const l = findTip("brazil/contra").links; return l.length === 1 && l[0].includes("_993_"); }), "los ejemplos de lo contrario o de otro país no salen", await p.evaluate(() => findTip("brazil/contra").links.join()));
  ok(await p.evaluate(() => { const t = findTip("brazil/var"), L = (n, cats = ["coche"]) => ({ slug: "russia", cats, text: [], lm: { n, t: ["The black car with long antenna"] } }); return delCoche(t) && viaDe(t) === "" && delCoche(L("Red Car")) && !delCoche(L("Kalmykia")) && !delCoche(L("Generation 3")) && !delCoche(L("Lowcam")) && !delCoche(L("Red Car", ["postes"])); }), "sabe qué pistas son del coche");
  await p.evaluate(() => { session = null; S.settings.resp = "opciones"; beginSession({ mode: "practice", queue: [{ type: "practice", key: "brazil/var", q: "pais" }], pool: ["brazil", "spain"], catId: "coche", goal: 1, label: "x" }); });
  await p.waitForSelector(".opt:enabled"); ok(await p.evaluate(() => /!4f-3[26]/.test(decodeURIComponent(document.querySelector(".media iframe")?.src || ""))), "en el coche se mira hacia abajo", await p.evaluate(() => (document.querySelector(".media iframe")?.src || "").slice(-60))); await p.evaluate(() => endSession(true)); await p.waitForTimeout(400);
  ok(await p.evaluate(async () => { const de = pide; let n = 0; pide = (u, ...r) => (/thumbnail/.test(u) ? (n++, Promise.resolve(new Response(new Uint8Array(/MUERTA/.test(u) ? 240 : 5000)))) : de(u, ...r)); const v = await primeraViva([{ p: "MUERTA_aaaaaaaa" }, { p: "MUERTA_bbbbbbbb" }, { p: "BUENA_cccccccc" }]), otra = await estaViva("MUERTA_aaaaaaaa"); pide = de; return v.p === "BUENA_cccccccc" && !otra && n === 3 && S.sinCalle["m:MUERTA_aaaaaaaa"] === 1; }), "una foto que Google ha retirado no se enseña y no vuelve a salir");
  // Aprender: no repetir la misma pista, enseñar antes y no preguntar lo que se contesta solo
  ok(await p.evaluate(() => { const M = (i, a, n, t, x = {}) => ({ i, a, n, t: [t], c: ["postes"], g: [], k: 3, b: 0, ...x }), T = "Hook poles are commonly found along rural roads across the whole country and villages";
    const l = juntaIguales([M(1, 0, "Hook pole", T), M(2, 1, "Hook poles", "- " + T + ". **NOTE:** rare in towns"), M(3, 2, "Red hook pole", "Red " + T), M(4, 1, "Aomori sticker", "Most prefectures have unique stickers you can find on their signposts"), M(5, 2, "Fukuoka sticker", "Most prefectures have unique stickers you can find on their signposts")]); return l.length === 4 && l[0].k === 6 && l[0].dup.length === 1; }), "la misma pista de dos mapas es una sola; si cambia el color o el sitio, no");
  await p.evaluate(() => { session = null; for (const s of ["spain", "brazil", "france", "italy", "germany", "japan", "poland", "mexico"]) if (!DATA[s]) loadCountry(s); }); await p.waitForFunction(() => ["spain", "brazil", "france", "italy", "germany", "japan", "poland", "mexico"].every((s) => DATA[s]), null, { timeout: 20000 });
  ok(await p.evaluate(async () => { const q = await mezclaRepaso(deckTips("spain").slice(0, 6).map((t) => ({ type: "card", key: t.key + "|p" }))), otros = q.filter((x) => x.type === "practice"); const suyas = q.filter((x) => x.type === "card"); return suyas.length === 6 && suyas.filter((x) => x.q === "esono").length === otros.length && otros.length >= 3 && otros.every((x) => x.q === "esono" && x.target === "spain" && x.suya && !x.key.startsWith("spain/")); }), "el repaso de un solo país mezcla parecidos y pregunta si es o no es");
  await p.evaluate(() => { S.settings.sinFichas = false; clearSnapshot(); return startPractice("bolardos", "facil"); }); await p.waitForSelector("#ok, .opt");
  ok(await p.evaluate(() => { const q = [session.current, ...session.queue], ks = q.filter((x) => x.type === "practice").slice(0, session.goal).map((x) => x.key); return q[0].type === "intro" && new Set(ks).size <= 10 && ks.length > new Set(ks).size; }), "en fácil se enseña primero y cada país sale dos veces"); await foto(p, "40-ficha"); await p.click("#sinf"); await p.waitForSelector(".opt"); ok(await p.evaluate(() => S.settings.sinFichas && !session.queue.some((x) => x.type === "intro")), "y se puede quitar"); await p.evaluate(() => { S.settings.sinFichas = false; endSession(true); }); await p.waitForTimeout(400);
  await p.evaluate(() => go("countries")); await p.waitForSelector("#cq"); await p.fill("#cq", "españa y francia"); await p.waitForSelector("#cres .fila"); ok(/Comparar/.test(await p.textContent("#cres")), "buscar dos países ofrece compararlos"); await p.fill("#cq", "bolardos"); await p.waitForFunction(() => /Practicar bolardos/.test(document.querySelector("#cres").textContent)); ok(true, "buscar un tipo ofrece practicarlo"); await p.fill("#cq", "zzzz"); await p.waitForFunction(() => /No hay nada/.test(document.querySelector("#cres").textContent)); ok(true, "y si no hay nada, lo dice"); await foto(p, "41-buscar");
  await p.evaluate(() => go("practice")); await p.click("#mecs"); await p.waitForSelector(".mec"); ok(await p.evaluate(() => document.querySelectorAll(".mec").length >= 18 && currentTab === "mecanicas"), "hay un apartado de mecánicas"); ok((await desborda(p)) <= 0, "sin desplazarse de lado"); await foto(p, "37-mecanicas"); await p.click(".saltos [data-s=orienta]"); await p.waitForTimeout(700); await foto(p, "38-orientarse");
  await p.evaluate(() => { for (const id in MEC) CALLES_MEC[id] = id.startsWith("g") || ["low", "mala", "small"].includes(id) ? [{ p: "PANO_" + id + "_abcdefgh", a: 40, o: -3, h: 0, t: 0, z: 0, slug: "spain", m: id, link: "m:" + id }] : []; }); await p.click("#mquiz");
  for (let i = 0; i < 7; i++) { await p.waitForSelector(".opt:enabled"); if (!i) ok((await p.$$(".opt")).length === 4, "pregunta qué cámara es, con cuatro opciones"); await p.click(".opt"); await p.waitForSelector("#next"); if (!i) await foto(p, "39-camara"); await p.click("#next"); }
  await p.waitForSelector(".final"); await p.click("#home"); await p.waitForSelector(".mec"); await p.goBack(); await p.waitForTimeout(400); ok(await p.evaluate(() => !session), "y al acabar se vuelve"); ok(!p.errores.length, "sin errores", p.errores.join("; ")); await p.ctx.close();
}

console.log("Insignia de Netlify");
{
  const p = await abrir("android"); await inicio(p);
  const hueco = () => p.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--ins").trim());
  ok((await hueco()) === "64px", "de entrada le deja sitio");
  await p.waitForTimeout(5300); ok((await hueco()) === "0px", "si no está, se aprovecha el hueco"); await foto(p, "11-sin-insignia");
  await p.evaluate(() => { const d = document.createElement("div"); d.id = "netlify-badge"; d.style.cssText = "position:fixed;bottom:10px;left:50%;transform:translateX(-50%);height:40px;width:180px;background:#fff;z-index:99"; document.body.appendChild(d); });
  await p.waitForTimeout(100); ok((await hueco()) === "64px", "si aparece, se le vuelve a dejar sitio"); await foto(p, "12-con-insignia");
  await p.ctx.close();
}

await nav.close(); srv.close();
console.log(fallos ? `\n${fallos} pruebas fallan` : "\nTodo bien");
process.exit(fallos ? 1 : 0);
