// Servidor de mentira para probar la app en local, sin Netlify ni Plonkit.
//   node dev/servidor.mjs [puerto]
// Sirve public/ e inventa los países, las pistas y las fotos (nada es contenido real).
import http from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { progreso } from "../netlify/lib/progreso.mjs";

const PUBLIC = fileURLToPath(new URL("../public", import.meta.url));
const TIPOS = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".json": "application/json" };

const CODIGOS = `spain:ES united-states:US japan:JP brazil:BR russia:RU united-kingdom:GB france:FR germany:DE italy:IT australia:AU
canada:CA mexico:MX south-africa:ZA india:IN thailand:TH poland:PL argentina:AR indonesia:ID turkey:TR netherlands:NL sweden:SE norway:NO
finland:FI portugal:PT south-korea:KR new-zealand:NZ chile:CL colombia:CO peru:PE philippines:PH malaysia:MY kenya:KE greece:GR romania:RO
ukraine:UA ireland:IE belgium:BE austria:AT switzerland:CH denmark:DK czechia:CZ hungary:HU slovakia:SK croatia:HR slovenia:SI serbia:RS
bulgaria:BG lithuania:LT latvia:LV estonia:EE israel-west-bank:IL taiwan:TW bangladesh:BD sri-lanka:LK cambodia:KH vietnam:VN mongolia:MN
kazakhstan:KZ ecuador:EC bolivia:BO uruguay:UY guatemala:GT dominican-republic:DO botswana:BW ghana:GH nigeria:NG senegal:SN uganda:UG
tunisia:TN united-arab-emirates:AE jordan:JO alaska:US-AK hawaii:US-HI azores:PT-AZ madeira:PT-MA iceland:IS albania:AL andorra:AD
montenegro:ME north-macedonia:MK malta:MT monaco:MC luxembourg:LU san-marino:SM faroe-islands:FO greenland:GL gibraltar:GI isle-of-man:IM
jersey:JE laos:LA nepal:NP bhutan:BT pakistan:PK kyrgyzstan:KG singapore:SG hong-kong:HK macau:MO qatar:QA oman:OM lebanon:LB rwanda:RW
lesotho:LS eswatini:SZ madagascar:MG reunion:RE martinique:MQ curacao:CW puerto-rico:PR costa-rica:CR panama:PA paraguay:PY
guam:GU american-samoa:AS christmas-island:CX namibia:NA sao-tome-and-principe:ST vanuatu:VU bermuda:BM falkland-islands:FK`
  .split(/\s+/).map((x) => x.split(":"));
const CONT = ["Europe", "Asia", "Africa", "North America", "South America", "Oceania"];
const titulo = (s) => s.split("-").map((w) => w[0].toUpperCase() + w.slice(1)).join(" ");
export const PAISES = CODIGOS.map(([slug, code], i) => ({ slug, code, title: titulo(slug), cat: [CONT[i % CONT.length]] }));

const TIPOS_PISTA = [["bollard", "Bollards"], ["pole", "Utility poles"], ["roadline", "Road lines"], ["chevron/sign", "Signs"],
  ["license plates", "Plates"], ["language", "Language"], ["vegetation", "Vegetation"], ["architecture", "Houses"]];
// Sitios (inventados) dentro de algunos países, para las preguntas de mapa
const SITIOS = { spain: [40.4, -3.7], japan: [33.8, 133.5], brazil: [-15.8, -47.9], russia: [62, 170], chile: [-33.4, -70.6] };
// En los demás, el centro del trozo más grande del país
try {
  const geo = JSON.parse(await readFile(PUBLIC + "/mapas/mundo-geo.json"));
  for (const { slug, code } of PAISES) { const g = (geo[code.slice(0, 2)] || []).sort((a, b) => b.length - a.length)[0]; if (g && !SITIOS[slug]) SITIOS[slug] = [0, 1].map((i) => +(g.reduce((t, p) => t + p[i], 0) / g.length).toFixed(3)); }
  // Hawái, Alaska y Estados Unidos tienen el mismo código, y alguno no sale en el mapa: que no compartan calles
  const ya = new Map(); PAISES.forEach(({ slug }, i) => { const c = (SITIOS[slug] = SITIOS[slug] || [0.5, i * 0.1]), k = c.join(), n = ya.get(k) || 0; ya.set(k, n + 1); if (n) SITIOS[slug] = [c[0], +(c[1] + n * 0.1).toFixed(3)]; });
} catch {}
const enlaceA = (slug, n) => `https://www.google.com/maps/@40.1${n},-3.2${n},3a,75y,120h,90t/data=!3m6!1e1!3m4!1sPANO_${slug.replace(/-/g, "_")}_${n}_abcdef!2e0`;
function pistas(slug, paso, cuantas) {
  const enlace = (s, n) => enlaceA(s, n + { id: 0, re: 200, sp: 400, ma: 600 }[paso]); // cada pista, sus propios sitios
  return Array.from({ length: cuantas }, (_, i) => {
    const [tag, sub] = TIPOS_PISTA[i % TIPOS_PISTA.length];
    const otro = PAISES[(i * 7 + slug.length) % PAISES.length].title;
    return { kind: "tip", id: `${paso}-${i}`, tags: i % 5 === 4 ? [] : [tag], data: {
      text: [`Invented tip ${i} about **${sub.toLowerCase()}** in ${titulo(slug)}, seen [here](${enlace(slug, i + 1)}) and [here too](${enlace(slug, i + 50)}).`,
        `- A made-up detail for testing\n- Another one, with a longer sentence so that the text wraps over several lines on a phone`,
        `NOTE: do not mix it up with [${otro}](${enlace("otro", i)}).`],
      image: i % 6 === 5 ? null : { imageUrl: `/images/${slug}/${paso}-${i}.png`, imageLink: i % 2 ? enlace(slug, i + 90) : null } } };
  });
}
const pagina = (data) => `<!doctype html><script id="__PRELOADED_DATA__" type="application/json">${JSON.stringify(data)}</script>`;
const mapaDeZonas = (slug) => ({ kind: "tip", id: "mapa-1", tags: ["pole"], data: { text: ["Every region here has a **distinct** pole plate."], image: { imageUrl: `/images/${slug}/area_codes_map.png`, imageLink: null } } });
const guia = (p) => ({ data: { public: { ...p, updatedAt: "2026-01-01", steps: [
  { kind: "tip", title: `Identifying ${p.title}`, items: [{ kind: "subsection", title: "Basics" }, ...pistas(p.slug, "id", 10), mapaDeZonas(p.slug)] },
  { kind: "tip", title: "Regional and province-specific clues", items: [...pistas(p.slug, "re", 24), mapaDeZonas(p.slug)] },
  { kind: "tip", title: "Spotlight", items: pistas(p.slug, "sp", 8) },
  { kind: "tip", title: "Maps and resources", items: pistas(p.slug, "ma", 4) } ] } } });
