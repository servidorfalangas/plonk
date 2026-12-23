# Tercera tanda de temas escritos a mano: Europa del este, Asia central y los países pequeños.
import importlib.util, os
_s = importlib.util.spec_from_file_location("base3", os.path.join(os.path.dirname(os.path.abspath(__file__)), "tablas.py")); _b = importlib.util.module_from_spec(_s); _s.loader.exec_module(_b)
TEMAS = _b.TEMAS; TEMAS.clear()
T, CAR, BCAR, POS, BPOS, TEL, BTEL, MAT, BMAT, codigos = _b.T, _b.CAR, _b.BCAR, _b.POS, _b.BPOS, _b.TEL, _b.BTEL, _b.MAT, _b.BMAT, _b.codigos
NUM = ("matriculas2", "matriculas", "Números de las matrículas"); BNUM = "el número de la región en una matrícula o un camión"

T("RO", *MAT, "placa", BMAT, "Son las letras del condado. También salen en las paradas, en los letreros de los condados y en las webs de los carteles.", codigos(
"AB=Alba|AR=Arad|AG=Argeș|BC=Bacău|BH=Bihor|BN=Bistrița-Năsăud|BT=Botoșani|BR=Brăila|BV=Brașov|BZ=Buzău|CL=Călărași|CS=Caraș-Severin|CJ=Cluj|CT=Constanța|CV=Covasna|DB=Dâmbovița|DJ=Dolj|GL=Galați|GR=Giurgiu|GJ=Gorj|HR=Harghita|HD=Hunedoara|IL=Ialomița|IS=Iași|IF=Ilfov|MM=Maramureș|MH=Mehedinți|B=Bucarest|MS=Mureș|NT=Neamț|OT=Olt|PH=Prahova|SJ=Sălaj|SM=Satu Mare|SB=Sibiu|SV=Suceava|TR=Teleorman|TM=Timiș|TL=Tulcea|VL=Vâlcea|VS=Vaslui|VN=Vrancea"))
T("RO", *TEL, "tel", BTEL, "El 02 es de los fijos de siempre y el 03 de los nuevos: las dos cifras siguientes son las mismas.", codigos(
"021=Bucarest, Ilfov|0230=Suceava|0231=Botoșani|0232=Iași|0233=Neamț|0234=Bacău|0235=Vaslui|0236=Galați|0237=Vrancea|0238=Buzău|0239=Brăila|0240=Tulcea|0241=Constanța|0242=Călărași|0243=Ialomița|0244=Prahova|0245=Dâmbovița|0246=Giurgiu|0247=Teleorman|0248=Argeș|0249=Olt|0250=Vâlcea|0251=Dolj|0252=Mehedinți|0253=Gorj|0254=Hunedoara|0255=Caraș-Severin|0256=Timiș|0257=Arad|0258=Alba|0259=Bihor|0260=Sălaj|0261=Satu Mare|0262=Maramureș|0263=Bistrița-Năsăud|0264=Cluj|0265=Mureș|0266=Harghita|0267=Covasna|0268=Brașov|0269=Sibiu"))
T("BG", *MAT, "placa", BMAT, "Solo se usan letras que existen también en el alfabeto latino, pero se leen en cirílico: la B es de Varna y la P, de Ruse.", codigos(
"A=Burgas|B=Varna|BH=Vidin|BP=Vratsa|BT=Veliko Tarnovo|C=Sofia (ciudad)|CO=Sofia|CC=Silistra|CH=Sliven|CM=Smolyan|CT=Stara Zagora|E=Blagoevgrad|EB=Gabrovo|EH=Pleven|H=Shumen|K=Kardzhali|KH=Kyustendil|M=Montana|OB=Lovech|P=Ruse|PA=Pazardzhik|PB=Plovdiv|PK=Pernik|PP=Razgrad|T=Targovishte|TX=Dobrich|X=Haskovo|Y=Yambol"))
T("BG", *CAR, "via", BCAR, "Las de un número son las principales. Las de dos y tres cifras empiezan por el de la principal que tienen al lado.", """
1: Vidin, Montana, Vratsa, Sofia, Sofia (ciudad), Pernik, Kyustendil, Blagoevgrad · Todo el oeste, de Rumanía a Grecia
2: Ruse, Razgrad, Shumen, Varna · De Ruse al mar
3: Ruse, Veliko Tarnovo, Pleven, Lovech, Sofia · De Byala a Botevgrad
4: Lovech, Veliko Tarnovo, Targovishte, Shumen · El norte, por el centro
5: Ruse, Veliko Tarnovo, Gabrovo, Stara Zagora, Haskovo, Kardzhali · De norte a sur por el centro
6: Pernik, Sofia, Plovdiv, Stara Zagora, Sliven, Yambol, Burgas · El valle de las rosas
7: Silistra, Shumen, Burgas, Sliven, Yambol · El este por dentro
8: Sofia, Pazardzhik, Plovdiv, Haskovo · De Serbia a Turquía
9: Dobrich, Varna, Burgas · La costa del mar Negro
""")
T("SK", *TEL, "tel", BTEL, "Las del 03 son del oeste; las del 04, del centro, y las del 05, del este.", codigos(
"02=Bratislava|031=Trnava · Dunajská Streda|032=Trenčín|033=Trnava|034=Trnava · Senica|035=Nitra · Nové Zámky|036=Nitra · Levice|037=Nitra|038=Nitra, Trenčín · Topoľčany|041=Žilina|042=Trenčín · Považská Bystrica|043=Žilina · Martin|044=Žilina · Liptovský Mikuláš|045=Banská Bystrica · Zvolen|046=Trenčín · Prievidza|047=Banská Bystrica · Lučenec|048=Banská Bystrica|051=Prešov|052=Prešov · Poprad y los Tatras|053=Košice · Spišská Nová Ves|054=Prešov · Bardejov|055=Košice|056=Košice · Michalovce|057=Prešov · Humenné|058=Košice · Rožňava"))
T("SK", *POS, "postal", BPOS, "Se escriben 000 00. Las que empiezan por 0 son del este; por 8 y 9, del oeste y el sur.", """
0: Prešov, Košice, Žilina · El este y el norte
8: Bratislava
90: Bratislava, Trnava
91: Trnava, Trenčín
92: Trnava, Nitra
93: Nitra, Trnava · Junto al Danubio
94: Nitra
95: Nitra, Trenčín
96: Banská Bystrica · Zvolen
97: Banská Bystrica, Trenčín
98: Banská Bystrica · Lučenec
99: Banská Bystrica
""")
T("SI", *POS, "postal", BPOS, "Cuatro cifras. La primera dice la zona.", """
1: Liubliana (centro), Zasavska, Notranjsko-kraška
2: Podravska, Koroška · Maribor
3: Savinjska · Celje
4: Gorenjska · Kranj y los Alpes
5: Goriška · Nova Gorica
6: Obalno-kraška, Notranjsko-kraška · Koper y la costa
8: Sureste, Spodnjeposavska · Novo Mesto
9: Pomurska · Murska Sobota
""")
T("SI", *TEL, "tel", BTEL, "La cifra después del 0 dice la zona.", """
01: Liubliana (centro), Notranjsko-kraška
02: Podravska, Pomurska, Koroška
03: Savinjska, Zasavska
04: Gorenjska
05: Goriška, Obalno-kraška, Notranjsko-kraška
07: Sureste, Spodnjeposavska
""")
T("SI", *MAT, "placa", BMAT, "Las dos primeras letras son la ciudad de la zona.", codigos("LJ=Liubliana (centro)|MB=Podravska|CE=Savinjska|KR=Gorenjska|GO=Goriška|KP=Obalno-kraška|PO=Notranjsko-kraška, Goriška · Postojna|NM=Sureste|KK=Spodnjeposavska · Krško|MS=Pomurska|SG=Koroška · Slovenj Gradec"))
T("HR", *TEL, "tel", BTEL, "Las del 02 son la costa del sur; las del 03, Eslavonia; las del 04, el centro y el norte; las del 05, Istria y Rijeka.", codigos(
"01=Zagreb (ciudad), Zagreb|020=Dubrovnik-Neretva|021=Split-Dalmatia|022=Šibenik-Knin|023=Zadar|031=Osijek-Baranja|032=Vukovar-Syrmia|033=Virovitica-Podravina|034=Požega-Slavonia|035=Brod-Posavina|040=Međimurje|042=Varaždin|043=Bjelovar-Bilogora|044=Sisak-Moslavina|047=Karlovac|048=Koprivnica-Križevci|049=Krapina-Zagorje|051=Primorje-Gorski Kotar|052=Istria|053=Lika-Senj"))
T("HR", *MAT, "placa", BMAT, "Dicen la ciudad donde se matriculó el coche.", codigos(
"ZG=Zagreb (ciudad), Zagreb|ST=Split-Dalmatia|MA=Split-Dalmatia · Makarska|RI=Primorje-Gorski Kotar|DE=Primorje-Gorski Kotar · Delnice|OS=Osijek-Baranja|ĐA=Osijek-Baranja · Đakovo|ZD=Zadar|DU=Dubrovnik-Neretva|ŠI=Šibenik-Knin|PU=Istria · Pula|KA=Karlovac|OG=Karlovac · Ogulin|VŽ=Varaždin|ČK=Međimurje|KR=Krapina-Zagorje|KC=Koprivnica-Križevci|KŽ=Koprivnica-Križevci · Križevci|BJ=Bjelovar-Bilogora|DA=Bjelovar-Bilogora · Daruvar|SK=Sisak-Moslavina|KT=Sisak-Moslavina · Kutina|GS=Lika-Senj|SB=Brod-Posavina|NG=Brod-Posavina · Nova Gradiška|PŽ=Požega-Slavonia|VT=Virovitica-Podravina|SL=Virovitica-Podravina · Slatina|VU=Vukovar-Syrmia|VK=Vukovar-Syrmia · Vinkovci|ŽU=Vukovar-Syrmia · Županja"))
T("HR", *CAR, "via", BCAR, "Las nacionales llevan una D: con una cifra son las largas.", """
D1: Krapina-Zagorje, Zagreb, Karlovac, Lika-Senj, Šibenik-Knin, Split-Dalmatia, Zadar · De Zagreb a Split por dentro
D2: Varaždin, Koprivnica-Križevci, Virovitica-Podravina, Osijek-Baranja, Vukovar-Syrmia · Junto a Hungría
D3: Međimurje, Varaždin, Zagreb, Zagreb (ciudad), Karlovac, Primorje-Gorski Kotar · De Hungría a Rijeka
D5: Virovitica-Podravina, Bjelovar-Bilogora, Požega-Slavonia, Brod-Posavina
D6: Karlovac, Sisak-Moslavina
D7: Osijek-Baranja, Brod-Posavina
D8: Primorje-Gorski Kotar, Lika-Senj, Zadar, Šibenik-Knin, Split-Dalmatia, Dubrovnik-Neretva · La Jadranska: toda la costa
""")
T("RS", *TEL, "tel", BTEL, "El 011 es Belgrado. Las del 02 son casi todas del norte llano, y las del 01 y el 03, del sur con montes.", codigos(
"010=Pirot|011=Belgrado|012=Braničevo|013=Banato del Sur|014=Kolubara|015=Mačva|016=Jablanica|017=Pčinja|018=Nišava|019=Zaječar|020=Raška · Novi Pazar|021=Bačka del Sur|022=Sirmia|023=Banato Central|0230=Banato del Norte · Kikinda|024=Bačka del Norte|025=Bačka del Oeste|026=Podunavlje|027=Toplica|030=Bor|031=Zlatibor|032=Moravica|033=Zlatibor · Prijepolje|034=Šumadija|035=Pomoravski|036=Raška · Kraljevo|037=Rasina"))
T("RS", *MAT, "placa", BMAT, "Dicen la ciudad. Las que más salen:", codigos(
"BG=Belgrado|NS=Bačka del Sur|NI=Nišava|SU=Bačka del Norte|SO=Bačka del Oeste|KI=Banato del Norte|ZR=Banato Central|PA=Banato del Sur|VŠ=Banato del Sur · Vršac|SM=Sirmia|RU=Sirmia · Ruma|ŠA=Mačva|LO=Mačva · Loznica|VA=Kolubara|SD=Podunavlje|PO=Braničevo|KG=Šumadija|JA=Pomoravski|BO=Bor|ZA=Zaječar|UE=Zlatibor|ČA=Moravica|KV=Raška|NP=Raška · Novi Pazar|KŠ=Rasina|PK=Toplica|PI=Pirot|LE=Jablanica|VR=Pčinja"))
T("BA", *TEL, "tel", BTEL, "Las del 03 son de la Federación, y las del 05, de la República Srpska, que además escribe en cirílico.", codigos(
"030=Bosnia Central|031=Posavina|032=Zenica-Doboj|033=Sarajevo|034=Bosnia Occidental · Livno|035=Tuzla|036=Herzegovina-Neretva · Mostar|037=Una-Sana · Bihać|038=Podrinje Bosnio · Goražde|039=Herzegovina Occidental|049=Brčko|051=Banja Luka|052=Banja Luka · Prijedor|053=Doboj|055=Bijeljina|056=Vlasenica · Zvornik|057=Sarajevo-Romanija|058=Foča|059=Trebinje"))
T("ME", *MAT, "placa", BMAT, "Son dos letras de la ciudad, al principio.", codigos("PG=Podgorica|BR=Bar|BA=Berane|BP=Bijelo Polje|BD=Budva|CT=Cetinje|DG=Danilovgrad|HN=Herceg Novi|KL=Kolašin|KO=Kotor|MK=Mojkovac|NK=Nikšić|PL=Plav|PV=Pljevlja|PŽ=Plužine|RO=Rožaje|ŠN=Šavnik|TV=Tivat|UL=Ulcinj|ŽB=Žabljak"))
T("MK", *MAT, "placa", BMAT, "Son dos letras de la ciudad, al principio. Las nuevas llevan una franja azul a la izquierda.", codigos("SK=Skopie|TE=Polog · Tetovo|GV=Polog · Gostivar|KU=Noreste · Kumanovo|KP=Noreste · Kriva Palanka|ŠT=Este · Štip|KO=Este · Kočani|VE=Vardar · Veles|KA=Vardar · Kavadarci|BT=Pelagonia · Bitola|PP=Pelagonia · Prilep|OH=Suroeste · Ohrid|SU=Suroeste · Struga|KI=Suroeste · Kičevo|SR=Sudeste · Strumica|GE=Sudeste · Gevgelija"))
T("EE", *TEL, "tel", BTEL, "Las dos primeras cifras dicen la zona.", codigos(
"6=Harju · Tallin|32=Lääne-Viru · Rakvere|33=Ida-Viru|35=Ida-Viru · Narva|38=Järva|43=Viljandi|44=Pärnu|45=Saare|46=Hiiu|47=Lääne|48=Rapla|73=Tartu|74=Tartu|76=Valga|77=Jõgeva|78=Võru|79=Põlva"))
T("EE", *POS, "postal", BPOS, "Son cinco cifras. Las de Tallin empiezan por 1.", """
1: Harju · Tallin
2: Ida-Viru · Narva
3: Ida-Viru
4: Lääne-Viru, Jõgeva
5: Tartu · La ciudad
6: Tartu, Valga, Võru, Põlva
7: Harju, Järva, Rapla, Viljandi
8: Pärnu
9: Lääne, Hiiu, Saare · Las islas
""")
T("LT", *CAR, "via", BCAR, "Las principales llevan una A.", """
A1: Vilna, Kaunas, Tauragė, Klaipėda · De Vilna al mar
A2: Vilna, Utena, Panevėžys · De Vilna a Panevėžys
A4: Vilna, Alytus · Hacia Bielorrusia, entre pinos
A5: Kaunas, Marijampolė · Hacia Polonia
A6: Kaunas, Vilna, Utena · Hacia Daugavpils
A8: Panevėžys, Kaunas
A9: Panevėžys, Šiauliai
A10: Panevėžys · Hacia Riga
A11: Šiauliai, Telšiai, Klaipėda · Hacia Palanga
A12: Šiauliai, Tauragė · De Riga a Kaliningrado
A13: Klaipėda · La costa
A14: Vilna, Utena
A16: Vilna, Kaunas, Marijampolė
""")
T("LV", *CAR, "via", BCAR, "Las principales llevan una A y casi todas salen de Riga.", """
A1: Riga, Vidzeme · La costa hacia Estonia
A2: Riga, Vidzeme · Sigulda
A3: Riga, Vidzeme · Valmiera
A6: Riga, Semigalia (Zemgale), Letgalia (Latgale) · Junto al Daugava
A7: Riga, Semigalia (Zemgale) · Bauska
A8: Riga, Semigalia (Zemgale) · Jelgava
A9: Riga, Semigalia (Zemgale), Curlandia (Kurzeme) · Liepāja
A10: Riga, Curlandia (Kurzeme) · Ventspils
A11: Curlandia (Kurzeme)
A12: Semigalia (Zemgale), Letgalia (Latgale) · Rēzekne
A13: Letgalia (Latgale)
""")
T("PT", *POS, "postal", BPOS, "Se escriben 0000-000. La primera cifra baja de norte a sur y luego gira.", """
1: Lisboa
2: Lisboa, Santarém, Setúbal, Leiria · Alrededor de Lisboa
3: Coimbra, Aveiro, Viseu, Leiria
4: Porto, Braga, Viana do Castelo, Aveiro, Vila Real
5: Vila Real, Bragança, Viseu
6: Castelo Branco, Guarda, Portalegre
7: Évora, Beja, Portalegre, Setúbal · El Alentejo
8: Faro · El Algarve
""")
T("PT", *CAR, "via", BCAR, "Las N son las nacionales viejas; las de una cifra son las largas.", """
N1: Lisboa, Santarém, Leiria, Coimbra, Aveiro, Porto · De Lisboa a Oporto
N2: Vila Real, Viseu, Coimbra, Castelo Branco, Santarém, Portalegre, Évora, Setúbal, Beja, Faro · Cruza el país entero, de Chaves a Faro
N10: Lisboa, Setúbal
N13: Porto, Braga, Viana do Castelo · La costa hacia Galicia
N17: Coimbra, Guarda, Viseu · Junto a la sierra de la Estrella
N18: Guarda, Castelo Branco, Portalegre, Évora, Beja · La raya
N103: Viana do Castelo, Braga, Vila Real, Bragança · Lo más al norte
N109: Porto, Aveiro, Coimbra, Leiria · La costa
N120: Setúbal, Beja, Faro · La costa alentejana
N125: Faro · El Algarve de punta a punta
""")
T("UA", *MAT, "placa", BMAT, "Son las dos primeras letras, desde 2004.", codigos(
"AA=Kyiv|AI=Kiev (región)|AB=Vinnytsia|AC=Volyn|AE=Dnipropetrovsk|AH=Donetsk|AK=Crimea|AM=Zhytomyr|AO=Zakarpattia|AP=Zaporizhia|AT=Ivano-Frankivsk|AX=Kharkiv|BA=Kirovohrad|BB=Luhansk|BC=Lviv|BE=Mykolaiv|BH=Odessa|BI=Poltava|BK=Rivne|BM=Sumy|BO=Ternopil|BT=Kherson|BX=Khmelnytskyi|CA=Cherkasy|CB=Chernihiv|CE=Chernivtsi|CH=Sevastopol"))
T("UA", *CAR, "via", BCAR, "En las carreteras T, las dos primeras cifras son la región, casi por orden alfabético en ucraniano: T-14-xx siempre es Lviv (Leópolis).", codigos(
"T-01-xx=Crimea|T-02-xx=Vinnytsia|T-03-xx=Volyn|T-04-xx=Dnipropetrovsk|T-05-xx=Donetsk|T-06-xx=Zhytomyr|T-07-xx=Zakarpattia|T-08-xx=Zaporizhia|T-09-xx=Ivano-Frankivsk|T-10-xx=Kiev (región)|T-12-xx=Kirovohrad|T-13-xx=Luhansk|T-14-xx=Lviv|T-15-xx=Mykolaiv|T-16-xx=Odessa|T-17-xx=Poltava|T-18-xx=Rivne|T-19-xx=Sumy|T-20-xx=Ternopil|T-21-xx=Kharkiv|T-22-xx=Kherson|T-23-xx=Khmelnytskyi|T-24-xx=Cherkasy|T-25-xx=Chernihiv|T-26-xx=Chernivtsi"))
T("RU", *NUM, "placa", BNUM, "Es el número pequeño de la derecha. En los camiones suele ir también pintado en grande detrás. Los de tres cifras son los mismos con un 1 o un 7 delante.", codigos(
"01=Adygea|02=Bashkortostan|03=Buryatia|04=República de Altai|05=Dagestan|06=Ingushetia|07=Kabardino-Balkaria|08=Kalmykia|09=Karachay-Cherkessia|10=Karelia|11=Komi|12=Mari El|13=Mordovia|14=Yakutia (Sajá)|15=Osetia del Norte|16=Tatarstan|17=Tuva|18=Udmurtia|19=Khakassia|20=Chechnya|21=Chuvashia|22=Krai de Altai|23=Krasnodar|24=Krasnoyarsk|25=Primorie (Vladivostok)|26=Stavropol|27=Jabárovsk|28=Amur|29=Arcángel|30=Astracán|31=Belgorod|32=Bryansk|33=Vladímir|34=Volgogrado|35=Vologda|36=Voronezh|37=Ivanovo|38=Irkutsk|40=Kaluga|41=Kamchatka|42=Kémerovo|43=Kirov|44=Kostroma|45=Kurgan|46=Kursk|47=Leningrado|48=Lipetsk|49=Magadan|50=Moscú (región)|51=Murmansk|52=Nizhni Nóvgorod|53=Nóvgorod|54=Novosibirsk|55=Omsk|56=Orenburg|57=Oryol|58=Penza|59=Perm|60=Pskov|61=Rostov|62=Ryazan|63=Samara|64=Saratov|65=Sajalín|66=Sverdlovsk (Ekaterimburgo)|67=Smolensk|68=Tambov|69=Tver|70=Tomsk|71=Tula|72=Tyumen|73=Ulyanovsk|74=Cheliábinsk|75=Zabaikalie (Chita)|76=Yaroslavl|77=Moscú|78=San Petersburgo|79=Óblast Autónomo Hebreo|83=Nenetsia|86=Khanty-Mansi|87=Chukotka|89=Yamalia-Nenetsia"))
T("KZ", *NUM, "placa", BNUM, "Va a la derecha, desde 2012.", codigos(
"01=Astaná|02=Almaty (ciudad)|03=Akmola|04=Aktobe|05=Almaty|06=Atyrau|07=Kazajistán Occidental|08=Zhambyl|09=Karagandá|10=Kostanay|11=Kyzylorda|12=Mangystau|13=Turquestán|14=Pavlodar|15=Kazajistán Septentrional|16=Kazajistán Oriental"))
T("KG", *NUM, "placa", BNUM, "Va a la izquierda, junto a la bandera, en las matrículas nuevas.", codigos("01=Bishkek|03=Batken|04=Jalal-Abad|05=Naryn|06=Osh|07=Talas|08=Chuy|09=Ysyk-Kol"))
T("KG", *CAR, "via", BCAR, "Hay pocas carreteras largas, así que un número casi te da el sitio.", """
M41: Chuy, Jalal-Abad, Osh · De Biskek a Osh, por los puertos
A361: Talas, Chuy · Hacia Taraz (Kazajistán) por Talas
A363: Ysyk-Kol · La vuelta al lago Issyk-Kul
A365: Chuy, Ysyk-Kol, Naryn · De Biskek a Torugart, en la frontera con China
""")
T("MN", *MAT, "placa", BMAT, "Son las dos primeras letras, en cirílico, y casi siempre las primeras del nombre.", codigos(
"УБ=Ulán Bator|УН=Ulán Bator|АР=Arkhangai|БӨ=Bayan-Ölgii|БХ=Bayankhongor|БУ=Bulgan|ГА=Govi-Altai|ГС=Govisümber|ДА=Darkhan-Uul|ДГ=Dornogovi|ДО=Dornod|ДУ=Dundgovi|ЗА=Zavkhan|ОР=Orkhon|ӨВ=Övörkhangai|ӨМ=Ömnögovi|СҮ=Sükhbaatar|СЭ=Selenge|ТӨ=Töv|УВ=Uvs|ХО=Khovd|ХӨ=Khövsgöl|ХЭ=Khentii"))
T("GE", *CAR, "via", BCAR, "Las principales llevan una ს (la S georgiana) y a veces solo se ve la E europea.", """
ს1: Tiflis, Mtsjeta-Mtianeti, Shida Kartli, Imericia, Samegrelo-Zemo Svaneti · De Tiflis a Zugdidi
ს2: Samegrelo-Zemo Svaneti, Guria, Ayaria · La costa: Poti y Batumi
ს3: Mtsjeta-Mtianeti · La carretera militar, a Kazbegi
ს4: Tiflis, Kvemo Kartli · Hacia Azerbaiyán
ს5: Tiflis, Kajetia, Kvemo Kartli · Los viñedos
ს6: Tiflis, Kvemo Kartli · Hacia Armenia
ს8: Shida Kartli, Samtsje-Yavajeti · Borjomi y Ajaltsije
ს12: Imericia, Guria
""")
T("AM", *CAR, "via", BCAR, "Las M son las principales y casi todas salen de Ereván.", """
M1: Ereván, Aragatsotn, Shirak · A Guiumri
M2: Ereván, Ararat, Vayots Dzor, Syunik · Todo el sur, hasta Irán
M3: Aragatsotn, Lorri
M4: Ereván, Kotayk, Gegharkunik, Tavush · Sevan e Ijevan
M5: Ereván, Armavir
M6: Lorri · El cañón del Debed
M10: Gegharkunik, Vayots Dzor · La orilla del lago Sevan
""")
T("LK", *CAR, "via", BCAR, "Las principales llevan una A.", """
A1: Colombo, Gampaha, Kegalle, Kandy
A2: Colombo, Kalutara, Galle, Matara, Hambantota, Monaragala · La costa del sur
A3: Colombo, Gampaha, Puttalam · La costa del oeste
A4: Colombo, Ratnapura, Badulla, Monaragala, Ampara, Batticaloa · Cruza el sur por dentro
A5: Kandy, Nuwara Eliya, Badulla, Ampara, Batticaloa · Las plantaciones de té
A6: Kegalle, Kurunegala, Matale, Anuradhapura, Trincomalee
A9: Kandy, Matale, Anuradhapura, Vavuniya, Mullaitivu, Kilinochchi, Jaffna · Todo el norte
A12: Puttalam, Anuradhapura, Trincomalee
A15: Batticaloa, Trincomalee · La costa del este
""")
T("LK", *MAT, "placa", BMAT, "Las dos letras pequeñas de la izquierda son la provincia. Las llevaban las matrículas hasta hace poco.", """
WP: Colombo, Gampaha, Kalutara
CP: Kandy, Matale, Nuwara Eliya
SP: Galle, Matara, Hambantota
NP: Jaffna, Kilinochchi, Mannar, Mullaitivu, Vavuniya
EP: Trincomalee, Batticaloa, Ampara
NW: Kurunegala, Puttalam
NC: Anuradhapura, Polonnaruwa
UP: Badulla, Monaragala · Uva
SG: Ratnapura, Kegalle · Sabaragamuwa
""")
T("BT", *NUM, "placa", BNUM, "Después de BP (particular), BG (gobierno) o BT (taxi) va el número de la zona donde se matriculó.", """
1: Timbu, Paro, Haa, Punakha, Wangdue Phodrang, Gasa · El oeste
2: Chukha, Samtse · Phuentsholing
3: Sarpang, Tsirang, Dagana, Zhemgang, Trongsa, Bumthang · Gelephu
4: Samdrup Jongkhar, Pemagatshel, Trashigang, Mongar, Lhuntse, Trashiyangste · El este
""")
T("NG", *CAR, "via", BCAR, "Las cuatro largas suben de sur a norte, y el número crece hacia el este.", """
A1: Lagos, Ogun, Oyo, Kwara, Níger, Kebbi, Sokoto · El oeste
A2: Delta, Edo, Kogi, Abuja, Níger, Kaduna, Kano, Katsina · El centro
A3: Rivers, Abia, Enugu, Benue, Nasarawa, Plateau, Bauchi, Yobe, Borno
A4: Cross River, Benue, Taraba, Adamawa, Borno · Junto a Camerún
""")
T("GH", *CAR, "via", BCAR, "Las N son las principales.", """
N1: Volta, Gran Acra, Central, Occidental · Toda la costa
N2: Gran Acra, Oriental, Volta, Oti, Norte, Alto Oriental, Noreste · El este
N6: Gran Acra, Oriental, Ashanti · De Acra a Kumasi
N8: Central, Ashanti
N10: Ashanti, Bono Este, Savannah, Norte, Alto Oriental, Noreste · De Kumasi a Burkina Faso
N12: Occidental, Occidental Norte, Bono, Savannah, Alto Occidental · El oeste
""")
T("PR", *CAR, "via", BCAR, "Las de una y dos cifras son las largas. Las de tres son de un pueblo o de la montaña.", """
PR-1: San Juan, Guaynabo, Caguas, Cayey, Salinas, Santa Isabel, Juana Díaz, Ponce
PR-2: San Juan, Bayamón, Vega Baja, Manatí, Arecibo, Hatillo, Isabela, Aguadilla, Mayagüez, San Germán, Yauco, Ponce, Guaynabo, Toa Baja, Dorado, Vega Alta, Barceloneta, Camuy, Quebradillas, Aguada, Añasco, Hormigueros, Sabana Grande, Guayanilla, Peñuelas · El norte y el oeste
PR-3: San Juan, Carolina, Canóvanas, Río Grande, Luquillo, Fajardo, Ceiba, Naguabo, Humacao, Yabucoa, Maunabo, Patillas, Arroyo, Guayama, Salinas · El este
PR-10: Arecibo, Utuado, Adjuntas, Ponce · Cruza las montañas
PR-22: San Juan, Bayamón, Toa Baja, Dorado, Vega Alta, Vega Baja, Manatí, Barceloneta, Arecibo, Hatillo · Autopista del norte
PR-30: Caguas, Gurabo, Juncos, Las Piedras, Humacao
PR-52: San Juan, Caguas, Cayey, Salinas, Santa Isabel, Juana Díaz, Ponce · Autopista del sur
PR-53: Fajardo, Ceiba, Naguabo, Humacao, Yabucoa, Guayama, Salinas, Maunabo
""")
SINDEL = "Arizona, Arkansas, Carolina del Norte, Carolina del Sur, Delaware, Florida, Georgia, Indiana, Kansas, Kentucky, Luisiana, Michigan, Mississippi, Nuevo México, Oklahoma, Pensilvania, Tennessee, Virginia Occidental, Alabama"
T("US", "delante", "matriculas", "¿Hay matrícula delante?", "placa", "un coche de frente: ¿lleva matrícula?", "Mira varios coches, no uno. Ohio la quitó en 2020 y Utah en 2025, así que en sus fotos viejas la llevan.", f"""
Sin matrícula delante: {SINDEL} · El sur, casi entero, y parte del medio oeste
Con matrícula delante: California, Texas, Nueva York, Illinois, Colorado, Oregon, Washington, Idaho, Montana, Wyoming, Nevada, Dakota del Norte, Dakota del Sur, Nebraska, Minnesota, Iowa, Wisconsin, Missouri, Virginia, Maryland, Washington D. C., Nueva Jersey, Connecticut, Rhode Island, Massachusetts, Vermont, Nuevo Hampshire, Maine
""")
T("CA", "delante", "matriculas", "¿Hay matrícula delante?", "placa", "un coche de frente: ¿lleva matrícula?", "Mira varios coches, no uno. Nuevo Brunswick la quitó en 2019: en fotos viejas la lleva.", """
Sin matrícula delante: Quebec, Alberta, Saskatchewan, Nueva Escocia, Isla del Príncipe Eduardo, Terranova y Labrador, Yukón, Territorios del Noroeste, Nunavut
Con matrícula delante: Ontario, Columbia Británica, Manitoba
""")
T("AD", *CAR, "via", BCAR, "Las CG son las generales y salen de Andorra la Vella.", """
CG-1: Andorra la Vella, Sant Julia de Loria · Hacia España
CG-2: Escaldes-Engordany, Encamp, Canillo · Hacia Francia, por el Pas de la Casa
CG-3: Andorra la Vella, La Massana, Ordino · Hacia Arcalís
CG-4: La Massana · Pal y Arinsal
""")
T("LS", *CAR, "via", BCAR, "Las A son las principales y salen de Maseru.", """
A1: Maseru, Berea, Leribe, Butha-Buthe, Mokhotlong · El norte
A2: Maseru, Mafeteng, Mohale's Hoek, Quthing · El oeste y el sur
A3: Maseru, Thaba-Tseka · Cruza las montañas
A4: Quthing, Qacha's Nek
""")
T("SZ", *CAR, "via", BCAR, "Las MR son las principales.", """
MR1: Hhohho · Piggs Peak
MR3: Hhohho, Manzini, Lubombo · De oeste a este: Mbabane, Manzini y la frontera de Mozambique
MR8: Manzini, Lubombo, Shishelweni · Big Bend y Lavumisa
MR9: Manzini, Shishelweni · Hlatikulu y Nhlangano
MR11: Shishelweni
""")
T("RW", *CAR, "via", BCAR, "Salen todas de Kigali.", """
RN1: Kigali, Sur · Huye
RN2: Kigali, Norte · Hacia Uganda por Gatuna
RN3: Kigali, Este · Hacia Tanzania
RN4: Kigali, Norte, Oeste · Musanze, los volcanes y el lago Kivu
""")
T("JO", *CAR, "via", BCAR, "Tres paralelas bajan de norte a sur: la del mar Muerto, la de los Reyes y la del desierto.", """
15: Mafraq, Zarqa, Ammán, Karak, Tafila, Ma'an, Aqaba · La del desierto
35: Irbid, Jerash, Ammán, Madaba, Karak, Tafila, Ma'an, Balqa · La de los Reyes: Petra
65: Balqa, Madaba, Karak, Aqaba, Irbid, Tafila · El valle del Jordán y el mar Muerto
10: Irbid, Mafraq · El norte
30: Zarqa · Azraq
47: Aqaba · Hacia Wadi Rum y el mar Rojo
""")
T("TN", *CAR, "via", BCAR, "Las N son las nacionales y salen de Túnez.", """
N1: Tunis, Ben Arous, Nabeul, Sousse, Mahdia, Sfax, Gabès, Médenine · La costa, hasta Libia
N3: Tunis, Ben Arous, Zaghouan, Kairouan, Sidi Bouzid, Gafsa, Tozeur · Al sur por dentro
N5: Tunis, Manouba, Béja, Siliana, El Kef
N7: Tunis, Manouba, Bizerte, Béja, Jendouba · Mateur y Tabarka
N8: Tunis, Ariana, Bizerte
""")
T("CY", *CAR, "via", BCAR, "La primera cifra es la zona, también en las secundarias.", """
A1: Nicosia, Limasol
A2: Nicosia, Lárnaca
A3: Lárnaca, Famagusta · Ayia Napa
A5: Lárnaca, Limasol
A6: Limasol, Pafos
A9: Nicosia · Hacia el Troodos
""")
T("IE", *TEL, "tel", BTEL, "La primera cifra dice la zona: 1 Dublín, 2 Cork, 4 el nordeste, 5 el sureste, 6 el suroeste, 7 el noroeste y 9 el oeste.", """
01: Dublín
021: Cork
022: Cork
023: Cork
024: Cork
025: Cork · Fermoy
026: Cork · Macroom
027: Cork · Bantry
028: Cork · Skibbereen
029: Cork · Kanturk
0402: Wicklow · Arklow
0404: Wicklow
041: Louth · Drogheda
042: Louth, Monaghan · Dundalk
043: Longford
044: Westmeath
045: Kildare
046: Meath
047: Monaghan
049: Cavan
051: Waterford
052: Tipperary · Clonmel
053: Wexford
056: Kilkenny
057: Laois, Offaly
058: Waterford · Dungarvan
059: Carlow
061: Limerick
062: Tipperary
064: Kerry · Killarney
065: Clare
066: Kerry · Tralee
067: Tipperary · Nenagh
071: Sligo, Leitrim
074: Donegal
090: Westmeath, Roscommon · Athlone
091: Galway
094: Mayo
096: Mayo · Ballina
""")

