# Hace public/mapas/codigos.json: a qué regiones de cada mapa corresponde cada prefijo de teléfono.
#   pip install phonenumbers && node -e "..." (ciudades de all-the-cities, GeoNames CC BY 4.0) && python3 dev/codigos.py /tmp/cities.json
# Origen: phonenumbers/libphonenumber (Apache 2.0). Formato: { XX: { t: "0", c: [["11", [índices de región], "Sapporo"], …] } }; t = lo que se marca delante.
import json, math, os, re, sys, unicodedata, collections
from phonenumbers.geodata import GEOCODE_DATA as G
AQUI = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "mapas")
PAIS = dict(JP="81", BR="55", ID="62", PH="63", TH="66", TR="90", RU="7", MX="52", PE="51", AR="54", CL="56", IN="91", IT="39", ES="34", DE="49", GB="44",
            US="1", CA="1", AU="61", NZ="64", ZA="27", KR="82", TW="886", VN="84", UA="380", PL="48", RO="40", GR="30", PT="351", BD="880", LK="94", KZ="7", HU="36",
            CZ="420", SK="421", AT="43", CH="41", HR="385", RS="381", BG="359", SE="46", NO="47", FI="358", LT="370", LV="371", NL="31", BE="32", FR="33", IE="353",
            MY="60", KH="855", LA="856", MM="95", EC="593", BO="591", UY="598", PY="595", CO="57", GT="502", DO="1", TN="216", MA="212", EG="20", NG="234", GH="233",
            KE="254", IL="972", JO="962", MN="976", KG="996", GE="995", AL="355", SI="386", MK="389", ME="382", BA="387")
TRONCO = {k: "0" for k in "JP ID PH TH TR AR IN DE GB AU NZ ZA KR TW VN UA RO BD LK AT CH HR RS BG SE FI NL BE FR IE MY KH LA MM EC UY PY EG NG GH KE IL JO SK MK ME BA AL SI KG GE MA PE BR HU".split()}
TRONCO.update(RU="8", KZ="8", LT="8", HU="06", BR="0", US="", CA="", DO="", ES="", IT="", MX="", CL="", PL="", GR="", PT="", CZ="", NO="", LV="", GT="", CO="", TN="", BO="", MN="")
norm = lambda s: re.sub(r"[^a-z ]", "", unicodedata.normalize("NFD", s.lower().replace("ı", "i").replace("ł", "l").replace("ø", "o").replace("-", " "))).strip()
QUITA = re.compile(r"\b(republic of|republic|oblast|krai|territory|region|province|prefecture|state|county|district|city|autonomous|metropolitan|area|kray|provincia de|departamento de|estado de|republica de|republica|kr|obl)\b")
ES = {"new jersey": "nueva jersey", "new york": "nueva york", "new hampshire": "nuevo hampshire", "new mexico": "nuevo mexico", "north carolina": "carolina del norte", "south carolina": "carolina del sur",
      "north dakota": "dakota del norte", "south dakota": "dakota del sur", "west virginia": "virginia occidental", "louisiana": "luisiana", "pennsylvania": "pensilvania", "hawaii": "hawai", "missouri": "misuri", "mississippi": "misisipi",
      "quebec": "quebec", "newfoundland and labrador": "terranova y labrador", "british columbia": "columbia britanica", "nova scotia": "nueva escocia", "new brunswick": "nuevo brunswick", "prince edward island": "isla del principe eduardo",
      "new south wales": "nueva gales del sur", "south australia": "australia meridional", "western australia": "australia occidental", "northern territory": "territorio del norte", "queensland": "queensland", "tasmania": "tasmania",
      "washington": "washington", "oregon": "oregon", "washington dc": "distrito de columbia"}
