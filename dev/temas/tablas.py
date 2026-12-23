# Temas escritos a mano. T(...) monta uno: filas «etiqueta: región, región · nota». Las zonas («Norte») se definen aparte y juntan varias regiones.
import collections
TEMAS = collections.defaultdict(list)
def filas(txt):
    out = []
    for l in txt.strip().split("\n"):
        if not l.strip(): continue
        e, r = l.strip().split(": ", 1); r, _, nota = r.partition(" · "); out.append((e, [x.strip() for x in r.split(", ")], nota.strip()))
    return out
def T(p, id, icon, nombre, estilo, busca, nota, txt, zonas=None):
    TEMAS[p].append(dict(id=id, icon=icon, nombre=nombre, estilo=estilo, busca=busca, nota=nota, c=filas(txt), zonas=zonas or {}))
def codigos(txt): return "\n".join(f"{x.split('=')[0].strip()}: {x.split('=')[1].strip()}" for x in txt.split("|"))
CAR = ("carreteras", "senales", "Números de carretera"); BCAR = "el número de la carretera en una señal"
POS = ("postal", "sobre", "Códigos postales"); BPOS = "un código postal en un cartel o una furgoneta"
TEL = ("codigos2", "telefono", "Prefijos de teléfono"); BTEL = "un teléfono en un cartel"
MAT = ("matriculas2", "matriculas", "Letras de las matrículas"); BMAT = "las letras de una matrícula o de un camión"

# ---------------- Europa ----------------
T("ES", *CAR, "via", BCAR, "Las letras dicen la comunidad o la provincia. Las que empiezan por N son nacionales y no dicen la zona.", """
AC-: Coruna
LU-: Lugo
OU-: Ourense
PO-: Pontevedra
AS-: Asturias
CA-: Cantabria, Cádiz · En Cantabria es la red autonómica; en Cádiz, la provincial
BI-: Bizkaia
GI-: Gipuzkoa, Girona
NA-: Navarra
LR-: La Rioja
CL-: Ávila, Burgos, León, Palencia, Salamanca, Segovia, Soria, Valladolid, Zamora · Castilla y León
LE-: León
SA-: Salamanca
ZA-: Zamora
VA-: Valladolid
BU-: Burgos
SO-: Soria
SG-: Segovia
AV-: Ávila
C-: Barcelona, Girona, Lleida, Tarragona · Cataluña
BV-: Barcelona
TV-: Tarragona
LV-: Lleida
GIV-: Girona
CV-: Alicante, Castellón, Valencia · Comunidad Valenciana
Ma-: Baleares · Mallorca. En Menorca es Me-
M-: Madrid
CM-: Albacete, Ciudad Real, Cuenca, Guadalajara, Toledo · Castilla-La Mancha
TO-: Toledo
CU-: Cuenca
GU-: Guadalajara
AB-: Albacete
CR-: Ciudad Real
EX-: Badajoz, Cáceres · Extremadura
BA-: Badajoz
CC-: Cáceres
RM-: Murcia
HU-: Huesca, Huelva
TE-: Teruel
CP-: Zaragoza
AL-: Almería
GR-: Granada
MA-: Málaga
SE-: Sevilla
CO-: Córdoba
JA-: Jaén
GC-: Las Palmas · Gran Canaria
FV-: Las Palmas · Fuerteventura
LZ-: Las Palmas · Lanzarote
TF-: Santa Cruz de Tenerife · Tenerife
LP-: Santa Cruz de Tenerife · La Palma
""")
T("IT", "siglas", "senales", "Siglas de provincia", "placa", "dos letras entre paréntesis detrás de un pueblo: (TO)", "Salen detrás del nombre del pueblo en carteles, tiendas y furgonetas.", codigos("AG=Agrigento|AL=Alessandria|AN=Ancona|AO=Aosta|AP=Ascoli Piceno|AQ=L'Aquila|AR=Arezzo|AT=Asti|AV=Avellino|BA=Bari|BG=Bergamo|BI=Biella|BL=Belluno|BN=Benevento|BO=Bologna|BR=Brindisi|BS=Brescia|BT=Barletta-Andria-Trani|BZ=Bolzano|CA=Cagliari|CB=Campobasso|CE=Caserta|CH=Chieti|CL=Caltanissetta|CN=Cuneo|CO=Como|CR=Cremona|CS=Cosenza|CT=Catania|CZ=Catanzaro|EN=Enna|FC=Forli'-Cesena|FE=Ferrara|FG=Foggia|FI=Florencia|FM=Fermo|FR=Frosinone|GE=Génova|GO=Gorizia|GR=Grosseto|IM=Imperia|IS=Isernia|KR=Crotone|LC=Lecco|LE=Lecce|LI=Livorno|LO=Lodi|LT=Latina|LU=Lucca|MB=Monza e della Brianza|MC=Macerata|ME=Messina|MI=Milán|MN=Mantua|MO=Modena|MS=Massa Carrara|MT=Matera|NA=Nápoles|NO=Novara|NU=Nuoro|OR=Oristano|PA=Palermo|PC=Piacenza|PD=Padua|PE=Pescara|PG=Perugia|PI=Pisa|PN=Pordenone|PO=Prato|PR=Parma|PT=Pistoia|PU=Pesaro e Urbino|PV=Pavia|PZ=Potenza|RA=Ravenna|RC=Reggio di Calabria|RE=Reggio nell'Emilia|RG=Ragusa|RI=Rieti|RM=Roma|RN=Rimini|RO=Rovigo|SA=Salerno|SI=Siena|SO=Sondrio|SP=La Spezia|SR=Siracusa|SS=Sassari|SU=Sud Sardegna|SV=Savona|TA=Taranto|TE=Teramo|TN=Trento|TO=Turín|TP=Trapani|TR=Terni|TS=Trieste|TV=Treviso|UD=Udine|VA=Varese|VB=Verbano-Cusio-Ossola|VC=Vercelli|VE=Venecia|VI=Vicenza|VR=Verona|VT=Viterbo|VV=Vibo Valentia"))
_FR = "Ain|Aisne|Allier|Alpes-de-Haute-Provence|Hautes-Alpes|Alpes-Maritimes|Ardèche|Ardennes|Ariège|Aube|Aude|Aveyron|Bouches-du-Rhône|Calvados|Cantal|Charente|Charente-Maritime|Cher|Corrèze||Côte-d'Or|Côtes d'Armor|Creuse|Dordogne|Doubs|Drôme|Eure|Eure-et-Loir|Finistère|Gard|Haute-Garonne|Gers|Gironde|Hérault|Ille-et-Vilaine|Indre|Indre-et-Loire|Isère|Jura|Landes|Loir-et-Cher|Loire|Haute-Loire|Loire-Atlantique|Loiret|Lot|Lot-et-Garonne|Lozère|Maine-et-Loire|Manche|Marne|Haute-Marne|Mayenne|Meurthe-et-Moselle|Meuse|Morbihan|Moselle|Nièvre|Nord|Oise|Orne|Pas-de-Calais|Puy-de-Dôme|Pyrénées-Atlantiques|Hautes-Pyrénées|Pyrénées-Orientales|Bas-Rhin|Haut-Rhin|Rhône|Haute-Saône|Saône-et-Loire|Sarthe|Savoie|Haute-Savoie|Paris|Seine-Maritime|Seine-et-Marne|Yvelines|Deux-Sèvres|Somme|Tarn|Tarn-et-Garonne|Var|Vaucluse|Vendée|Vienne|Haute-Vienne|Vosges|Yonne|Territoire de Belfort|Essonne|Hauts-de-Seine|Seine-Saint-Denis|Val-de-Marne|Val-d'Oise".split("|")
T("FR", "departamentos", "senales", "Números de departamento", "placa", "las dos primeras cifras de un código postal", "Son las dos primeras cifras del código postal, y también salen en las matrículas. Van casi en orden alfabético.",
  "\n".join([f"{i + 1:02d}: {n}" for i, n in enumerate(_FR) if n] + ["2A: Corse-du-Sud", "2B: Haute-Corse"]))
