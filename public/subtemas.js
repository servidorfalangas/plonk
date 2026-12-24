"use strict";
/* De qué va cada pista de zona, más fino que por tipos: placas, reflectantes, aisladores, tejados, palmeras…
   Así cada país enseña los temas que de verdad tiene. La primera regla que encaja manda; se mira antes lo que va en negrita. */
const SUBTEMAS = [
  // Estos tres solo salen de tus mapas, que ya dicen de qué van
  ["ciudades", "ciudades", "Ciudades", /(?!)/],
  ["rutas", "rutas", "Carreteras concretas", /(?!)/],
  ["nombres", "carteles", "Ciudades y provincias, por su nombre", /(?!)/],
  ["codigos-zona", "telefono", "Teléfonos en los carteles", /area codes?|phone numbers?|dial(l)?ing codes?|telephone/i],
  ["triciclos", "coche", "Triciclos, taxis y motos", /tuk.?tuks?|rickshaws?|\btrikes?\b|tricycles?|jeepneys?|moto.?taxis?|\btaxis?\b|songthaews?|becaks?|\bbentors?\b|matatus?|\bbajajs?\b/i],
  ["placas", "postes", "Placas y números de los postes", /pole plates?|(top ?most|above the) pole plate|plates? (on|attached|nailed|can be found on)[^.]{0,40}poles?|pole (ids?|codes?|numbers?|markings?|tags?)|(markings?|numbers?|codes?|tags?|labels?|plaques?) (on|painted on|attached to)[^.]{0,30}poles?|pole paint|plate with numbers|paint(ed)? id/i],
  ["reflectantes", "bolardos", "Reflectantes de los postes", /pole reflectors?|reflector pads?|reflectors? on[^.]{0,20}poles?|bands? \W*wrapped around/i],
  ["tirantes", "postes", "Tirantes de los postes", /guy.?wires?|stay wires?|anchor wires?/i],
  ["transformadores", "postes", "Transformadores", /transformers?|electricity (boxes|counters?|met(er|re)s?)/i],
  ["aisladores", "postes", "Aisladores", /insulators?/i],
  ["remates", "postes", "Cabezas de los postes", /pole ?tops?|cross-?bars?|cross-?arms?|top bar|trident/i],
  ["farolas", "postes", "Farolas", /\blamps?\b|lamp ?posts?|street ?lights?/i],
  ["nieve", "naturaleza", "Nieve en la carretera", /snow (poles?|prevention|markers?|fences?)|under snow|infrastructural \W*arrow|snow ?banks?/i],
  ["semaforos", "senales", "Semáforos", /traffic lights?/i],
  ["pegatinas", "senales", "Pegatinas y postes de las señales", /stickers?|sign ?posts?/i],
  ["escudos", "senales", "Números de carretera", /(road|route|highway) (shields?|numbers?|numbering|markers?)|\bshields?\b/i],
  ["kilometros", "senales", "Hitos y kilómetros", /kilomet(er|re)s? ?(markers?|posts?|signs?|stones?|plates?)|mile ?(stones?|posts?|markers?)|\bkm\b/i],
  ["calles", "senales", "Placas con el nombre de la calle", /street (name )?(signs?|plates?)|house numbers?|street names?|postcodes?|postal codes?/i],
  ["guardarrailes", "guardarrailes", "Guardarraíles", /guard ?rails?|crash barriers?/i],
  ["bolardos", "bolardos", "Bolardos", /bollards?|delineators?/i],
  ["matriculas", "matriculas", "Matrículas", /licen[cs]e ?plates?|number ?plates?/i],
  ["tiendas", "arquitectura", "Supermercados y gasolineras", /supermarkets?|gas stations?|petrol stations?|(restaurant|store|food|convenience) chains?|convenience stores?|\bchain (that|of)\b/i],
  ["flores", "naturaleza", "Flores", /\bflowers?\b|fireweed|lupines?|poppies|blossoms?/i],
  ["cultivos", "naturaleza", "Cultivos", /plantations?|sugar ?cane|\brice\b|\btea\b|coffee|soy ?beans?|\bcorn\b|maize|wheat|cotton|vineyards?|\bvines?\b|olives?|bananas?|pineapples?|tobacco|\bcrops?\b|sunflowers?|cassava|orchards?|agricultur|farmland|hop fields?|sorghum|canola|rapeseed|granar(y|ies)|haystacks?|hay bales?|lavender|quinoa|sisal/i],
  ["palmeras", "naturaleza", "Palmeras", /\bpalms?\b/i],
  ["arboles", "naturaleza", "Árboles y plantas", /\btrees?\b|\bpines?\b|birch|eucalyptus|baobabs?|cact(us|i)|bamboo|shrubs?|\bbush(es)?\b|conifers?|poplars?|larch(es)?|cedars?|oaks?|\bspruce|vegetation|plants?\b|forests?|jungle|rainforest|ferns?|agave|heather|butterbur|\bgrass(es)?\b(?! (hills|plains))|\bleaves\b/i],
  ["suelo", "naturaleza", "Color de la tierra", /\bsoil\b|\bsands?y?\b|\bdirt\b|dunes?/i],
  ["basuras", "arquitectura", "Contenedores y papeleras", /\bbins?\b|trash( baskets?)?|garbage|dumpsters?/i],
  ["religion", "arquitectura", "Iglesias, templos y mezquitas", /church(es)?|mosques?|temples?|shrines?|cemeter(y|ies)|minarets?|cathedrals?|chapels?|stupas?|pagodas?|gravestones?|crosses/i],
  ["tejados", "arquitectura", "Tejados", /\broofs?\b|roof ?tiles?|chimneys?/i],
  ["vallas", "arquitectura", "Vallas y muros", /\bfences?\b|\bwalls?\b|\bgates?\b|hedges?/i],
  ["depositos", "arquitectura", "Depósitos y tanques", /\btanks?\b|cisterns?|water towers?/i],
  ["pavimento", "lineas", "Suelo de las calles", /manholes?|cobblestones?|pavements?|paving|paved|sidewalks?|\bkerbs?\b|\bcurbs?\b|red brick|gravel|tiles?\b|asphalt|tarmac|highways?|concrete roads?|brick roads?/i],
  ["casas", "arquitectura", "Casas", /\bhouses?\b|buildings?|architecture|\bhomes?\b|\bhuts?\b|villages?|apartments?|façades?|facades?|bricks?/i],
  ["lineas", "lineas", "Líneas de la carretera", /road ?lines?|road diamonds?|(cent(re|er)|outer|edge|side|middle|dashed) ?lines?|road ?markings?|cycling routes?|bike lanes?/i],
  ["postes", "postes", "Postes", /\bpoles?\b|power ?lines?|pylons?/i],
  ["paradas", "arquitectura", "Paradas de autobús", /bus (stops?|shelters?)|\bbuses\b/i],
  ["idioma", "idioma", "Idiomas y letras", /languages?|alphabet|\bscript\b|cyrillic|word for|diacritics?|spelling|characters|spoken|dialect/i],
  ["banderas", "senales", "Banderas y carteles", /\bflags?\b|propaganda|christian|political|murals?|billboards?|posters?|logos?/i],
  ["senales", "senales", "Señales", /\bsigns?\b|chevrons?|signage/i],
  ["coche", "coche", "Coches y cámaras", /google car|\bcamera\b|\bgen(eration)? ?[1-4]\b|antennas?|snorkel|\bblur|follow car|trekkers?|tripods?|roof ?rack|car meta|smudge|rifts?|coverage|car colou?r|white car|black car|blue car/i],
  ["relieve", "naturaleza", "Montañas y relieve", /mountains?|\bhills?\b|hilly|plains?|\bflat\b|landscape|volcano|karst|terrain|desert|steppe|cliffs?|\brocks?\b|valley|coast|wetland|fjord|glacier|canyon|\bgrass/i],
];
function subtemaDe(textos) {
  const l = textos.map((x) => String(x || "").replace(/\]\([^)]*\)/g, "]")).filter((x) => !/^\s*[-_*]*\s*NOTE/.test(x)), todo = l.join(" ");
  const fuerte = [...todo.matchAll(/\*\*([^*]+)\*\*/g)].map((m) => m[1]).join(" · "), primera = (l[0] || "").replace(/\*\*/g, "");
  // Lo que se dice al principio pesa más: «poles with a flat top in the mountains» va de postes
  for (const donde of [primera, fuerte, todo.replace(/\*\*/g, "")]) {
    let mejor = null, sitio = 1e9;
    SUBTEMAS.forEach(([id, , , re], i) => { const p = donde.search(re); if (p >= 0) { const q = Math.floor(p / 60) * 100 + i; if (q < sitio) { sitio = q; mejor = id; } } });
    if (mejor) return mejor;
  }
  return null;
}
