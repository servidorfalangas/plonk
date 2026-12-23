#!/usr/bin/env python3
"""Junta los mapas de GeoGuessr hechos con Learnable Meta en un solo archivo para cargar en la app.
   python3 -I dev/metas.py CARPETA_JSON BOLARDOS.json NE_10m.geojson SALIDA.json.gz
   El resultado NO va al repositorio: textos, fotos y sitios son de los autores de cada mapa."""
import unicodedata, sys, json, glob, re, html, gzip, collections, math, os, random
from shapely.geometry import shape, Point
from shapely.strtree import STRtree
from shapely import prepare, STRtree as ST, points
import numpy as np
random.seed(7)
carpeta, bol, ne, salida = sys.argv[1:5]
RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "mapas", "pueblos")

# ---- de qué va cada mapa del zip
TEMA = {"postes": ["postes"], "lineas-de-carretera": ["lineas"], "senales": ["senales"], "senales-stop": ["stop", "senales"], "senales-paso-de-peatones": ["peatones", "senales"],
  "senales-chevrons": ["chevrons", "senales"], "senales-paradas-de-bus": ["paradas"], "numeros-y-escudos-de-carretera": ["escudos", "senales"], "guardarrailes": ["guardarrailes"],
  "infraestructura": ["infraestructura"], "matriculas": ["matriculas"], "coche-de-google": ["coche"], "camara-y-cobertura": ["coche"], "idiomas-y-letras": ["idioma"],
  "prefijos-telefonicos": ["telefonos"], "provincias-y-ciudades-en-carteles": ["carteles"], "arquitectura": ["arquitectura"], "paisaje": ["naturaleza"], "vegetacion": ["vegetacion", "naturaleza"],
  "agricultura": ["vegetacion", "naturaleza"], "vehiculos-locales": ["vehiculos"], "carreteras-concretas": ["rutas"], "ciudades": ["ciudades"]}
# Para lo que solo está en los mapas de países y continentes: por el nombre y la primera frase
RE = [("bolardos", r"bollards?|delineators?"), ("chevrons", r"chevrons?"), ("stop", r"\bstop signs?\b"), ("peatones", r"pedestrian (crossing )?signs?|crosswalk signs?"), ("paradas", r"bus (stops?|shelters?)"),
  ("telefonos", r"area codes?|phone (codes?|numbers?)|dial(ling)? codes?"), ("escudos", r"(road|route|highway) (shields?|numbers?|numbering|markers?)|\bshields?\b"), ("matriculas", r"licen[cs]e ?plates?|number ?plates?"),
  ("guardarrailes", r"guard ?rails?|crash barriers?"), ("postes", r"\bpoles?\b|insulators?|pylons?|cross-?bars?"), ("lineas", r"road ?lines?|(cent(re|er)|outer|edge|side|middle|dashed) ?lines?|road ?markings?"),
  ("coche", r"google car|\bcar meta\b|\bcamera\b|\bgen ?-?[1-4]\b|generation [1-4]|antenna|snorkel|\bblur|follow car|trekker|roof ?rack|smudge|\brifts?\b|coverage"), ("vehiculos", r"\btaxis?\b|rickshaws?|tuk.?tuks?|tricycles?|jeepneys?|\bbuses\b|\btrucks?\b|police cars?"),
  ("idioma", r"language|alphabet|\bscript\b|word for|diacritic|spelling|letters?\b|cyrillic"), ("vegetacion", r"vegetation|\btrees?\b|\bpalms?\b|\bcrops?\b|plantations?|agriculture|cact(us|i)|\bbush|forest|fields?\b"),
  ("naturaleza", r"landscape|\bsoil\b|mountains?|desert|grass|terrain|\bhills?\b|volcano|plains?\b"), ("arquitectura", r"\bhouses?\b|buildings?|\broofs?\b|architecture|\bwalls?\b|fences?|church|mosque|temple"),
  ("senales", r"\bsigns?\b|sign ?posts?|signage"), ("rutas", r"^(the )?[A-Z]{0,3}[- ]?\d{1,4}$|\b(highway|route|road|motorway)\b"), ("infraestructura", r"infra")]