T("FR", *TEL, "tel", BTEL, "En Francia hay solo cinco, uno por cada cuarto del país y París.", """
01: París y alrededores · Isla de Francia
02: Noroeste
03: Nordeste
04: Sudeste
05: Sudoeste
""", {"París y alrededores": "Paris|Seine-et-Marne|Yvelines|Essonne|Hauts-de-Seine|Seine-Saint-Denis|Val-de-Marne|Val-d'Oise".split("|"),
      "Noroeste": "Calvados|Cher|Côtes d'Armor|Eure|Eure-et-Loir|Finistère|Ille-et-Vilaine|Indre|Indre-et-Loire|Loir-et-Cher|Loire-Atlantique|Loiret|Maine-et-Loire|Manche|Mayenne|Morbihan|Orne|Sarthe|Seine-Maritime|Vendée".split("|"),
      "Nordeste": "Aisne|Ardennes|Aube|Bas-Rhin|Côte-d'Or|Doubs|Haut-Rhin|Haute-Marne|Haute-Saône|Jura|Marne|Meurthe-et-Moselle|Meuse|Moselle|Nièvre|Nord|Oise|Pas-de-Calais|Saône-et-Loire|Somme|Territoire de Belfort|Vosges|Yonne".split("|"),
      "Sudeste": "Ain|Allier|Alpes-de-Haute-Provence|Hautes-Alpes|Alpes-Maritimes|Ardèche|Aude|Bouches-du-Rhône|Cantal|Corse-du-Sud|Haute-Corse|Drôme|Gard|Haute-Loire|Haute-Savoie|Hérault|Isère|Loire|Lozère|Puy-de-Dôme|Pyrénées-Orientales|Rhône|Savoie|Var|Vaucluse".split("|"),
      "Sudoeste": "Ariège|Aveyron|Charente|Charente-Maritime|Corrèze|Creuse|Deux-Sèvres|Dordogne|Gers|Gironde|Haute-Garonne|Haute-Vienne|Hautes-Pyrénées|Landes|Lot|Lot-et-Garonne|Pyrénées-Atlantiques|Tarn|Tarn-et-Garonne|Vienne".split("|")})
