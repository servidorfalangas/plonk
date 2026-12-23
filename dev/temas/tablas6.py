# Sexta tanda: países con pocos mapas (Islandia, Chipre, Emiratos, Líbano, Panamá, Lesoto…) y carreteras del norte y de los Alpes.
import importlib.util, os
_s = importlib.util.spec_from_file_location("base6", os.path.join(os.path.dirname(os.path.abspath(__file__)), "tablas.py")); _b = importlib.util.module_from_spec(_s); _s.loader.exec_module(_b)
TEMAS = _b.TEMAS; TEMAS.clear()
T, CAR, BCAR, POS, BPOS, TEL, BTEL, MAT, BMAT, codigos = _b.T, _b.CAR, _b.BCAR, _b.POS, _b.BPOS, _b.TEL, _b.BTEL, _b.MAT, _b.BMAT, _b.codigos

T("IS", *POS, "postal", BPOS, "Son tres cifras. Dan la vuelta a la isla desde Reikiavik, como las agujas del reloj.", """
1: Reikiavik, Höfuðborgarsvæði · Reikiavik
2: Höfuðborgarsvæði, Suðurnes · Alrededor de Reikiavik y Keflavík
3: Vesturland · 300, Akranes; 340, Stykkishólmur
4: Vestfirðir · 400, Ísafjörður
5: Norðurland Vestra, Norðurland Eystra · 550, Sauðárkrókur; 580, Siglufjörður
6: Norðurland Eystra · 600, Akureyri
7: Austurland, Suðurland · 700, Egilsstaðir; 780, Höfn
8: Suðurland · 800, Selfoss; 870, Vík
9: Suðurland · 900, las islas Vestmann
""")
T("IS", *TEL, "tel", BTEL, "Son siete cifras seguidas. Los móviles empiezan por 6, 7 u 8. En los fijos, las dos primeras suelen decir la zona.", """
5: Reikiavik, Höfuðborgarsvæði · La capital
42: Suðurnes · Keflavík
43: Vesturland · Akranes y Borgarnes
45: Vestfirðir, Norðurland Vestra · 456, los fiordos del oeste; 453, Sauðárkrókur
46: Norðurland Eystra · Akureyri y Húsavík
47: Austurland, Suðurland · Egilsstaðir y Höfn
48: Suðurland · Selfoss y Vík
""")
T("CY", *TEL, "tel", BTEL, "Son ocho cifras. Las dos primeras dicen la ciudad. Los móviles empiezan por 9.", """
22: Nicosia
23: Famagusta · Paralimni y Ayia Napa
24: Lárnaca
25: Limasol
26: Pafos
""")
T("CY", *POS, "postal", BPOS, "Son cuatro cifras. La primera dice el distrito.", """
1: Nicosia · La ciudad
2: Nicosia · Alrededor
3: Limasol · La ciudad
4: Limasol · Alrededor
5: Famagusta
6: Lárnaca · La ciudad
7: Lárnaca · Alrededor
8: Pafos
""")
T("AE", *TEL, "tel", BTEL, "Los fijos llevan un prefijo por emirato. Los que empiezan por 05 son móviles y 800, gratuitos.", """
02: Abu Dhabi · La capital
03: Abu Dhabi · Al Ain
04: Dubai
06: Sharjah, Ajman, Umm al-Quwain
07: Ras al-Khaimah
09: Fujairah, Sharjah · La costa este
""")
T("LB", *TEL, "tel", BTEL, "La primera cifra (después del 0) dice la zona. 03, 70, 71, 76, 78, 79 y 81 son móviles.", """
01: Beirut, Monte Líbano · Beirut
04: Monte Líbano · El Metn, al norte de Beirut
05: Monte Líbano · El Chouf y Aley
06: Norte · Trípoli
07: Sur, Nabatiye · Sidón y Tiro
08: Becá · Zahlé y Baalbek
09: Monte Líbano · Junieh y Biblos
""")
T("PA", *TEL, "tel", BTEL, "Los fijos son siete cifras. Los móviles son ocho y empiezan por 6.", """
2, 3: Panamá · La capital
4: Colón
7: Chiriquí, Comarca Ngäbe-Buglé · David y Bocas del Toro
9: Coclé, Herrera, Los Santos, Veraguas · El centro
""")
T("CR", *POS, "postal", BPOS, "Son cinco cifras. La primera es la provincia.", """
1: San José
2: Alajuela
3: Cartago
4: Heredia
5: Guanacaste
6: Puntarenas
7: Limón
""")
T("LT", *POS, "postal", BPOS, "Son LT- y cinco cifras.", """
01–27: Vilna
28–33: Utena
35–42: Panevėžys
44–60: Kaunas
62–67: Alytus
68–71: Marijampolė
72–75: Tauragė
76–86: Šiauliai
87–90: Telšiai
00, 91–99: Klaipėda · 00, Palanga
""")
T("LS", *MAT, "placa", BMAT, "La primera letra dice el distrito.", codigos(
"A=Maseru|B=Butha-Buthe|C=Leribe|D=Berea|E=Mafeteng|F=Mohale's Hoek|G=Quthing|H=Qacha's Nek|J=Mokhotlong|K=Thaba-Tseka"))
T("NA", *MAT, "placa", BMAT, "Son amarillas: N, el número y, al final, las letras de la ciudad.", """
W: Khomas · Windhoek
S: Erongo · Swakopmund
WB: Erongo · Walvis Bay
OM: Erongo · Omaruru
KR: Erongo · Karibib
U: Erongo · Usakos
R: Hardap · Rehoboth
M: Hardap · Mariental
K: ǁKaras · Keetmanshoop
L: ǁKaras · Lüderitz
KA: ǁKaras · Karasburg
B: ǁKaras · Bethanie
GO: Omaheke · Gobabis
G: Otjozondjupa · Grootfontein
KH: Kunene · Khorixas
T: Oshikoto · Tsumeb
SH: Oshana · Oshakati
EN: Ohangwena · Eenhana
UP: Omusati · Outapi
KM: Zambezi · Katima Mulilo
""")
T("ES", "siglas", "senales", "Siglas de provincia", "placa", "una o dos letras en una matrícula vieja o en un letrero", "Son las de las matrículas de antes del año 2000: M-1234-AB. Siguen en coches viejos, tractores y remolques, y muchas carreteras provinciales llevan las mismas letras.", codigos(
"A=Alicante|AB=Albacete|AL=Almería|AV=Ávila|B=Barcelona|BA=Badajoz|BI=Bizkaia|BU=Burgos|C=A Coruña|CA=Cádiz|CC=Cáceres|CE=Ceuta|CO=Córdoba|CR=Ciudad Real|CS=Castellón|CU=Cuenca|GC=Las Palmas|GE, GI=Girona|GR=Granada|GU=Guadalajara|H=Huelva|HU=Huesca|IB, PM=Baleares|J=Jaén|L=Lleida|LE=León|LO=La Rioja|LU=Lugo|M=Madrid|MA=Málaga|ML=Melilla|MU=Murcia|NA=Navarra|O=Asturias|OR, OU=Ourense|P=Palencia|PO=Pontevedra|S=Cantabria|SA=Salamanca|SE=Sevilla|SG=Segovia|SO=Soria|SS=Gipuzkoa|T=Tarragona|TE=Teruel|TF=Santa Cruz de Tenerife|TO=Toledo|V=Valencia|VA=Valladolid|VI=Álava|Z=Zaragoza|ZA=Zamora"))

