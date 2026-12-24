import { getStore } from "@netlify/blobs";
import { progreso } from "../lib/progreso.mjs";

// «strong»: lo que acaba de subir un aparato lo ve el otro al momento
export default (req) => {
  const s = getStore({ name: "plonk-progreso", consistency: "strong" });
  return progreso(req, {
    lee: async (k) => { const r = await s.getWithMetadata(k, { type: "arrayBuffer" }); return r && { datos: r.data, rev: r.etag }; },
    pon: async (k, datos, { rev, nuevo }) => { const r = await s.set(k, datos instanceof Uint8Array ? datos.slice().buffer : datos, nuevo ? { onlyIfNew: true } : { onlyIfMatch: rev }); return r.modified ? r.etag : null; },
    borra: (k) => s.delete(k),
    lista: async (prefix) => (await s.list({ prefix })).blobs.map((b) => b.key),
  });
};

export const config = { path: ["/api/progreso", "/api/enlace"], method: ["GET", "PUT", "POST"] };