REC = [(c, re.compile(r, re.I)) for c, r in RE]
def limpia(t):
    t = re.sub(r"(?i)<br\s*/?>", "\n", t); t = re.sub(r"<[^>]+>", "", t)
    return re.sub(r"[ \t\u00a0]+", " ", html.unescape(html.unescape(t))).replace("\u200b", "").strip()
def lineas(n):
    n = n or ""
    n = re.sub(r"(?is)</?(ul|ol)[^>]*>", "", n); n = re.sub(r"(?is)<li[^>]*>\s*(<p>)?", "\n§- ", n)
    n = re.sub(r"(?is)<(strong|b|h1|h2|h3)\b[^>]*>(\s*)(.*?)(\s*)</\1>", lambda m: f"{m[2]}**{m[3]}**{m[4]}" if re.sub("<[^>]+>", "", m[3]).strip() else "", n)
    n = re.sub(r"(?is)</?(em|i|code|pre)\b[^>]*>", "", n); n = re.sub(r"(?is)</?(p|li|div)[^>]*>", "\n", n)
    out = [re.sub(r"^§- ?", "- ", x.strip()) for x in limpia(n).split("\n")]
    return [re.sub(r"\*\*\s*\*\*", "", x) for x in out if re.sub(r"[-*\s]", "", x)]

M, F, SIT = {}, collections.defaultdict(set), collections.defaultdict(dict)
for f in sorted(glob.glob(carpeta + "/*.json")):
    n = os.path.basename(f)[:-5]; d = json.load(open(f))
    for m in d["metas"]:
        if len(m.get("note") or "") >= len((M.get(m["id"]) or {}).get("note") or ""): M[m["id"]] = m
        F[m["id"]].add(n)
    for x in d["customCoordinates"]:
        if re.fullmatch(r"[\w-]{10,80}", x["panoId"] or ""): SIT[x["metaId"]][x["panoId"]] = x
vacias = [i for i in M if not SIT.get(i)]
total = len({p for s in SIT.values() for p in s})

# ---- los bolardos venían en otro archivo, sin decir de qué meta es cada uno
de = collections.defaultdict(set)
for i, s in SIT.items():
    for p in s: de[p].add(i)
BOL, nb, sueltos = json.load(open(bol)), 0, {}
for x in BOL:
    if de.get(x["panoId"]):
        for i in de[x["panoId"]]: F[i].add("bolardos")
        nb += 1
    else: sueltos[x["panoId"]] = x
TEMA["bolardos"] = ["bolardos"]
M["b"] = {"id": "b", "name": "", "note": "", "images": [], "footer": "", "mapa": "", "autor": ""}; F["b"].add("bolardos"); SIT["b"] = sueltos

# ---- en qué país cae cada sitio
g = json.load(open(ne))["features"]
def iso(p):
    for k in ("ISO_A2_EH", "ISO_A2", "WB_A2"):
        if len(p.get(k) or "") == 2 and p[k].isalpha(): return p[k]
    return {"KOS": "XK", "KAS": "IN", "CYN": "CY", "SOL": "SO", "IOA": "CX"}.get(p["ADM0_A3"], p["ADM0_A3"])
formas = [shape(f["geometry"]) for f in g]; cod = [iso(f["properties"]) for f in g]; arbol = STRtree(formas)
todos = {}
for s in SIT.values():
    for p, x in s.items(): todos[p] = x
ps = list(todos); pts = points([todos[p]["lng"] for p in ps], [todos[p]["lat"] for p in ps])
pais = {}
a, b = arbol.query(pts, predicate="intersects")
for i, j in zip(a, b): pais.setdefault(ps[i], cod[j])
faltan = [i for i, p in enumerate(ps) if p not in pais]
if faltan:
    j, dist = arbol.query_nearest(pts[faltan], return_distance=True, all_matches=False)
    for q, k, dd in zip(j[0], j[1], dist): 
        if dd < 1.5: pais[ps[faltan[q]]] = cod[k]
