# Hace public/mapas/pueblos/XX.json: miles de pueblos repartidos por cada país, para que las preguntas no salgan siempre en los sitios de la guía.
#   python3 dev/pueblos.py /tmp/cities.json   (all-the-cities: GeoNames, CC BY 4.0)
# Street View se abre por coordenadas en el centro del pueblo. Formato: [[lat, lng, tamaño], …], ya barajados.
# tamaño: 0 pueblo pequeño (campo cerca), 1 mediano, 2 ciudad (carteles, tiendas, coches)
import json, os, sys, random, collections
AQUI = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "mapas"); os.makedirs(AQUI + "/pueblos", exist_ok=True)
MAX = 1000
random.seed(7); por = collections.defaultdict(list)
# Lo que tiene guía propia va en su propio archivo y no se mezcla con el país
def trozo(p, la, lo):
    if p == "US": return "US-AK" if la > 51 else "US-HI" if lo < -150 else "US"
    if p == "PT": return ("PT-AZ" if lo < -20 else "PT-MA") if lo < -12 else "PT"
    return p
# Coordenadas redondeadas al minuto: pueden caer a un kilómetro del pueblo, donde no hay calle
def basta(x): return all(abs(v * 60 - round(v * 60)) < .002 for v in x[:2])
vistos = set()
for p, n, alt, la, lo, pob, tipo in json.load(open(sys.argv[1])):
    c = (round(la, 3), round(lo, 3))
    if c in vistos or tipo in ("PPLX", "PPLH", "PPLQ", "PPLW"): continue   # barrios repetidos y sitios abandonados
    vistos.add(c); por[trozo(p, la, lo)].append((la, lo, pob))
tam, cuantos = 0, {}
paises = [f[:-5] for f in sorted(os.listdir(AQUI)) if f.endswith(".json") and len(f) == 7] + ["US-AK", "US-HI", "PT-AZ", "PT-MA"]
for k in paises:
    l = [x for x in por[k] if not basta(x)]
    if len(l) < 25: l = por[k]
    if len(l) < 5: continue
    las = [x[0] for x in l]; los = [x[1] for x in l]; paso = max(max(las) - min(las), max(los) - min(los)) / 20 or 1
    celdas = collections.defaultdict(list)
    for x in l: celdas[(int(x[0] / paso), int(x[1] / paso))].append(x)
    for c in celdas.values(): random.shuffle(c)
    sale, vuelta = [], 0
    while len(sale) < min(MAX, len(l)) and any(len(c) > vuelta for c in celdas.values()):
        sale += [c[vuelta] for c in celdas.values() if len(c) > vuelta]; vuelta += 1
    sale = sale[:MAX]; random.shuffle(sale); cuantos[k] = len(sale)
    s = json.dumps([[round(x[0], 5), round(x[1], 5), 0 if x[2] < 4000 else 1 if x[2] < 25000 else 2] for x in sale], separators=(",", ":")); tam += len(s)
    open(f"{AQUI}/pueblos/{k}.json", "w").write(s)
print(len(cuantos), "países,", sum(cuantos.values()), "sitios,", tam, "bytes"); print(cuantos)