T("DE", *POS, "postal", BPOS, "Lo que cuenta son las dos primeras cifras. Salen en furgonetas, tiendas y carteles de obra.", """
01: Sajonia · Dresde
04: Sajonia · Leipzig
06: Sajonia-Anhalt · Halle
07: Turingia · Jena y Gera
09: Sajonia · Chemnitz
10: Berlín
14: Brandeburgo · Potsdam
17: Mecklemburgo-Pomerania Occidental
18: Mecklemburgo-Pomerania Occidental · Rostock
20: Hamburgo
24: Schleswig-Holstein · Kiel
25: Schleswig-Holstein · La costa oeste
26: Baja Sajonia · Oldemburgo y Frisia
28: Bremen
30: Baja Sajonia · Hannover
34: Hesse · Kassel
38: Baja Sajonia, Sajonia-Anhalt · Brunswick y Wolfsburgo
39: Sajonia-Anhalt · Magdeburgo
40: Renania del Norte-Westfalia · Düsseldorf
44: Renania del Norte-Westfalia · Dortmund
48: Renania del Norte-Westfalia, Baja Sajonia · Münster
50: Renania del Norte-Westfalia · Colonia
54: Renania-Palatinado · Tréveris
56: Renania-Palatinado · Coblenza
60: Hesse · Fráncfort
66: Sarre, Renania-Palatinado · Sarrebruck
70: Baden-Wurtemberg · Stuttgart
76: Baden-Wurtemberg, Renania-Palatinado · Karlsruhe
79: Baden-Wurtemberg · Friburgo
80: Baviera · Múnich
86: Baviera · Augsburgo
88: Baden-Wurtemberg, Baviera · El lago de Constanza
90: Baviera · Núremberg
94: Baviera · Passau
97: Baviera, Baden-Wurtemberg · Wurzburgo
99: Turingia · Érfurt
""")
T("DE", *CAR, "autopista", BCAR, "Las autopistas de dos cifras van por zonas: la primera cifra dice cuál. Las de una cifra cruzan todo el país.", """
A 1x: Brandeburgo, Berlín, Sajonia · El este
A 2x: Schleswig-Holstein, Hamburgo, Mecklemburgo-Pomerania Occidental, Baja Sajonia, Bremen · La costa y el norte
A 3x: Baja Sajonia, Sajonia-Anhalt · Hannover y el Harz
A 4x: Renania del Norte-Westfalia · La cuenca del Ruhr y Fráncfort
A 5x: Renania del Norte-Westfalia · El Bajo Rin
A 6x: Renania-Palatinado, Sarre, Hesse · El Palatinado y el Rin-Meno
A 7x: Baviera, Turingia, Sajonia · El norte de Baviera, Turingia y Sajonia
A 8x: Baden-Wurtemberg
A 9x: Baviera · Múnich y el sur
""")
T("GB", *CAR, "via", BCAR, "Gran Bretaña va por gajos que salen de Londres (del 1 al 6) y de Edimburgo (7, 8 y 9). La primera cifra de una carretera A o B dice el gajo.", """
A1xx: Este de Inglaterra, Midlands del Este, Yorkshire y Humber, Noreste de Inglaterra, Londres · Entre la A1 y el mar
A2xx: Sureste de Inglaterra, Londres · Kent y Sussex
A3xx: Sureste de Inglaterra, Suroeste de Inglaterra, Londres · Hacia Cornualles
A4xx: Oeste de Gales y los Valles, Este de Gales, Midlands del Oeste, Suroeste de Inglaterra, Sureste de Inglaterra · Gales y su frontera
A5xx: Noroeste de Inglaterra, Midlands del Oeste, Midlands del Este, Oeste de Gales y los Valles · Entre Birmingham y Liverpool
A6xx: Noroeste de Inglaterra, Yorkshire y Humber, Midlands del Este, Noreste de Inglaterra · Los Peninos
A7xx: Suroeste de Escocia, Este de Escocia · El sur de Escocia
A8xx: Highlands e islas, Suroeste de Escocia, Este de Escocia · Las Tierras Altas y las islas
A9xx: Noreste de Escocia, Este de Escocia, Highlands e islas · Aberdeen y Dundee
A2: Irlanda del Norte, Sureste de Inglaterra · Irlanda del Norte tiene su propia lista
""")
T("GB", *TEL, "tel", BTEL, "Los que empiezan por 01 y 02 dicen la ciudad.", """
020: Londres
0121: Midlands del Oeste · Birmingham
0131: Este de Escocia · Edimburgo
0141: Suroeste de Escocia · Glasgow
0151: Noroeste de Inglaterra · Liverpool
0161: Noroeste de Inglaterra · Mánchester
0113: Yorkshire y Humber · Leeds
0114: Yorkshire y Humber · Sheffield
0115: Midlands del Este · Nottingham
0116: Midlands del Este · Leicester
0117: Suroeste de Inglaterra · Bristol
0118: Sureste de Inglaterra · Reading
0191: Noreste de Inglaterra · Newcastle
01224: Noreste de Escocia · Aberdeen
01223: Este de Inglaterra · Cambridge
01273: Sureste de Inglaterra · Brighton
01382: Este de Escocia · Dundee
01392: Suroeste de Inglaterra · Exeter
01463: Highlands e islas · Inverness
01482: Yorkshire y Humber · Hull
01522: Midlands del Este · Lincoln
01603: Este de Inglaterra · Norwich
01642: Noreste de Inglaterra · Middlesbrough
01743: Midlands del Oeste · Shrewsbury
01752: Suroeste de Inglaterra · Plymouth
01792: Oeste de Gales y los Valles · Swansea
01865: Sureste de Inglaterra · Oxford
01872: Suroeste de Inglaterra · Truro
01904: Yorkshire y Humber · York
01228: Noroeste de Inglaterra · Carlisle
023: Sureste de Inglaterra · Southampton y Portsmouth
024: Midlands del Oeste · Coventry
028: Irlanda del Norte
029: Este de Gales · Cardiff
""")
T("SE", *POS, "postal", BPOS, "La primera cifra sube de Estocolmo al sur y luego hacia el norte.", """
1: Stockholms län
2: Skåne län
3: Kronobergs län, Hallands län, Blekinge län, Kalmar län, Jönköpings län · Småland, Halland y Blekinge
4: Västra Götalands län, Hallands län · Gotemburgo
5: Jönköpings län, Östergötlands län, Västra Götalands län, Kalmar län
6: Södermanlands län, Värmlands län, Örebro län, Östergötlands län, Gotlands län
7: Uppsala län, Västmanlands län, Dalarnas län, Örebro län
8: Gävleborgs län, Västernorrlands län, Jämtlands län
9: Västerbottens län, Norrbottens län · El norte
""")
T("NO", *POS, "postal", BPOS, "Empieza en Oslo y da la vuelta al país hasta el norte.", """
0: Oslo
1: Viken · Alrededores de Oslo
2: Innlandet, Viken
3: Viken, Vestfold og Telemark
4: Rogaland, Agder · El sur
5: Vestland · Bergen
6: Møre og Romsdal, Vestland · Los fiordos
7: Trøndelag · Trondheim
8: Nordland
9: Troms og Finnmark · El norte del todo
""")
T("FI", *TEL, "tel", BTEL, "Los fijos llevan el prefijo de la zona.", """
09: Uusimaa · Helsinki
019: Uusimaa
02: Finlandia Propia, Satakunta · Turku
03: Pirkanmaa, Tavastia Propia, Päijänne Tavastia · Tampere
05: Kymenlaakso, Karelia del Sur
06: Ostrobotnia, Ostrobotnia del Sur, Ostrobotnia Central · Vaasa
08: Ostrobotnia del Norte, Kainuu · Oulu
013: Carelia del Norte · Joensuu
014: Finlandia Central · Jyväskylä
015: Savonia del Sur · Mikkeli
016: Laponia · Rovaniemi
017: Savonia del Norte · Kuopio
""")
T("DK", *POS, "postal", BPOS, "La primera cifra sube de Copenhague hacia Jutlandia.", """
1: Capital · Copenhague
2: Capital
3: Capital · El norte de Selandia y Bornholm (37)
4: Selandia
5: Dinamarca Meridional · Fionia
6: Dinamarca Meridional · El sur de Jutlandia
7: Jutlandia Central · El oeste
8: Jutlandia Central · Aarhus
9: Jutlandia Septentrional · Aalborg
""")
T("PL", *POS, "postal", BPOS, "Se escriben 00-000. La primera cifra dice la zona.", """
0: Mazovia · Varsovia
1: Varmia y Masuria, Podlaquia
2: Lublin, Santa Cruz, Mazovia
3: Pequeña Polonia, Subcarpacia · Cracovia
4: Silesia, Opole · Katowice
5: Baja Silesia · Breslavia
6: Gran Polonia, Lebus · Poznan
7: Pomerania Occidental · Szczecin
8: Pomerania, Cuyavia y Pomerania · Gdansk
9: Łódź
""")
T("CZ", *POS, "postal", BPOS, "La primera cifra dice la zona: del 1 al 5 es Bohemia; el 6 y el 7, Moravia.", """
1: Praga
2: Bohemia Central
3: Pilsen, Karlovy Vary, Bohemia Meridional
4: Ústí nad Labem, Liberec · El norte
5: Hradec Králové, Pardubice, Vysočina
6: Moravia Meridional, Vysočina · Brno
7: Moravia-Silesia, Olomouc, Zlín · Ostrava
""")
T("CZ", *TEL, "tel", BTEL, "Los fijos empiezan por estas cifras.", """
2: Praga
31: Bohemia Central
35: Karlovy Vary
37: Pilsen
38: Bohemia Meridional
46: Pardubice
47: Ústí nad Labem
48: Liberec
49: Hradec Králové
54: Moravia Meridional
55: Moravia-Silesia
56: Vysočina
57: Zlín
58: Olomouc
""")
T("AT", *POS, "postal", BPOS, "La primera cifra casi dice el estado.", """
1: Viena
2: Baja Austria · Alrededor de Viena
3: Baja Austria · El oeste
4: Alta Austria · Linz
5: Salzburgo, Alta Austria
6: Tirol, Vorarlberg
7: Burgenland
8: Estiria · Graz
9: Carintia, Tirol · El Tirol del este también
""")
T("AT", *TEL, "tel", BTEL, "La cifra que va detrás del 0 dice la zona.", """
01: Viena
02: Baja Austria, Burgenland
03: Estiria, Burgenland
04: Carintia, Tirol
05: Tirol, Vorarlberg
06: Salzburgo
07: Alta Austria, Baja Austria
""")
T("CH", *TEL, "tel", BTEL, "Cada zona tiene el suyo.", """
021: Vaud · Lausana
022: Ginebra
024: Vaud, Valais
026: Friburgo
027: Valais
031: Berna
032: Neuchâtel, Jura, Berna, Soleura
033: Berna · El Oberland
034: Berna · El Emmental
041: Lucerna, Zug, Uri, Schwyz, Nidwalden, Obwalden
043: Zúrich
044: Zúrich
052: Zúrich, Schaffhausen, Turgovia
055: San Galo, Glaris, Schwyz, Zúrich
056: Argovia
061: Basilea-Ciudad, Basilea-Campiña
062: Argovia, Soleura, Berna
071: San Galo, Turgovia, Appenzell Rodas Exteriores, Appenzell Rodas Interiores
081: Los Grisones, San Galo
091: Tesino
""")
T("HU", *CAR, "via", BCAR, "Las ocho principales salen de Budapest como las agujas de un reloj (la 1 va a Viena). Las demás empiezan por la cifra de su gajo.", """
1: Fejér, Komárom-Esztergom, Győr-Moson-Sopron · Hacia Viena
2: Pest, Nógrád · Hacia Eslovaquia
3: Pest, Heves, Borsod-Abaúj-Zemplén · Hacia Miskolc
4: Pest, Jász-Nagykun-Szolnok, Hajdú-Bihar, Szabolcs-Szatmár-Bereg · Hacia Debrecen
5: Pest, Bács-Kiskun, Csongrád-Csanád · Hacia Szeged
6: Fejér, Tolna, Baranya · Sigue el Danubio al sur
7: Fejér, Somogy, Zala · La orilla sur del Balatón
8: Fejér, Veszprém, Vas · Hacia Graz
""")
T("RO", *CAR, "via", BCAR, "Las DN salen de Bucarest como un reloj. Las secundarias empiezan por la misma cifra: DN 7C cuelga de la 7.", """
DN1: Ilfov, Prahova, Brasov, Sibiu, Alba, Cluj, Bihor · Hacia Cluj y Oradea
DN2: Ilfov, Ialomita, Buzau, Vrancea, Bacau, Neamt, Suceava · Hacia Moldavia
DN3: Calarasi, Constanta, Ilfov · Hacia el mar Negro
DN4: Ilfov, Calarasi · A Oltenita
DN5: Ilfov, Giurgiu · A Bulgaria
DN6: Giurgiu, Teleorman, Olt, Dolj, Mehedinti, Caras-Severin, Timis · Hacia Timisoara
DN7: Dambovita, Arges, Valcea, Sibiu, Alba, Hunedoara, Arad · Hacia Arad
""")
T("GR", *TEL, "tel", BTEL, "Los fijos empiezan por 2, y la segunda cifra dice la zona.", """
21: Attikis · Atenas
22: Stereas Elladas, Voreioy Aigaioy, Notioy Aigaioy, Attikis · Grecia central y el Egeo
23: Kentrikis Makedonias · Salónica
24: Thessalias, Dytikis Makedonias
25: Anatolikis Makedonias kai Thr*
26: Dytikis Elladas, Ipeiroy, Ionion Nison · Patras, Epiro y el Jónico
27: Peloponnisoy
28: Kritis
""")
T("UA", *TEL, "tel", BTEL, "La cifra que va detrás del 0 sube del oeste al este.", """
031: Óblast de Zakarpattia
032: Óblast de Lviv
033: Óblast de Volyn
034: Óblast de Ivano-Frankivsk
035: Óblast de Ternopil
036: Óblast de Rivne
037: Óblast de Chernivtsi
038: Óblast de Khmelnytskyi
041: Óblast de Zhytomyr
043: Óblast de Vinnytsia
044: Kyiv
045: Óblast de Kyiv
046: Óblast de Chernihiv
047: Óblast de Cherkasy
048: Óblast de Odessa
051: Óblast de Mykolaiv
052: Óblast de Kirovohrad
053: Óblast de Poltava
054: Óblast de Sumy
055: Óblast de Kherson
056: Óblast de Dnipropetrovsk
057: Óblast de Kharkiv
061: Óblast de Zaporizhia
062: Óblast de Donetsk
064: Óblast de Luhansk
""")
T("EE", *CAR, "via", BCAR, "Las carreteras pequeñas tienen cinco cifras: las dos primeras son la provincia, en orden alfabético.", """
11xxx: Harju
12xxx: Hiiu
13xxx: Ida-Viru
14xxx: Jõgeva
15xxx: Järva
16xxx: Lääne
17xxx: Lääne-Viru
18xxx: Põlva
19xxx: Pärnu
20xxx: Rapla
21xxx: Saare
22xxx: Tartu
23xxx: Valga
24xxx: Viljandi
25xxx: Võru
""")
T("IS", *CAR, "via", BCAR, "La primera cifra da la vuelta a la isla como un reloj. La 1 es la que rodea todo el país.", """
2xx: Suðurland · Alrededor de Vík
3xx: Suðurland · Selfoss y el Círculo Dorado
4xx: Suðurnes, Reikiavik, Höfuðborgarsvæði · La capital y el aeropuerto
5xx: Vesturland
6xx: Vestfirðir · Los fiordos del oeste
7xx: Norðurland Vestra
8xx: Norðurland Eystra · Akureyri
9xx: Austurland
""")

