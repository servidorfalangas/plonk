// El progreso compartido entre aparatos. Aquí solo entran y salen bytes comprimidos: el que combina es la app.
// Cada persona tiene una clave larga al azar (128 bits) que solo está en sus aparatos; se pasa de uno a otro con un código corto de un solo uso.
// almacen: { lee(k), pon(k, datos, { rev, nuevo }), borra(k), lista(prefijo) }. Va aparte para poder probarlo sin Netlify.
const LETRAS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789", CLAVE = /^[0-9a-f]{32}$/, CODIGO = /^[A-HJKMNP-Z2-9]{6}$/;
const MAX = 1.5e6, MAX_PERSONAS = 40, VALE = 10 * 60000;
const nada = (status) => new Response(null, { status, headers: { "cache-control": "no-store" } });
const json = (d, status = 200) => Response.json(d, { status, headers: { "cache-control": "no-store" } });
const nombre = async (clave) => "p/" + [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(clave)))].map((b) => b.toString(16).padStart(2, "0")).join("");
const propia = (req) => { try { return new URL(req.headers.get("origin")).host === new URL(req.url).host; } catch { return false; } };

export async function progreso(req, almacen) {
  const ruta = new URL(req.url).pathname, clave = req.headers.get("x-clave") || "";
  if (req.method !== "GET" && !propia(req)) return nada(403);

  if (ruta === "/api/enlace" && req.method === "POST") {
    const { codigo } = await req.json().catch(() => ({}));
    if (codigo !== undefined) { // gastar un código: devuelve la clave una sola vez
      if (!CODIGO.test(codigo)) return nada(404);
      const e = await almacen.lee("e/" + codigo); if (!e) return nada(404);
      await almacen.borra("e/" + codigo);
      const d = JSON.parse(new TextDecoder().decode(e.datos)); return d.hasta > Date.now() ? json({ clave: d.clave }) : nada(404);
    }
    if (!CLAVE.test(clave) || !(await almacen.lee(await nombre(clave)))) return nada(404);
    for (const k of await almacen.lista("e/")) { const e = await almacen.lee(k); if (e && JSON.parse(new TextDecoder().decode(e.datos)).hasta < Date.now()) await almacen.borra(k); }
    const nuevo = [...crypto.getRandomValues(new Uint32Array(6))].map((n) => LETRAS[n % LETRAS.length]).join("");
    const r = await almacen.pon("e/" + nuevo, new TextEncoder().encode(JSON.stringify({ clave, hasta: Date.now() + VALE })), { nuevo: true });
    return r ? json({ codigo: nuevo }) : nada(503);
  }

  if (ruta !== "/api/progreso") return nada(404);
  if (!CLAVE.test(clave)) return nada(400);
  const k = await nombre(clave), rev = decodeURIComponent(req.headers.get("x-rev") || "");
  if (req.method === "GET") {
    const h = await almacen.lee(k); if (!h) return nada(404);
    if (rev && h.rev === rev) return nada(204);
    return new Response(h.datos, { headers: { "content-type": "application/octet-stream", "cache-control": "no-store", "x-rev": encodeURIComponent(h.rev) } });
  }
  if (req.method === "PUT") {
    const datos = await req.arrayBuffer(); if (datos.byteLength > MAX) return nada(413); if (datos.byteLength < 20) return nada(400);
    if (!rev && (await almacen.lista("p/")).length >= MAX_PERSONAS) return nada(507);
    // Solo se guarda encima de lo que ya se ha visto: si el otro aparato ha subido algo entretanto, hay que combinar otra vez
    const r = await almacen.pon(k, datos, rev ? { rev } : { nuevo: true });
    return r ? new Response(null, { status: 204, headers: { "cache-control": "no-store", "x-rev": encodeURIComponent(r) } }) : nada(412);
  }
  return nada(405);
}
