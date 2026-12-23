# Cuarta tanda de temas escritos a mano: códigos postales de medio mundo, teléfonos del norte de Europa y carreteras que faltaban.
import importlib.util, os
_s = importlib.util.spec_from_file_location("base4", os.path.join(os.path.dirname(os.path.abspath(__file__)), "tablas.py")); _b = importlib.util.module_from_spec(_s); _s.loader.exec_module(_b)
TEMAS = _b.TEMAS; TEMAS.clear()
T, CAR, BCAR, POS, BPOS, TEL, BTEL, MAT, BMAT, codigos = _b.T, _b.CAR, _b.BCAR, _b.POS, _b.BPOS, _b.TEL, _b.BTEL, _b.MAT, _b.BMAT, _b.codigos

# ---------------- Códigos postales ----------------
T("ES", *POS, "postal", BPOS, "Las dos primeras cifras son la provincia, casi por orden alfabético de los nombres de antes: 15 es Coruña (La) y 48, Vizcaya.", codigos(
"01=Álava|02=Albacete|03=Alicante|04=Almería|05=Ávila|06=Badajoz|07=Baleares|08=Barcelona|09=Burgos|10=Cáceres|11=Cádiz|12=Castellón|13=Ciudad Real|14=Córdoba|15=A Coruña|16=Cuenca|17=Girona|18=Granada|19=Guadalajara|20=Gipuzkoa|21=Huelva|22=Huesca|23=Jaén|24=León|25=Lleida|26=La Rioja|27=Lugo|28=Madrid|29=Málaga|30=Murcia|31=Navarra|32=Ourense|33=Asturias|34=Palencia|35=Las Palmas|36=Pontevedra|37=Salamanca|38=Santa Cruz de Tenerife|39=Cantabria|40=Segovia|41=Sevilla|42=Soria|43=Tarragona|44=Teruel|45=Toledo|46=Valencia|47=Valladolid|48=Bizkaia|49=Zamora|50=Zaragoza|51=Ceuta|52=Melilla"))
T("IT", *POS, "postal", BPOS, "Son cinco cifras (CAP). La primera dice la zona.", """
0: Roma, Latina, Frosinone, Viterbo, Rieti, Perugia, Terni, Sassari, Nuoro, Cagliari, Oristano, Sud Sardegna · Lacio, Umbría y Cerdeña
1: Turín, Vercelli, Cuneo, Asti, Alessandria, Biella, Aosta, Imperia, Savona, Génova, La Spezia · Piamonte, Valle de Aosta y Liguria
2: Milán, Varese, Como, Sondrio, Bergamo, Brescia, Pavia, Cremona, Lecco, Lodi, Monza e della Brianza, Verbano-Cusio-Ossola, Novara, Piacenza · Lombardía; 28, Novara; 29, Piacenza
3: Venecia, Verona, Vicenza, Belluno, Treviso, Padua, Udine, Gorizia, Trieste, Pordenone, Trento, Bolzano · Véneto, Friul y Trentino
4: Bologna, Parma, Reggio nell'Emilia, Modena, Ferrara, Ravenna, Forlì-Cesena, Rimini, Mantua, Rovigo · Emilia-Romaña
5: Florencia, Pisa, Livorno, Lucca, Pistoia, Arezzo, Siena, Grosseto, Prato, Massa Carrara · Toscana
6: Ancona, Pesaro e Urbino, Macerata, Ascoli Piceno, Fermo, Pescara, Chieti, Teramo, L'Aquila · Las Marcas y los Abruzos
7: Bari, Foggia, Taranto, Brindisi, Lecce, Barletta-Andria-Trani, Matera · Apulia; 75, Matera
8: Nápoles, Caserta, Benevento, Avellino, Salerno, Cosenza, Catanzaro, Reggio di Calabria, Crotone, Vibo Valentia, Campobasso, Isernia, Potenza · Campania, Calabria, Molise y 85, Potenza
9: Palermo, Trapani, Agrigento, Caltanissetta, Enna, Messina, Catania, Siracusa, Ragusa · Sicilia
""")
T("BE", *POS, "postal", BPOS, "Son cuatro cifras y salen en los letreros de las tiendas y en los de los pueblos. La primera dice la provincia.", """
1: Bruselas, Brabante Valón, Brabante Flamenco · Bruselas y alrededores
2: Amberes
3: Brabante Flamenco, Limburgo · Lovaina y Hasselt
4: Lieja
5: Namur
6: Henao, Luxemburgo · Charleroi y las Ardenas
7: Henao · Mons y Tournai
8: Flandes Occidental
9: Flandes Oriental
""")
T("CH", *POS, "postal", BPOS, "Son cuatro cifras y crecen de oeste a este.", """
1: Ginebra, Vaud, Friburgo, Valais · Suiza francesa
2: Neuchâtel, Jura, Berna, Soleura · El Jura y Biel
3: Berna, Valais, Friburgo · Berna y el alto Valais
4: Basilea-Ciudad, Basilea-Campiña, Soleura, Argovia, Berna
5: Argovia
6: Lucerna, Zug, Uri, Schwyz, Nidwalden, Obwalden, Tesino · El centro y el Tesino
7: Los Grisones, San Galo
8: Zúrich, Turgovia, Schaffhausen, Glaris, San Galo, Schwyz
9: San Galo, Appenzell Rodas Exteriores, Appenzell Rodas Interiores, Turgovia
""")
T("GR", *POS, "postal", BPOS, "Son cinco cifras, escritas 123 45.", """
1: Ática · Atenas
2: Peloponeso, Grecia Occidental, Islas Jónicas
3: Grecia Central, Grecia Occidental, Tesalia, Islas Jónicas
4: Tesalia, Epiro, Islas Jónicas
5: Macedonia Central, Macedonia Occidental
6: Macedonia Oriental y Tracia, Macedonia Central
7: Creta
8: Egeo Septentrional, Egeo Meridional · Las islas del Egeo
""")
T("HU", *POS, "postal", BPOS, "Son cuatro cifras. Da la vuelta al país desde Budapest, como las agujas del reloj.", """
1: Budapest
2: Pest, Nógrád, Komárom-Esztergom, Fejér · Alrededor de Budapest
3: Heves, Borsod-Abaúj-Zemplén, Nógrád · El norte
4: Hajdú-Bihar, Szabolcs-Szatmár-Bereg, Debrecen · El este
5: Jász-Nagykun-Szolnok, Békés · Szolnok y Békéscsaba
6: Bács-Kiskun, Csongrád-Csanád, Hódmezővásárhely · Kecskemét y Szeged
7: Baranya, Tolna, Somogy · Pécs
8: Fejér, Veszprém, Somogy, Zala · El lago Balaton
9: Győr-Moson-Sopron, Vas · El oeste
""")
T("BG", *POS, "postal", BPOS, "Son cuatro cifras. La primera dice la zona.", """
1: Sofia (ciudad)
2: Sofia, Pernik, Kyustendil, Blagoevgrad · El suroeste
3: Vratsa, Montana, Vidin · El noroeste
4: Plovdiv, Pazardzhik, Smolyan
5: Veliko Tarnovo, Gabrovo, Lovech, Pleven
6: Stara Zagora, Haskovo, Kardzhali
7: Ruse, Razgrad, Silistra, Targovishte · El noreste
8: Burgas, Sliven, Yambol
9: Varna, Dobrich, Shumen
""")
T("RO", *POS, "postal", BPOS, "Son seis cifras. La primera dice la zona y la segunda, el condado.", """
0: Bucarest, Ilfov, Giurgiu
1: Prahova, Argeș, Buzău, Dâmbovița, Teleorman · Al norte y al oeste de Bucarest
2: Dolj, Gorj, Mehedinți, Olt, Vâlcea · Oltenia
3: Timiș, Arad, Caraș-Severin, Hunedoara · El Banato
4: Cluj, Bihor, Bistrița-Năsăud, Maramureș, Satu Mare, Sălaj · El noroeste
5: Brașov, Alba, Covasna, Harghita, Mureș, Sibiu · El centro de Transilvania
6: Bacău, Neamț, Vrancea
7: Iași, Botoșani, Suceava, Vaslui · El noreste
8: Galați, Brăila, Tulcea · El delta del Danubio
9: Constanța, Călărași, Ialomița · La costa
""")
T("HR", *POS, "postal", BPOS, "Son cinco cifras. Las dos primeras dicen la ciudad que manda.", """
10: Zagreb (ciudad), Zagreb
20: Dubrovnik-Neretva
21: Split-Dalmatia
22: Šibenik-Knin
23: Zadar
31: Osijek-Baranja
32: Vukovar-Syrmia
33: Virovitica-Podravina
34: Požega-Slavonia
35: Brod-Posavina
40: Međimurje
42: Varaždin
43: Bjelovar-Bilogora
44: Sisak-Moslavina
47: Karlovac
48: Koprivnica-Križevci
49: Krapina-Zagorje
51: Primorje-Gorski Kotar
52: Istria
53: Lika-Senj
""")
T("IN", *POS, "postal", BPOS, "Es el PIN, de seis cifras, y sale en casi todos los letreros de las tiendas, al final de la dirección.", """
1: Delhi, Haryana, Punjab, Himachal Pradesh, Jammu y Cachemira, Ladakh, Chandigarh · El norte
2: Uttar Pradesh, Uttarakhand
3: Rajasthan, Gujarat
4: Maharashtra, Madhya Pradesh, Chhattisgarh, Goa
5: Andhra Pradesh, Telangana, Karnataka
6: Tamil Nadu, Kerala, Puducherry, Lakshadweep
7: Bengal Occidental, Odisha, Assam, Arunachal Pradesh, Nagaland, Manipur, Mizoram, Tripura, Meghalaya, Sikkim, Andamán y Nicobar · El este y el noreste
8: Bihar, Jharkhand
""")
T("TH", *POS, "postal", BPOS, "Son cinco cifras y las dos primeras son la provincia.", codigos(
"10=Bangkok, Samut Prakan|11=Nonthaburi|12=Pathum Thani|13=Phra Nakhon Si Ayutthaya|14=Ang Thong|15=Lopburi|16=Sing Buri|17=Chai Nat|18=Saraburi|20=Chon Buri|21=Rayong|22=Chanthaburi|23=Trat|24=Chachoengsao|25=Prachin Buri|26=Nakhon Nayok|27=Sa Kaeo|30=Nakhon Ratchasima|31=Buri Ram|32=Surin|33=Si Sa Ket|34=Ubon Ratchathani|35=Yasothon|36=Chaiyaphum|37=Amnat Charoen|38=Bueng Kan|39=Nong Bua Lam Phu|40=Khon Kaen|41=Udon Thani|42=Loei|43=Nong Khai|44=Maha Sarakham|45=Roi Et|46=Kalasin|47=Sakon Nakhon|48=Nakhon Phanom|49=Mukdahan|50=Chiang Mai|51=Lamphun|52=Lampang|53=Uttaradit|54=Phrae|55=Nan|56=Phayao|57=Chiang Rai|58=Mae Hong Son|60=Nakhon Sawan|61=Uthai Thani|62=Kamphaeng Phet|63=Tak|64=Sukhothai|65=Phitsanulok|66=Phichit|67=Phetchabun|70=Ratchaburi|71=Kanchanaburi|72=Suphan Buri|73=Nakhon Pathom|74=Samut Sakhon|75=Samut Songkhram|76=Phetchaburi|77=Prachuap Khiri Khan|80=Nakhon Si Thammarat|81=Krabi|82=Phangnga|83=Phuket|84=Surat Thani|85=Ranong|86=Chumphon|90=Songkhla|91=Satun|92=Trang|93=Phatthalung|94=Pattani|95=Yala|96=Narathiwat"))
T("JP", *POS, "postal", BPOS, "Son siete cifras, escritas 123-4567, con el signo 〒 delante. Las dos primeras ya casi dicen la prefectura.", """
0: Hokkaido, Aomori, Iwate, Akita · 00, 04 a 09: Hokkaido
1: Tokio
2: Kanagawa, Chiba, Tokio · 20, el oeste de Tokio; 21 a 25, Kanagawa; 26 a 29, Chiba
3: Saitama, Ibaraki, Tochigi, Gunma, Nagano · 38 y 39, Nagano
4: Yamanashi, Shizuoka, Aichi · 40, Yamanashi
5: Gifu, Mie, Shiga, Osaka
6: Kioto, Nara, Wakayama, Hyogo, Tottori, Shimane
7: Okayama, Hiroshima, Yamaguchi, Kagawa, Tokushima, Kochi, Ehime
8: Fukuoka, Saga, Nagasaki, Kumamoto, Oita, Miyazaki, Kagoshima · Kyushu
9: Okinawa, Fukui, Ishikawa, Toyama, Niigata, Fukushima, Miyagi, Yamagata · 90, Okinawa
""")
T("KR", *POS, "postal", BPOS, "Son cinco cifras desde 2015. Bajan de norte a sur.", """
01–09: Seúl
10–20: Gyeonggi
21–23: Incheon
24–26: Gangwon
27–29: Chungcheong del Norte
30: Sejong
31–33: Chungcheong del Sur
34–35: Daejeon
36–40: Gyeongsang del Norte
41–43: Daegu
44–45: Ulsan
46–49: Busan
50–53: Gyeongsang del Sur
54–56: Jeolla del Norte
57–60: Jeolla del Sur
61–62: Gwangju
63: Jeju
""")
T("MY", *POS, "postal", BPOS, "Son cinco cifras y salen debajo del nombre en muchos letreros de tiendas.", """
0: Perlis, Kedah
10–14: Penang
15–18: Kelantan
20–24: Terengganu
25–28: Pahang
30–36: Perak
40–48: Selangor
50–60: Kuala Lumpur
62: Putrajaya
63–68: Selangor
70–73: Negeri Sembilan
75–78: Malaca
79–86: Johor
87: Labuan
88–91: Sabah
93–98: Sarawak
""")
T("ID", *POS, "postal", BPOS, "Son cinco cifras. Van de oeste a este.", """
1: Yakarta, Banten, Java Occidental · Yakarta y alrededores
2: Aceh, Sumatra del Norte, Sumatra Occidental, Riau, Islas Riau · Norte de Sumatra
3: Sumatra del Sur, Lampung, Jambi, Bengkulu, Bangka-Belitung · Sur de Sumatra
4: Java Occidental, Banten · Bandung y Cirebon
5: Java Central, Yogyakarta
6: Java Oriental
7: Kalimantan Occidental, Kalimantan Central, Kalimantan del Sur, Kalimantan Oriental, Kalimantan del Norte · Borneo
8: Bali, Nusa Tenggara Occidental, Nusa Tenggara Oriental
9: Sulawesi del Norte, Gorontalo, Sulawesi Central, Sulawesi del Sur, Sulawesi Occidental, Sulawesi Suroriental, Maluku, Maluku del Norte, Papua, Papua Occidental · Célebes, Molucas y Papúa
""")
T("MX", *POS, "postal", BPOS, "Son cinco cifras, con «C.P.» delante. Las dos primeras son el estado, por orden casi alfabético.", """
01–16: Ciudad de México
20: Aguascalientes
21–22: Baja California
23: Baja California Sur
24: Campeche
25–27: Coahuila
28: Colima
29–30: Chiapas
31–33: Chihuahua
34–35: Durango
36–38: Guanajuato
39–41: Guerrero
42–43: Hidalgo
44–49: Jalisco
50–57: Estado de México
58–61: Michoacán
62: Morelos
63: Nayarit
64–67: Nuevo León
68–71: Oaxaca
72–75: Puebla
76: Querétaro
77: Quintana Roo
78–79: San Luis Potosí
80–82: Sinaloa
83–85: Sonora
86: Tabasco
87–89: Tamaulipas
90: Tlaxcala
91–96: Veracruz
97: Yucatán
98–99: Zacatecas
""")
T("BR", *POS, "postal", BPOS, "Es el CEP, escrito 12345-678. La primera cifra dice la zona.", """
0: São Paulo · La ciudad y alrededores
1: São Paulo · El interior y la costa
2: Rio de Janeiro, Espírito Santo
3: Minas Gerais
4: Bahia, Sergipe
5: Pernambuco, Alagoas, Paraíba, Rio Grande do Norte
6: Ceará, Piauí, Maranhão, Pará, Amapá, Amazonas, Roraima, Acre · El norte
7: Distrito Federal, Goiás, Tocantins, Mato Grosso, Mato Grosso do Sul, Rondônia · El centro-oeste
8: Paraná, Santa Catarina
9: Rio Grande do Sul
""")
T("AR", *POS, "postal", BPOS, "Son cuatro cifras. A veces llevan delante la letra de la provincia: B es Buenos Aires y X, Córdoba.", """
1: Buenos Aires · La ciudad y el gran Buenos Aires
2: Santa Fe, Buenos Aires, Córdoba, Entre Ríos
3: Entre Ríos, Corrientes, Misiones, Chaco, Formosa, Santa Fe · El noreste
4: Tucumán, Salta, Jujuy, Santiago del Estero, Catamarca · El noroeste
5: Córdoba, Mendoza, San Juan, San Luis, La Rioja
6: La Pampa, Buenos Aires, Córdoba
7: Buenos Aires · La costa y el sur
8: Buenos Aires, La Pampa, Neuquén, Río Negro · Bahía Blanca y el norte de la Patagonia
9: Chubut, Santa Cruz, Tierra del Fuego · El sur
""")
T("NZ", *POS, "postal", BPOS, "Son cuatro cifras y bajan de norte a sur.", """
0: Northland, Auckland
1: Auckland · La ciudad
2: Auckland, Waikato
3: Waikato, Bay of Plenty
4: Gisborne, Hawke's Bay, Taranaki, Manawatū-Whanganui
5: Wellington, Manawatū-Whanganui
6: Wellington · La ciudad
7: Nelson, Tasman, Marlborough, Costa Oeste, Canterbury
8: Canterbury · Christchurch
9: Otago, Southland
""")