def trozo(k, a, o):
    if k == "US": return "US-AK" if a > 51 else "US-HI" if o < -150 else k
    if k == "PT" and o < -12: return "PT-AZ" if o < -20 else "PT-MA"
    if k == "FR": return "RE" if o > 50 and a < -20 else "MQ" if o < -59 and 14 < a < 15.2 else "GP" if o < -59 and 15.2 < a < 17 else "GF" if o < -50 and a < 10 else "YT" if 40 < o < 50 else k
    if k == "NO" and a > 73: return "SJ"
    if k == "AU" and o < 110: return "CC" if o < 100 else "CX"
    if k == "PS": return "IL"
    if k == "AX" or k == "FI" and 19 < o < 21.1 and 59.7 < a < 60.6: return "AX"
    return k
pais = {p: trozo(k, todos[p]["lat"], todos[p]["lng"]) for p, k in pais.items()}

# ---- ¿la pista es de una zona o sale en todo el país?
def km(a, b): 
    r = np.pi / 180; h = np.sin((b[..., 0] - a[..., 0]) * r / 2) ** 2 + np.cos(a[..., 0] * r) * np.cos(b[..., 0] * r) * np.sin((b[..., 1] - a[..., 1]) * r / 2) ** 2
    return 12742 * np.arcsin(np.minimum(1, np.sqrt(h)))
REF = {}
def ref(k):
    if k not in REF:
        try: l = [x[:2] for x in json.load(open(f"{RAIZ}/{k}.json"))]
        except Exception: l = [[todos[p]["lat"], todos[p]["lng"]] for p, q in pais.items() if q == k]
        l = random.sample(l, min(500, len(l))); r = np.array(l, float)
        if len(r) and np.ptp(r[:, 1]) > 180: r[r[:, 1] < 0, 1] += 360 # Nueva Zelanda y Rusia pasan el meridiano 180
        d = float(km(np.percentile(r, 1, axis=0), np.percentile(r, 99, axis=0))) if len(r) else 0
        REF[k] = (r, max(d, 60))
    return REF[k]
MUNDIAL = re.compile(r"world|europe|asia|africa|beginner|intermediate|every country|landscapes|all poles|spotlights|roadlines", re.I)
SITIO = re.compile(r"\b(?:in|to|near|around|on|across|of|from|between|along)\b (?:the |a )?(?:\*\*)?(?:(?:north|south|east|west|cent)\w*|state|province|region|county|department|district|island|city|town|coast|mountain|capital)", re.I)
# Los nombres de las regiones de cada país, tal como los usa la app en sus mapas
def llano(t): return re.sub(r"[^a-z ]+", " ", unicodedata.normalize("NFD", t.lower()).encode("ascii", "ignore").decode()).strip()
REG = {}
def regiones(k):
    if k not in REG:
        try: n = [llano(r[0]) for r in json.load(open(f"{RAIZ}/../{k[:2]}.json"))["r"] if r[0]]
        except Exception: n = []
        n = sorted({x for x in n if len(x) > 3}, key=len, reverse=True); REG[k] = re.compile(r"\b(" + "|".join(map(re.escape, n)) + r")\b") if n else None
    return REG[k]