# ---------------- América ----------------
T("CA", *POS, "postal", BPOS, "La primera letra va del este al oeste en orden alfabético.", """
A: Terranova y Labrador
B: Nueva Escocia
C: Isla del Príncipe Eduardo
E: Nuevo Brunswick
G: Quebec · El este de Quebec
H: Quebec · Montreal
J: Quebec · El oeste de Quebec
K: Ontario · Ottawa
L: Ontario · Alrededor de Toronto
M: Ontario · Toronto
N: Ontario · El suroeste
P: Ontario · El norte
R: Manitoba
S: Saskatchewan
T: Alberta
V: Columbia Británica
X: Nunavut, Territorios del Noroeste
Y: Yukón
""")
T("US", "interestatales", "senales", "Autopistas interestatales", "interestatal", "el escudo azul y rojo de una interestatal", "Las impares van de sur a norte y suben de oeste a este. Las pares van de oeste a este y suben de sur a norte.", """
5: California, Oregon, Washington · La costa del Pacífico
15: California, Nevada, Arizona, Utah, Idaho, Montana
25: Nuevo México, Colorado, Wyoming
35: Texas, Oklahoma, Kansas, Missouri, Iowa, Minnesota · El centro
55: Luisiana, Mississippi, Tennessee, Arkansas, Missouri, Illinois · Sigue el Misisipi
65: Alabama, Tennessee, Kentucky, Indiana
75: Florida, Georgia, Tennessee, Kentucky, Ohio, Michigan
81: Tennessee, Virginia, Virginia Occidental, Maryland, Pensilvania, Nueva York · Los Apalaches
95: Florida, Georgia, Carolina del Sur, Carolina del Norte, Virginia, Maryland, Delaware, Pensilvania, Nueva Jersey, Nueva York, Connecticut, Rhode Island, Massachusetts, Nuevo Hampshire, Maine · La costa este
8: California, Arizona
10: California, Arizona, Nuevo México, Texas, Luisiana, Mississippi, Alabama, Florida · El sur
20: Texas, Luisiana, Mississippi, Alabama, Georgia, Carolina del Sur
40: California, Arizona, Nuevo México, Texas, Oklahoma, Arkansas, Tennessee, Carolina del Norte
70: Utah, Colorado, Kansas, Missouri, Illinois, Indiana, Ohio, Virginia Occidental, Pensilvania, Maryland
80: California, Nevada, Utah, Wyoming, Nebraska, Iowa, Illinois, Indiana, Ohio, Pensilvania, Nueva Jersey
90: Washington, Idaho, Montana, Wyoming, Dakota del Sur, Minnesota, Wisconsin, Illinois, Indiana, Ohio, Pensilvania, Nueva York, Massachusetts · El norte
94: Montana, Dakota del Norte, Minnesota, Wisconsin, Illinois, Indiana, Michigan
""")
T("US", *POS, "postal", BPOS, "La primera cifra del ZIP sube de este a oeste.", """
0: Massachusetts, Rhode Island, Nuevo Hampshire, Maine, Vermont, Connecticut, Nueva Jersey · Nueva Inglaterra
1: Nueva York, Pensilvania, Delaware
2: Maryland, Virginia, Virginia Occidental, Carolina del Norte, Carolina del Sur, Columbia
3: Georgia, Florida, Alabama, Tennessee, Mississippi
4: Kentucky, Ohio, Indiana, Michigan
5: Iowa, Wisconsin, Minnesota, Dakota del Sur, Dakota del Norte, Montana
6: Illinois, Missouri, Kansas, Nebraska
7: Luisiana, Arkansas, Oklahoma, Texas
8: Colorado, Wyoming, Idaho, Utah, Arizona, Nuevo México, Nevada
9: California, Oregon, Washington
""")
_UF = dict(AC="Acre", AL="Alagoas", AP="Amapa", AM="Amazonas", BA="Bahia", CE="Ceara", DF="Distrito Federal", ES="Espirito Santo", GO="Goias", MA="Maranhao", MT="Mato Grosso", MS="Mato Grosso do Sul", MG="Minas Gerais", PA="Para", PB="Paraiba", PR="Parana", PE="Pernambuco", PI="Piaui", RJ="Rio de Janeiro", RN="Rio Grande do Norte", RS="Rio Grande do Sul", RO="Rondonia", RR="Roraima", SC="Santa Catarina", SP="Sao Paulo", SE="Sergipe", TO="Tocantins")
T("BR", "siglas", "senales", "Siglas de los estados", "placa", "dos letras en un cartel o en una carretera: MG, SP-…", "Salen en las carreteras de cada estado (SP-310), en los carteles de los políticos y detrás del nombre de la ciudad.", "\n".join(f"{k}: {v}" for k, v in _UF.items()))
T("AR", *TEL, "tel", BTEL, "Los fijos llevan delante el prefijo de la ciudad.", """
11: Buenos Aires · Buenos Aires y alrededores
221: Buenos Aires · La Plata
223: Buenos Aires · Mar del Plata
291: Buenos Aires · Bahía Blanca
261: Mendoza
260: Mendoza · San Rafael
264: San Juan
266: San Luis
280: Chubut · Trelew
297: Chubut, Santa Cruz · Comodoro Rivadavia
2966: Santa Cruz · Río Gallegos
2901: Tierra del Fuego · Ushuaia
294: Río Negro, Neuquén · Bariloche
299: Neuquén, Río Negro
2920: Río Negro · Viedma
2954: La Pampa · Santa Rosa
341: Santa Fe · Rosario
342: Santa Fe
343: Entre Ríos · Paraná
345: Entre Ríos · Concordia
351: Córdoba
358: Córdoba · Río Cuarto
362: Chaco · Resistencia
370: Formosa
376: Misiones · Posadas
379: Corrientes
380: La Rioja
381: Tucumán
383: Catamarca
385: Santiago del Estero
387: Salta
388: Jujuy
""")
T("CL", *CAR, "via", BCAR, "La letra dice la región y baja de norte a sur en orden alfabético.", """
A-: Arica y Parinacota, Tarapacá
B-: Antofagasta
C-: Atacama
D-: Coquimbo
E-: Valparaíso
F-: Valparaíso
G-: Metropolitana de Santiago
H-: O'Higgins
I-: O'Higgins
J-: Maule
K-: Maule
L-: Maule
M-: Maule
N-: Ñuble
O-: Biobío
P-: Biobío
Q-: Biobío
R-: La Araucanía
S-: La Araucanía
T-: Los Ríos
U-: Los Lagos
V-: Los Lagos
W-: Los Lagos · Chiloé
X-: Aysén
Y-: Magallanes
""")
T("CO", *TEL, "tel", BTEL, "Ahora llevan un 60 delante: 601, 602… La última cifra dice la zona.", """
601: Bogota Capital, Cundinamarca
602: Valle del Cauca, Cauca, Nariño · Cali
604: Antioquia, Chocó, Córdoba · Medellín
605: Atlántico, Bolívar, Magdalena, Cesar, La Guajira, Sucre · El Caribe
606: Caldas, Risaralda, Quindío · El eje cafetero
607: Santander, Norte de Santander, Arauca
608: Tolima, Huila, Meta, Boyacá, Caquetá, Casanare, Putumayo, Amazonas, Guaviare, Vichada, Vaupés, Guainía
""")
T("CO", *CAR, "via", BCAR, "Las que acaban en 5 van de sur a norte y suben de oeste a este. Las que acaban en 0 cruzan de oeste a este y suben de sur a norte.", """
25: Nariño, Cauca, Valle del Cauca, Risaralda, Caldas, Antioquia, Córdoba, Sucre, Bolívar, Atlántico · La Troncal de Occidente
45: Putumayo, Huila, Tolima, Cundinamarca, Caldas, Boyacá, Santander, Cesar, Magdalena, Cauca · Sigue el Magdalena
55: Cundinamarca, Boyacá, Santander, Norte de Santander · Bogotá a Cúcuta
65: Caquetá, Guaviare, Meta, Casanare, Arauca · El borde de los Llanos
10: Nariño, Putumayo
40: Valle del Cauca, Quindío, Tolima, Cundinamarca, Meta · Buenaventura, Bogotá y Villavicencio
90: Antioquia, Córdoba, Sucre, Bolívar, Atlántico, Magdalena, La Guajira · La costa del Caribe
""")
T("PE", *CAR, "via", BCAR, "Las carreteras de cada departamento llevan sus dos letras: CU-110. Las PE son nacionales: la 1 va por la costa, la 3 por la sierra y la 5 por la selva.", codigos("AM=Amazonas|AN=Áncash|AP=Apurímac|AR=Arequipa|AY=Ayacucho|CA=Cajamarca|CU=Cusco|HU=Huánuco|HV=Huancavelica|IC=Ica|JU=Junín|LA=Lambayeque|LI=La Libertad|LM=Lima|LO=Loreto|MD=Madre de Dios|MO=Moquegua|PA=Pasco|PI=Piura|PU=Puno|SM=San Martín|TA=Tacna|TU=Tumbes|UC=Ucayali"))
T("EC", *TEL, "tel", BTEL, "Los fijos empiezan por 0 y una cifra.", """
02: Pichincha, Santo Domingo de los Tsáchilas · Quito
03: Cotopaxi, Tungurahua, Chimborazo, Bolívar, Pastaza · La sierra central
04: Guayas, Santa Elena · Guayaquil
05: Manabí, Los Ríos
06: Imbabura, Carchi, Esmeraldas, Sucumbíos, Napo, Orellana · El norte
07: Azuay, Cañar, El Oro, Loja, Morona Santiago, Zamora Chinchipe · El sur
""")
T("EC", *MAT, "placa", BMAT, "La primera letra es la provincia. Se ve bien en taxis y autobuses.", codigos("A=Azuay|B=Bolívar|C=Carchi|E=Esmeraldas|G=Guayas|H=Chimborazo|I=Imbabura|J=Santo Domingo de los Tsáchilas|K=Sucumbíos|L=Loja|M=Manabí|N=Napo|O=El Oro|P=Pichincha|Q=Orellana|R=Los Ríos|S=Pastaza|T=Tungurahua|U=Cañar|V=Morona Santiago|X=Cotopaxi|Y=Santa Elena|Z=Zamora Chinchipe"))
T("BO", *TEL, "tel", BTEL, "Solo hay tres, y parten el país en oeste, este y centro.", """
2: La Paz, Oruro, Potosí · El Altiplano
3: Santa Cruz, Del Beni, Pando · Las tierras bajas
4: Cochabamba, Chuquisaca, Tarija · Los valles
""")
T("UY", *CAR, "via", BCAR, "Las principales salen de Montevideo en abanico.", """
1: Montevideo, San José, Colonia · Hacia Colonia
2: Colonia, Soriano, Río Negro · Hacia Fray Bentos
3: San José, Flores, Río Negro, Paysandú, Salto, Artigas · La del litoral
5: Montevideo, Canelones, Florida, Durazno, Tacuarembó, Rivera · Recta al norte
7: Canelones, Florida, Lavalleja, Durazno, Treinta y Tres, Cerro Largo · Tala, Fraile Muerto y Melo
8: Canelones, Lavalleja, Treinta y Tres, Cerro Largo · Minas y Melo
9: Maldonado, Rocha, Canelones · Hacia Chuy
10: Maldonado, Rocha · Pegada a la playa
26: Paysandú, Tacuarembó, Cerro Largo · Cruza de lado a lado
30: Artigas, Rivera · La del norte
31: Salto, Tacuarembó
""")