UF = dict(AC="Acre", AL="Alagoas", AP="Amapa", AM="Amazonas", BA="Bahia", CE="Ceara", DF="Distrito Federal", ES="Espirito Santo", GO="Goias", MA="Maranhao", MT="Mato Grosso", MS="Mato Grosso do Sul", MG="Minas Gerais", PA="Para", PB="Paraiba", PR="Parana", PE="Pernambuco", PI="Piaui", RJ="Rio de Janeiro", RN="Rio Grande do Norte", RS="Rio Grande do Sul", RO="Rondonia", RR="Roraima", SC="Santa Catarina", SP="Sao Paulo", SE="Sergipe", TO="Tocantins")
MXE = dict(AGS="Aguascalientes", BC="Baja California", BCS="Baja California Sur", CAMP="Campeche", CHIS="Chiapas", CHIH="Chihuahua", COAH="Coahuila de Zaragoza", COL="Colima", CDMX="Distrito Federal", DF="Distrito Federal", DGO="Durango", GTO="Guanajuato", GRO="Guerrero", HGO="Hidalgo", JAL="Jalisco", MEX="Mexico", MICH="Michoacan", MOR="Morelos", NAY="Nayarit", NL="Nuevo Leon", OAX="Oaxaca", PUE="Puebla", QRO="Queretaro", QROO="Quintana Roo", SLP="San Luis Potosi", SIN="Sinaloa", SON="Sonora", TAB="Tabasco", TAMPS="Tamaulipas", TLAX="Tlaxcala", VER="Veracruz", YUC="Yucatan", ZAC="Zacatecas")

LARGO = dict(PH=2, JP=3, IN=3, MX=3, PL=2, PT=3, VN=3, NL=3, LT=3, KE=2, RO=3, ID=3, TR=3, ES=3, RU=4, TW=3, LK=2, HR=2, BE=2)  # cifras del prefijo de verdad, sin el 0
A_MANO = {"IT": [("0362", ["Monza e della Brianza"], "Seregno")],
          "PH": [(a, b, c) for a, b, c in [("2", ["Metro Manila", "Metropolitan Manila", "Manila", "Rizal"], "Manila"), ("34", ["Negros Occidental"], "Bacolod"), ("42", ["Quezon"], "Lucena"), ("43", ["Batangas"], "Batangas"), ("44", ["Bulacan", "Nueva Ecija"], "Malolos"),
                 ("45", ["Pampanga", "Tarlac"], "San Fernando"), ("47", ["Bataan", "Zambales"], "Olongapo"), ("49", ["Laguna"], "Santa Rosa"), ("52", ["Albay", "Catanduanes"], "Legazpi"), ("54", ["Camarines Norte", "Camarines Sur"], "Naga"),
                 ("55", ["Samar", "Northern Samar", "Eastern Samar"], "Catbalogan"), ("83", ["South Cotabato", "Sarangani"], "General Santos"), ("86", ["Surigao del Norte", "Surigao del Sur"], "Surigao"), ("88", ["Misamis Oriental", "Misamis Occidental", "Bukidnon"], "Cagayan de Oro")]],
         "BR": [("61", ["Distrito Federal", "Goias"], "Brasília"), ("96", ["Amapa"], "Amapá"), ("63", ["Tocantins"], "Palmas")], "ID": [("21", ["Jakarta Special Capital"], "Yakarta"), ("265", ["Java Occidental"], "Tasikmalaya")],
          "MX": [("55", ["Distrito Federal", "Mexico"], "Ciudad de México")], "TR": [("222", ["Eskişehir"], "Eskişehir"), ("272", ["Afyonkarahisar"], "Afyon"), ("324", ["Mersin"], "Mersin"), ("344", ["Kahramanmaraş"], "Kahramanmaraş"), ("372", ["Zonguldak"], "Zonguldak")],
          "RU": [(a, [b], c) for a, b, c in [("343", "Óblast de Sverdlovsk", "Ekaterimburgo"), ("349", "Distrito autónomo de Yamalo-Nenets", "Salejard"), ("385", "Krai de Altai", "Barnaúl"), ("391", "Krai de Krasnoyarsk", "Krasnoyarsk"),
                 ("415", "Krai de Kamchatka", "Petropávlovsk"), ("416", "Óblast de Amur", "Blagovéshchensk"), ("421", "Krai de Khabarovsk", "Jabárovsk"), ("423", "Krai de Primorsky", "Vladivostok"), ("424", "Óblast de Sakhalin", "Yuzhno-Sajalinsk"),
                 ("426", "Óblast autónomo de Jewish", "Birobidzhán"), ("427", "Distrito autónomo de Chukotka", "Anádyr"), ("812", "San Petersburgo", "San Petersburgo"), ("816", "Óblast de Novgorod", "Nóvgorod"), ("831", "Óblast de Nizhny Novgorod", "Nizhni Nóvgorod"),
                 ("836", "Mari El", "Yoshkar-Olá"), ("863", "Óblast de Rostov", "Rostov del Don"), ("865", "Krai de Stavropol", "Stávropol"), ("867", "North Ossetia–Alania", "Vladikavkaz"), ("872", "Dagestan", "Majachkalá"), ("878", "Karachay-Cherkessia", "Cherkesk"),
                 ("493", "Óblast de Ivanovo", "Ivánovo"), ("495", "Moscú", "Moscú"), ("496", "Óblast de Moscú", "Óblast de Moscú")]],
          "JP": [("771", ["Kioto"], "Kameoka"), ("578", ["Gifu"], "Hida"), ("42", ["Tokio", "Saitama", "Kanagawa"], "Tachikawa"), ("735", ["Wakayama", "Mie", "Nara"], "Shingu"), ("852", ["Shimane"], "Matsue"), ("288", ["Tochigi"], "Nikko"), ("779", ["Fukui"], "Ono")]}
