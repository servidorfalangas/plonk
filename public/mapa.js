"use strict";
/* El mapa donde se marca: claro, con agua azul, carreteras y nombres, para que se lea como el de una partida de verdad.
   Se dibuja con MapLibre (BSD) sobre Leaflet y con los datos de OpenStreetMap que sirve OpenFreeMap: sin claves y sin límite.
   Si el aparato no puede (sin WebGL) o no llega internet, queda el de siempre. */

const M_AGUA = "#90daee", M_TIERRA = "#f7f6f4", M_VERDE = "#d3f1de", M_TINTA = "#3c4654", M_HALO = "#ffffff";
function estiloMapa() {
  // Nombres en español si los hay; si no, en letras latinas; y si tampoco, los de allí
  const nombre = ["coalesce", ["get", "name:es"], ["get", "name:latin"], ["get", "name"]];
  const por = (...z) => ["interpolate", ["linear"], ["zoom"], ...z], ancho = (...z) => ["interpolate", ["exponential", 1.4], ["zoom"], ...z];
  const via = (id, clases, min, color, w) => ({ id, type: "line", source: "o", "source-layer": "transportation", minzoom: min, filter: ["in", ["get", "class"], ["literal", clases]], layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": color, "line-width": w } });
  const sitio = (id, clases, min, max, mas) => ({ id, type: "symbol", source: "o", "source-layer": "place", minzoom: min, maxzoom: max, filter: mas.filter || ["in", ["get", "class"], ["literal", clases]],
    layout: { "text-field": nombre, "text-font": [mas.negrita ? "Noto Sans Bold" : "Noto Sans Regular"], "text-size": mas.t, "text-max-width": 7, "text-padding": 3, "symbol-sort-key": ["coalesce", ["get", "rank"], 99], ...(mas.l || {}) },
    paint: { "text-color": mas.c || M_TINTA, "text-halo-color": M_HALO, "text-halo-width": 1.4 } });
  return {
    version: 8, glyphs: "https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf",
    sources: { o: { type: "vector", url: "https://tiles.openfreemap.org/planet" } },
    layers: [
      { id: "tierra", type: "background", paint: { "background-color": M_TIERRA } },
      { id: "verde", type: "fill", source: "o", "source-layer": "landcover", filter: ["in", ["get", "class"], ["literal", ["wood", "grass", "wetland"]]], paint: { "fill-color": M_VERDE, "fill-opacity": .7, "fill-antialias": false } },
      { id: "arena", type: "fill", source: "o", "source-layer": "landcover", filter: ["==", ["get", "class"], "sand"], paint: { "fill-color": "#f6eed4", "fill-antialias": false } },
      { id: "hielo", type: "fill", source: "o", "source-layer": "landcover", filter: ["==", ["get", "class"], "ice"], paint: { "fill-color": "#ffffff", "fill-antialias": false } },
      { id: "parque", type: "fill", source: "o", "source-layer": "park", paint: { "fill-color": "#c5ecd4", "fill-opacity": .6 } },
      { id: "ciudad", type: "fill", source: "o", "source-layer": "landuse", filter: ["in", ["get", "class"], ["literal", ["residential", "suburb", "neighbourhood", "commercial", "industrial"]]], paint: { "fill-color": "#e9ebef" } },
      { id: "rio", type: "line", source: "o", "source-layer": "waterway", minzoom: 7, paint: { "line-color": M_AGUA, "line-width": por(7, .6, 14, 2.5) } },
      { id: "agua", type: "fill", source: "o", "source-layer": "water", filter: ["!=", ["get", "brunnel"], "tunnel"], paint: { "fill-color": M_AGUA } },
      via("v-menor", ["minor", "service"], 12, "#dbe1e8", ancho(12, .8, 16, 7)),
      via("v-terciaria", ["tertiary", "secondary"], 9, "#cfd8e1", ancho(9, .7, 16, 10)),
      via("v-primaria", ["primary"], 7, "#bccad8", ancho(7, .7, 16, 12)),
      via("v-nacional", ["trunk"], 5, "#a6bbd0", ancho(5, .6, 16, 14)),
      via("v-autopista", ["motorway"], 4, "#8ba5c1", ancho(4, .7, 16, 16)),
      { id: "region", type: "line", source: "o", "source-layer": "boundary", minzoom: 2.5, filter: ["all", ["==", ["get", "admin_level"], 4], ["!=", ["get", "maritime"], 1]], paint: { "line-color": "#9aa6b4", "line-width": por(3, .5, 8, 1.2), "line-dasharray": [3, 2] } },
      { id: "frontera", type: "line", source: "o", "source-layer": "boundary", filter: ["all", ["==", ["get", "admin_level"], 2], ["!=", ["get", "maritime"], 1]], layout: { "line-join": "round" }, paint: { "line-color": "#6b7683", "line-width": por(1, .6, 5, 1.3, 10, 2) } },
      { id: "n-rio", type: "symbol", source: "o", "source-layer": "waterway", minzoom: 10, filter: ["==", ["get", "class"], "river"], layout: { "symbol-placement": "line", "text-field": nombre, "text-font": ["Noto Sans Italic"], "text-size": 11 }, paint: { "text-color": "#2b7f98", "text-halo-color": "#e4f6fb", "text-halo-width": 1 } },
      { id: "n-via", type: "symbol", source: "o", "source-layer": "transportation_name", minzoom: 6, filter: ["all", ["has", "ref"], ["in", ["get", "class"], ["literal", ["motorway", "trunk", "primary"]]]], layout: { "symbol-placement": "line", "symbol-spacing": 320, "text-field": ["get", "ref"], "text-font": ["Noto Sans Bold"], "text-size": 10, "text-rotation-alignment": "viewport" }, paint: { "text-color": "#48617a", "text-halo-color": "#ffffff", "text-halo-width": 2 } },
      { id: "n-calle", type: "symbol", source: "o", "source-layer": "transportation_name", minzoom: 13, filter: ["!", ["has", "ref"]], layout: { "symbol-placement": "line", "text-field": nombre, "text-font": ["Noto Sans Regular"], "text-size": 11 }, paint: { "text-color": "#5c6673", "text-halo-color": "#ffffff", "text-halo-width": 1.4 } },
      { id: "n-mar", type: "symbol", source: "o", "source-layer": "water_name", layout: { "text-field": nombre, "text-font": ["Noto Sans Italic"], "text-size": por(1, 10, 6, 14), "text-max-width": 6 }, paint: { "text-color": "#2b7f98", "text-halo-color": "#bfeaf6", "text-halo-width": 1 } },
      sitio("n-pueblo", ["village", "suburb"], 10, 24, { t: por(10, 10.5, 14, 13), c: "#5c6673" }),
      sitio("n-villa", ["town"], 7, 24, { t: por(7, 10.5, 14, 15) }),
      sitio("n-region", ["state", "province"], 4, 9, { t: por(4, 10, 8, 14), c: "#7a8594", l: { "text-transform": "uppercase", "text-letter-spacing": .08 } }),
      sitio("n-ciudad", ["city"], 3.5, 24, { t: por(3.5, 10.5, 8, 15, 14, 19) }),
      sitio("n-pais", [], 1, 9, { filter: ["==", ["get", "class"], "country"], negrita: 1, c: "#1f2937", t: ["interpolate", ["linear"], ["zoom"], 1, ["case", ["<=", ["coalesce", ["get", "rank"], 6], 2], 11, 9], 5, ["case", ["<=", ["coalesce", ["get", "rank"], 6], 2], 18, 14]] }),
    ],
  };
}
let glListo = null;
const hayGL = (() => { let r = null; return () => { if (r === null) try { const c = document.createElement("canvas"); r = !!(c.getContext("webgl2") || c.getContext("webgl")); } catch { r = false; } return r; }; })();
const traeScript = (src) => new Promise((si, no) => { const s = document.createElement("script"); s.src = src; s.onload = si; s.onerror = () => { s.remove(); no(new Error("mapa")); }; document.head.append(s); });
function cargaGL() {
  if (!hayGL()) return Promise.resolve(false);
  return (glListo = glListo || (async () => {
    const c = document.createElement("link"); c.rel = "stylesheet"; c.href = "/lib/maplibre-gl.css"; document.head.prepend(c);
    await traeScript("/lib/maplibre-gl.js"); await traeScript("/lib/leaflet-maplibre.js"); return !!L.maplibreGL;
  })().catch(() => { glListo = null; return false; }));
}
const CREDITO_OSM = '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>';
function capaMapa(m) {
  if (window.maplibregl && L.maplibreGL) try {
    const g = L.maplibreGL({ style: estiloMapa(), attributionControl: false, fadeDuration: 0, interactive: false, padding: .1 }).addTo(m);
    m.attributionControl.addAttribution(CREDITO_OSM + ' · <a href="https://openfreemap.org" target="_blank" rel="noopener">OpenFreeMap</a> · © OpenMapTiles'); return g;
  } catch {}
  return L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: CREDITO_OSM }).addTo(m);
}