# ---------------- Asia ----------------
_JP = "Hokkaido=北海道|Aomori=青森|Iwate=岩手|Miyagi=宮城|Akita=秋田|Yamagata=山形|Fukushima=福島|Ibaraki=茨城|Tochigi=栃木|Gunma=群馬|Saitama=埼玉|Chiba=千葉|Tokio=東京|Kanagawa=神奈川|Niigata=新潟|Toyama=富山|Ishikawa=石川|Fukui=福井|Yamanashi=山梨|Nagano=長野|Gifu=岐阜|Shizuoka=静岡|Aichi=愛知|Mie=三重|Shiga=滋賀|Kioto=京都|Osaka=大阪|Hyogo=兵庫|Nara=奈良|Wakayama=和歌山|Tottori=鳥取|Shimane=島根|Okayama=岡山|Hiroshima=広島|Yamaguchi=山口|Tokushima=徳島|Kagawa=香川|Ehime=愛媛|Kochi=高知|Fukuoka=福岡|Saga=佐賀|Nagasaki=長崎|Kumamoto=熊本|Oita=大分|Miyazaki=宮崎|Kagoshima=鹿児島|Okinawa=沖縄"
T("JP", "kanji", "idioma", "Prefecturas en kanji", "escrito", "el kanji de la prefectura (con 県 detrás) en señales y carteles", "Salen en las señales de las carreteras de cada prefectura, en los carteles de obras y en las direcciones.", "\n".join(f"{x.split('=')[1]}: {x.split('=')[0]}" for x in _JP.split("|")))
T("KR", *TEL, "tel", BTEL, "Los fijos llevan delante el de la provincia.", codigos("02=Seúl|031=Gyeonggi|032=Incheon|033=Gangwon|041=Chungcheong del Sur|042=Daejeon|043=Chungcheong del Norte|044=Sejong|051=Busan|052=Ulsan|053=Daegu|054=Gyeongsang del Norte|055=Gyeongsang del Sur|061=Jeolla del Sur|062=Gwangju|063=Jeolla del Norte|064=Jeju-do"))
T("TW", "letra", "senales", "La letra de los caminos de cada condado", "escrito", "el carácter que va delante del número en las señales pequeñas de carretera", "Los caminos rurales llevan un carácter con el condado y un número: 苗 21.", codigos("北=New Taipei|桃=Taoyuan|竹=Hsinchu|苗=Miaoli|中=Taichung|彰=Changhua|投=Nantou|雲=Yunlin|嘉=Chiayi|南=Tainan|高=Kaohsiung|屏=Pingtung|宜=Yilan|花=Hualien|東=Taitung|澎=Penghu"))
T("TW", *CAR, "via", BCAR, "Las provinciales (台) tienen una o dos cifras y casi siempre van pegadas a su lado de la isla.", """
2: New Taipei, Keelung, Yilan · La punta norte
7: Taoyuan, Yilan · Cruza las montañas del norte
8: Taichung, Hualien · La garganta de Taroko
9: New Taipei, Yilan, Hualien, Taitung, Pingtung · El valle del este
11: Hualien, Taitung · La costa del este
14: Taichung, Nantou, Changhua
17: Changhua, Yunlin, Chiayi, Tainan, Kaohsiung, Pingtung · La costa suroeste
18: Chiayi · Alishan
20: Tainan, Kaohsiung, Taitung
26: Pingtung · Kenting
61: New Taipei, Taoyuan, Hsinchu, Miaoli, Taichung, Changhua, Yunlin, Chiayi, Tainan · La costa oeste
""")
T("MY", *CAR, "via", BCAR, "Las estatales llevan una letra con el estado; es la misma que la de las matrículas.", codigos("A=Perak|B=Selangor|C=Pahang|D=Kelantan|J=Johor|K=Kedah|M=Malaca|N=Negeri Sembilan|P=Penang|Q=Sarawak|R=Perlis|SA=Sabah|T=Terengganu"))
T("MY", *TEL, "tel", BTEL, "La cifra que va detrás del 0 dice la zona.", """
03: Selangor, Kuala Lumpur, Putrajaya
04: Penang, Kedah, Perlis · El noroeste
05: Perak
06: Malaca, Negeri Sembilan, Johor
07: Johor
09: Kelantan, Terengganu, Pahang · La costa este
082: Sarawak · Kuching
084: Sarawak · Sibu
085: Sarawak · Miri
086: Sarawak · Bintulu
087: Sabah, Labuan
088: Sabah · Kota Kinabalu
089: Sabah · Sandakan y Tawau
""")
_TH = {"Norte": "Chiang Mai|Chiang Rai|Lampang|Lamphun|Mae Hong Son|Nan|Phayao|Phrae|Uttaradit|Tak|Sukhothai|Phitsanulok|Phichit|Kamphaeng Phet|Nakhon Sawan|Phetchabun|Uthai Thani".split("|"),
       "Nordeste": "Amnat Charoen|Bueng Kan|Buri Ram|Chaiyaphum|Kalasin|Khon Kaen|Loei|Maha Sarakham|Mukdahan|Nakhon Phanom|Nakhon Ratchasima|Nong Bua Lam Phu|Nong Khai|Roi Et|Sakon Nakhon|Si Sa Ket|Surin|Ubon Ratchathani|Udon Thani|Yasothon".split("|"),
       "Centro y este": "Bangkok|Nonthaburi|Pathum Thani|Samut Prakan|Samut Sakhon|Samut Songkhram|Nakhon Pathom|Phra Nakhon Si Ayutthaya|Ang Thong|Sing Buri|Chai Nat|Lopburi|Saraburi|Suphan Buri|Kanchanaburi|Ratchaburi|Phetchaburi|Nakhon Nayok|Prachin Buri|Sa Kaeo|Chachoengsao|Chon Buri|Rayong|Chanthaburi|Trat".split("|"),
       "Sur": "Chumphon|Ranong|Surat Thani|Phangnga|Phuket|Krabi|Nakhon Si Thammarat|Trang|Phatthalung|Satun|Songkhla|Pattani|Yala|Narathiwat|Prachuap Khiri Khan".split("|")}