# ---------------- Teléfonos ----------------
T("DE", *TEL, "tel", BTEL, "Los fijos empiezan por 0 y la segunda cifra dice la zona. Los que empiezan por 015, 016 o 017 son móviles.", """
02: Renania del Norte-Westfalia, Renania-Palatinado · Colonia, Düsseldorf, el Ruhr
03: Berlín, Brandeburgo, Sajonia, Sajonia-Anhalt, Turingia, Mecklemburgo-Pomerania Occidental · La antigua Alemania del Este
04: Hamburgo, Bremen, Schleswig-Holstein, Baja Sajonia · El norte
05: Baja Sajonia, Renania del Norte-Westfalia, Hesse · Hanóver, Bielefeld, Kassel
06: Hesse, Renania-Palatinado, Sarre, Baden-Wurtemberg · Fráncfort, Maguncia, Mannheim
07: Baden-Wurtemberg, Renania-Palatinado · Stuttgart, Friburgo
08: Baviera · Múnich y los Alpes
09: Baviera · Núremberg y el norte
""")
T("SE", *TEL, "tel", BTEL, "Los fijos empiezan por 0. Los que empiezan por 07 son móviles.", """
08: Estocolmo
01: Östergötland, Uppsala, Södermanland, Örebro, Estocolmo, Jönköping · 013, Linköping; 018, Uppsala; 019, Örebro
02: Dalarna, Gävleborg, Västmanland · 021, Västerås; 026, Gävle
03: Västra Götaland, Halland, Jönköping · 031, Gotemburgo; 036, Jönköping
04: Escania, Blekinge, Kronoberg, Kalmar, Gotland · 040, Malmö; 0498, Gotland
05: Värmland, Västra Götaland, Örebro · 054, Karlstad
06: Västernorrland, Jämtland, Gävleborg · 060, Sundsvall; 063, Östersund
09: Västerbotten, Norrbotten · 090, Umeå; 0920, Luleå
""")
T("NO", *TEL, "tel", BTEL, "Son ocho cifras seguidas. Los que empiezan por 4 o 9 son móviles y no dicen nada.", """
22, 23: Oslo
31, 32: Viken · Drammen
33, 35: Vestfold og Telemark
37, 38: Agder
51: Rogaland · Stavanger
55, 56: Vestland · Bergen
57: Vestland · Los fiordos: Sogn og Fjordane
61, 62: Innlandet
63, 64, 69: Viken · Al este y al sur de Oslo
70, 71: Møre og Romsdal
72, 73, 74: Trøndelag
75, 76: Nordland
77, 78: Troms og Finnmark
""")
T("DK", *TEL, "tel", BTEL, "Son ocho cifras seguidas, sin prefijo aparte. Los que empiezan por 2 son casi siempre móviles.", """
3: Capital · Copenhague
4: Capital, Selandia · Los alrededores de Copenhague y Roskilde
62–66: Dinamarca Meridional · Fionia
73–76: Dinamarca Meridional · El sur de Jutlandia
86–89: Jutlandia Central · Aarhus
96–99: Jutlandia Septentrional, Jutlandia Central · Aalborg y el oeste
""")

