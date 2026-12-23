# Avisa de las carreteras y códigos cuyas regiones no se tocan: suele ser un error.   python3 dev/conexas.py
import json, os, sys, glob
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from shapely.geometry import Polygon
from shapely.ops import unary_union
import propios as P
for f in sorted(glob.glob(P.M + "/propios/??.json")):
    p = f[-7:-5]; m = P.Mapa(p); g = {}
    def forma(i):
        if i not in g: g[i] = unary_union([Polygon(q).buffer(0) for q, *_ in m.r[i][1] if len(q) > 3]).buffer(5)
        return g[i]
    for t in json.load(open(f)):
        if t["id"] not in ("carreteras", "interestatales", "codigos2", "postal", "matriculas2"): continue
        for e, rs, nota, *_ in t["c"]:
            falta, visto = set(rs[1:]), [rs[0]]
            while visto:
                a = visto.pop()
                for b in list(falta):
                    if forma(a).intersects(forma(b)): falta.discard(b); visto.append(b)
            if falta: print(p, t["id"], e, "|", ", ".join(m.r[i][0] for i in rs), "| sueltas:", ", ".join(m.r[i][0] for i in falta), "|", nota)