T("TH", *CAR, "via", BCAR, "La primera cifra dice la zona, tenga las cifras que tenga: la 1095 está en el norte y la 4006 en el sur.", """
1xxx: Norte
2xxx: Nordeste
3xxx: Centro y este
4xxx: Sur
""", _TH)
T("ID", *MAT, "placa", BMAT, "Las letras de delante dicen la zona. En camiones y autobuses se ven bien.", """
BL: Aceh
BK: Sumatra del Norte
BA: Sumatra Occidental
BM: Riau
BP: Riau Islands
BH: Jambi
BG: Sumatra del Sur
BN: Bangka-Belitung Islands
BD: Bengkulu
BE: Lampung
A: Banten
B: Jakarta Special Capital, Java Occidental, Banten · Yakarta y alrededores
D: Java Occidental · Bandung
E: Java Occidental · Cirebon
F: Java Occidental · Bogor
T: Java Occidental · Karawang y Purwakarta
Z: Java Occidental · Garut y Tasikmalaya
G: Central Java · Pekalongan
H: Central Java · Semarang
K: Central Java · Pati y Jepara
R: Central Java · Banyumas
AA: Central Java · Magelang
AD: Central Java · Surakarta
AB: Special Region of Yogyakarta
L: Java Oriental · Surabaya
N: Java Oriental · Malang
P: Java Oriental · Banyuwangi y Jember
W: Java Oriental · Sidoarjo
AE: Java Oriental · Madiun
AG: Java Oriental · Kediri
M: Java Oriental · Madura
DK: Bali
DR: West Nusa Tenggara · Lombok
EA: West Nusa Tenggara · Sumbawa
DH: East Nusa Tenggara · Timor
EB: East Nusa Tenggara · Flores
ED: East Nusa Tenggara · Sumba
KB: Kalimantan Occidental
DA: Kalimantan del Sur
KH: Central Kalimantan
KT: Kalimantan Oriental
KU: Kalimantan del Norte
DB: Sulawesi del Norte
DM: Gorontalo
DN: Central Sulawesi
DC: Sulawesi Occidental
DD: Sulawesi del Sur
DT: Southeast Sulawesi
DE: Maluku
DG: Maluku del Norte
PA: Papua
PB: Papua Occidental
""")
T("VN", *MAT, "placa", "el número de la provincia pintado en la puerta de un camión", "Las dos primeras cifras son la provincia. En los camiones va pintado en la puerta y en la caja.", codigos("11=Cao Bằng|12=Lạng Sơn|14=Quảng Ninh|15=Hải Phòng|17=Thái Bình|18=Nam Định|19=Phú Thọ|20=Thái Nguyên|21=Yên Bái|22=Tuyên Quang|23=Hà Giang|24=Lào Cai|25=Lai Châu|26=Sơn La|27=Điện Biên|28=Hòa Bình|29=Hà Nội|34=Hải Dương|35=Ninh Bình|36=Thanh Hóa|37=Nghệ An|38=Hà Tĩnh|43=Đà Nẵng|47=Đắk Lắk|48=Đắk Nông|49=Lâm Đồng|51=Ho Chi Minh|60=Đồng Nai|61=Bình Dương|62=Long An|63=Tiền Giang|64=Vĩnh Long|65=Cần Thơ|66=Đồng Tháp|67=An Giang|68=Kiên Giang|69=Cà Mau|70=Tây Ninh|71=Bến Tre|72=Bà Rịa–Vũng Tàu|73=Quảng Bình|74=Quảng Trị|75=Thừa Thiên Huế|76=Quảng Ngãi|77=Bình Định|78=Phú Yên|79=Khánh Hòa|81=Gia Lai|82=Kon Tum|83=Sóc Trăng|84=Trà Vinh|85=Ninh Thuận|86=Bình Thuận|88=Vĩnh Phúc|89=Hưng Yên|90=Hà Nam|92=Quảng Nam|93=Bình Phước|94=Bạc Liêu|95=Hậu Giang|97=Bắc Kạn|98=Bắc Giang|99=Bắc Ninh"))
T("KH", *TEL, "tel", BTEL, "Los fijos llevan delante el de la provincia.", codigos("023=Nom Pen|024=Kandal|025=Kompung Speu|026=Kompung Chinang|032=Takéo|033=Kompot|034=Sihanoukville|035=Koh Kong|036=Kep|042=Kompung Cham|043=Prey Veng|044=Svay Rieng|052=Pursat|053=Battambang|054=Banteay Mean Chey|055=Pailín|062=Kompung Thom|063=Siem Riep|064=Preah Wijía|065=Oddar Mean Chey|072=Kratié|073=Mondol Kirí|074=Stung Treng|075=Ratanak Kirí"))
T("LA", *TEL, "tel", BTEL, "Los fijos llevan delante el de la provincia.", codigos("021=Vientián|031=Champasak|034=Salavan|036=Attapeu|038=Sekong|041=Savannakhet|051=Khammouan|054=Bolikhamxai|061=Xiangkhoang|064=Houaphan|071=Luang Prabang|074=Sainyabuli|081=Oudomxay|084=Bokeo|086=Louang Namtha|088=Phongsali"))
T("IN", *MAT, "placa", BMAT, "Las dos primeras letras son el estado. Se leen bien en camiones, autobuses y rickshaws.", codigos("AP=Andhra Pradesh|AR=Arunāchal Pradesh|AS=Assam|BR=Bihār|CG=Chhattīsgarh|CH=Chandīgarh|DL=Delhi|GA=Goa|GJ=Gujarāt|HP=Himāchal Pradesh|HR=Haryāna|JH=Jhārkhand|JK=Jammu and Kashmīr|KA=Karnātaka|KL=Kerala|LA=Ladākh|MH=Mahārāshtra|ML=Meghālaya|MN=Manipur|MP=Madhya Pradesh|MZ=Mizoram|NL=Nāgāland|OD=Odisha|PB=Punjab|PY=Puducherry|RJ=Rājasthān|SK=Sikkim|TN=Tamil Nādu|TS=Telangāna|TR=Tripura|UK=Uttarākhand|UP=Uttar Pradesh|WB=Bengal Occidental"))
T("IL", *TEL, "tel", BTEL, "Son cinco y parten el país.", """
02: Jerusalén
03: Tel Aviv, Central
04: Haifa, Norte
08: Meridional, Central · Beerseba y Asdod
09: Central · Netanya y Kfar Saba
""")