ciudades = collections.defaultdict(lambda: collections.defaultdict(list))
for p, n, alt, la, lo, pob, tipo in json.load(open(sys.argv[1])):
    for x in {norm(n), *map(norm, alt.split(","))}:
        if x: ciudades[p][x].append((pob, la, lo))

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
class Mapa:
    def __init__(s, code):
        s.m = json.load(open(f"{AQUI}/{code}.json")); s.r = [(n, aros(d)) for n, d in s.m["r"]]
        s.n = {norm(n): i for i, (n, _) in enumerate(s.r)}; s.q = {QUITA.sub("", k).strip(): i for k, i in s.n.items()}
    def en(s, la, lo):
        v = s.m.get("m")
        if v and v[0] < lo < v[2] and v[1] < la < v[3]: lo += v[4]; la += v[5]
        if s.m.get("c") and lo < 0: lo += 360
        b = s.m["b"]; x = (lo - b[0]) * b[2]; y = (-180 / math.pi * math.log(math.tan(math.pi / 4 + la * math.pi / 360)) - b[1]) * b[2]
        for r in (0, 4, 9):
            for k in range(8 if r else 1):
                for i, (_, ar) in enumerate(s.r):
                    if any(dentro(a, x + r * math.cos(k * .785), y + r * math.sin(k * .785)) for a in ar): return i
        return None
    def nombre(s, t):
        t = norm(t); t = ES.get(t, t); q = QUITA.sub("", t).strip()
        if t in s.n: return s.n[t]
        if q in s.q: return s.q[q]
        if len(q) > 3:
            c = [i for k, i in s.q.items() if len(k) > 3 and (k == q or k.split(" ")[0] == q or q.split(" ")[0] == k or (len(q) > 5 and k[:5] == q[:5] and abs(len(k) - len(q)) < 4))]
            if len(set(c)) == 1: return c[0]
        return None

def regiones(pais, m, texto):
    """Las regiones que nombra «Osaka», «Sapporo, Hokkaido», «Chiang Mai/Lamphun»…"""
    out, falta, base = set(), 0, None
    if pais == "BR" and re.search(r" - [A-Z]{2}$", texto): r = m.nombre(UF.get(texto[-2:], "")); return ({r} if r is not None else set()), r is None
    if pais == "MX" and "," in texto: r = m.nombre(MXE.get(texto.split(",")[-1].strip().upper(), "")); return ({r} if r is not None else set()), r is None
    partes = [p.strip() for p in re.split(r"/| & |\band\b", re.sub(r"\(.*?\)", "", texto)) if p.strip()]
    for p in partes:
        trozos = [x.strip() for x in p.split(",")]
        r = m.nombre(trozos[-1]) if len(trozos) > 1 or pais in ("MX", "US", "CA", "AU", "RU", "KZ", "TR", "ES", "TH", "PH", "KR", "IN", "VN", "UA", "RO", "TW", "IE", "PL") else None
        if r is None:
            c = ciudades[pais].get(norm(trozos[0]))
            if c:
                p1 = max(c)[1:]
                if base and math.dist(base, p1) > 3: continue  # otro pueblo que se llama igual, lejos
                base = base or p1; r = m.en(*p1)
        if r is None: r = m.nombre(trozos[0])
        if r is None: falta += 1
        else: out.add(r)
    return out, falta > len(partes) / 2

