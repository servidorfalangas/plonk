# Hace public/mapas/propios/XX.json: los temas propios de cada país que no salen en la guía.
#   pip install geonamescache && python3 dev/propios.py [XX …]
# - «escrito»: ciudades en su alfabeto (GeoNames, CC BY 4.0)
# - «finales»: cómo empiezan o acaban los nombres de los pueblos de cada zona, sacado de contar todos los pueblos (GeoNames)
# - lo demás se escribe a mano en dev/temas/*.py: números de carretera, códigos postales, matrículas…
# Formato: [{ id, icon, nombre, desc, nota, estilo, busca, c: [[etiqueta, [índices de región], extra], …], s: [[lat, lng, nombre, índice de etiqueta], …] }]
import collections, difflib, glob, importlib.util, json, math, os, re, sys, unicodedata
AQUI = os.path.dirname(os.path.abspath(__file__)); M = os.path.join(AQUI, "..", "public", "mapas"); os.makedirs(M + "/propios", exist_ok=True)

def aros(d):
    out, x, y, a = [], 0, 0, None
    for c, n in re.findall(r"([a-zA-Z])([^a-zA-Z]*)", d):
        v = [float(q) for q in re.findall(r"-?\d+(?:\.\d+)?", n)]
        if c == "M": x, y = v; x0, y0 = x, y; a = [(x, y)]; out.append(a)
        elif c == "l":
            for i in range(0, len(v), 2): x += v[i]; y += v[i + 1]; a.append((x, y))
        elif c == "h":
            for q in v: x += q; a.append((x, y))
        elif c == "v":
            for q in v: y += q; a.append((x, y))
        elif c == "z": x, y = x0, y0
    return out
def dentro(aro, x, y):
    d, j = False, len(aro) - 1
    for i in range(len(aro)):
        (a, b), (c, e) = aro[i], aro[j]
        if (b > y) != (e > y) and x < (c - a) * (y - b) / (e - b) + a: d = not d
        j = i
    return d
norm = lambda s: re.sub(r"[^a-z0-9 ]", "", unicodedata.normalize("NFD", s.lower().replace("ı", "i").replace("ł", "l").replace("ø", "o").replace("đ", "d").replace("-", " ").replace("’", "").replace("'", ""))).strip()
class Mapa:
    def __init__(s, code):
        s.m = json.load(open(f"{M}/{code}.json")); s.r = []; s.g = {}
        for n, d in s.m["r"]:
            a = aros(d); s.r.append((n, [(q, min(p[0] for p in q), max(p[0] for p in q), min(p[1] for p in q), max(p[1] for p in q)) for q in a]))
        s.tam = [max((x1 - x0) * (y1 - y0) for _, x0, x1, y0, y1 in a) if a else 9e9 for _, a in s.r]
        from nombres import antes
        viejo = antes(code); otros = {"UA": {"Kyiv": "Kiev (ciudad)", "Kharkiv": "Járkov", "Lviv": "Leópolis", "Odessa": "Odesa", "Kherson": "Jersón"}}.get(code, {}); s.n = {**{norm(a): next(i for i, (n, _) in enumerate(s.r) if n == b) for a, b in otros.items()}, **{norm(viejo[n]): i for i, (n, _) in enumerate(s.r) if n in viejo}, **{norm(n): i for i, (n, _) in enumerate(s.r)}}
    def en(s, la, lo, holgura=True):
        v = s.m.get("m")
        if v and v[0] < lo < v[2] and v[1] < la < v[3]: lo += v[4]; la += v[5]
        if s.m.get("c") and lo < 0: lo += 360
        b = s.m["b"]; x = (lo - b[0]) * b[2]; y = (-180 / math.pi * math.log(math.tan(math.pi / 4 + la * math.pi / 360)) - b[1]) * b[2]
        for r in (0, 4, 9) if holgura else (0,):
            for k in range(8 if r else 1):
                X, Y = x + r * math.cos(k * .785), y + r * math.sin(k * .785)
                hay = [i for i, (_, ar) in enumerate(s.r) if s.r[i][0] and any(x0 <= X <= x1 and y0 <= Y <= y1 and dentro(a, X, Y) for a, x0, x1, y0, y1 in ar)]
                if hay: return min(hay, key=lambda i: s.tam[i])   # Kiev está dentro del óblast de Kiev
        return None
    def trozos(s, reg):
        """en cuántos trozos separados quedan unas regiones"""
        from shapely.geometry import Polygon
        from shapely.ops import unary_union
        for i in reg:
            if i not in s.g: s.g[i] = unary_union([Polygon(q).buffer(0) for q, *_ in s.r[i][1] if len(q) > 3]).buffer(8)
        u = unary_union([s.g[i] for i in reg]); return len(getattr(u, "geoms", [u]))
    def idx(s, nombres):
        out = []
        for n in nombres:
            i = s.n.get(norm(n))
            if i is None:
                c = [j for k, j in s.n.items() if k.startswith(norm(n)) or norm(n) in k.split(" ") or k.endswith(" " + norm(n))]
                i = c[0] if len(c) == 1 else None
            if i is None: print("   no encuentro la región", repr(n)); continue
            out.append(i)
        return sorted(set(out))