# ---------------- África ----------------
T("EG", *TEL, "tel", BTEL, "Los fijos llevan delante el de la gobernación.", codigos("02=Gobernación de Cairo, Gobernación de Giza|03=Gobernación de Alexandria|013=Gobernación de Qalyubia|040=Gobernación de Gharbiyya|045=Gobernación de Beheira|046=Gobernación de Matrouh|047=Gobernación de Kafr el-Sheikh|048=Gobernación de Monufia|050=Gobernación de Dakahlia|055=Gobernación de Al Sharqia|057=Gobernación de Damietta|062=Gobernación de Suez|064=Gobernación de Ismailia|065=Gobernación de Red Sea|066=Gobernación de Port Said|068=Gobernación de Sinai del Norte|069=Gobernación de Sinai del Sur|082=Gobernación de Beni Suef|084=Gobernación de Faiyum|086=Minya Governate|088=Gobernación de Asyut|092=Gobernación de New Valley|093=Gobernación de Sohag|095=Luxor Governate|096=Gobernación de Qena|097=Gobernación de Aswan"))
T("GH", *TEL, "tel", BTEL, "Los fijos empiezan por 03 y una cifra más.", """
030: Greater Accra
031: Región Occidental, Western North
032: Ashanti
033: Región Central
034: Región Oriental
035: Bono, Bono East, Ahafo
036: Volta, Oti
037: El Norte, Savannah, North East
038: Upper East
039: Upper West
""")
T("ZA", *CAR, "via", BCAR, "Las N son las nacionales, y cada una tiene su zona.", """
N1: Cabo Occidental, Cabo Septentrional, Estado Libre, Gauteng, Limpopo · Ciudad del Cabo a Zimbabue
N2: Cabo Occidental, Cabo Oriental, KwaZulu-Natal, Mpumalanga · La de la costa
N3: KwaZulu-Natal, Estado Libre, Gauteng · Durban a Johannesburgo
N4: Noroeste, Gauteng, Mpumalanga · De Botsuana a Mozambique
N5: Estado Libre
N6: Cabo Oriental, Estado Libre
N7: Cabo Occidental, Cabo Septentrional · Hacia Namibia
N8: Cabo Septentrional, Estado Libre · Upington a Bloemfontein
N9: Cabo Occidental, Cabo Oriental, Cabo Septentrional
N10: Cabo Oriental, Cabo Septentrional
N11: Limpopo, Mpumalanga, KwaZulu-Natal
N12: Cabo Occidental, Cabo Septentrional, Noroeste, Gauteng, Mpumalanga
N14: Cabo Septentrional, Noroeste, Gauteng · El Kalahari
N17: Gauteng, Mpumalanga
N18: Noroeste, Cabo Septentrional
""")