sal = {}
for pais, cc in PAIS.items():
    if not os.path.isfile(f"{AQUI}/{pais}.json"): continue
    m = Mapa(pais); cod, malos, seguros = {}, [], set()
    for k, v in G.items():
        if not k.startswith(cc) or not v.get("en"): continue
        n = k[len(cc):]
        if not 1 <= len(n) <= LARGO.get(pais, 4): continue
        if cc == "1" and len(n) != 3: continue
        if pais == "BR":
            if len(n) < 2: continue
            n = n[:2]
        if pais == "KZ" and n[0] != "7" or pais == "RU" and n[0] == "7": continue
        rs, mal = regiones(pais, m, v["en"])
        if mal or not rs: malos.append((n, v["en"])); continue
        a = cod.setdefault(n, [set(), re.sub(r"\s*\(.*?\)| - [A-Z]{2}$|, [^/]*$", "", v["en"])]); a[0] |= rs
        if m.nombre(re.split("[,/(]", v["en"])[0]) in rs or "," in v["en"]: seguros.add(n)
    if cc == "1": malos = []
    for n, nombres, sitio in A_MANO.get(pais, []):
        rs = {i for i, (x, _) in enumerate(m.r) if any(norm(q) == norm(x) for q in nombres)}
        if len(rs) < len(nombres): print("   a mano, no encuentro", pais, nombres, [x for x, _ in m.r])
        if rs: cod[n] = [rs, sitio]
    # si todos los que empiezan igual están en el mismo sitio, basta con el prefijo corto
    for largo in (4, 3, 2):
        if cc == "1" or pais == "BR": break
        g = collections.defaultdict(list)
        for n in cod:
            if len(n) == largo: g[n[:-1]].append(n)
        for corto, l in g.items():
            if corto and len(l) >= 3 and corto not in cod and len({tuple(sorted(cod[x][0])) for x in l}) == 1:
                cod[corto] = [cod[l[0]][0], cod[l[0]][1]]; [cod.pop(x) for x in l]
    for n in [n for n in cod if any(n[:i] in cod and cod[n[:i]][0] == cod[n][0] for i in range(1, len(n)))]: cod.pop(n)
    # Un prefijo muy lejos de los que empiezan igual casi siempre es un error de los datos: fuera
    def sitio(rs):
        pts = [p for r in rs for a in m.r[r][1] for p in a]; return sum(p[0] for p in pts) / len(pts), sum(p[1] for p in pts) / len(pts)
    mano, medio = {x[0] for x in A_MANO.get(pais, [])}, lambda l: sorted(l)[len(l) // 2]
    if cc != "1":
        for n in list(cod):
            for k in (2, 1):
                g = [sitio(v[0]) for q, v in cod.items() if q[:k] == n[:k]]
                if len(g) >= 4:
                    if n not in mano and not any(q.startswith(n) or n.startswith(q) for q in seguros) and math.dist(sitio(cod[n][0]), (medio([x for x, _ in g]), medio([y for _, y in g]))) > (.24 if k == 2 else .4) * math.hypot(m.m["w"], m.m["h"]): print("   raro", pais, n, [m.r[i][0] for i in cod[n][0]], cod[n][1]); del cod[n]
                    break
    cod = {n: v for n, v in cod.items() if len(v[0]) <= max(3, len(m.r) // 5)}
    dist = {r for v in cod.values() for r in v[0]}; tot = len(cod) + len(malos)
    vale = len(cod) >= 6 and len(dist) >= 5 and len(cod) / max(1, tot) > .6 and len(dist) / len(m.r) >= .55 and pais not in ("AR", "AU", "GE", "AL", "AT", "GB", "NZ")
    print(f"{pais} {'SI' if vale else 'no'} {len(cod)} códigos, {len(dist)}/{len(m.r)} regiones, sin resolver {len(malos)}: {malos[:5]}")
    if vale: sal[pais] = {"t": TRONCO.get(pais, "0"), "c": [[n, sorted(v[0]), v[1]] for n, v in sorted(cod.items())]}
s = json.dumps(sal, ensure_ascii=False, separators=(",", ":")); open(f"{AQUI}/codigos.json", "w", encoding="utf8").write(s); print(len(sal), "países,", len(s), "bytes")