ESPANOL = dict(x.split("=") for x in "Moscow=Moscú|Saint Petersburg=San Petersburgo|Athens=Atenas|Belgrade=Belgrado|Kyiv=Kiev|Ulan Bator=Ulán Bator|Ulaanbaatar=Ulán Bator|Seoul=Seúl|Taipei=Taipéi|Phnom Penh=Nom Pen|Bishkek=Biskek|Astana=Astaná|Tbilisi=Tiflis|Yerevan=Ereván|Jerusalem=Jerusalén|Tel Aviv=Tel Aviv|Cairo=El Cairo|Alexandria=Alejandría|Giza=Guiza|Aswan=Asuán|Damascus=Damasco|Baghdad=Bagdad|Amman=Ammán|Muscat=Mascate|Tunis=Túnez|Thessaloniki=Tesalónica|Thessaloníki=Tesalónica|Piraeus=El Pireo|Patra=Patras|Heraklion=Heraclión|Irákleion=Heraclión|Lárisa=Larisa|Volgograd=Volgogrado|Arkhangelsk=Arcángel|Arkhangel’sk=Arcángel|Astrakhan=Astracán|Yekaterinburg=Ekaterimburgo|Khabarovsk=Jabárovsk|Nizhniy Novgorod=Nizhni Nóvgorod|Nizhny Novgorod=Nizhni Nóvgorod|Rostov-na-Donu=Rostov del Don|Rostov-on-Don=Rostov del Don|Chelyabinsk=Cheliábinsk|Yakutsk=Yakutsk|Kazan=Kazán|Krasnoyarsk=Krasnoyarsk|Vladivostok=Vladivostok|Odessa=Odesa|Odesa=Odesa|Lviv=Leópolis|Kharkiv=Járkov|Kherson=Jersón|Skopje=Skopie|Dhaka=Daca|Kathmandu=Katmandú|Thimphu=Timbu|Yangon=Rangún|Mandalay=Mandalay|Vientiane=Vientián|Luang Prabang=Luang Prabang|Mumbai=Bombay|Kolkata=Calcuta|New Delhi=Nueva Delhi|Sofia=Sofía|Beirut=Beirut|Tripoli=Trípoli|Sidon=Sidón|Abu Dhabi=Abu Dabi|Dubai=Dubái|Sharjah=Sarja|Bethlehem=Belén|Nazareth=Nazaret|Aqaba=Áqaba|Tokyo=Tokio|Kyoto=Kioto".split("|"))
def ciudadES(n): return ESPANOL.get(n, n)
feo = lambda n: len(n) > 22 or re.search(r"[0-9(/,]", n)
ciudades = collections.defaultdict(list)
def cargaCiudades():
    import geonamescache
    for v in geonamescache.GeonamesCache(min_city_population=500).get_cities().values(): ciudades[v["countrycode"]].append(v)

