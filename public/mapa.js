"use strict";
/* El mapa donde se marca: claro, con agua azul, carreteras y nombres, para que se lea como el de una partida de verdad.
   Se dibuja con MapLibre (BSD) sobre Leaflet y con los datos de OpenStreetMap que sirve OpenFreeMap: sin claves y sin límite.
   Si el aparato no puede (sin WebGL) o no llega internet, queda el de siempre. */

const M_AGUA = "#8fdaee", M_TIERRA = "#f5f3f0", M_VERDE = "#c3ecd0", M_TINTA = "#20262d", M_HALO = "#ffffff";
function estiloMapa() {
  // Nombres en español si los hay; si no, en letras latinas; y si tampoco, los de allí
  const nombre = ["coalesce", ["get", "name:es"], ["get", "name:latin"], ["get", "name"]];
  const por = (...z) => ["interpolate", ["linear"], ["zoom"], ...z], ancho = (...z) => ["interpolate", ["exponential", 1.4], ["zoom"], ...z];
  const de = (...c) => ["in", ["get", "class"], ["literal", c]];
  const via = (id, clases, min, color, w) => ({ id, type: "line", source: "o", "source-layer": "transportation", minzoom: min, filter: de(...clases), layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": color, "line-width": w } });
  const sitio = (id, filter, min, max, t, mas = {}) => ({ id, type: "symbol", source: "o", "source-layer": "place", minzoom: min, maxzoom: max, filter,
    layout: { "text-field": nombre, "text-font": mas.negrita ? ["Noto Sans Bold"] : ["case", ["==", ["get", "capital"], 2], ["literal", ["Noto Sans Bold"]], ["literal", ["Noto Sans Regular"]]], "text-size": t, "text-max-width": 7, "text-padding": 2, "symbol-sort-key": ["coalesce", ["get", "rank"], 99], ...(mas.l || {}) },
    paint: { "text-color": mas.c || M_TINTA, "text-halo-color": M_HALO, "text-halo-width": 1.6 } });
  const rango = ["coalesce", ["get", "rank"], 9], grande = (a, b) => ["case", ["<=", rango, 2], a, b];
  return {
    version: 8, glyphs: "https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf",
    sources: { o: { type: "vector", url: "https://tiles.openfreemap.org/planet" } },
    layers: [
      { id: "tierra", type: "background", paint: { "background-color": M_TIERRA } },
      { id: "verde", type: "fill", source: "o", "source-layer": "landcover", filter: de("wood", "grass", "wetland"), paint: { "fill-color": M_VERDE, "fill-opacity": .75, "fill-antialias": false } },
      { id: "arena", type: "fill", source: "o", "source-layer": "landcover", filter: ["==", ["get", "class"], "sand"], paint: { "fill-color": "#f8edcb", "fill-antialias": false } },
      { id: "hielo", type: "fill", source: "o", "source-layer": "landcover", filter: ["==", ["get", "class"], "ice"], paint: { "fill-color": "#ffffff", "fill-antialias": false } },
      { id: "parque", type: "fill", source: "o", "source-layer": "park", paint: { "fill-color": "#b3e6c4", "fill-opacity": .55 } },
      { id: "ciudad", type: "fill", source: "o", "source-layer": "landuse", filter: de("residential", "suburb", "neighbourhood", "commercial", "industrial"), paint: { "fill-color": "#e3e7ec" } },
      { id: "rio", type: "line", source: "o", "source-layer": "waterway", minzoom: 6, paint: { "line-color": "#7ccfe6", "line-width": por(6, .6, 14, 3) } },
      { id: "agua", type: "fill", source: "o", "source-layer": "water", paint: { "fill-color": M_AGUA } },
      via("v-menor", ["minor", "service"], 12, "#d3dae2", ancho(12, 1, 16, 8)),
      via("v-terciaria", ["tertiary", "secondary"], 8, "#c3cdd8", ancho(8, .7, 16, 11)),
      via("v-primaria", ["primary"], 6, "#a9bacb", ancho(6, .8, 16, 13)),
      via("v-nacional", ["trunk"], 5, "#8ba4bd", ancho(5, .9, 9, 2.2, 16, 15)),
      via("v-autopista", ["motorway"], 4, "#6f90b3", ancho(4, .8, 6, 1.6, 9, 2.8, 16, 17)),
      { id: "region", type: "line", source: "o", "source-layer": "boundary", minzoom: 2, filter: ["all", ["==", ["get", "admin_level"], 4], ["!=", ["get", "maritime"], 1]], paint: { "line-color": "#7d8a98", "line-width": por(2, .5, 5, 1.1, 9, 1.8), "line-dasharray": [4, 2] } },
      { id: "frontera", type: "line", source: "o", "source-layer": "boundary", filter: ["all", ["==", ["get", "admin_level"], 2], ["!=", ["get", "maritime"], 1]], layout: { "line-join": "round" }, paint: { "line-color": "#3f4a56", "line-width": por(0, .7, 3, 1.3, 6, 2, 10, 2.8) } },
      { id: "n-rio", type: "symbol", source: "o", "source-layer": "waterway", minzoom: 9, filter: ["==", ["get", "class"], "river"], layout: { "symbol-placement": "line", "text-field": nombre, "text-font": ["Noto Sans Italic"], "text-size": 12 }, paint: { "text-color": "#1b7590", "text-halo-color": "#ffffff", "text-halo-width": 1.2 } },
      { id: "n-via", type: "symbol", source: "o", "source-layer": "transportation_name", minzoom: 6, filter: ["all", ["has", "ref"], de("motorway", "trunk", "primary")], layout: { "symbol-placement": "line", "symbol-spacing": 260, "text-field": ["get", "ref"], "text-font": ["Noto Sans Bold"], "text-size": por(6, 10, 10, 12), "text-rotation-alignment": "viewport" }, paint: { "text-color": "#2f5a88", "text-halo-color": "#ffffff", "text-halo-width": 2.4 } },
      { id: "n-calle", type: "symbol", source: "o", "source-layer": "transportation_name", minzoom: 13, filter: ["!", ["has", "ref"]], layout: { "symbol-placement": "line", "text-field": nombre, "text-font": ["Noto Sans Regular"], "text-size": 12 }, paint: { "text-color": "#4a545f", "text-halo-color": "#ffffff", "text-halo-width": 1.6 } },
      { id: "n-mar", type: "symbol", source: "o", "source-layer": "water_name", minzoom: 2.6, layout: { "text-field": nombre, "text-font": ["Noto Sans Italic"], "text-size": por(2, 11, 6, 15), "text-max-width": 6 }, paint: { "text-color": "#1b7590", "text-halo-color": "#c5eef8", "text-halo-width": 1 } },
      sitio("n-pueblo", de("village", "suburb", "hamlet"), 10, 24, por(10, 11.5, 14, 14), { c: "#4a545f" }),
      sitio("n-villa", de("town"), 6.5, 24, por(6.5, 11.5, 10, 14, 14, 17)),
      sitio("n-ciudad", de("city"), 3, 24, ["interpolate", ["linear"], ["zoom"], 3, 11.5, 6, ["case", ["<=", rango, 5], 15, 13], 10, ["case", ["<=", rango, 5], 22, 17]]),
      sitio("n-region", de("state", "province"), 3.6, 9, por(3.6, 10.5, 6, 13, 9, 17), { c: "#5d6975", l: { "text-transform": "uppercase", "text-letter-spacing": .06 } }),
      sitio("n-pais", ["==", ["get", "class"], "country"], 0, 8, ["interpolate", ["linear"], ["zoom"], 0, grande(11, 9), 2, grande(13.5, 11.5), 4, grande(18, 15), 7, grande(26, 22)], { negrita: 1, c: "#11161b" }),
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
const conGL = () => !!(window.maplibregl && L.maplibreGL);
// Con MapLibre el zoom no salta de nivel en nivel ni estira una foto: se redibuja en cada fotograma
const opcionesMapa = () => (conGL() ? { zoomAnimation: false, zoomSnap: 0, scrollWheelZoom: false, doubleClickZoom: false, maxZoom: 17 } : { zoomSnap: .25, maxZoom: 17 });
function capaMapa(m) {
  if (conGL()) try {
    const g = L.maplibreGL({ style: estiloMapa(), attributionControl: false, fadeDuration: 0, interactive: false, padding: .15, cancelPendingTileRequestsWhileZooming: false, maxTileCacheZoomLevels: 12, refreshExpiredTiles: false });
    g._zoomStart = () => {}; g._pinchZoom = g._throttledUpdate = g._update; g.addTo(m); // sin animaciones, la capa se coloca en cada paso, también durante el zoom
    // En el mismo fotograma que las chinchetas, para que nada baile
    m.on("move zoom zoomend", () => { const gl = g.getMaplibreMap(); if (gl && gl.isStyleLoaded()) gl.redraw(); });
    zoomSuave(m); m.capaGL = g;
    m.attributionControl?.addAttribution(CREDITO_OSM + ', <a href="https://openfreemap.org" target="_blank" rel="noopener">OpenFreeMap</a>, © OpenMapTiles'); return g;
  } catch {}
  return L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: CREDITO_OSM }).addTo(m);
}
function zoomSuave(m) {
  let meta = null, punto = null, lugar = null, antes = 0, raf = 0;
  const limita = (z) => Math.max(m.getMinZoom(), Math.min(m.getMaxZoom(), z));
  const para = () => { if (!raf) return; cancelAnimationFrame(raf); raf = 0; meta = null; m._moveEnd(true); };
  const paso = (t) => {
    raf = 0; if (!m._loaded || !m._mapPane) return;
    const dt = Math.min(50, Math.max(8, t - antes)); antes = t;
    let z = m.getZoom() + (meta - m.getZoom()) * (1 - Math.exp(-dt / 65)); const fin = Math.abs(meta - z) < .004; if (fin) z = meta;
    m._move(m.unproject(m.project(lugar, z).subtract(punto.subtract(m.getSize().divideBy(2))), z), z);
    if (fin) { meta = null; m._moveEnd(true); } else raf = requestAnimationFrame(paso);
  };
  const ve = (cuanto, p) => {
    const z = limita((raf ? meta : m.getZoom()) + cuanto); if (!raf && z === m.getZoom()) return;
    // Desde el centro exacto: con los píxeles redondeados, el sitio se iría corriendo a cada golpe de rueda
    if (!raf || !punto || !punto.equals(p)) lugar = m.unproject(m.project(m.getCenter(), m.getZoom()).add(p.subtract(m.getSize().divideBy(2))), m.getZoom());
    punto = p; meta = z;
    if (!raf) { m._stop(); m._moveStart(true, false); antes = performance.now(); raf = requestAnimationFrame(paso); }
  };
  const centro = () => m.getSize().divideBy(2);
  m.zoomIn = (n = 1) => (ve(n, centro()), m); m.zoomOut = (n = 1) => (ve(-n, centro()), m);
  L.DomEvent.on(m.getContainer(), "wheel", (e) => {
    L.DomEvent.stop(e); const px = e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 300 : 1); if (!px) return;
    // Un golpe de rueda, casi un nivel; con el panel táctil (deltas pequeños), poco a poco
    ve(-Math.max(-1, Math.min(1, px / (e.ctrlKey ? 30 : 120))), m.mouseEventToContainerPoint(e));
  });
  m.on("dblclick", (e) => ve(1, e.containerPoint));
  m.on("mousedown", para); m.on("unload", () => cancelAnimationFrame(raf));
}
