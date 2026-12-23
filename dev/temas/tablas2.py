# Segunda tanda de temas escritos a mano: los países que se habían quedado con pocos.
import collections, importlib.util, os
_s = importlib.util.spec_from_file_location("base", os.path.join(os.path.dirname(os.path.abspath(__file__)), "tablas.py")); _b = importlib.util.module_from_spec(_s); _s.loader.exec_module(_b)
TEMAS = _b.TEMAS; TEMAS.clear()
T, CAR, BCAR, POS, BPOS, TEL, BTEL, MAT, BMAT, codigos = _b.T, _b.CAR, _b.BCAR, _b.POS, _b.BPOS, _b.TEL, _b.BTEL, _b.MAT, _b.BMAT, _b.codigos

T("AL", *TEL, "tel", BTEL, "Los fijos llevan delante el de la ciudad.", """
04: Tirana
022: Shkodër
024: Kukës
0215: Lezhë
0218: Dibër · Peshkopi
032: Berat
033: Vlorë
0852: Vlorë · Saranda
034: Fier
035: Fier · Lushnjë
052: Durrës
055: Tirana · Kavajë
054: Elbasan
082: Korçë
083: Korçë · Pogradec
084: Gjirokastër
""")
T("BE", *CAR, "via", BCAR, "Las N de tres cifras empiezan por la de su provincia, en orden alfabético en francés.", """
N1xx: Amberes
N2xx: Brabante Flamenco, Brabante Valón, Bruselas-Capital
N3xx: Flandes Occidental
N4xx: Flandes Oriental
N5xx: Henao
N6xx: Lieja
N7xx: Limburgo
N8xx: Luxemburgo
N9xx: Namur
""")
T("NL", *CAR, "via", BCAR, "Las provinciales van por zonas. Son bastante fiables, pero cerca de las fronteras entre provincias se cuelan.", """
N20x: Noord-Holland, Zuid-Holland, Utrecht · De la N175 a la N250: la Randstad
N27x: Noord-Brabant, Limburg, Zeeland · De la N251 a la N300: el sur
N3xx: Gelderland, Overijssel, Drenthe, Fryslân, Groningen, Flevoland · El norte y el este
N4xx: Zuid-Holland, Utrecht
N5xx: Noord-Holland, Limburg · Dos sitios muy distintos
N6xx: Noord-Brabant, Zeeland
N7xx: Flevoland, Overijssel, Gelderland
N8xx: Gelderland, Drenthe
N9xx: Fryslân, Groningen
""")
T("PL", *CAR, "via", BCAR, "Las de tres cifras en amarillo son regionales. La primera cifra baja de norte a sur, más o menos.", """
1xx: Pomerania Occidental, Lebus, Gran Polonia · El noroeste
2xx: Pomerania, Cuyavia y Pomerania, Lebus · El norte
3xx: Baja Silesia, Gran Polonia, Lebus · El suroeste
4xx: Opole, Gran Polonia, Łódź, Silesia
5xx: Varmia y Masuria, Cuyavia y Pomerania, Mazovia
6xx: Podlaquia, Mazovia, Varmia y Masuria · El nordeste
7xx: Łódź, Mazovia, Santa Cruz · El centro
8xx: Lublin, Subcarpacia, Mazovia · El este
9xx: Silesia, Pequeña Polonia, Subcarpacia · El sur
""")
T("CZ", *CAR, "via", BCAR, "Las de tres cifras son las secundarias, y la primera dice la zona.", """
1xx: Bohemia Meridional, Bohemia Central, Pilsen · El sur de Bohemia
2xx: Ústí nad Labem, Liberec, Karlovy Vary, Pilsen · El norte y el oeste
3xx: Hradec Králové, Pardubice, Vysočina · El este de Bohemia
4xx: Moravia Meridional, Olomouc, Zlín, Moravia-Silesia · Moravia
""")
T("LV", *POS, "postal", BPOS, "Se escriben LV-0000. La primera cifra dice la zona.", """
1: Riga
3: Curlandia (Kurzeme), Semigalia (Zemgale) · Oeste y sur
4: Vidzeme, Letgalia (Latgale)
5: Letgalia (Latgale), Semigalia (Zemgale) · Este
""")
T("FI", *CAR, "via", BCAR, "Las principales salen de Helsinki o Turku como un abanico, de oeste a este.", """
1: Uusimaa, Finlandia Propia · Helsinki a Turku
2: Uusimaa, Satakunta, Tavastia Propia · Hacia Pori
3: Tavastia Propia, Pirkanmaa, Ostrobotnia del Sur, Ostrobotnia · Hacia Vaasa
4: Päijänne Tavastia, Finlandia Central, Ostrobotnia del Norte, Laponia · La que sube hasta arriba del todo
5: Savonia del Sur, Savonia del Norte, Kainuu, Laponia, Ostrobotnia del Norte · Por los lagos y Kuusamo
6: Kymenlaakso, Karelia del Sur, Carelia del Norte, Kainuu · Pegada a Rusia
7: Uusimaa, Kymenlaakso · La costa hacia Rusia
8: Finlandia Propia, Satakunta, Ostrobotnia, Ostrobotnia Central, Ostrobotnia del Norte · La costa oeste
""")
T("SE", *CAR, "via", BCAR, "Las E europeas van en verde y cada una tiene su zona.", """
E4: Skåne län, Jönköpings län, Östergötlands län, Södermanlands län, Stockholms län, Uppsala län, Gävleborgs län, Västernorrlands län, Västerbottens län, Norrbottens län, Kronobergs län · Del sur a Finlandia por la costa este
E6: Skåne län, Hallands län, Västra Götalands län · La costa oeste
E10: Norrbottens län · Kiruna
E12: Västerbottens län · Umeå a Noruega
E14: Västernorrlands län, Jämtlands län · Sundsvall a Åre
E16: Gävleborgs län, Dalarnas län, Värmlands län
E18: Värmlands län, Örebro län, Västmanlands län, Stockholms län, Uppsala län
E20: Västra Götalands län, Örebro län, Södermanlands län, Stockholms län · Gotemburgo a Estocolmo
E22: Skåne län, Blekinge län, Kalmar län, Östergötlands län · La costa sudeste
E45: Västra Götalands län, Värmlands län, Dalarnas län, Jämtlands län, Västerbottens län, Norrbottens län · El interior, de sur a norte
""")
_TR = "Adana|Adıyaman|Afyonkarahisar|Ağrı|Amasya|Ankara|Antalya|Artvin|Aydın|Balıkesir|Bilecik|Bingöl|Bitlis|Bolu|Burdur|Bursa|Çanakkale|Çankırı|Çorum|Denizli|Diyarbakır|Edirne|Elazığ|Erzincan|Erzurum|Eskişehir|Gaziantep|Giresun|Gümüşhane|Hakkâri|Hatay|Isparta|Mersin|İstanbul|İzmir|Kars|Kastamonu|Kayseri|Kırklareli|Kırşehir|Kocaeli|Konya|Kütahya|Malatya|Manisa|Kahramanmaraş|Mardin|Muğla|Muş|Nevşehir|Niğde|Ordu|Rize|Sakarya|Samsun|Siirt|Sinop|Sivas|Tekirdağ|Tokat|Trabzon|Tunceli|Şanlıurfa|Uşak|Van|Yozgat|Zonguldak|Aksaray|Bayburt|Karaman|Kırıkkale|Batman|Şırnak|Bartın|Ardahan|Iğdır|Yalova|Karabük|Kilis|Osmaniye|Düzce".split("|")
T("TR", "matriculas2", "matriculas", "Números de las provincias", "placa", "las dos primeras cifras de una matrícula o de un código postal", "Cada provincia tiene un número, casi todos en orden alfabético. Es el de las matrículas y también el principio del código postal.", "\n".join(f"{i + 1:02d}: {n}" for i, n in enumerate(_TR)))
T("TR", *CAR, "via", BCAR, "Las D acabadas en 0 van de oeste a este y bajan de norte a sur. Las que acaban en 50 van de norte a sur y suben de oeste a este.", """
D010: Zonguldak, Bartın, Kastamonu, Sinop, Samsun, Ordu, Giresun, Trabzon, Rize, Artvin · La costa del mar Negro
D100: Edirne, Tekirdağ, İstanbul, Kocaeli, Sakarya, Düzce, Bolu, Çankırı, Amasya, Tokat, Erzincan, Erzurum, Ağrı, Kırklareli, Kastamonu, Çorum, Sivas · El norte por dentro
D200: Çanakkale, Bursa, Bilecik, Eskişehir, Ankara, Kırıkkale, Yozgat, Sivas, Balıkesir
D300: İzmir, Uşak, Afyonkarahisar, Konya, Aksaray, Nevşehir, Kayseri, Malatya, Elazığ, Bingöl, Muş, Van, Manisa, Sivas, Bitlis · El centro
D400: Muğla, Antalya, Mersin, Adana, Osmaniye, Gaziantep, Şanlıurfa, Mardin, Şırnak, Hakkâri · La costa sur y la frontera
D550: Edirne, Çanakkale, Balıkesir, İzmir, Aydın, Muğla · La costa del Egeo
D650: Sakarya, Bilecik, Kütahya, Afyonkarahisar, Burdur, Antalya
D750: Zonguldak, Bolu, Ankara, Aksaray, Niğde, Adana, Mersin · Por el lago Tuz
D850: Ordu, Tokat, Sivas, Malatya, Adıyaman, Gaziantep, Kilis
D950: Artvin, Erzurum, Bingöl, Diyarbakır, Mardin · El este
""")
T("RU", *CAR, "via", BCAR, "Las federales llevan M, R (Р) o A (А). Con las de Siberia casi te da el sitio.", """
М1: Óblast de Moscú, Óblast de Smolensk · Hacia Bielorrusia
М2: Óblast de Tula, Óblast de Oryol, Óblast de Kursk, Óblast de Belgorod
М3: Óblast de Kaluga, Óblast de Bryansk, Óblast de Moscú
М4: Óblast de Lipetsk, Óblast de Voronezh, Óblast de Rostov, Krai de Krasnodar, Óblast de Moscú, Óblast de Tula · La del Don, hacia el sur
М5: Óblast de Ryazan, Óblast de Penza, Óblast de Ulyanovsk, Óblast de Samara, Óblast de Orenburg, Bashkortostan, Óblast de Chelyabinsk, Óblast de Moscú, República de Mordovia · La de los Urales
М7: Óblast de Vladimir, Óblast de Nizhny Novgorod, Chuvashia, Tatarstan, Bashkortostan, Óblast de Moscú · La del Volga
М8: Óblast de Yaroslavl, Óblast de Vologda, Óblast de Arkhangelsk, Óblast de Moscú · Hacia Arjánguelsk
М9: Óblast de Tver, Óblast de Pskov, Óblast de Moscú · Hacia Letonia
М10: Óblast de Tver, Óblast de Novgorod, Leningrad oblast, Óblast de Moscú · Moscú a San Petersburgo
Р21: Leningrad oblast, República de Karelia, Óblast de Murmansk · La de Kola
Р22: Óblast de Tambov, Óblast de Volgograd, Óblast de Astrakhan · Hacia el Caspio
Р217: Krai de Krasnodar, Krai de Stavropol, Kabardino-Balkaria, Ingushetia, Chechnya, Dagestan · La del Cáucaso
Р254: Óblast de Kurgan, Óblast de Tyumen, Óblast de Omsk, Óblast de Novosibirsk · Llano del todo
Р255: Óblast de Novosibirsk, Óblast de Kemerovo, Krai de Krasnoyarsk, Óblast de Irkutsk · Siberia central
Р256: Krai de Altai, República de Altai, Óblast de Novosibirsk · La de Chuya, hacia Mongolia
Р257: Krai de Krasnoyarsk, Khakassia, Tuva
Р258: Óblast de Irkutsk, Buryatia, Krai de Zabaykalsky · La del Baikal
Р297: Krai de Zabaykalsky, Óblast de Amur, Óblast autónomo de Jewish · La del Amur
Р504: República de Sakha, Óblast de Magadan · La de Kolyma
А360: Óblast de Amur, República de Sakha · La del Lena
А370: Krai de Khabarovsk, Krai de Primorsky · Jabárovsk a Vladivostok
""")
T("MX", *CAR, "via", BCAR, "Son las federales, en un escudo blanco. Estas son las que más ayudan.", """
1: Baja California, Baja California Sur · Recorre toda la península
2: Baja California, Sonora, Chihuahua, Nuevo Leon, Tamaulipas, Coahuila · Pegada a Estados Unidos
15: Sonora, Sinaloa, Nayarit, Jalisco, Michoacan de Ocampo, Estado de México · El Pacífico norte
16: Sonora, Chihuahua · Cruza la Sierra Madre
40: Sinaloa, Durango, Coahuila de Zaragoza, Nuevo Leon, Tamaulipas · Mazatlán a Reynosa
45: Chihuahua, Durango, Zacatecas, Aguascalientes, Guanajuato, Queretaro de Arteaga, Hidalgo, Jalisco · El centro norte
54: Colima, Jalisco, Zacatecas, Nuevo Leon, Tamaulipas, Coahuila
57: Queretaro de Arteaga, San Luis Potosi, Nuevo Leon, Coahuila de Zaragoza, Guanajuato, Hidalgo, Estado de México
85: Hidalgo, San Luis Potosi, Tamaulipas, Nuevo Leon, Ciudad de México, Estado de México · Hacia Monterrey y Laredo
180: Tamaulipas, Veracruz de Ignacio de la Llave, Tabasco, Campeche, Yucatan, Quintana Roo · El Golfo y Yucatán
186: Tabasco, Campeche, Quintana Roo, Chiapas · Cruza la selva
190: Puebla, Oaxaca, Chiapas
200: Nayarit, Jalisco, Colima, Michoacan de Ocampo, Guerrero, Oaxaca, Chiapas · La costa del Pacífico
307: Quintana Roo, Chiapas · Dos trozos: Cancún y Tulum, y la selva de Chiapas
""")
T("AR", *CAR, "via", BCAR, "Son las rutas nacionales, en un escudo negro y blanco. Los mojones llevan el número y el kilómetro.", """
3: Buenos Aires, Río Negro, Chubut, Santa Cruz, Tierra del Fuego · La costa patagónica
5: Buenos Aires, La Pampa
7: Buenos Aires, Santa Fe, Córdoba, San Luis, Mendoza · Hacia Chile
8: Buenos Aires, Santa Fe, Córdoba, San Luis
9: Buenos Aires, Santa Fe, Córdoba, Santiago del Estero, Tucumán, Salta, Jujuy · Hacia Bolivia
11: Santa Fe, Chaco, Formosa
12: Entre Ríos, Corrientes, Misiones · Junto al Paraná
14: Entre Ríos, Corrientes, Misiones · Junto al Uruguay
16: Chaco, Santiago del Estero, Salta · Recta por el Chaco
22: Buenos Aires, La Pampa, Río Negro, Neuquén · El Alto Valle
25: Chubut · Trelew a Esquel
34: Santa Fe, Santiago del Estero, Tucumán, Salta, Jujuy
35: Córdoba, La Pampa, Buenos Aires
38: Córdoba, La Rioja, Catamarca, Tucumán
40: Santa Cruz, Chubut, Río Negro, Neuquén, Mendoza, San Juan, La Rioja, Catamarca, Tucumán, Salta, Jujuy · La de los Andes, entera
81: Formosa, Salta
""")
T("BR", *CAR, "via", BCAR, "Son las federales. La primera cifra dice cómo van: 0 salen de Brasilia, 1 de norte a sur, 2 de este a oeste (y bajan de norte a sur) y 3 en diagonal.", """
BR-101: Rio Grande do Norte, Paraiba, Pernambuco, Alagoas, Sergipe, Bahia, Espirito Santo, Rio de Janeiro, Santa Catarina, Rio Grande do Sul, Sao Paulo, Parana · La costa entera
BR-116: Ceara, Paraiba, Pernambuco, Bahia, Minas Gerais, Rio de Janeiro, Sao Paulo, Parana, Santa Catarina, Rio Grande do Sul · Paralela a la costa, por dentro
BR-153: Para, Tocantins, Goias, Minas Gerais, Sao Paulo, Parana, Santa Catarina, Rio Grande do Sul · El centro
BR-163: Para, Mato Grosso, Mato Grosso do Sul, Parana, Santa Catarina, Rio Grande do Sul · La de la soja
BR-174: Roraima, Amazonas, Mato Grosso · Manaos a Venezuela
BR-010: Goias, Tocantins, Maranhao, Para
BR-020: Goias, Bahia, Piaui, Ceara
BR-040: Goias, Minas Gerais, Rio de Janeiro
BR-050: Goias, Minas Gerais, Sao Paulo
BR-222: Ceara, Piaui, Maranhao, Para
BR-230: Paraiba, Pernambuco, Piaui, Maranhao, Tocantins, Para, Amazonas · La Transamazónica
BR-232: Pernambuco
BR-242: Bahia, Tocantins
BR-262: Espirito Santo, Minas Gerais, Sao Paulo, Mato Grosso do Sul
BR-277: Parana
BR-282: Santa Catarina
BR-290: Rio Grande do Sul
BR-319: Amazonas, Rondonia
BR-364: Sao Paulo, Minas Gerais, Goias, Mato Grosso, Rondonia, Acre · De São Paulo al Acre
""")
T("GT", *CAR, "via", BCAR, "Las CA son las centroamericanas, y casi todo el tráfico va por ellas. Las RD llevan tres letras del departamento.", """
CA-1: Huehuetenango, Totonicapán, Sololá, Chimaltenango, Sacatepéquez, Guatemala, Santa Rosa, Jutiapa, San Marcos, Quetzaltenango · La Interamericana, por el altiplano
CA-2: San Marcos, Retalhuleu, Suchitepéquez, Escuintla, Santa Rosa, Jutiapa, Quetzaltenango · La costa del Pacífico
CA-8: Santa Rosa, Jutiapa
CA-9: Escuintla, Guatemala, El Progreso, Zacapa, Izabal · Del Pacífico al Caribe
CA-10: Zacapa, Chiquimula · Hacia Esquipulas
CA-13: Izabal, Petén · Hacia Flores
CA-14: El Progreso, Baja Verapaz, Alta Verapaz · Hacia Cobán
RD-AVE-: Alta Verapaz
RD-ESC-: Escuintla
RD-HUE-: Huehuetenango
RD-SCH-: Suchitepéquez
RD-SMA-: San Marcos
RD-SRO-: Santa Rosa
""")
T("DO", *CAR, "via", BCAR, "Las principales salen de Santo Domingo.", """
1: Santo Domingo, Monseñor Nouel, La Vega, Santiago, Valverde, Monte Cristi, San Cristóbal · La Duarte, hacia el Cibao
2: Santo Domingo, San Cristóbal, Peravia, Azua, San Juan, Elías Piña · Hacia el sudoeste
3: Santo Domingo, San Pedro de Macorís, La Romana, La Altagracia · Hacia Punta Cana
4: San Pedro de Macorís, La Altagracia, El Seibo, Hato Mayor · El este por dentro
5: Puerto Plata, Espaillat, María Trinidad Sánchez, Samaná · La costa norte
7: Monte Plata, Samaná, María Trinidad Sánchez, Santo Domingo · A Samaná
""")
T("CR", *CAR, "via", BCAR, "Las de una o dos cifras son las principales.", """
1: San José, Alajuela, Puntarenas, Guanacaste · La Interamericana Norte
2: Cartago, San José, Puntarenas · La Interamericana Sur, por el Cerro de la Muerte
4: Heredia, Alajuela, Guanacaste, Limón · El norte
10: Cartago, Limón · Turrialba
21: Guanacaste · Nicoya
27: San José, Alajuela, Puntarenas · A Caldera
32: San José, Heredia, Limón · Por el Braulio Carrillo al Caribe
34: Alajuela, Puntarenas · La costa del Pacífico: Jacó y Quepos
35: Alajuela · San Carlos a Los Chiles
36: Limón · Limón a Puerto Viejo
""")
T("AE", *CAR, "via", BCAR, "Las E son las que van de un emirato a otro; Dubái tiene además las D y Sharjah las S.", """
E10: Abu Dhabi
E11: Abu Dhabi, Dubai, Sharjah, Ajman, Umm al-Quwain, Ras al-Khaimah · Toda la costa
E22: Abu Dhabi · Hacia Al Ain
E44: Dubai · Hacia Hatta
E66: Dubai, Abu Dhabi · Dubái a Al Ain
E88: Sharjah, Fujairah · Por Dhaid a Masafi
E99: Fujairah, Sharjah · La costa este
E311: Dubai, Sharjah, Ajman, Umm al-Quwain, Ras al-Khaimah
""")
T("SN", *CAR, "via", BCAR, "Hay pocas nacionales, y cada una tiene su zona.", """
N1: Dakar, Thiès, Fatick, Kaolack, Kaffrine, Tambacounda · Dakar a Malí
N2: Thiès, Louga, Saint-Louis, Matam, Tambacounda · Sigue el río Senegal
N3: Thiès, Diourbel, Louga, Matam · Por Touba
N4: Kaolack, Sédhiou, Ziguinchor · Cruza Gambia
N5: Ziguinchor, Fatick, Kaolack · La costa de Casamance y Sokone
N6: Tambacounda, Kolda, Sédhiou, Ziguinchor · Casamance
N7: Tambacounda, Kédougou · El sudeste
""")
T("SN", *MAT, "placa", BMAT, "Dos letras dicen la región. En las viejas van al principio; en las nuevas, a la derecha.", codigos("DK=Dakar|TH=Thiès|DB=Diourbel|FK=Fatick|KL=Kaolack|KA=Kaffrine|LG=Louga|SL=Saint-Louis|MT=Matam|TC=Tambacounda|KE=Kédougou|KD=Kolda|SE=Sédhiou|ZG=Ziguinchor"))
T("NA", *TEL, "tel", BTEL, "La tercera cifra dice la zona.", """
061: Khomas · Windhoek
062: Otjozondjupa, Omaheke, Khomas · Okahandja y Gobabis
063: Karas, Hardap · El sur
064: Erongo · Swakopmund y Walvis Bay
065: Oshana, Omusati, Ohangwena, Oshikoto, Kunene · El norte
066: Kavango, Caprivi · El nordeste
067: Otjozondjupa, Oshikoto, Kunene · Tsumeb, Otjiwarongo y Outjo
""")
T("NA", *CAR, "via", BCAR, "Las B están asfaltadas; las C son medio y medio, y las D, de grava.", """
B1: Karas, Hardap, Khomas, Otjozondjupa, Oshikoto, Ohangwena, Oshana · De sur a norte
B2: Otjozondjupa, Erongo · A Swakopmund
B3: Karas · A Sudáfrica por Karasburg
B4: Karas · A Lüderitz
B6: Khomas, Omaheke · A Botsuana
B8: Otjozondjupa, Kavango, Caprivi · La franja de Caprivi
C14: Hardap, Khomas, Erongo · El desierto del Namib
C34: Erongo, Kunene · La costa de los Esqueletos
C40: Kunene · Damaraland
C46: Oshana, Omusati
""")
T("BW", *CAR, "via", BCAR, "Las A son las principales. Hay muy pocas.", """
A1: Kgatleng, Central, Sur · Lobatse, Gaborone y Francistown
A2: Sur, Kgalagadi, Ghanzi · La del Kalahari
A3: Central, Noroeste, Ghanzi · Francistown, Maun y Ghanzi
A33: Central, Noroeste · Nata a Kasane, con elefantes
A35: Noroeste · Junto al Okavango
""")
T("MG", *CAR, "via", BCAR, "Son las RN. Hay pocas y salen de Antananarivo.", """
RN 2: Antananarivo, Toamasina · Hacia la costa este
RN 4: Antananarivo, Betsiboka, Boeny · Hacia Mahajanga
RN 5: Toamasina · La costa al norte de Toamasina
RN 5a: Sava, Diana · La vainilla
RN 6: Boeny, Sofia, Diana · Hacia Antsiranana
RN 1: Antananarivo · Hacia el oeste
RN 7: Antananarivo, Amoron'i Mania, Haute Matsiatra, Ihorombe · La del sur, hasta Toliara
RN 12: Vatovavy-Fitovinany, Atsimo-Atsinanana · La costa sudeste
RN 13: Ihorombe, Androy, Anosy · El sur seco
RN 25: Haute Matsiatra, Vatovavy-Fitovinany · Por Ranomafana
RN 34: Antananarivo, Menabe · Hacia Morondava
""")
T("UG", *TEL, "tel", BTEL, "Los fijos llevan delante el de la zona.", """
041: Central · Kampala
046: Central · Masaka y Mityana
043: Oriental · Jinja
045: Oriental · Mbale y Soroti
047: Norte · Gulu, Lira y Arua
048: Occidental · Mbarara y Fort Portal
""")
T("KE", *CAR, "via", BCAR, "Las A son las principales. Muchas señales llevan todavía los números viejos.", """
A1: Migori, Kisii, Homa Bay, Kisumu, Vihiga, Kakamega, Trans Nzoia, Pokot Occidental, Turkana · Todo el oeste
A2: Kajiado, Nairobi, Kiambu, Murang'a, Kirinyaga, Nyeri, Laikipia, Isiolo, Marsabit · Hacia Etiopía
A3: Kiambu, Machakos, Kitui, Garissa, Tana River · Hacia Somalia
A104: Kajiado, Nairobi, Kiambu, Nakuru, Uasin Gishu, Bungoma, Busia, Baringo · De Tanzania a Uganda
A109: Mombasa, Kwale, Taita Taveta, Makueni, Machakos, Nairobi · Mombasa a Nairobi
""")
T("GH", *MAT, "placa", BMAT, "Las primeras letras son la región.", codigos("GR=Greater Accra|GW=Greater Accra|AS=Ashanti|WR=Región Occidental|CR=Región Central|ER=Región Oriental|BA=Bono, Bono East, Ahafo|VR=Volta, Oti|NR=El Norte, Savannah, North East|UE=Upper East|UW=Upper West"))
T("KH", *CAR, "via", BCAR, "Salen de Phnom Penh. Las de dos y tres cifras empiezan por la de la principal de la que cuelgan.", """
1: Kandal, Prey Veng, Svay Rieng · Hacia Vietnam
2: Kandal, Takéo · Hacia el sur
3: Kandal, Takéo, Kompot, Kompung Speu · A Kampot
4: Kompung Speu, Koh Kong, Sihanoukville · Al mar
5: Kompung Chinang, Pursat, Battambang, Banteay Mean Chey · Al sur del lago
6: Kompung Thom, Siem Riep, Banteay Mean Chey, Kompung Cham · Al norte del lago
7: Kompung Cham, Kratié, Stung Treng · El Mekong
""")
T("LA", *CAR, "via", BCAR, "La 13 cruza todo el país; las demás van a una frontera.", """
13: Champasak, Savannakhet, Khammouan, Bolikhamxai, Vientián, Luang Prabang, Oudomxay, Louang Namtha, Salavan · De punta a punta
1: Phongsali, Louang Namtha, Oudomxay, Houaphan, Xiangkhoang, Luang Prabang · El norte
3: Louang Namtha, Bokeo · Hacia Tailandia
4: Sainyabuli, Luang Prabang
6: Houaphan · Xam Neua
7: Xiangkhoang · La llanura de las Jarras
8: Bolikhamxai, Khammouan · Por el karst a Vietnam
9: Savannakhet
12: Khammouan · Thakhek
16: Champasak, Sekong
18: Attapeu, Champasak
20: Champasak, Salavan · La meseta de Bolaven
""")
T("IN", *CAR, "via", BCAR, "Las NH pares van de norte a sur y suben de este a oeste. Las impares van de este a oeste y suben de norte a sur.", """
NH 2: Assam, Nāgāland, Manipur, Mizoram · El nordeste
NH 1: Jammu and Kashmīr, Ladākh · Srinagar a Leh
NH 3: Punjab, Himāchal Pradesh, Ladākh · Manali a Leh
NH 16: Bengal Occidental, Odisha, Andhra Pradesh, Tamil Nādu · La costa este
NH 19: Uttar Pradesh, Bihār, Jhārkhand, Bengal Occidental · Agra a Calcuta
NH 27: Gujarāt, Rājasthān, Madhya Pradesh, Uttar Pradesh, Bihār, Bengal Occidental, Assam · De Porbandar a Assam
NH 44: Jammu and Kashmīr, Punjab, Haryāna, Delhi, Uttar Pradesh, Madhya Pradesh, Mahārāshtra, Telangāna, Andhra Pradesh, Karnātaka, Tamil Nādu · De Srinagar a Kanyakumari
NH 48: Delhi, Haryāna, Rājasthān, Gujarāt, Mahārāshtra, Karnātaka, Tamil Nādu · Delhi, Bombay y Chennai
NH 62: Punjab, Rājasthān · El borde del Thar
NH 66: Mahārāshtra, Goa, Karnātaka, Kerala, Tamil Nādu · La costa oeste
NH 85: Kerala, Tamil Nādu · Kochi a Thondi, por Munnar y Madurai
""")
T("AU", *CAR, "via", BCAR, "Las letras y los números cambian de un estado a otro, pero estas se reconocen.", """
1: Western Australia, Northern Territory, Queensland, New South Wales, Victoria, Australia del Sur, Tasmania · Da la vuelta a todo el país
87: Australia del Sur, Northern Territory · La Stuart: Port Augusta a Darwin
94: Western Australia · De Perth a Norseman
95: Western Australia · La del interior, a Port Hedland
A2: Queensland · El interior de Queensland
A39: New South Wales, Victoria, Queensland · La Newell
A32: New South Wales, Australia del Sur · A Broken Hill
A20: New South Wales, Victoria, Australia del Sur · La Sturt, junto al Murray
A8: Victoria, Australia del Sur · Melbourne a Adelaida
M31: New South Wales, Victoria · La Hume: Sídney a Melbourne
A15: New South Wales, Queensland · La New England
A55: Queensland
""")
T("IL", *CAR, "via", BCAR, "Las de dos cifras suben de sur a norte. La 90 recorre todo el este, y la 40, el Néguev.", """
2x: Meridional · 25: Dimona
3x: Jerusalén, Meridional, Central · 35 y 38: de Hebrón a Bet Shemesh
4: Meridional, Central, Tel Aviv, Haifa, Norte · La costa
40: Meridional, Central · El desierto del Néguev
5x: Central, Tel Aviv · 55 y 57: Kfar Saba y Netanya
6x: Central, Haifa, Norte · 65: Wadi Ara y Afula
7x: Haifa, Norte · 77 y 79: Tiberíades y Nazaret
8x: Norte · 85 y 89: la Alta Galilea
90: Meridional, Jerusalén, Norte · Eilat, el mar Muerto y el Jordán
9x: Norte · 98 y 99: el Golán
""")