# ---- ciudades en su alfabeto ----
ESCRITURA = {"th": (0x0E00, 0x0E7F), "km": (0x1780, 0x17FF), "lo": (0x0E80, 0x0EFF), "ko": (0xAC00, 0xD7A3), "han": (0x4E00, 0x9FFF), "cir": (0x0400, 0x052F), "gr": (0x0370, 0x03FF), "ge": (0x10A0, 0x10FF), "am": (0x0530, 0x058F),
             "he": (0x0590, 0x05FF), "ar": (0x0600, 0x06FF), "bn": (0x0980, 0x09FF), "si": (0x0D80, 0x0DFF), "de": (0x0900, 0x097F), "ti": (0x0F00, 0x0FFF), "my": (0x1000, 0x109F),
             "ta": (0x0B80, 0x0BFF), "te": (0x0C00, 0x0C7F), "kn": (0x0C80, 0x0CFF), "ml": (0x0D00, 0x0D7F), "gu": (0x0A80, 0x0AFF), "pa": (0x0A00, 0x0A7F), "or": (0x0B00, 0x0B7F)}
LETRAS = dict(TH="tailandés", KH="jemer", LA="lao", KR="coreano", JP="kanji", TW="chino", RU="cirílico", UA="cirílico", BG="cirílico", KZ="cirílico", KG="cirílico", MN="cirílico", RS="cirílico", MK="cirílico", ME="cirílico", BY="cirílico", GR="griego", GE="georgiano", AM="armenio",
              IL="hebreo", PS="árabe", JO="árabe", EG="árabe", TN="árabe", AE="árabe", OM="árabe", QA="árabe", LB="árabe", IQ="árabe", MA="árabe", BD="bengalí", LK="cingalés", NP="nepalí", BT="dzongkha", MM="birmano", IN="las letras de cada estado")
CUAL = dict(TH="th", KH="km", LA="lo", KR="ko", JP="han", TW="han", GR="gr", GE="ge", AM="am", IL="he", BD="bn", LK="si", NP="de", BT="ti", MM="my")
INDIA = {"tamil": "ta", "puducherry": "ta", "andhra": "te", "telangana": "te", "karnataka": "kn", "kerala": "ml", "gujarat": "gu", "punjab": "pa", "odisha": "or", "orissa": "or", "bengal": "bn", "tripura": "bn", "assam": "bn"}
CIR = dict(zip("абвгдеёжзийклмнопрстуфхцчшщъыьэюяіїєґјљњћђџѓќѕүөңқғұһә", ["a", "b", "v", "g", "d", "e", "yo", "zh", "z", "i", "y", "k", "l", "m", "n", "o", "p", "r", "s", "t", "u", "f", "kh", "ts", "ch", "sh", "shch", "a", "y", "", "e", "yu", "ya", "i", "yi", "ye", "g", "j", "lj", "nj", "c", "d", "dz", "g", "k", "dz", "u", "o", "ng", "q", "g", "u", "h", "a"]))
GRI = dict(zip("αβγδεζηθικλμνξοπρστυφχψωςάέήίόύώϊϋΐΰ", ["a", "v", "g", "d", "e", "z", "i", "th", "i", "k", "l", "m", "n", "x", "o", "p", "r", "s", "t", "y", "f", "ch", "ps", "o", "s", "a", "e", "i", "i", "o", "y", "o", "i", "y", "i", "y"]))
def nativo(v, esc):
    a, b = ESCRITURA[esc]; l = []
    for n in v["alternatenames"]:
        letras = [c for c in n if c.isalpha()]
        if letras and all(a <= ord(c) <= b for c in letras) and 2 <= len(n) <= 24 and not re.search(r"[,(/]", n): l.append(n)
    if not l: return None
    if esc in ("cir", "gr"):
        t = CIR if esc == "cir" else GRI; f = lambda n: difflib.SequenceMatcher(None, "".join(t.get(c, c) for c in n.lower()), norm(v["name"])).ratio()
        q = max(l, key=f); return q if f(q) > .6 else None
    if esc == "ar": l = [n for n in l if not re.search("[یکگپچژڤەۆێ]", n)] or []
    if esc == "de": l = [n for n in l if n]
    if esc == "han": l = [n for n in l if len(n) <= 5]
    return min(l, key=lambda n: (len(re.sub(r"^(เทศบาล|จังหวัด|อำเภอ|ក្រុង|ខេត្ត|محافظة|مدينة)", "", n)) != len(n), len(n))) if l else None
