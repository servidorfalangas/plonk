# Quinta tanda: letras de matrícula que siguen diciendo la zona y los códigos postales que faltaban.
import importlib.util, os
_s = importlib.util.spec_from_file_location("base5", os.path.join(os.path.dirname(os.path.abspath(__file__)), "tablas.py")); _b = importlib.util.module_from_spec(_s); _s.loader.exec_module(_b)
TEMAS = _b.TEMAS; TEMAS.clear()
T, POS, BPOS, MAT, BMAT, codigos = _b.T, _b.POS, _b.BPOS, _b.MAT, _b.BMAT, _b.codigos

T("IE", *MAT, "placa", BMAT, "Van en el medio, entre el año y el número: 191-D-12345. Es la primera y la última letra del condado, o solo la primera.", codigos(
"C=Cork|CE=Clare|CN=Cavan|CW=Carlow|D=Dublín|DL=Donegal|G=Galway|KE=Kildare|KK=Kilkenny|KY=Kerry|L=Limerick|LD=Longford|LH=Louth|LM=Leitrim|LS=Laois|MH=Meath|MN=Monaghan|MO=Mayo|OY=Offaly|RN=Roscommon|SO=Sligo|T=Tipperary|W=Waterford|WH=Westmeath|WW=Wicklow|WX=Wexford"))
T("PL", *MAT, "placa", BMAT, "La primera letra es la región; las demás, el distrito.", codigos(
"B=Podlaquia|C=Cuyavia y Pomerania|D=Baja Silesia|E=Łódź|F=Lubusz|G=Pomerania|K=Pequeña Polonia|L=Lublin|N=Varmia y Masuria|O=Opole|P=Gran Polonia|R=Subcarpacia|S=Silesia|T=Santa Cruz (Kielce)|W=Mazovia|Z=Pomerania Occidental"))
T("CZ", *MAT, "placa", BMAT, "Es la primera letra que sale, casi siempre después de una cifra: 1A2 3456 es de Praga.", codigos(
"A=Praga|B=Moravia Meridional|C=Bohemia Meridional|E=Pardubice|H=Hradec Králové|J=Vysočina|K=Karlovy Vary|L=Liberec|M=Olomouc|P=Pilsen|S=Bohemia Central|T=Moravia-Silesia|U=Ústí nad Labem|Z=Zlín"))
T("CH", *MAT, "placa", BMAT, "Las dos letras del cantón. También salen en las direcciones y en los letreros de la raya entre cantones.", codigos(
"AG=Argovia|AI=Appenzell Rodas Interiores|AR=Appenzell Rodas Exteriores|BE=Berna|BL=Basilea-Campiña|BS=Basilea-Ciudad|FR=Friburgo|GE=Ginebra|GL=Glaris|GR=Los Grisones|JU=Jura|LU=Lucerna|NE=Neuchâtel|NW=Nidwalden|OW=Obwalden|SG=San Galo|SH=Schaffhausen|SO=Soleura|SZ=Schwyz|TG=Turgovia|TI=Tesino|UR=Uri|VD=Vaud|VS=Valais|ZG=Zug|ZH=Zúrich"))
T("UY", *MAT, "placa", BMAT, "La primera letra es el departamento. Montevideo es la S; las demás dan la vuelta al país desde Canelones.", codigos(
"A=Canelones|B=Maldonado|C=Rocha|D=Treinta y Tres|E=Cerro Largo|F=Rivera|G=Artigas|H=Salto|I=Paysandú|J=Río Negro|K=Soriano|L=Colonia|M=San José|N=Flores|O=Florida|P=Lavalleja|Q=Durazno|R=Tacuarembó|S=Montevideo"))
T("ZA", *MAT, "placa", BMAT, "Casi todas las provincias llevan sus letras al final. El Cabo Occidental y KwaZulu-Natal también las llevan al principio: C y N.", """
GP: Gauteng · Al final
MP: Mpumalanga · Al final
L: Limpopo · Al final
NW: Noroeste · Al final
FS: Estado Libre · Al final
EC: Cabo Oriental · Al final
NC: Cabo del Norte · Al final
C…: Cabo Occidental · Al principio: CA es Ciudad del Cabo
N…, ZN: KwaZulu-Natal · ND es Durban
""")
T("MY", *MAT, "placa", BMAT, "Letras blancas sobre negro. La primera es el estado; los taxis llevan una H delante.", codigos(
"A=Perak|B=Selangor|C=Pahang|D=Kelantan|F=Putrajaya|J=Johor|K=Kedah|L=Labuan|M=Malaca|N=Negeri Sembilan|P=Penang|Q=Sarawak|R=Perlis|S=Sabah|T=Terengganu|V=Kuala Lumpur|W=Kuala Lumpur"))
T("FI", *POS, "postal", BPOS, "Son cinco cifras. Las dos primeras dicen la zona.", """
00–10: Uusimaa · 00, Helsinki
11–14: Tavastia Propia
15–18: Päijänne Tavastia · 15, Lahti
20–25: Finlandia Propia · 20, Turku; 22 son las islas Åland
26–29: Satakunta · 28, Pori
33–39: Pirkanmaa, Satakunta · 33, Tampere
40–44: Finlandia Central · 40, Jyväskylä
45–49: Kymenlaakso
50–52: Savonia del Sur · 50, Mikkeli
53–56: Carelia del Sur · 53, Lappeenranta
57–58: Savonia del Sur · 57, Savonlinna
60–64: Ostrobotnia del Sur · 60, Seinäjoki
65–66: Ostrobotnia · 65, Vaasa
67–69: Ostrobotnia Central, Ostrobotnia · 67, Kokkola
70–79: Savonia del Norte · 70, Kuopio
80–83: Carelia del Norte · 80, Joensuu
84–86: Ostrobotnia del Norte
87–89: Kainuu · 87, Kajaani
90–93: Ostrobotnia del Norte · 90, Oulu
94–99: Laponia · 96, Rovaniemi
""")
T("GB", *POS, "postal", BPOS, "Las letras del principio son la ciudad o la comarca: M es Mánchester y EH, Edimburgo. Salen en las tiendas y en los letreros de las calles.", """
AB: Noreste de Escocia · Aberdeen
AL: Este de Inglaterra · St Albans
B: Midlands del Oeste · Birmingham
BA: Suroeste de Inglaterra · Bath
BB: Noroeste de Inglaterra · Blackburn
BD: Yorkshire · Bradford
BH: Suroeste de Inglaterra · Bournemouth
BL: Noroeste de Inglaterra · Bolton
BN: Sureste de Inglaterra · Brighton
BS: Suroeste de Inglaterra · Bristol
BT: Irlanda del Norte · Toda Irlanda del Norte
CA: Noroeste de Inglaterra · Carlisle
CB: Este de Inglaterra · Cambridge
CF: Este de Gales, Oeste de Gales · Cardiff
CH: Noroeste de Inglaterra, Este de Gales · Chester
CM: Este de Inglaterra · Chelmsford
CO: Este de Inglaterra · Colchester
CT: Sureste de Inglaterra · Canterbury
CV: Midlands del Oeste · Coventry
CW: Noroeste de Inglaterra · Crewe
DD: Este de Escocia · Dundee
DE: Midlands del Este · Derby
DG: Suroeste de Escocia · Dumfries
DH: Noreste de Inglaterra · Durham
DL: Noreste de Inglaterra, Yorkshire · Darlington
DN: Yorkshire · Doncaster
DT: Suroeste de Inglaterra · Dorchester
E: Londres · El este de Londres
EH: Este de Escocia · Edimburgo
EX: Suroeste de Inglaterra · Exeter
FK: Este de Escocia · Falkirk
G: Suroeste de Escocia · Glasgow
GL: Suroeste de Inglaterra · Gloucester
GU: Sureste de Inglaterra · Guildford
HD: Yorkshire · Huddersfield
HR: Midlands del Oeste · Hereford
HS: Highlands · Las Hébridas
HU: Yorkshire · Hull
IP: Este de Inglaterra · Ipswich
IV: Highlands · Inverness y Skye
KA: Suroeste de Escocia · Kilmarnock
KW: Highlands · Kirkwall y el extremo norte
KY: Este de Escocia · Kirkcaldy
L: Noroeste de Inglaterra · Liverpool
LA: Noroeste de Inglaterra · Lancaster
LD: Este de Gales · Llandrindod Wells
LE: Midlands del Este · Leicester
LL: Oeste de Gales, Este de Gales · Llandudno
LN: Midlands del Este · Lincoln
LS: Yorkshire · Leeds
M: Noroeste de Inglaterra · Mánchester
ME: Sureste de Inglaterra · Medway
MK: Sureste de Inglaterra, Este de Inglaterra · Milton Keynes
ML: Suroeste de Escocia · Motherwell
N: Londres · El norte de Londres
NE: Noreste de Inglaterra · Newcastle
NG: Midlands del Este · Nottingham
NN: Midlands del Este · Northampton
NP: Este de Gales, Oeste de Gales · Newport
NR: Este de Inglaterra · Norwich
OX: Sureste de Inglaterra · Oxford
PA: Suroeste de Escocia, Highlands · Paisley y las islas del oeste
PE: Este de Inglaterra, Midlands del Este · Peterborough
PH: Este de Escocia, Highlands · Perth
PL: Suroeste de Inglaterra · Plymouth
PO: Sureste de Inglaterra · Portsmouth
PR: Noroeste de Inglaterra · Preston
RG: Sureste de Inglaterra · Reading
S: Yorkshire, Midlands del Este · Sheffield
SA: Oeste de Gales · Swansea
SE: Londres · El sureste de Londres
SO: Sureste de Inglaterra · Southampton
SR: Noreste de Inglaterra · Sunderland
ST: Midlands del Oeste · Stoke-on-Trent
SW: Londres · El suroeste de Londres
SY: Midlands del Oeste, Este de Gales, Oeste de Gales · Shrewsbury
TA: Suroeste de Inglaterra · Taunton
TN: Sureste de Inglaterra · Tonbridge
TR: Suroeste de Inglaterra · Truro, en Cornualles
TS: Noreste de Inglaterra, Yorkshire · Teesside
W: Londres · El oeste de Londres
YO: Yorkshire · York
ZE: Highlands · Las Shetland
""")
