#!/usr/bin/env python3
"""Lo que en Netlify hacían las funciones de Plonk, para el VPS. Solo escucha dentro de la máquina: a la calle da la cara Caddy.
  GET /api/c/<país>      la guía de un país, si ya está guardada
  PUT /api/c/<país>      la guarda (solo la propia app; se limpia y solo entra si es más nueva)
  GET /api/resolve?u=…   de un enlace de Google Maps a su panorámica
Uso: servidor.py [puerto]         ·   servidor.py --copia https://web-de-antes  (trae las guías ya guardadas allí)"""
import http.client, http.server, json, os, re, sys, tempfile, threading, time, urllib.error, urllib.parse, urllib.request
from datetime import datetime, timezone
DATOS = os.environ.get("STATE_DIRECTORY") or os.environ.get("PLONK_DATOS") or os.path.join(os.path.dirname(os.path.abspath(__file__)), "datos")
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36"
SLUG = re.compile(r"[a-z0-9-]{2,60}")
MAPS = re.compile(r"https://(goo\.gl/maps/|maps\.app\.goo\.gl/|(www\.)?google\.[a-z.]{2,8}/maps)")
HOST = re.compile(r"(^|\.)(goo\.gl|google\.(com|[a-z]{2}|co\.[a-z]{2}|com\.[a-z]{2}))$")
CERROJO, CACHE = threading.Lock(), {}

def lee(slug):
    try:
        with open(f"{DATOS}/{slug}.json", encoding="utf-8") as f: return json.load(f)
    except (OSError, ValueError): return None
def guarda(slug, d):
    os.makedirs(DATOS, exist_ok=True)
    fd, tmp = tempfile.mkstemp(dir=DATOS)
    with os.fdopen(fd, "w", encoding="utf-8") as f: json.dump(d, f, ensure_ascii=False, separators=(",", ":"))
    os.replace(tmp, f"{DATOS}/{slug}.json")
def fecha(x):
    try:
        d = datetime.fromisoformat(str(x).replace("Z", "+00:00")); return (d if d.tzinfo else d.replace(tzinfo=timezone.utc)).timestamp()
    except ValueError: return None
def texto(x, tope=4000): return x[:tope] if isinstance(x, str) else None

def limpia(d, slug):
    """Se rehace el objeto solo con los campos conocidos y valores seguros."""
    if not isinstance(d, dict) or d.get("v") != 2 or d.get("slug") != slug or not isinstance(d.get("steps"), list) or len(d["steps"]) > 20: raise ValueError
    pasos = []
    for st in d["steps"]:
        if not isinstance(st.get("tips"), list) or len(st["tips"]) > 400: raise ValueError
        tips = []
        for t in st["tips"]:
            if not re.fullmatch(r"[\w-]{1,40}", t.get("id") if isinstance(t.get("id"), str) else "", re.A) or not isinstance(t.get("text"), list): raise ValueError
            img, enlace = texto(t.get("img"), 300), t.get("imageLink")
            tips.append(dict(id=t["id"], sub=texto(t.get("sub"), 200), text=[x[:4000] for x in t["text"][:40] if isinstance(x, str)],
                img=img if img and re.fullmatch(r"/images/[\w\-./%() ]+", img, re.A) and ".." not in img else None,
                imageLink=enlace[:600] if isinstance(enlace, str) and MAPS.match(enlace) else None,
                links=[l[:600] for l in (t.get("links") or []) if isinstance(l, str) and MAPS.match(l)][:30],
                tags=[x[:40] for x in (t.get("tags") or []) if isinstance(x, str) and x][:10]))
        pasos.append(dict(index=st.get("index") if isinstance(st.get("index"), int) else 0, title=texto(st.get("title"), 200) or "", tips=tips))
    if not isinstance(d.get("title"), str): raise ValueError
    return dict(v=2, slug=slug, title=d["title"][:120], code=texto(d.get("code"), 16), cat=[c[:40] for c in (d.get("cat") or []) if isinstance(c, str) and c][:4], updatedAt=texto(d.get("updatedAt"), 40), _t=int(time.time() * 1000), steps=pasos)
def entra(nuevo, hay):
    """Lo guardado solo se cambia por una versión más nueva, y no por una a la que le falte la mitad."""
    if not hay: return True
    n = lambda x: sum(len(s["tips"]) for s in x["steps"]); f, a = fecha(nuevo["updatedAt"]), fecha(hay.get("updatedAt")) or 0
    vieja = time.time() - (hay.get("_t") or 0) / 1000 > 20 * 86400
    return f is not None and (f > a or (vieja and f == a)) and f <= time.time() + 86400 and n(nuevo) >= n(hay) / 2

# ---------- enlaces de Google Maps ----------
class SinSaltos(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *a, **k): return None
ABRE = urllib.request.build_opener(SinSaltos)
def pide(url, tope=2_000_000):
    try:
        r = ABRE.open(urllib.request.Request(url, headers={"User-Agent": UA, "Accept-Language": "es-ES,es;q=0.9"}), timeout=8)
    except urllib.error.HTTPError as e: r = e
    with r: return r.status if hasattr(r, "status") else r.code, r.headers.get("Location"), r.read(tope)
def num(x):
    try: return float(x)
    except (TypeError, ValueError): return 0