from escrito import ESCRITO
def escrito(p, m):
    if p not in ESCRITO: return None
    e, por = [], collections.defaultdict(list)
    for v in ciudades[p]:
        for n in {v["name"], *v["alternatenames"]}: por[norm(n) or n].append(v)
    for x in ESCRITO[p].split("|"):
        n, lat = x.split("="); lat, _, xy = lat.partition("@"); la = [float(q) for q in xy.split(",")] if xy else None
        l = [dict(name=lat, latitude=la[0], longitude=la[1], population=1, alternatenames=[n])] if la else [v for v in por.get(norm(lat), []) if norm(v["name"]) == norm(lat)] or por.get(norm(lat)) or [v for v in ciudades[p] if n in v["alternatenames"]]
        if not l: print("   no está", p, x); continue
        v = max(l, key=lambda v: v["population"]); i = m.en(v["latitude"], v["longitude"])
        if i is None: print("   sin región", p, x); continue
        if n not in v["alternatenames"]: SIN.append(f"{p} {n}={v['name']} · {nativo(v, CUAL.get(p) or ('cir' if LETRAS[p] == 'cirílico' else 'ar' if LETRAS[p] == 'árabe' else 'de'))}")
        e.append((n, i, v))
    return dict(id="escrito", icon="idioma", nombre="Ciudades en " + LETRAS[p] if p != "IN" else "Ciudades en las letras de cada estado", desc=f"{len(e)} ciudades como salen en las señales", estilo="escrito", busca="el nombre de una ciudad en una señal",
                nota="Los nombres de las ciudades grandes son los que más salen en las señales. No hace falta saber leerlos: basta con reconocer la forma.",
                c=[[n, [i], ciudadES(v["name"])] for n, i, v in e], s=[[round(v["latitude"], 5), round(v["longitude"], 5), ciudadES(v["name"]), k] for k, (n, i, v) in enumerate(e)])
SIN = []

# ---- finales y principios de los nombres de los pueblos ----
sys.path.insert(0, AQUI)
from finales import FINALES
sinTilde = lambda s: "".join(c for c in unicodedata.normalize("NFD", s) if not unicodedata.combining(c)).lower().replace("ı", "i").replace("’", "'")
def patron(b):
    """«-ow» → acaba en ow · «Lla-» o «Llan…» → empieza por · «Ea …» → primera palabra · «… Śląskie» → última · «… upon …» → en medio"""
    x = re.escape(sinTilde(b)).replace("\\ ", " ").replace("\\-", "-")
    if b.startswith("… ") and b.endswith(" …"): return "[ -]" + x[2:-2] + "[ -]"
    if b.startswith("… "): return "[ -]" + x[2:] + "$"
    if b.endswith(" …"): return "^" + x[:-2] + "[ -]"
    if b.endswith("-…"): return "^" + x[:-2] + "[ -]"
    if b.startswith("-"): return ("." if len(x) > 3 or True else "") + (("[ -]" + x[1:]) if "-" in x[1:] else x[1:]) + "$"
    if b.endswith("…") or b.endswith("-"): return "^" + x[:-1]
    return "^" + x + "$"
def unicos(l):
    v = set(); return [q for q in l if not (q[0]["name"] in v or v.add(q[0]["name"]))]
CIRILICO = {"RU", "UA", "BG", "RS", "MK", "BY", "KZ", "KG", "MN"}
def letrero(p, v, e):
    """el nombre como sale en el cartel: en cirílico donde toca, y solo si de verdad lleva la seña"""
    if not (p in CIRILICO and re.search("[а-яіїє]", e)): return v["name"]
    seña = e.strip("-… ").lower(); f = (lambda n: n.lower().endswith(seña)) if e.startswith(("-", "…")) else (lambda n: n.lower().startswith(seña))
    l = [n for n in v["alternatenames"] if re.fullmatch(r"[А-ЯІЇЄҐЁа-яіїєґё' -]{3,22}", n) and f(n) and not (p == "UA" and re.search("[ыэъё]", n.lower()))]
    t = CIR; return max(l, key=lambda n: difflib.SequenceMatcher(None, "".join(t.get(c, c) for c in n.lower()), norm(v["name"])).ratio()) if l else None
