# Arregla los nombres de las regiones de public/mapas/XX.json: tildes, idiomas mezclados y «Municipio de…» que sobran.
#   python3 dev/nombres.py   (se puede repetir: lo ya cambiado se deja igual)
# Los demás guiones siguen encontrando la región por el nombre de antes: ver `antes(pais)`.
import json, os, re, glob
M = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "mapas")
def d(s): return dict(x.strip().split("=") for x in s.split(";") if x.strip())
CAMBIOS = {
 "BR": d("Amapa=Amapá;Para=Pará;Maranhao=Maranhão;Ceara=Ceará;Paraiba=Paraíba;Piaui=Piauí;Rondonia=Rondônia;Goias=Goiás;Espirito Santo=Espírito Santo;Sao Paulo=São Paulo;Parana=Paraná"),
 "CO": d("Bogota Capital=Bogotá"), "ES": d("Coruna=A Coruña"), "BO": d("Del Beni=Beni"), "PT": d("Viana Do Castelo=Viana do Castelo"), "IT": d("Forli'-Cesena=Forlì-Cesena"), "US": d("Columbia=Washington D. C."),
 "MX": d("Coahuila de Zaragoza=Coahuila;Distrito Federal=Ciudad de México;Mexico=Estado de México;Michoacan de Ocampo=Michoacán;Nuevo Leon=Nuevo León;Queretaro de Arteaga=Querétaro;San Luis Potosi=San Luis Potosí;Veracruz de Ignacio de la Llave=Veracruz;Yucatan=Yucatán"),
 "HN": d("Bay Islands=Islas de la Bahía"), "NI": d("Atlántico Norte=Costa Caribe Norte;Autónoma de la Costa Caribe Sur=Costa Caribe Sur"), "DO": d("Nacional=Distrito Nacional;La Estrelleta=Elías Piña"), "CL": d("Metropolitana de Santiago=Santiago"),
 "AU": d("New South Wales=Nueva Gales del Sur;Western Australia=Australia Occidental;Northern Territory=Territorio del Norte;Australian Capital Territory=Canberra;Other Territories=Otros territorios"),
 "NZ": d("West Coast=Costa Oeste;Manawatu-Wanganui=Manawatū-Whanganui"),
 "ID": d("West Nusa Tenggara=Nusa Tenggara Occidental;East Nusa Tenggara=Nusa Tenggara Oriental;Central Java=Java Central;Central Kalimantan=Kalimantan Central;Central Sulawesi=Sulawesi Central;Southeast Sulawesi=Sulawesi Suroriental;Bangka-Belitung Islands=Bangka-Belitung;Riau Islands=Islas Riau;Special Region of Yogyakarta=Yogyakarta;Jakarta Special Capital=Yakarta"),
 "MY": d("Malaca=Malaca"), "KH": d("Ratanak Kirí=Ratanakiri;Mondol Kirí=Mondulkiri;Kompung Cham=Kampong Cham;Kompot=Kampot;Preah Wijía=Preah Vihear;Pailín=Pailin;Kompung Chinang=Kampong Chhnang;Kompung Thom=Kampong Thom;Kompung Speu=Kampong Speu;Koh Kong=Koh Kong"),
 "NP": d("Rukum_E=Rukum Este;Rukum_W=Rukum Oeste;Synagja=Syangja;Dadeidhura=Dadeldhura;Baijura=Bajura"),
 "PK": d("F.C.T.=Islamabad;Punyab=Punjab"), "KZ": d("Kazajistán Meridional=Turquestán;Alma Ata=Almaty (ciudad);Nur-Sultán=Astaná;Karagandá=Karagandá"), "KG": d("Biskek=Bishkek"),
 "MN": d("Hovsgel=Khövsgöl;Govisumber=Govisümber;Ulaanbaatar=Ulán Bator"), "JO": d("Balqa'=Balqa;Zarká=Zarqa;Gerasa=Jerash"), "IL": d("Meridional=Sur;Central=Centro"), "LB": d("Líbano-Sur=Sur;Líbano-Norte=Norte"),
 "OM": d("Al Batinah Norte=Batinah Norte;Al Batinah Sur=Batinah Sur;Oriental=Sharqiyah Sur;Norte del Ash Sharqiyah=Sharqiyah Norte;Muscat=Mascate;Interior=Dakhiliyah;Central=Wusta"),
 "MA": d("Prefecture of Tangier - Assilah=Tánger;Laayoune=El Aaiún;Tetouan=Tetuán;Al Hoceima=Alhucemas;Province de Kenitra إقليم القنيطرة=Kenitra;Agadir Ida-Outanane=Agadir;Oued Ed-Dahab=Dajla"),
 "EG": d("Gobernación de Red Sea=Mar Rojo;Gobernación de New Valley=Valle Nuevo;Gobernación de Alexandria=Alejandría;Gobernación de Cairo=El Cairo;Gobernación de Aswan=Asuán;Gobernación de Faiyum=Fayún;Gobernación de Giza=Guiza;Gobernación de Sinai del Norte=Sinaí del Norte;Gobernación de Sinai del Sur=Sinaí del Sur;Minya Governate=Minya;Luxor Governate=Luxor;Gobernación de Al Sharqia=Sharqia"),
 "DZ": d("Saiida=Saida;Satif=Sétif;Bejaia=Béjaïa;Alger=Argel;Boumerdes=Boumerdès;Medea=Médéa;Bechar=Béchar;Ghardaia=Ghardaïa;Tebessa=Tébessa"),
 "NG": d("Abuja Federal Capital Territory=Abuja;Niger=Níger"), "GH": d("Western North=Occidental Norte;Bono East=Bono Este;North East=Noreste;Región Occidental=Occidental;Región Oriental=Oriental;El Norte=Norte;Región Central=Central;Upper West=Alto Occidental;Upper East=Alto Oriental;Greater Accra=Gran Acra"),
 "TZ": d("Dar es-Salam=Dar es Salaam;Zanzibar Central/South=Zanzíbar Sur;Zanzibar North=Zanzíbar Norte;Zanzibar Urban/West=Zanzíbar (ciudad);Pemba South=Pemba Sur;Pemba North=Pemba Norte"),
 "GB": d("Oeste de Gales y los Valles=Oeste de Gales;Yorkshire y Humber=Yorkshire;Highlands e islas=Highlands"),
 "GR": d("Anatolikis Makedonias kai Thr*=Macedonia Oriental y Tracia;Kentrikis Makedonias=Macedonia Central;Dytikis Makedonias=Macedonia Occidental;Ipeiroy=Epiro;Thessalias=Tesalia;Stereas Elladas=Grecia Central;Ionion Nison=Islas Jónicas;Dytikis Elladas=Grecia Occidental;Peloponnisoy=Peloponeso;Attikis=Ática;Voreioy Aigaioy=Egeo Septentrional;Notioy Aigaioy=Egeo Meridional;Kritis=Creta;Agion Oros=Monte Athos"),
 "HR": d("City of Zagreb=Zagreb (ciudad)"), "BG": d("Sofia City=Sofia (ciudad)"), "BA": d("Bania Luka=Banja Luka"), "SI": d("Osrednjeslovenska=Liubliana (centro);Jugovzhodna Slovenija=Sureste"),
 "RO": d("Arges=Argeș;Bacau=Bacău;Bistrita-Nasaud=Bistrița-Năsăud;Botosani=Botoșani;Braila=Brăila;Brasov=Brașov;Buzau=Buzău;Calarasi=Călărași;Caras-Severin=Caraș-Severin;Constanta=Constanța;Dambovita=Dâmbovița;Galati=Galați;Ialomita=Ialomița;Iasi=Iași;Maramures=Maramureș;Mehedinti=Mehedinți;Bucuresti=Bucarest;Mures=Mureș;Neamt=Neamț;Salaj=Sălaj;Timis=Timiș;Valcea=Vâlcea"),
 "MD": d("Cimislia=Cimișlia;Stefan Voda=Ștefan Vodă;Causeni=Căușeni;Hincesti=Hîncești;Chisinau=Chișinău;Straseni=Strășeni;Dubasari=Dubăsari;Calarasi=Călărași;Falesti=Fălești;Balti=Bălți;Telenesti=Telenești;SIngerei=Sîngerei;RIscani=Rîșcani;Soldanesti=Șoldănești;Floresti=Florești;Edinet=Edineț;Donduseni=Dondușeni;Ocnita=Ocnița"),
 "UA": d("Autonomous Republic of Crimea=Crimea;Óblast de Kyiv=Kiev (región);Kyiv=Kiev (ciudad);Óblast de Kharkiv=Járkov;Óblast de Lviv=Leópolis;Óblast de Odessa=Odesa;Óblast de Kherson=Jersón"),
 "RU": d("Distrito autónomo de Khanty-Mansiysk=Khanty-Mansi;North Ossetia–Alania=Osetia del Norte;Leningrad oblast=Leningrado;República de Sakha=Yakutia (Sajá);Óblast autónomo de Jewish=Óblast Autónomo Hebreo;Ingushetia=Ingusetia;Khakassia=Jakasia;Tatarstan=Tartaristán;Buryatia=Buriatia;Chechnya=Chechenia;Chuvashia=Chuvasia;Dagestan=Daguestán;Bashkortostan=Baskortostán;Adygea=Adiguesia;Kalmykia=Kalmukia;Karachay-Cherkessia=Karacháyevo-Cherkesia;Tuva=Tuvá;Krai de Primorsky=Primorie (Vladivostok);Krai de Zabaykalsky=Zabaikalie (Chita);Óblast de Moscú=Moscú (región);Óblast de Nizhny Novgorod=Nizhni Nóvgorod;Óblast de Novgorod=Nóvgorod;Óblast de Arkhangelsk=Arcángel;Óblast de Volgograd=Volgogrado;Krai de Altai=Krai de Altái;República de Altai=República de Altái;Óblast de Sakhalin=Sajalín;Óblast de Yaroslavl=Yaroslavl;Krai de Khabarovsk=Jabárovsk;Óblast de Chelyabinsk=Cheliábinsk;Óblast de Sverdlovsk=Sverdlovsk (Ekaterimburgo);Distrito autónomo de Yamalo-Nenets=Yamalia-Nenetsia;Distrito autónomo de Nenets=Nenetsia;Distrito autónomo de Chukotka=Chukotka;Óblast de Kemerovo=Kémerovo;Krai de Krasnoyarsk=Krasnoyarsk;Óblast de Astrakhan=Astracán;Óblast de Vladimir=Vladímir;Óblast de Novosibirsk=Novosibirsk"),
 "CN": d("Guangxi Zhuang Autonomous=Guangxi;Ningxia Ningxia Hui Autonomous=Ningxia;Xinjiang Uyghur Autonomous=Xinjiang;Macau Special Administrative=Macao"), "KR": d("Jeju-do=Jeju"),
 "IR": d("Chaharmahal and Bakhtiari=Chahar Mahal y Bajtiarí;Kohgiluyeh and Boyer-Ahmad=Kohkiluyeh y Buyer Ahmad;Sistan and Baluchestan=Sistán y Baluchistán;Razavi Khorasan=Jorasán Razaví;Khorasan del Norte=Jorasán del Norte;Khorasan del Sur=Jorasán del Sur;Tehran=Teherán"),
 "IN": d("Mahārāshtra=Maharashtra;Nāgāland=Nagaland;Tamil Nādu=Tamil Nadu;Chhattīsgarh=Chhattisgarh;Gujarāt=Gujarat;Bihār=Bihar;Ladākh=Ladakh;Rājasthān=Rajasthan;Telangāna=Telangana;Arunāchal Pradesh=Arunachal Pradesh;Meghālaya=Meghalaya;Jhārkhand=Jharkhand;Karnātaka=Karnataka;Uttarākhand=Uttarakhand;Dādra and Nagar Haveli and Damān and Diu=Dadra, Daman y Diu;Chandīgarh=Chandigarh;Andaman and Nicobar Islands=Andamán y Nicobar;Himāchal Pradesh=Himachal Pradesh;Jammu and Kashmīr=Jammu y Cachemira;Haryāna=Haryana"),
 "FI": d("Karelia del Sur=Carelia del Sur"), "MM": d("Yangon (East)=Yangon Este;Yangon (North)=Yangon Norte;Yangon (South)=Yangon Sur;Yangon (West)=Yangon Oeste;Det Khi Na=Naipyidó sur;Oke Ta Ra=Naipyidó norte"),
 "PH": d("City of Isabela=Isabela (Basilan);Compostela Valley=Davao de Oro;Cotabato City=Cotabato (ciudad);Dinagat Islands=Islas Dinagat;Eastern Samar=Samar Oriental;Northern Samar=Samar del Norte;Southern Leyte=Leyte del Sur;NCR, City of Manila, First=Manila;NCR, Second=Metro Manila este;NCR, Third=Metro Manila norte;NCR, Fourth=Metro Manila sur"),
 "TW": d("Matsu Islands=Islas Matsu;New Taipei=Nuevo Taipéi;Taipei=Taipéi"), "VI": d("Southcentral=Centro sur;Northcentral=Centro norte;Southwest=Suroeste;Northwest=Noroeste"),
 "GL": d("Northeast Greenland National Park=Parque del Noreste"), "MT": d("Żebbuġ Gozo=Żebbuġ (Gozo);Rabat Gozo=Victoria (Gozo);Rabat Malta=Rabat;Saint Paul's Bay=San Pawl il-Baħar;Saint Julian's=San Ġiljan"),
 "ZA": d("Cabo Septentrional=Cabo del Norte;Noroeste=Noroeste"), "PL": d("Santa Cruz=Santa Cruz (Kielce);Lebus=Lubusz"), "BE": d("Bruselas-Capital=Bruselas"), "IS": d("Reikiavik=Reikiavik"), "CY": d("Paphos=Pafos;Limassol=Limasol;Larnaca=Lárnaca;Famagusta=Famagusta;Kyrenia=Kirenia"),
 "MK": d("Pólog=Polog"), "MG": d("Diana=Diana (Antsiranana);Sava=Sava"), "NA": d("Karas=ǁKaras;Caprivi=Zambezi"), "PE": {}, "BT": d("Timbu=Timbu;Geylegphug=Sarpang"),
}
# Lo que sobra delante o detrás, si al quitarlo no quedan dos regiones iguales
SOBRA = [r"[\u0600-\u06ff\u2d30-\u2d7f].*$", r"^(Province|Pr[ée]fecture) (de |d'|of )", r"^(Municipio|Gobernación|Óblast|Krai|República) de ", r" län$", r"^District Autonome D[e']\s*", r" \(PART\)$"]
def limpia(pais, l):
    fijo, sal = CAMBIOS.get(pais, {}), []
    for n in l:
        v = fijo.get(n, n)
        if v == n:
            for s in SOBRA: v = re.sub(s, "", v).strip()
        if pais == "SE" and v != n: v = {"Skåne": "Escania", "Stockholms": "Estocolmo", "Jönköpings": "Jönköping"}.get(v, re.sub(r"s$", "", v))
        sal.append(v or n)
    return [n if v != n and sal.count(v) > 1 and n not in fijo else v for n, v in zip(l, sal)]
def antes(pais):
    """nombre nuevo → nombre de antes, para buscar por cualquiera de los dos"""
    p = os.path.join(os.path.dirname(os.path.abspath(__file__)), "nombres-antes.json")
    return json.load(open(p)).get(pais, {}) if os.path.exists(p) else {}
if __name__ == "__main__":
    p = os.path.join(os.path.dirname(os.path.abspath(__file__)), "nombres-antes.json"); viejos = json.load(open(p)) if os.path.exists(p) else {}
    n = 0
    for f in sorted(glob.glob(M + "/??.json")):
        k = f[-7:-5]; j = json.load(open(f)); l = [r[0] for r in j["r"]]; v = limpia(k, l)
        for x in set(CAMBIOS.get(k, {})) - set(l) - set(viejos.get(k, {}).values()): print("   no está", k, x)
        if v == l: continue
        for r, a, b in zip(j["r"], l, v):
            if a != b: r[0] = b; viejos.setdefault(k, {})[b] = a; n += 1
        json.dump(j, open(f, "w"), ensure_ascii=False, separators=(",", ":"))
    json.dump(viejos, open(p, "w"), ensure_ascii=False, indent=0); print(n, "nombres cambiados en", len(viejos), "países")
