# Las zonas de paisaje de cada país, a partir del clima (Köppen-Geiger; los datos vienen en el paquete kgcpy, de Rubel, Bryant y otros).
# Cada zona se dibuja como si fuera una región más, con las mismas coordenadas que public/mapas/XX.json. Lo usa propios.py.
#   python3 dev/paisajes.py            enseña qué zonas tiene cada país y cuánto ocupan
import collections, math, os, sys
import cv2, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
try: import kgcpy; KG = np.array(kgcpy.img)
except ImportError: KG = None
NUM = "Af Am As Aw BSh BSk BWh BWk Cfa Cfb Cfc Csa Csb Csc Cwa Cwb Cwc Dfa Dfb Dfc Dfd Dsa Dsb Dsc Dsd Dwa Dwb Dwc Dwd EF ET".split()
# Los 31 climas, juntados en los que se distinguen a simple vista
GRUPO = {**dict.fromkeys(["Af", "Am"], "selva"), **dict.fromkeys(["As", "Aw"], "sabana"), "BSh": "semi", "BSk": "estepa", "BWh": "desierto", "BWk": "desfrio", "Cfa": "humedo", **dict.fromkeys(["Cfb", "Cfc"], "verde"),
         **dict.fromkeys(["Csa", "Csb", "Csc"], "medi"), "Cwa": "monzon", **dict.fromkeys(["Cwb", "Cwc"], "altas"), **dict.fromkeys(["Dfa", "Dwa", "Dsa"], "contcal"), **dict.fromkeys(["Dfb", "Dwb", "Dsb"], "cont"),
         **dict.fromkeys(["Dfc", "Dfd", "Dwc", "Dwd", "Dsc", "Dsd"], "taiga"), "ET": "tundra", "EF": "hielo"}
G = ["selva", "sabana", "semi", "estepa", "desierto", "desfrio", "humedo", "verde", "medi", "monzon", "altas", "contcal", "cont", "taiga", "tundra", "hielo"]
TABLA = np.full(256, 255, np.uint8)
for i, c in enumerate(NUM): TABLA[i + 1] = G.index(GRUPO[c])

def capas(m, p=''):
    """m: propios.Mapa. Devuelve la imagen con el grupo de cada punto (255 fuera del país) y la máscara."""
    w, h = math.ceil(m.m["w"]), math.ceil(m.m["h"]); b = m.m["b"]; yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    lo = xx / b[2] + b[0]; la = np.degrees(np.arctan(np.exp(np.radians(-(yy / b[2] + b[1]))))) * 2 - 90
    v = m.m.get("m")
    if v:
        q = (lo > v[0] + v[4]) & (lo < v[2] + v[4]) & (la > v[1] + v[5]) & (la < v[3] + v[5]); lo = np.where(q, lo - v[4], lo); la = np.where(q, la - v[5], la)
    lo = np.where(lo > 180, lo - 360, lo)
    k = TABLA[KG[np.clip(np.round(-(la - 90) * 36 - .5), 0, 6479).astype(int), np.clip(np.round((lo + 180) * 36 - .5), 0, 12959).astype(int)]]
    # Donde los datos se equivocan a ojos vista: en la India monzónica no hay clima mediterráneo, y el centro de Turquía es estepa
    g = G.index; k = np.where((k == g("medi")) & (lo > 65) & (lo < 150) & (la > 5) & (la < 30), g("monzon"), k)
    if p == "IN": k = np.where((k == g("semi")) & (la > 25) & (lo > 78), g("monzon"), k)
    if p == "TR": k = np.where((k == g("medi")) & (((lo - 33.8) / 3.3) ** 2 + ((la - 39) / 1.6) ** 2 < 1), g("estepa"), k)
    masc = np.zeros((h, w), np.uint8)
    for _, ar in m.r:
        una = np.zeros((h, w), np.uint8); cv2.fillPoly(una, [np.array(a[0], np.int32) for a in ar], 1); masc |= una
    masc = cv2.morphologyEx(masc, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8)); return k, masc
def zonas(m, minimo=.03, p=''):
    if not m.m.get("w"): return []
    k, masc = capas(m, p); tot = masc.sum(); hay = [g for g in range(len(G)) if ((k == g) & (masc > 0)).sum() > tot * minimo]
    if not hay: return []
    s = max(4, min(k.shape) / 90); P = np.stack([cv2.GaussianBlur((k == g).astype(np.float32), (0, 0), s) for g in hay]); gan = np.argmax(P, 0); gan[masc == 0] = -1; out = []
    for i, g in enumerate(hay):
        t = (gan == i).astype(np.uint8); t = cv2.morphologyEx(t, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8)); parte = t.sum() / tot
        if parte < minimo * .8: continue
        cs, jer = cv2.findContours(t, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE); d = ""
        for c, j in sorted(zip(cs, jer[0]), key=lambda q: (q[1][3] >= 0, -len(q[0]))):
            if cv2.contourArea(c) < max(40, tot * .0012): continue
            q = cv2.approxPolyDP(c, 1.7, True)[:, 0].tolist()
            if len(q) < 3: continue
            d += f"M{q[0][0]},{q[0][1]}" + "".join(f"l{b[0]-a[0]},{b[1]-a[1]}" for a, b in zip(q, q[1:])) + "z"
        if not d: continue
        # Dónde va el nombre: en el punto más ancho
        dt = cv2.distanceTransform(cv2.copyMakeBorder(t, 1, 1, 1, 1, cv2.BORDER_CONSTANT), cv2.DIST_L2, 5); y, x = np.unravel_index(np.argmax(dt), dt.shape)
        out.append((G[g], d.replace(",-", "-"), round(float(parte) * 100), [int(x) - 1, int(y) - 1]))
    return sorted(out, key=lambda q: -q[2])
if __name__ == "__main__":
    from propios import Mapa, M
    for f in sorted(os.listdir(M)):
        if len(f) == 7 and f[:2].isupper():
            z = zonas(Mapa(f[:2]), p=f[:2])
            if len(z) > 1: print(f[:2], " ".join(f"{g}{p}" for g, _, p in z), end=" · ")
