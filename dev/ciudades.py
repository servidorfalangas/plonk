# Hace public/mapas/ciudades.json: las ciudades más grandes de cada región, para buscar teléfonos en los carteles de la calle.
#   python3 dev/ciudades.py /tmp/cities.json   (all-the-cities: GeoNames, CC BY 4.0). Formato: { país: [[lat, lng, nombre], …] }
import json, os, sys, collections, math
M = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "mapas"); cod = json.load(open(M + "/codigos.json"))
import glob
vale = set(cod) | {f[-7:-5] for f in glob.glob(M + '/propios/??.json') if any(t['id'] in ('codigos2', 'postal', 'matriculas2', 'siglas') for t in json.load(open(f)))}
por = collections.defaultdict(list)
for p, n, alt, la, lo, pob, tipo in json.load(open(sys.argv[1])):
    if p in vale and pob >= 15000: por[p].append((pob, la, lo, n))
sale = {}
for p, l in por.items():
    l.sort(reverse=True); las = [x[1] for x in l]; los = [x[2] for x in l]; paso = max(max(las) - min(las), max(los) - min(los)) / 16 or 1
    veces, out = collections.Counter(), []
    for pob, la, lo, n in l:   # las seis mayores de cada cuadro, para que salga el país entero
        c = (int(la / paso), int(lo / paso))
        if veces[c] < 6 and len(out) < 400: veces[c] += 1; out.append([round(la, 5), round(lo, 5), n])
    sale[p] = out
json.dump(sale, open(M + "/ciudades.json", "w"), ensure_ascii=False, separators=(",", ":"))
print({p: len(v) for p, v in sale.items()}, os.path.getsize(M + "/ciudades.json"))
