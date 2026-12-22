# Cambia las regiones demasiado pequeñas (municipios, distritos) de algunos mapas por sus provincias de verdad.
#   pip install shapely && python3 dev/provincias.py ne_10m_admin_1_states_provinces.geojson
# Origen: Natural Earth (dominio público). Conserva el encuadre que ya tenía cada mapa.
import json, os, sys, math, collections, shapely
from shapely.geometry import shape, Polygon, MultiPolygon
from shapely.ops import unary_union, transform
M = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "mapas")
PAISES = (sys.argv[2] if len(sys.argv) > 2 else "AO AT BA BI BO BT BY CD CH CU DK DO EC EE GB GM HT HU IE IQ KH KP KR KW KZ LA LR LU MG MW MY MZ NA NI NZ PE PG PK PY RS SA SB SD SI SL SN SO TZ UG UY UZ ZA ZM ZW AL AM BE BW CA CL CR CZ DE FI GE IL IS JO KG LB LS LT LV MK OM PA QA RW SK SZ UZ XK AR").split()
JUNTA = {"GB", "SI", "UG", "MK", "LV", "XK"}   # aquí las unidades siguen siendo pequeñas: se juntan por región
ES = {"East": "Este de Inglaterra", "East Midlands": "Midlands del Este", "West Midlands": "Midlands del Oeste", "Greater London": "Londres", "North East": "Noreste de Inglaterra", "North West": "Noroeste de Inglaterra", "South East": "Sureste de Inglaterra", "South West": "Suroeste de Inglaterra", "Yorkshire and the Humber": "Yorkshire y Humber",
  "Northern Ireland": "Irlanda del Norte", "East Wales": "Este de Gales", "West Wales and the Valleys": "Oeste de Gales y los Valles", "Eastern": "Este de Escocia", "North Eastern": "Noreste de Escocia", "South Western": "Suroeste de Escocia", "Highlands and Islands": "Highlands e islas"}
MAS = {"MK": {"Eastern": "Este", "Northeastern": "Noreste", "Southeastern": "Sudeste", "Southwestern": "Suroeste", "Greater Skopje": "Skopie", "Skopje": "Skopie", "Vardar": "Vardar", "Pelagonia": "Pelagonia", "Polog": "Pólog"}, "LV": {"Kurzeme": "Curlandia (Kurzeme)", "Latgale": "Letgalia (Latgale)", "Riga": "Riga", "Vidzeme": "Vidzeme", "Zemgale": "Semigalia (Zemgale)"}}
MAS["UG"] = UG = {"Central": "Central", "Eastern": "Oriental", "Northern": "Norte", "Western": "Occidental"}
por = collections.defaultdict(list)
for f in json.load(open(sys.argv[1]))["features"]:
    p = f["properties"]
    if p["iso_a2"] in PAISES: por[p["iso_a2"]].append((p, shape(f["geometry"]).buffer(0)))
my = lambda la: (-180 / math.pi) * math.log(math.tan(math.pi / 4 + max(-84, min(84, la)) * math.pi / 360))
for k in PAISES:
    f = f"{M}/{k}.json"; m = json.load(open(f)); bx, by, e = m["b"]; antes = len(m["r"])
    g = collections.OrderedDict()
    for p, s in por[k]:
        n = (p["region"] if k in JUNTA else None) or p["name_es"] or p["name"] or ""
        n = MAS.get(k, ES).get(n, n) if k in JUNTA else n
        for q in ("Provincia de ", "Provincia del ", "Prefectura de ", "Región de ", "Departamento de ", "Departamento del ", "Estado de ", "Condado de ", "Distrito de ", "División "):
            if n.startswith(q): n = n[len(q):]
        n = {"Septentrional del Cabo": "Cabo Septentrional", "Oriental del Cabo": "Cabo Oriental", "Occidental del Cabo": "Cabo Occidental", "Dún Laoghaire-Rathdown": "Dublín", "Fingal": "Dublín", "Dublín Sur": "Dublín", "Ngäbe-Buglé": "Comarca Ngäbe-Buglé", "Aysén del General Carlos Ibáñez del Campo": "Aysén", "Magallanes y de la Antártica Chilena": "Magallanes", "Laponia finlandesa": "Laponia", "Al Batnah North": "Al Batinah Norte", "Geghark'unik'": "Gegharkunik", "Vayots' Dzor": "Vayots Dzor", "Syunik'": "Syunik", "Kotayk'": "Kotayk"}.get(n, n)
        n = n[:1].upper() + n[1:]
        if k == "CL" and n == "Santiago": n = "Metropolitana de Santiago"
        g.setdefault(n, []).append(s)
    if k in ("HU", "BW", "MK"):   # las ciudades con rango de condado, con el condado que las rodea
        u = {n: unary_union(v) for n, v in g.items()}
        for n in [n for n in u if (n.startswith("Municipalidad") if k == "MK" else u[n].area < (.08 if k == "HU" else .6)) and n != "Budapest"]:
            s = u.pop(n); v = max(u, key=lambda q: u[q].buffer(.002).intersection(s.boundary).length); u[v] = u[v].union(s.buffer(.0005)).buffer(0)
        g = collections.OrderedDict((n, [s]) for n, s in u.items())
    pr = lambda x, y: ([((a + 360 if m.get("c") and a < 0 else a) - bx) * e for a in x], [(my(b) - by) * e for b in y])
    nombres = list(g); geo = [transform(lambda x, y, z=None: pr(x, y), unary_union(v)) for v in g.values()]
    marco = shapely.box(0, 0, m["w"], m["h"])
    geo = list(shapely.coverage_simplify(geo, 1.6))
    r = []
    for n, s in zip(nombres, geo):
        if not s.intersects(marco): continue
        ps = sorted([p for p in (s.geoms if isinstance(s, MultiPolygon) else [s]) if isinstance(p, Polygon) and p.intersects(marco)], key=lambda p: -p.area); d = ""
        for i, p in enumerate(ps):
            if i and p.area < 3: continue
            for a in [p.exterior, *[h for h in p.interiors if abs(Polygon(h).area) > 6]]:
                q = []
                for x, y in a.coords[:-1]:
                    c = (round(x), round(y))
                    if not q or q[-1] != c: q.append(c)
                if len(q) < 3:
                    if not d: d += f"M{q[0][0]},{q[0][1]}h2v2h-2z"
                    continue
                d += f"M{q[0][0]},{q[0][1]}" + "".join(f"l{b[0]-c[0]},{b[1]-c[1]}" for c, b in zip(q, q[1:])) + "z"
        if d: r.append([n, d.replace(",-", "-")])
    m["r"] = r; json.dump(m, open(f, "w"), ensure_ascii=False, separators=(",", ":"))
    print(k, antes, "→", len(r), end="; ")
print()