# ---- Filipinas y Omán, sacadas de la Wikipedia (prefijos de matrícula de la LTO, red de carreteras) el 23-12-2026 ----
T("PH", "matriculas2", "matriculas", "Primera letra de la matrícula", "placa", "la primera letra de una matrícula", "La primera letra es la región donde se matriculó. En las motos y los triciclos puede ir en otro sitio, pero significa lo mismo.", """
A: Ilocos Norte, Ilocos Sur, La Union, Pangasinan · Solo en motos. En los coches, la I
B: Cagayan, Isabela, Nueva Vizcaya, Quirino, Batanes
C: Bulacan, Pampanga, Tarlac, Nueva Ecija, Bataan, Zambales, Aurora · También la R y la W
D: Cavite, Laguna, Batangas, Rizal, Quezon
E: Albay, Camarines Norte, Camarines Sur, Sorsogon, Catanduanes, Masbate
F: Iloilo, Capiz, Aklan, Antique, Guimaras, Negros Occidental
G: Cebu, Bohol, Negros Oriental, Siquijor
H: Leyte, Leyte del Sur, Samar, Samar Oriental, Samar del Norte, Biliran
J: Zamboanga del Norte, Zamboanga del Sur, Zamboanga Sibugay, Basilan, Sulu, Tawi-Tawi, Isabela (Basilan)
K: Misamis Oriental, Misamis Occidental, Bukidnon, Camiguin, Lanao del Norte
L: Davao del Norte, Davao del Sur, Davao Oriental, Davao Occidental, Davao de Oro
M: Cotabato, Cotabato del Sur, Sultan Kudarat, Sarangani
N: Manila, Metro Manila este, Metro Manila norte, Metro Manila sur
V: Occidental Mindoro, Oriental Mindoro, Marinduque, Romblon, Palawan
Y: Benguet, Ifugao, Kalinga, Mountain, Abra, Apayao
Z: Agusan del Norte, Agusan del Sur, Surigao del Norte, Surigao del Sur, Islas Dinagat
""")
T("PH", *CAR, "via", BCAR, "Salen en un escudo negro y blanco. Las de una o dos cifras son las principales, y van por islas.", """
1: Ilocos Norte, Cagayan, Isabela, Nueva Vizcaya, Nueva Ecija, Bulacan, Laguna, Quezon, Camarines Sur, Albay, Sorsogon, Samar del Norte, Samar, Leyte, Leyte del Sur, Surigao del Norte, Agusan del Norte, Agusan del Sur, Davao del Norte, Davao del Sur, Cotabato del Sur, Sultan Kudarat, Maguindanao, Zamboanga del Sur · Cruza el país entero
2: Ilocos Norte, Ilocos Sur, La Union, Pangasinan, Tarlac, Pampanga, Bulacan · El oeste de Luzón
3: Nueva Ecija, Pampanga, Bataan, Zambales
4: Batangas
5: Capiz, Iloilo · Panay
6: Negros Occidental, Negros Oriental
7: Negros Occidental, Negros Oriental · Rodea Negros por el norte y el este
8: Cebu
9: Agusan del Norte, Misamis Oriental, Lanao del Norte, Zamboanga del Sur · El norte de Mindanao
10: Davao del Sur, Bukidnon, Misamis Oriental · Cruza Mindanao
55: La Union, Pangasinan, Tarlac
70: Leyte
73: Surigao del Sur, Agusan del Sur
74: Davao del Norte, Davao Oriental
75: Davao del Sur, Cotabato, Maguindanao
""")
T("OM", *CAR, "via", BCAR, "Desde 2019 llevan una N, pero en las fotos de Street View muchas señales llevan todavía los números viejos (la 1, la 15, la 21, la 31).", """
N1: Mascate, Batinah Sur, Batinah Norte · Autopista de la costa
N2: Mascate, Dakhiliyah, Ad Dhahirah, Buraimi · Por dentro, detrás de los montes
N3: Dakhiliyah, Wusta, Dhofar · El desierto, de Nizwa a Salalah
N4: Dakhiliyah, Sharqiyah Norte, Sharqiyah Sur · Hacia Sur
N5: Mascate, Batinah Sur, Batinah Norte · La carretera de siempre por la costa
N6: Batinah Norte, Buraimi
N8: Dhofar · Hacia Yemen
N10: Ad Dhahirah · Hacia Arabia Saudí
""")