# ---------------- Carreteras ----------------
T("JP", *CAR, "via", BCAR, "Las nacionales van en un escudo azul con forma de triángulo redondeado. Las antiguas, del 1 al 58, son las que más ayudan.", """
1: Tokio, Kanagawa, Shizuoka, Aichi, Mie, Shiga, Kioto, Osaka · La Tokaido, de Tokio a Osaka
2: Osaka, Hyogo, Okayama, Hiroshima, Yamaguchi, Fukuoka · De Osaka a Kitakyushu
3: Fukuoka, Saga, Kumamoto, Kagoshima · El oeste de Kyushu
4: Tokio, Saitama, Ibaraki, Tochigi, Fukushima, Miyagi, Iwate, Aomori · De Tokio a Aomori, por el interior
5: Hokkaido · De Hakodate a Sapporo
6: Tokio, Chiba, Ibaraki, Fukushima, Miyagi · De Tokio a Sendai, por la costa
7: Niigata, Yamagata, Akita, Aomori · La costa del mar de Japón, al norte
8: Niigata, Toyama, Ishikawa, Fukui, Shiga, Kioto · De Niigata a Kioto
9: Kioto, Hyogo, Tottori, Shimane, Yamaguchi · La costa norte del oeste
10: Fukuoka, Oita, Miyazaki, Kagoshima · El este de Kyushu
11: Tokushima, Kagawa, Ehime · El norte de Shikoku
17: Tokio, Saitama, Gunma, Niigata
18: Gunma, Nagano, Niigata
19: Aichi, Gifu, Nagano · De Nagoya a Nagano
20: Tokio, Kanagawa, Yamanashi, Nagano · La Koshu Kaido
41: Aichi, Gifu, Toyama · De Nagoya a Toyama
42: Shizuoka, Aichi, Mie, Wakayama · Da la vuelta a la península de Kii
56: Kochi, Ehime · El suroeste de Shikoku
58: Okinawa, Kagoshima
""")
T("KR", *CAR, "via", BCAR, "Las nacionales van en un óvalo azul. Las impares van de sur a norte y las pares, de oeste a este.", """
1: Jeolla del Sur, Gwangju, Jeolla del Norte, Chungcheong del Sur, Daejeon, Sejong, Chungcheong del Norte, Gyeonggi, Seúl · De Mokpo a Paju, por Seúl
2: Jeolla del Sur, Gyeongsang del Sur, Busan · La costa sur, de Mokpo a Busan
7: Busan, Ulsan, Gyeongsang del Norte, Gangwon · Toda la costa este
""")
T("IT", *CAR, "via", BCAR, "Las SS son nacionales y muchas llevan nombre romano.", """
SS1: Roma, Viterbo, Grosseto, Livorno, Pisa, Lucca, Massa Carrara, La Spezia, Génova, Savona, Imperia · La Aurelia, por la costa oeste
SS2: Roma, Viterbo, Siena, Florencia · La Cassia
SS3: Roma, Viterbo, Terni, Perugia, Pesaro e Urbino · La Flaminia
SS4: Roma, Rieti, Ascoli Piceno · La Salaria
SS7: Roma, Latina, Caserta, Benevento, Avellino, Potenza, Matera, Taranto, Brindisi · La Appia
SS9: Milán, Lodi, Piacenza, Parma, Reggio nell'Emilia, Modena, Bologna, Ravenna, Forlì-Cesena, Rimini · La Emilia
SS16: Padua, Rovigo, Ferrara, Ravenna, Rimini, Pesaro e Urbino, Ancona, Macerata, Fermo, Ascoli Piceno, Teramo, Pescara, Chieti, Campobasso, Foggia, Barletta-Andria-Trani, Bari, Brindisi, Lecce · La Adriática, toda la costa este
SS18: Nápoles, Salerno, Potenza, Cosenza, Catanzaro, Vibo Valentia, Reggio di Calabria · La Tirrena, por la costa del sur
SS106: Reggio di Calabria, Catanzaro, Crotone, Cosenza, Matera, Taranto · La Jónica, la suela de la bota
SS113: Messina, Palermo, Trapani · El norte de Sicilia
SS114: Messina, Catania, Siracusa · El este de Sicilia
SS115: Trapani, Agrigento, Caltanissetta, Ragusa, Siracusa · El sur de Sicilia
SS125: Cagliari, Sud Sardegna, Nuoro, Sassari · El este de Cerdeña
SS131: Cagliari, Sud Sardegna, Oristano, Nuoro, Sassari · Cerdeña de sur a norte
""")
T("EC", *CAR, "via", BCAR, "Las E acabadas en 5 van de norte a sur; las acabadas en 0, de la costa a la selva.", """
E15: Esmeraldas, Manabí, Santa Elena · La costa
E25: Pichincha, Santo Domingo de los Tsáchilas, Los Ríos, Guayas, Azuay, El Oro, Loja · La costa por dentro
E35: Carchi, Imbabura, Pichincha, Cotopaxi, Tungurahua, Chimborazo, Cañar, Azuay, Loja · Los Andes, la Panamericana
E45: Sucumbíos, Orellana, Napo, Pastaza, Morona Santiago, Zamora Chinchipe · La selva
E20: Esmeraldas, Santo Domingo de los Tsáchilas, Pichincha, Napo, Orellana
E30: Manabí, Los Ríos, Cotopaxi, Tungurahua, Pastaza
E40: Santa Elena, Guayas, Cañar, Azuay, Morona Santiago
E50: El Oro, Loja, Zamora Chinchipe
""")
T("AL", *CAR, "via", BCAR, "Las SH son las principales. Casi todas salen de Tirana o de Durrës.", """
SH1: Tirana, Durrës, Lezhë, Shkodër · De Tirana a Montenegro, por el norte
SH2: Tirana, Durrës · De Tirana a Durrës
SH3: Tirana, Elbasan, Korçë · Hacia Elbasan, Pogradec y Korçë
SH4: Durrës, Tirana, Fier, Gjirokastër · De Durrës a Grecia, por el sur
SH5: Shkodër, Kukës · Por las montañas del norte
SH6: Lezhë, Dibër · Hacia Peshkopi
SH8: Fier, Vlorë · La costa del sur: Vlorë, Himarë y Sarandë
""")
T("BD", *CAR, "via", BCAR, "Son ocho y casi todas salen de Daca.", """
N1: Dhaka, Narayanganj, Munshiganj, Comilla, Feni, Chittagong, Cox's Bazar · Hacia el sureste
N2: Dhaka, Narayanganj, Narsingdi, Kishoreganj, Brahamanbaria, Habiganj, Maulvibazar, Sylhet · Hacia Sylhet
N3: Dhaka, Gazipur, Mymensingh · Hacia el norte
N4: Gazipur, Tangail, Jamalpur
N5: Dhaka, Manikganj, Pabna, Sirajganj, Bogra, Gaibandha, Rangpur, Nilphamari, Dinajpur, Thakurgaon, Panchagarh · Todo el noroeste
N6: Pabna, Natore, Rajshahi
N7: Rajbari, Faridpur, Magura, Jhenaidah, Jessore, Khulna, Bagerhat · Hacia Khulna
N8: Dhaka, Munshiganj, Shariatpur, Madaripur, Faridpur, Gopalganj, Barisal, Patuakhali · Hacia el sur
""")