def finales(p, m):
    if p not in FINALES or len(m.r) < 4: return None
    pts = []
    for v in ciudades[p]:
        i = m.en(v["latitude"], v["longitude"], False)
        if i is not None: pts.append((v, i, sinTilde(v["name"])))
    N, nc = len(pts), len(m.r); base = collections.Counter(i for _, i, _ in pts); vale, fuera = [], []
    for e in dict.fromkeys(FINALES[p].split("|")):
        busca, _, pone = e.partition("="); r = re.compile(patron(busca)); ks = {k for k, q in enumerate(pts) if r.search(q[2])}; n = len(ks)
        if n < 5: continue
        c = collections.Counter(pts[k][1] for k in ks); esperado = lambda i: base[i] / N; reg = []
        for i in sorted(c, key=lambda i: -c[i]):
            # la región cuenta si el nombre es bastante más corriente allí que en el resto del país
            if c[i] >= max(2, n * .04) and c[i] / n > 1.5 * esperado(i): reg.append(i)
        reg = reg[:max(3, round(nc * .3))]
        ac = sum(c[i] for i in reg); peso = sum(base[i] for i in reg) / N; parte = ac / n
        if not reg or parte < .66 or parte / peso < 1.9: fuera.append(e); continue
        if len(reg) > 3 and m.trozos(reg) > 2: fuera.append(e); continue   # repartido por todo el país: no ayuda
        vale.append((parte * math.log(1 + n) * math.log(parte / peso), pone or busca, sorted(reg), ks, parte, n))
    vale.sort(key=lambda t: -t[0]); sale, usados, veces = [], [], collections.Counter()
    for pt, e, reg, ks, parte, n in vale:
        if any(len(ks & u) > .6 * min(len(ks), len(u)) for u in usados) or veces[tuple(reg)] >= 4: continue
        veces[tuple(reg)] += 1; usados.append(ks); ej = unicos(sorted((pts[k] for k in ks if pts[k][1] in reg), key=lambda q: (bool(feo(q[0]["name"])), -q[0]["population"])))
        ej = [q for q in ej if letrero(p, q[0], e)]
        if len(ej) < 3: continue
        sale.append((e, reg, ej, parte, n))
        if len(sale) >= 14: break
    if len(sale) < 4: return None
    sale.sort(key=lambda t: t[1]); s = []
    for k, (e, reg, ej, parte, n) in enumerate(sale):
        for q in ej[:5]: s.append([round(q[0]["latitude"], 5), round(q[0]["longitude"], 5), letrero(p, q[0], e), k])
    return dict(id="finales", icon="idioma", nombre="Nombres de pueblos", desc=f"{len(sale)} finales y principios que delatan la zona", estilo="pueblo", busca="el nombre del pueblo en un cartel",
                nota="Está contado con todos los pueblos del país. Son la mayoría, no todos: siempre hay alguno suelto en otra parte.",
                c=[[e, reg, ", ".join(letrero(p, q[0], e) for q in ej[:3]), round(parte * 100)] for e, reg, ej, parte, n in sale], s=s)

# ---- paisajes ----
from paisajes import KG, zonas
from paisajes_nombres import PAIS, nombre
COLOR = dict(selva="#12753f", sabana="#a9b83a", semi="#d8b24a", estepa="#dcc98a", desierto="#e58a4b", desfrio="#c9a08c", humedo="#4fae4e", verde="#2f9e77", medi="#c08a2e", monzon="#86b86a", altas="#5b8f8a", contcal="#d4a017", cont="#5f8fc9", taiga="#2f5f7a", tundra="#a8b4c4", hielo="#e6f1fa")
def paisajes(p, m):
    if KG is None: return None
    z = zonas(m, .02 if p in PAIS else .04, p)
    if len(z) < 2: return None
    n = [nombre(p, g) for g, *_ in z]
    return dict(id="paisajes", icon="naturaleza", nombre="Paisajes", desc=f"{len(z)} zonas que se distinguen a simple vista", estilo="paisaje", busca="el paisaje: plantas, tierra y relieve",
                nota="Los límites van por el clima, así que son aproximados: cerca de la raya se mezclan los dos paisajes.", c=[[a, [i], b] for i, (a, b) in enumerate(n)], r=[[a, d] for (a, _), (_, d, *_) in zip(n, z)], col=[COLOR[g] for g, *_ in z], lab=[q[3] for q in z])