TODO = re.compile(r"throughout (the|all)|all over|everywhere|nationwide|whole country|entire country|across the country|any(where)? in the country", re.I)
def zonal(k, m, l, cats, texto):
    r, d = ref(k); lim = d * (.15 if d < 400 else .08); q = np.array(l, float)
    if not len(r) or d < 90: return False
    if TODO.search(texto): return False
    cubre = float((km(r[:, None, :], q[None, :, :]).min(axis=1) <= lim).mean())
    if cubre > .33: return False
    ancho = float(km(q[:, None, :], q[None, :, :]).max()); de_pais = not MUNDIAL.search(m["mapa"]) ; lugar = bool(SITIO.search(texto))
    rx = regiones(k); nombra = len(set(rx.findall(llano(texto)))) if rx else 0; lugar = lugar or 1 <= nombra <= 4
    if {"ciudades", "rutas", "telefonos", "carteles"} & set(cats): return True
    if len(q) >= 8: return True
    if len(q) >= 2 and ancho <= d * .3: return de_pais or lugar
    return (de_pais and lugar or 1 <= nombra <= 3) and ancho <= d * .6
PAIS = collections.defaultdict(list); autores = {}; motivo = collections.Counter(); usados = set()
NOMBRES = {}
for f in g:
    p = f["properties"]; NOMBRES.setdefault(iso(p), {p["ADMIN"].lower(), p["NAME"].lower(), (p.get("NAME_LONG") or "").lower()} - {""})
NOMBRES.setdefault("CZ", set()).update({"czechia", "czech republic"}); NOMBRES["US"].update({"united states", "usa"}); NOMBRES["GB"].update({"uk", "united kingdom"}); NOMBRES["AE"].update({"uae"}); NOMBRES["TR"].update({"türkiye"}); NOMBRES["SZ"] = {"eswatini"}; NOMBRES["MK"].update({"macedonia"})
suyo = {n: k for k, v in NOMBRES.items() for n in v}; suyo.update({"alaska": "US-AK", "hawaii": "US-HI", "azores": "PT-AZ", "madeira": "PT-MA"})
for i, m in M.items():
    s = SIT.get(i)
    if not s: continue
    por = collections.defaultdict(list)
    for p, x in s.items():
        if p in pais: por[pais[p]].append(x)
        else: motivo["sitios en el mar"] += 1
    nombre = limpia(m["name"] or ""); trozos = [t.strip() for t in re.split(r"\s+[-–|]\s+", nombre) if t.strip()]
    dueno = suyo.get(trozos[0].lower()) if trozos else None
    tot = sum(map(len, por.values()))
    # Si la meta dice de qué país es, los cuatro sitios que caen al otro lado de la frontera no cuentan como de ese otro
    if dueno and por.get(dueno):
        for k in [k for k in por if k != dueno and (len(por[k]) < 3 or len(por[k]) < .1 * tot)]: motivo["sitios al otro lado de la frontera"] += len(por[k]); por[dueno] += por.pop(k)
    ks = sorted(por, key=lambda k: -len(por[k]))
    if len(trozos) > 1 and dueno: trozos = trozos[1:]
    if len(trozos) > 1 and re.fullmatch(r"(?i)infras\w*|architecture|landscape|vegetation|misc\w*|agriculture|language|car meta|coverage( meta)?|trekker", trozos[0]): trozos = trozos[1:]
    corto = " - ".join(trozos)
    if corto.isupper() and len(corto) > 5: corto = corto.capitalize()
    l = [x for x in lineas(m["note"]) if not re.match(r"(?i)^- \**more info", x)]; texto = " ".join(l)
    cats = []
    for n in sorted(F[i], key=lambda n: len(TEMA.get(n, []) or [0] * 9)): 
        for c in TEMA.get(n, []): 
            if c not in cats: cats.append(c)
    if not cats:
        frase = nombre + " . " + re.split(r"(?<=[.!?])\s", texto)[0]
        for donde in (nombre, frase):
            cats = [c for c, r in REC if r.search(donde)][:2]
            if cats: break
    if "infraestructura" in cats:
        cats += [c for c, r in REC if c in ("bolardos", "postes", "guardarrailes", "chevrons", "stop", "paradas", "peatones", "escudos", "lineas", "matriculas") and c not in cats and r.search(nombre)][:1]
    if "vegetacion" in cats and "naturaleza" not in cats: cats.append("naturaleza")
    if "chevrons" in cats and "senales" not in cats or "stop" in cats and "senales" not in cats: cats.append("senales")
    if not cats: motivo["metas sin tipo"] += 1
    if m["mapa"]: au = autores.setdefault((m["mapa"], m["autor"]), len(autores))
    pie = limpia(m["footer"] or "").replace("\n", " ")[:220]
    for k in ks:
        sitios, celdas = [], set()
        for x in por[k]:
            sitios.append([x["panoId"], round(x["lat"], 5), round(x["lng"], 5), round(x["heading"]) % 360, round(x["pitch"]), round(max(0, min(4, x["zoom"])), 1)]); usados.add(x["panoId"])
            celdas.add((f"{sitios[-1][1]:.3f}", f"{sitios[-1][2]:.3f}"))
        random.shuffle(sitios)
        e = {"i": i, "n": corto, "t": l, "g": [u.replace("https://learnablemeta.com/images/", "") for u in m["images"]][:6], "c": cats, "k": len(celdas), "s": sitios}
        if m["mapa"]: e["a"] = au
        if pie: e["f"] = pie
        if len(ks) > 1: e["p"] = [q for q in ks if q != k]
        if i == "b": e["p"] = {"CZ": ["SK"], "SK": ["CZ"], "AT": ["SI"], "SI": ["AT"]}.get(k, [])
        elif zonal(k, m, [x[1:3] for x in sitios], cats, corto + ". " + texto):
            e["z"] = 1; r, d = ref(k); paso = max(.02, d / 111 / 25); vistos = {}
            for x in sitios: vistos.setdefault((round(x[1] / paso), round(x[2] / paso)), [round(x[1], 3), round(x[2], 3)])
            e["q"] = list(vistos.values())[:60]
        PAIS[k].append(e)