# ---------------- Oceanía ----------------
T("AU", *POS, "postal", BPOS, "La primera cifra es casi siempre el estado.", """
2: New South Wales, Australian Capital Territory
3: Victoria
4: Queensland
5: Australia del Sur
6: Western Australia
7: Tasmania
08: Northern Territory
""")
T("AU", *TEL, "tel", BTEL, "Son cuatro para todo el país.", """
02: New South Wales, Australian Capital Territory
03: Victoria, Tasmania
07: Queensland
08: Australia del Sur, Western Australia, Northern Territory
""")
T("NZ", *CAR, "via", BCAR, "De la 10 a la 59 es la isla Norte, y de la 60 a la 99, la isla Sur. La primera cifra dice la zona.", """
2: Auckland, Waikato, Bay of Plenty, Gisborne, Hawke's Bay, Manawatu-Wanganui, Wellington · El lado este de la isla Norte
3: Waikato, Taranaki, Manawatu-Wanganui · El lado oeste de la isla Norte
6: Marlborough, Nelson, Tasman, West Coast, Otago, Southland · El lado oeste de la isla Sur
1x: Northland, Auckland
2x: Waikato, Bay of Plenty, Auckland · Hamilton y Tauranga
3x: Bay of Plenty, Waikato, Gisborne, Hawke's Bay · Rotorua y Gisborne
4x: Taranaki, Manawatu-Wanganui, Waikato
5x: Wellington, Manawatu-Wanganui, Hawke's Bay
6x: Tasman, Marlborough, Nelson, West Coast
7x: Canterbury, West Coast · Christchurch
8x: Canterbury, Otago
9x: Southland, Otago
""")
T("NZ", *TEL, "tel", BTEL, "Son cinco.", """
03: Southland, Otago, Canterbury, West Coast, Tasman, Nelson, Marlborough · Toda la isla Sur
04: Wellington
06: Taranaki, Manawatu-Wanganui, Hawke's Bay, Gisborne, Wellington · El sur de la isla Norte
07: Waikato, Bay of Plenty
09: Auckland, Northland
""")
T("BO", *CAR, "via", BCAR, "En Bolivia la carretera dice mucho: hay pocas y cada una tiene su paisaje. Las señales llevan solo el número en un escudo.", """
1: La Paz, Oruro, Potosí, Tarija · Todo el Altiplano de norte a sur
2: La Paz · Al lago Titicaca y Copacabana
3: La Paz, Del Beni · Baja de los Yungas a Trinidad
4: Oruro, Cochabamba, Santa Cruz · Cruza el país de Chile a Brasil
5: Cochabamba, Chuquisaca, Potosí · Sucre, Potosí y Uyuni
6: Chuquisaca, Santa Cruz, Tarija · De Sucre al Chaco
7: Cochabamba, Santa Cruz · La vieja, por Samaipata
8: Del Beni · Rurrenabaque, Riberalta y Guayaramerín
9: Santa Cruz, Tarija, Del Beni, Chuquisaca · Todo el oriente de norte a sur
10: Santa Cruz · Las misiones de Chiquitos
11: Tarija · De Tarija a Villamontes
12: Oruro · A la frontera de Pisiga
13: Pando, Del Beni · Cobija
14: Potosí · Tupiza y Villazón
16: La Paz, Pando · Apolo e Ixiamas
""")
T("PY", *CAR, "via", BCAR, "Desde 2019 se escriben PY01, PY02… Estas son las que más ayudan.", """
PY01: Central, Paraguarí, Misiones, Itapúa · Asunción a Encarnación
PY02: Central, Cordillera, Caaguazú, Alto Paraná · Asunción a Ciudad del Este
PY05: Presidente Hayes, Concepción, Amambay · Cruza el norte
PY06: Itapúa, Alto Paraná · Encarnación a Ciudad del Este
PY09: Presidente Hayes, Boquerón · La del Chaco
PY20: Misiones, Ñeembucú
PY22: San Pedro, Concepción
""")
T("IE", *CAR, "via", BCAR, "Las regionales (R) llevan tres cifras y la primera dice la zona. Las N son nacionales.", """
R1xx: Dublín, Meath, Louth, Cavan, Monaghan, Westmeath, Kildare · El este, encima de Dublín
R2xx: Donegal, Sligo, Leitrim, Monaghan, Cavan · El noroeste
R3xx: Mayo, Galway, Roscommon, Longford · El oeste
R4xx: Kildare, Laois, Offaly, Clare, Galway, Limerick · El centro y Clare
R5xx: Kerry, Limerick, Cork, Tipperary · El suroeste
R6xx: Cork, Waterford, Tipperary · El sur
R7xx: Kilkenny, Wexford, Wicklow, Carlow · El sudeste
""")