def deMapa(url):
    try:
        p = urllib.parse.urlsplit(url); q = urllib.parse.parse_qs(p.query)
        if (p.hostname or "").startswith("consent.") and q.get("continue"): url = q["continue"][0]; q = urllib.parse.parse_qs(urllib.parse.urlsplit(url).query)
    except ValueError: return None
    if q.get("pano"):
        v = (q.get("viewpoint", [""])[0].split(",") + ["", ""])[:2]
        return dict(pano=q["pano"][0], lat=num(v[0]), lng=num(v[1]), heading=num(q.get("heading", [0])[0]), pitch=num(q.get("pitch", [0])[0]), fov=num(q.get("fov", [0])[0]) or 75)
    pano, at = re.search(r"!1s([A-Za-z0-9_\-]{10,})!2e0", url), re.search(r"@(-?\d+\.\d+),(-?\d+\.\d+),([^/?]*)", url)
    if not pano and not at: return None
    out = dict(pano=pano[1] if pano else None)
    if at:
        out.update(lat=float(at[1]), lng=float(at[2]))
        for t in at[3].split(","):
            m = re.fullmatch(r"(-?[\d.]+)([yht])", t)
            if m: out[{"y": "fov", "h": "heading", "t": "pitch"}[m[2]]] = num(m[1]) - (90 if m[2] == "t" else 0)
    return out
def resuelve(url):
    for _ in range(6):
        d = deMapa(url)
        if d and d.get("pano"): return d
        p = urllib.parse.urlsplit(url)
        if p.scheme != "https" or not HOST.search(p.hostname or "") or p.port not in (None, 443): raise ValueError("host no permitido")
        _, a, cuerpo = pide(url)
        if not a:
            m = re.search(r"https://www\.google\.[a-z.]+/maps/@[^\"'\s<]+", cuerpo.decode("utf-8", "replace"))
            return deMapa(m[0].replace("\\u0026", "&")) if m else deMapa(url)
        url = urllib.parse.urljoin(url, a)
    return deMapa(url)
def viva(pano):
    est, _, b = pide(f"https://streetviewpixels-pa.googleapis.com/v1/thumbnail?cb_client=maps_sv.tactile&w=200&h=100&yaw=0&pitch=0&thumbfov=100&panoid={urllib.parse.quote(pano)}")
    if est in (400, 404): return False
    if est != 200: raise OSError(f"miniatura {est}")   # fallo pasajero: no se da por muerta
    return len(b) > 1500
def enlace(u):
    if u in CACHE: return CACHE[u]
    d = resuelve(u)
    r = dict(dead=True) if not d or not d.get("pano") or not re.fullmatch(r"[\w-]{10,}", d["pano"], re.A) or not viva(d["pano"]) else d
    if len(CACHE) > 20000: CACHE.clear()
    CACHE[u] = r; return r

class M(http.server.BaseHTTPRequestHandler):
    protocol_version, timeout, server_version, sys_version = "HTTP/1.1", 20, "plonk", ""
    def log_message(self, *a): pass
    def manda(self, estado, d=None, cache="no-store"):
        b = b"" if d is None else json.dumps(d, ensure_ascii=False).encode()
        self.send_response(estado)
        if d is not None: self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", cache)
        if estado != 204: self.send_header("Content-Length", str(len(b)))
        self.end_headers(); self.wfile.write(b)
    def pais(self):
        s = urllib.parse.urlsplit(self.path).path.removeprefix("/api/c/"); return s if SLUG.fullmatch(s) else None
    def do_GET(self):
        p = urllib.parse.urlsplit(self.path)
        if p.path.startswith("/api/c/"):
            s = self.pais(); d = s and lee(s)
            return self.manda(200, d, "public, max-age=300") if d else self.manda(404 if s else 400, {"error": "no está"})
        if p.path == "/api/resolve":
            u = urllib.parse.parse_qs(p.query).get("u", [""])[0]
            if not u or len(u) > 2000: return self.manda(400, {"error": "falta u"})
            try: return self.manda(200, enlace(u), "public, max-age=3600")
            except (OSError, ValueError, http.client.HTTPException) as e: return self.manda(502, {"error": str(e)[:120]})
        self.manda(404, {"error": "ruta desconocida"})
    def do_PUT(self):
        s, largo = self.pais() if self.path.startswith("/api/c/") else None, self.headers.get("Content-Length", "")
        if not largo.isdigit() or int(largo) > 600000: self.close_connection = True; return self.manda(413, {"error": "demasiado grande"})
        b = self.rfile.read(int(largo))
        if not s: return self.manda(400, {"error": "país no válido"})
        o = urllib.parse.urlsplit(self.headers.get("Origin") or "").netloc
        if not o or o != self.headers.get("Host"): return self.manda(403, {"error": "no permitido"})   # otra web no puede escribir aquí
        try: d = limpia(json.loads(b), s)
        except (ValueError, KeyError, TypeError, AttributeError, RecursionError): return self.manda(400, {"error": "formato no válido"})
        with CERROJO:
            if entra(d, lee(s)): guarda(s, d)
        self.manda(204)

def copia(web):
    """Trae de la web de antes las guías que ya tenía guardadas, para no volver a pedírselas todas a Plonk It."""
    paises = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "paises.json"))); n = 0
    for s in paises:
        if lee(s): n += 1; continue
        try:
            with urllib.request.urlopen(urllib.request.Request(f"{web.rstrip('/')}/api/c/{s}", headers={"User-Agent": UA}), timeout=15) as r: d = json.load(r)
            t = d.get("_t"); d = limpia(d, s); d["_t"] = t or d["_t"]; guarda(s, d); n += 1
        except (OSError, ValueError, KeyError, TypeError, AttributeError): pass
        time.sleep(.15)
    print(f"Guías guardadas: {n} de {len(paises)}. Las que falten se bajan solas al entrar en cada país.")

if __name__ == "__main__":

    if len(sys.argv) > 2 and sys.argv[1] == "--copia": copia(sys.argv[2])
    else: http.server.ThreadingHTTPServer(("127.0.0.1", int(sys.argv[1]) if len(sys.argv) > 1 else 8095), M).serve_forever()