const foto = (ruta) => {
  const h = [...ruta].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 360, 7);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400"><rect width="600" height="400" fill="hsl(${h} 45% 70%)"/><rect y="250" width="600" height="150" fill="hsl(${h} 20% 40%)"/><path d="M290 90h20v230h-20z" fill="#444"/><text x="300" y="60" font-size="26" text-anchor="middle" font-family="sans-serif">foto inventada</text></svg>`;
};

export function crearServidor({ retraso = 0 } = {}) {
  const compartida = new Map();
  const cuenta = {};
  // El progreso compartido, con la misma función que en Netlify pero guardado en memoria
  const caja = new Map(); let nrev = 0;
  const almacen = { lee: async (k) => caja.get(k) || null, borra: async (k) => caja.delete(k), lista: async (p) => [...caja.keys()].filter((k) => k.startsWith(p)),
    pon: async (k, datos, { rev, nuevo }) => { const h = caja.get(k); if (nuevo ? h : h?.rev !== rev) return null; const n = `"r${++nrev}"`; caja.set(k, { datos, rev: n }); return n; } };
  const srv = http.createServer(async (req, res) => {
    const url = new URL(req.url, "http://x");
    const ruta = decodeURIComponent(url.pathname);
    const clave = ruta.replace(/^\/(pk|pimg|api\/\w+).*/, "/$1");
    cuenta[clave] = (cuenta[clave] || 0) + 1;
    const envia = (code, tipo, cuerpo) => { res.writeHead(code, { "content-type": tipo, "cache-control": "no-cache" }); res.end(cuerpo); };
    if (srv.retraso) await new Promise((r) => setTimeout(r, srv.retraso));
    if (ruta === "/pk/guide") return envia(200, TIPOS[".html"], pagina({ data: PAISES }));
    if (ruta.startsWith("/pk/")) {
      const p = PAISES.find((x) => x.slug === ruta.slice(4));
      return p ? envia(200, TIPOS[".html"], pagina(guia(p))) : envia(404, "text/plain", "no está");
    }
    if (ruta.startsWith("/pimg/") && srv.sinFotos) return envia(502, "text/plain", "sin fotos");
    if (ruta.startsWith("/pimg/")) return envia(200, "image/svg+xml", foto(ruta));
    if (ruta.startsWith("/api/c/")) {
      const slug = ruta.slice(7);
      if (req.method === "PUT") {
        let t = ""; for await (const ch of req) t += ch;
        compartida.set(slug, JSON.stringify({ ...JSON.parse(t), _t: Date.now() })); res.writeHead(204); return res.end();
      }
      return compartida.has(slug) ? envia(200, "application/json", compartida.get(slug)) : envia(404, "application/json", "{}");
    }
    if (ruta === "/api/progreso" || ruta === "/api/enlace") {
      const trozos = []; for await (const ch of req) trozos.push(ch);
      const r = await progreso(new Request("http://" + req.headers.host + req.url, { method: req.method, headers: req.headers, ...(req.method === "GET" ? {} : { body: Buffer.concat(trozos) }) }), almacen);
      res.writeHead(r.status, Object.fromEntries(r.headers)); return res.end(Buffer.from(await r.arrayBuffer()));
    }
    if (ruta === "/api/resolve") {
      const m = (url.searchParams.get("u") || "").match(/!1s([\w-]+)!/);
      return envia(200, "application/json", JSON.stringify(m ? { pano: m[1], ...(([a, o], n) => ({ lat: +(a + (n % 30) * 0.002).toFixed(5), lng: +(o + Math.floor(n / 30) * 0.002).toFixed(5) }))(SITIOS[m[1].replace(/^PANO_|_\d+_abcdef$/g, "").replace(/_/g, "-")] || [0, 0], +(m[1].match(/_(\d+)_abcdef$/) || [])[1] || 0), heading: 0, pitch: 0, fov: 75 } : { dead: true }));
    }
    try {
      const f = normalize(join(PUBLIC, ruta === "/" ? "index.html" : ruta));
      if (!f.startsWith(PUBLIC)) throw 0;
      envia(200, TIPOS[extname(f)] || "application/octet-stream", await readFile(f));
    } catch { envia(404, "text/plain", "no está"); }
  });
  srv.retraso = retraso; srv.cuenta = cuenta; srv.caja = caja;
  return srv;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const puerto = +process.argv[2] || 8888;
  crearServidor().listen(puerto, () => console.log(`Plonk de prueba en http://localhost:${puerto}`));
}
