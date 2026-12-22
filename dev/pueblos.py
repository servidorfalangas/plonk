# Hace public/mapas/pueblos/XX.json: pueblos repartidos por cada país, para jugar en más sitios que los de la guía.
#   python3 dev/pueblos.py /tmp/cities.json   (all-the-cities: GeoNames, CC BY 4.0)
# Street View se abre por coordenadas en el centro del pueblo. Formato: [[lat, lng], …], ya barajados.
import json, os, sys, random, collections
AQUI = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "mapas"); os.makedirs(AQUI + "/pueblos", exist_ok=True)
random.seed(7); por = collections.defaultdict(list)
for p, n, alt, la, lo, pob, tipo in json.load(open(sys.argv[1])):
    if pob >= 2500: por[p].append((la, lo, pob))
tam = 0
for f in sorted(os.listdir(AQUI)):
    k = f[:-5]
    if len(k) != 2 or len(por[k]) < 25: continue
    l = por[k]; las = [x[0] for x in l]; los = [x[1] for x in l]; paso = max(max(las) - min(las), max(los) - min(los)) / 14 or 1
    celdas = collections.defaultdict(list)
    for x in l: celdas[(int(x[0] / paso), int(x[1] / paso))].append(x)
    for c in celdas.values(): random.shuffle(c)
    sale, vuelta = [], 0
    while len(sale) < min(160, len(l)) and any(len(c) > vuelta for c in celdas.values()):
        sale += [c[vuelta] for c in celdas.values() if len(c) > vuelta]; vuelta += 1
    sale = sale[:160]; random.shuffle(sale)
    s = json.dumps([[round(x[0], 5), round(x[1], 5)] for x in sale], separators=(",", ":")); tam += len(s)
    open(f"{AQUI}/pueblos/{k}.json", "w").write(s)
print(len(os.listdir(AQUI + "/pueblos")), "países,", tam, "bytes")