# ---- lo escrito a mano ----
MANO = collections.defaultdict(list)
def cargaMano():
    for f in sorted(glob.glob(AQUI + "/temas/*.py")):
        sp = importlib.util.spec_from_file_location("t", f); t = importlib.util.module_from_spec(sp); sp.loader.exec_module(t)
        for p, l in t.TEMAS.items(): MANO[p] += l
UNIDAD = dict(carreteras="carreteras", interestatales="autopistas", postal="principios de código", codigos2="prefijos", matriculas2="matrículas", siglas="siglas", departamentos="departamentos", letra="letras")
def aMano(p, m):
    out = []
    for t in MANO[p]:
        z = t.get("zonas", {}); c = []
        for x in t["c"]:
            reg = m.idx([q for n in (x[1] if isinstance(x[1], list) else [x[1]]) for q in z.get(n, [n])])
            if reg: c.append([x[0], reg, x[2] if len(x) > 2 else ""])
        d = {k: v for k, v in t.items() if k not in ("c", "zonas")}; d["desc"] = "Los estados con y sin ella" if t["id"] == "delante" else f"{len(c)} {UNIDAD.get(t['id'], 'pistas')}"; d["c"] = c; out.append(d)
    return out

# Qué países tienen cada clase de mapa: { clase: { XX: [id del tema, cuántas cosas] } }
CLASE = dict(carreteras="carreteras", interestatales="carreteras", matriculas2="matriculas", siglas="matriculas", departamentos="matriculas", delante="matriculas", codigos2="telefonos", postal="postales", paisajes="paisajes", finales="pueblos", escrito="escrito")
def indice():
    d = {c: {} for c in dict.fromkeys(["carreteras", "telefonos", "matriculas", "postales", "pueblos", "escrito", "paisajes"])}
    for f in sorted(glob.glob(f"{M}/propios/??.json")):
        for t in json.load(open(f)):
            c = CLASE.get(t["id"])
            if c: d[c].setdefault(f[-7:-5], []).append(["p:" + t["id"], len(t["c"])])
    for p, x in json.load(open(f"{M}/codigos.json")).items():
        d["telefonos"].setdefault(p, [["codigos", len(x["c"])]])
    json.dump(d, open(f"{M}/clases.json", "w"), ensure_ascii=False, separators=(",", ":")); print({c: len(x) for c, x in d.items()})

if __name__ == "__main__":
    cargaCiudades(); cargaMano(); tot = 0; que = collections.Counter()
    for f in sorted(os.listdir(M)):
        p = f[:-5]
        if not re.fullmatch("[A-Z]{2}", p) or (sys.argv[1:] and p not in sys.argv[1:]): continue
        m = Mapa(p); l = [t for t in [paisajes(p, m), *aMano(p, m), escrito(p, m), finales(p, m)] if t]
        if len(l) > 1 and l[0]["id"] == "paisajes" and len(l[0]["c"]) < 3: l = l[1:]
        r = f"{M}/propios/{p}.json"
        if not l:
            if os.path.exists(r): os.remove(r)
            continue
        s = json.dumps(l, ensure_ascii=False, separators=(",", ":")); open(r, "w", encoding="utf8").write(s); tot += len(s)
        for t in l: que[t["id"]] += 1
        print(p, len(m.r), "|", " · ".join(f"{t['id']} {len(t['c'])}" for t in l))
    print(dict(que), tot, "bytes")
    indice()
    if SIN: print("Escritos que GeoNames no tiene igual:", *SIN, sep="\n  ")