# ---------------- Carreteras ----------------
T("NO", *CAR, "via", BCAR, "Las europeas van en verde, con una E. Las demás principales también van en verde, sin letra.", """
E6: Viken, Oslo, Innlandet, Trøndelag, Nordland, Troms og Finnmark · De Suecia a Rusia: todo el país de sur a norte
E8: Troms og Finnmark · Tromsø a Finlandia
E10: Nordland, Troms og Finnmark · Las Lofoten
E12: Nordland · Mo i Rana
E14: Trøndelag · Hacia Suecia
E16: Viken, Innlandet, Vestland · De Oslo a Bergen
E18: Viken, Oslo, Vestfold og Telemark, Agder · De Oslo a Kristiansand, por la costa
E39: Agder, Rogaland, Vestland, Møre og Romsdal, Trøndelag · Toda la costa oeste
E69: Troms og Finnmark · El Cabo Norte
E75: Troms og Finnmark · Vardø
E134: Viken, Vestfold og Telemark, Vestland, Rogaland · De Drammen a Haugesund
E136: Innlandet, Møre og Romsdal · Dombås a Ålesund
""")
T("DK", *CAR, "via", BCAR, "Las europeas van en verde, con una E.", """
E20: Dinamarca Meridional, Selandia, Capital · De Esbjerg a Copenhague, por Fionia
E39: Jutlandia Septentrional · De Aalborg a Hirtshals
E45: Jutlandia Septentrional, Jutlandia Central, Dinamarca Meridional · Toda Jutlandia de norte a sur
E47: Capital, Selandia · De Helsingør a Rødby
E55: Capital, Selandia · De Helsingør a Gedser
11: Dinamarca Meridional, Jutlandia Central, Jutlandia Septentrional · La costa oeste de Jutlandia
15: Jutlandia Central · De Ringkøbing a Grenaa
""")
T("CH", *CAR, "via", BCAR, "Las autopistas van en rojo, con el número solo.", """
A1: Ginebra, Vaud, Friburgo, Berna, Soleura, Argovia, Zúrich, Turgovia, San Galo · De Ginebra a San Galo
A2: Basilea-Ciudad, Basilea-Campiña, Soleura, Argovia, Lucerna, Nidwalden, Uri, Tesino · De Basilea a Italia, por el San Gotardo
A3: Basilea-Ciudad, Argovia, Zúrich, Schwyz, Glaris, San Galo · De Basilea a Sargans
A4: Schaffhausen, Zúrich, Zug, Schwyz
A5: Soleura, Berna, Neuchâtel, Vaud · Al pie del Jura
A6: Berna · De Biel a Thun
A8: Berna, Obwalden, Nidwalden · Interlaken y el Brünig
A9: Vaud, Valais · De Lausana al Valais
A12: Vaud, Friburgo, Berna
A13: San Galo, Los Grisones, Tesino · Por el San Bernardino
A16: Jura, Berna · La Transjurana
""")
T("AT", *CAR, "via", BCAR, "Las autopistas llevan una A; las S son vías rápidas.", """
A1: Viena, Baja Austria, Alta Austria, Salzburgo · De Viena a Salzburgo
A2: Viena, Baja Austria, Burgenland, Estiria, Carintia · De Viena a Italia, por Graz y Klagenfurt
A4: Viena, Baja Austria, Burgenland · Hacia Hungría
A5: Baja Austria · Hacia Chequia
A8: Alta Austria · Wels a Passau
A9: Alta Austria, Estiria · Hacia Eslovenia, por Graz
A10: Salzburgo, Carintia · La Tauern
A12: Tirol · El valle del Inn
A13: Tirol · El Brennero
A14: Vorarlberg
S16: Tirol, Vorarlberg · El Arlberg
""")