# ---- a un archivo: una línea por país con sus pistas y varias con sus sitios, para no tenerlo todo a la vez en memoria
lin, res = [], {}
for k, l in sorted(PAIS.items()):
    trozos, tam = [{}], 0
    for e in sorted(l, key=lambda e: -len(e["s"])):
        s = e.pop("s")
        if tam > 3000: trozos.append({}); tam = 0
        trozos[-1][e["i"]] = s; tam += len(s); e["b"] = len(trozos) - 1
    cc = collections.Counter(c for e in l for c in e["c"])
    res[k] = {"m": len(l), "s": sum(len(s) for t in trozos for s in t.values()), "z": sum(1 for e in l if e.get("z")), "c": cc}
    lin.append({"k": "m_" + k, "d": l}); lin += [{"k": f"s_{k}_{n}", "d": t} for n, t in enumerate(trozos)]
cab = {"plonk": "metas", "v": 1, "sitios": len(usados), "metas": len({e["i"] for l in PAIS.values() for e in l} - {"b"}), "autores": [list(a) for a in autores], "paises": res}
with gzip.GzipFile(salida, "wb", 9, mtime=0) as f:
    for x in [cab] + lin: f.write((json.dumps(x, ensure_ascii=False, separators=(",", ":")) + "\n").encode())
print("metas del zip", len(M) - 1, "| sin sitios", len(vacias), "| dentro", cab["metas"], "| sitios del zip", total, "| dentro (con bolardos)", len(usados), "| bolardos con meta", nb, "sueltos", len(sueltos))
print(dict(motivo)); print("países", len(res), "líneas", len(lin), "bytes", os.path.getsize(salida))
print("zonales", sum(r["z"] for r in res.values()), "de", sum(r["m"] for r in res.values()))
print("compartidas por nº de países", sorted(collections.Counter(1 + len(e.get("p") or []) for l in PAIS.values() for e in l).items()))
print("tipos", sum((collections.Counter(r["c"]) for r in res.values()), collections.Counter()).most_common())
print({k: (r["m"], r["z"], r["s"]) for k, r in res.items()})
