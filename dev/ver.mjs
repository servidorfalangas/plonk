import { rutas } from "/tmp/gl/srv.mjs";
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
for (const f of [...html.matchAll(/(?:src|href)="(\/[^"]+\?v=\d+)"/g)].map((m) => m[1])) ok(sw.includes(`"${f}"`), `sw.js guarda ${f}`);
const man = JSON.parse(manifest);
ok(man.icons.some((i) => i.purpose === "maskable"), "el manifest tiene icono adaptable");

const PIN_OK = "03ac674216f3e15c761ee1a5e255f067953623c8b388b4459e13f978d7c846f4";
const srv = crearServidor();
await new Promise((r) => srv.listen(0, r));
const URL0 = "http://localhost:" + srv.address().port;
const nav = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });

const MOVILES = {
  android: { ...devices["Pixel 7"], margenes: { top: 28, bottom: 16 } },
  iphone: { ...devices["iPhone 14"], margenes: { top: 47, bottom: 34 } },
  "iphone-se": { ...devices["iPhone SE"], margenes: { top: 20, bottom: 0 } },
  estrecho: { ...devices["Pixel 7"], viewport: { width: 320, height: 640 }, margenes: { top: 24, bottom: 0 } },
};
async function abrir(nombre, { pin = true, estado, tema = "dark", mapa = false } = {}) {
  // Casi todas las pruebas contestan con 4 botones; las del mapa piden mapa: true
  if (!mapa) estado = { v: 1, curso: {}, ...estado, settings: { newPerDay: 10, ...(estado || {}).settings, resp: "opciones" } };
  const { margenes, defaultBrowserType, ...disp } = MOVILES[nombre];
  const ctx = await nav.newContext({ ...disp, locale: "es-ES", colorScheme: tema });
  await ctx.route(/openfreemap/, (r) => r.abort()); // sin vías: tiene que tirar de los ejemplos de la guía
  await ctx.route(/tile\.openstreetmap/, (r) => r.abort()); // sin teselas: tiene que servir igual con los países dibujados
  await ctx.route(/^https:\/\/[^/]*(google|gstatic)/, (r) => {
    const u = r.request().url();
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
MOVILES.pc = { viewport: { width: 1600, height: 900 }, margenes: { top: 0, bottom: 0 } };
const C = [["#8fb8d8", "#6d8a4c", "#7d7a74"], ["#c9d6dc", "#b08a5a", "#6e6a66"], ["#6fa3cf", "#3f6b3a", "#8a8781"], ["#e3c9a8", "#a85c3a", "#7b6f68"], ["#a9c4d6", "#c2b06a", "#77736e"], ["#7fb2dc", "#557a58", "#55524f"]]; let nf = 0;
const calle = (n, w = 600, h = 400) => { const [a, b, c] = C[n % 6]; return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="100%" height="100%" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="g" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="#eef3f5"/></linearGradient></defs><rect width="${w}" height="${h}" fill="url(#g)"/><path d="M0 ${h * .52} Q${w * .25} ${h * (.36 + (n % 3) * .05)} ${w * .5} ${h * .5} T${w} ${h * .44} V${h} H0z" fill="${b}"/><path d="M${w * .47} ${h * .5} L${w * .53} ${h * .5} L${w * .9} ${h} H${w * .1}z" fill="${c}"/><path d="M${w * .497} ${h * .52} h${w * .006} l${w * .006} ${h * .1} h-${w * .018}z M${w * .49} ${h * .68} h${w * .02} l${w * .01} ${h * .16} h-${w * .04}z" fill="#fff"/></svg>`; };
const p = await abrir(process.argv[3] || "pc", { mapa: true, tema: process.argv[4] || "dark", estado: { v: 1, curso: { japan: { h: {}, u: 5, t: 30 } }, dias: {}, records: { "mundo:facil": 14820, "racha:facil": 9 }, settings: { newPerDay: 0, level: "facil", recent: ["brazil", "spain", "japan"], lastPractice: { catId: "lineas", level: "facil" } }, confusion: { chile: { argentina: 4 }, sweden: { norway: 3 } } } });
await p.ctx.unroute(/openfreemap/); await rutas(p.ctx); await p.ctx.route(/learnablemeta|plonkit|pimg/, (r) => r.fulfill({ contentType: "image/svg+xml", body: calle(nf++) })); await p.ctx.route(/google\.com\/maps\/embed/, (r) => r.fulfill({ contentType: "text/html", body: `<body style="margin:0">${calle(2, 1600, 900)}` }));
await inicio(p); await p.evaluate(() => go("settings")); await p.waitForSelector("#lmimp"); await p.setInputFiles("#lmfile", "/home/claude/salida/plonk-mapas.json.gz"); await p.waitForSelector("#lmquita", { timeout: 60000 }); await p.waitForTimeout(3300);
const F = async (n, full) => { await p.waitForTimeout(1200); await p.screenshot({ path: `/tmp/cap2/v-${p.nombre}-${n}.png`, fullPage: !!full }); };
await p.evaluate(() => go("home")); await p.waitForSelector(".hero .sv iframe"); await F("inicio", 1); await p.evaluate(() => go("practice")); await F("practicar", 1);
await p.evaluate(() => go("country", "brazil")); await p.waitForSelector("#temas .ficha"); await F("brasil"); await F("brasil-todo", 1); await p.evaluate(() => go("countries")); await F("paises");
await p.evaluate(() => { PORTADA && (window.K = PORTADA.key); return jugar({ level: "facil" }); }); await p.waitForSelector("#abre"); console.log("la portada es la ronda 1:", await p.evaluate(() => K === juego.rondas[0].key)); await F("calle"); await p.evaluate(() => document.querySelector("#abre").click()); await p.waitForTimeout(500); await p.evaluate(() => mapaJ.fire("click", { latlng: L.latLng(20, 10) })); await F("mapa"); await p.click("#aqui"); await p.waitForSelector("#next"); await F("respuesta"); await p.evaluate(() => salJuego());
await p.waitForTimeout(400); await p.evaluate(async () => empezarTema("brazil", (await temasDe("brazil")).find((x) => x.id === "st:aisladores"))); await p.waitForSelector("#abre"); await p.evaluate(() => document.querySelector("#abre").click()); await p.waitForTimeout(400); await p.evaluate(() => mapaJ.fire("click", { latlng: L.latLng(-10, -50) })); await p.click("#aqui"); await p.waitForSelector("#next"); await F("respuesta2");
console.log(p.errores); process.exit(0);
