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
console.log("Mecánicas y coche");
{
  const p = await abrir("android", { estado: { v: 1, curso: {}, unlocked: ["spain"] } }); await inicio(p); await p.evaluate(() => loadCountry("spain")); await p.evaluate(() => loadCountry("brazil"));
  const pon = (id, text, extra = {}) => p.evaluate(([id, text, extra]) => { const t = { id, sub: null, text, img: "/images/brazil/x.png", imageLink: null, links: [], tags: [], ...extra }; idStep(DATA.brazil).tips.push(t); enrich(DATA.brazil); }, [id, text, extra]);
  const G = (n) => `https://goo.gl/maps/${n}`;
  await pon("var", ["In Generation 3 coverage, you can see two different cars:", `- A white car with a [**stubby antenna**](${G("a1")}).`, `- A white car with [**no antenna**](${G("a2")}).`]);
  ok(await p.evaluate(() => { const t = findTip("brazil/var"); return t.links.length === 2 && /no antenna/.test(varianteDe(t, t.links[1])) && /stubby/.test(varianteDe(t, t.links[0])) && /no antenna/.test(findTip("brazil/var~1").text[0]) && /En esta calle/.test(varianteHTML(t, { link: t.links[1] })); }), "si la pista cuenta dos cosas, dice cuál es la de esta calle");
  await pon("contra", ["Dead-end signs with a white upside down T are unique to this place.", `Most countries in Europe use [this sign](${G("c1")}).`, `- Switzerland car coverage is always [low-cam](${G("c2")}).`, `They are found [here](${G("c3")}).`]);
  ok(await p.evaluate(() => { const l = findTip("brazil/contra").links; return l.length === 1 && l[0].endsWith("c3"); }), "los ejemplos de lo contrario o de otro país no salen", await p.evaluate(() => findTip("brazil/contra").links.join()));
  ok(await p.evaluate(() => { const t = findTip("brazil/var"), L = (n, cats = ["coche"]) => ({ slug: "russia", cats, text: [], lm: { n, t: ["The black car with long antenna"] } }); return delCoche(t) && viaDe(t) === "" && delCoche(L("Red Car")) && !delCoche(L("Kalmykia")) && !delCoche(L("Generation 3")) && !delCoche(L("Lowcam")) && !delCoche(L("Red Car", ["postes"])); }), "sabe qué pistas son del coche, que ya no se ve en la calle");
  await p.evaluate(() => { session = null; S.settings.resp = "opciones"; beginSession({ mode: "practice", queue: [{ type: "practice", key: "brazil/var", q: "pais" }], pool: ["brazil", "spain"], catId: "coche", goal: 1, label: "x" }); });
  await p.waitForSelector(".opt:enabled"); ok(await p.evaluate(() => !document.querySelector(".media iframe") && !!document.querySelector(".media img") && /coche/.test(document.querySelector(".kind").textContent)), "el coche se pregunta con su foto"); await p.evaluate(() => endSession(true)); await p.waitForTimeout(400);
  await p.evaluate(() => go("practice")); await p.click("#mecs"); await p.waitForSelector(".mec"); ok(await p.evaluate(() => document.querySelectorAll(".mec").length >= 18 && currentTab === "mecanicas"), "hay un apartado de mecánicas"); ok((await desborda(p)) <= 0, "sin desplazarse de lado"); await foto(p, "37-mecanicas"); await p.click(".saltos [data-s=orienta]"); await p.waitForTimeout(700); await foto(p, "38-orientarse");
  await p.evaluate(() => { for (const id in MEC) CALLES_MEC[id] = id.startsWith("g") || ["low", "mala", "small"].includes(id) ? [{ p: "PANO_" + id + "_abcdefgh", a: 40, o: -3, h: 0, t: 0, z: 0, slug: "spain", m: id, link: "m:" + id }] : []; }); await p.click("#mquiz");
  for (let i = 0; i < 7; i++) { await p.waitForSelector(".opt:enabled"); if (!i) ok((await p.$$(".opt")).length === 4, "pregunta qué cámara es, con cuatro opciones"); await p.click(".opt"); await p.waitForSelector("#next"); if (!i) await foto(p, "39-camara"); await p.click("#next"); }
  await p.waitForSelector(".final"); await p.click("#home"); await p.waitForSelector(".mec"); await p.goBack(); await p.waitForTimeout(400); ok(await p.evaluate(() => !session), "y al acabar se vuelve"); ok(!p.errores.length, "sin errores", p.errores.join("; ")); await p.ctx.close();
}

process.exit(0);