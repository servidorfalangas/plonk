# Plonk Tarjetas

App personal para el móvil con la que aprender las pistas de cada país de GeoGuessr: repaso espaciado,
práctica por tipo de pista o por país y preguntas en ubicaciones reales de Street View.

Las pistas son de [Plonk It](https://www.plonkit.net) (licencia CC BY-NC-SA 4.0) y no están en este
repositorio: la app las lee al usarla. Las panorámicas son de Google Street View.

## Cómo está hecha

- `public/`: la app entera (HTML, CSS y JavaScript sin compilar) y `sw.js`, que la hace instalable y la abre sin conexión.
- `netlify/functions/`: caché compartida de países y resolución de enlaces de Google Maps.
- `dev/`: servidor de mentira y pruebas en tamaño móvil. No se publica.

El progreso se guarda en el móvil (`localStorage`, clave `plonk_state_v1`); en Ajustes se puede exportar e importar.

## Probarla en local

```
node dev/servidor.mjs          # http://localhost:8888, con países y pistas inventados
node dev/pruebas.mjs capturas  # pruebas en Android e iPhone simulados; necesita Playwright
```

## Al cambiar algo de `public/`

Sube el número de versión en los tres sitios: `?v=` en `index.html`, y `VERSION` y `?v=` en `sw.js`
(las pruebas avisan si no cuadran). La versión nueva se ve la segunda vez que se abre la app.

## Qué se pregunta (desde la v14)
Solo se pregunta algo que no se sepa de antemano:
- **«¿Qué país es?»** usa solo el bloque «Identifying…» de cada guía. Las pistas de una región, los sitios concretos y los mapas o infografías (`graf`) no entran. En «Ubicación aleatoria» sí vale cualquier lugar.
- **Un país:** «¿En qué parte de Japón estás?» en su mapa (Street View de las pistas regionales; la foto suele llevar un mapita con la solución, así que solo sale al enseñar la pista y al responder). La primera vez que sale una pista, se enseña antes de preguntarla (`S.learned`) y «¿Esto es Japón?» con la mitad de fotos de países parecidos.
- **Dos países:** cuál de los dos. **Tres o más:** solo entre los elegidos.
- `public/mapas/` se hace con `dev/mapas.mjs` (geoBoundaries, CC BY 4.0).

## Aspecto (v15)
Colores de carretera: gris asfalto, blanco de pintura y un solo amarillo para la acción principal; el resto del color lo ponen las fotos. Letra: Overpass (OFL). Banderas: flag-icons (MIT). `mapas/mundo.json` se hace con `dev/mundo.mjs` (Natural Earth). A partir de 900 px de ancho, el menú va arriba y las guías a dos columnas.

## Puntos y niveles (v37)
Puntos: `5000 · e^(−10 · km / 14916,862)`, la fórmula de GeoGuessr (en un país, con la diagonal de ese país). Niveles (`dificultad` en `metas.js`): 1, lo más común de cada tipo en cada país; 2, lo menos común; 3, lo raro o de una región. Van por separado salvo que se marque «Incluir los anteriores».

## El mismo progreso en varios aparatos (v38)
Ajustes → PC y móvil. `public/sincro.js` combina a tres bandas (lo de aquí, lo del otro y lo último en común) y `netlify/functions/progreso.mjs` lo guarda en Netlify Blobs. Cada persona tiene una clave de 128 bits que solo está en sus aparatos; se pasa con un código de seis caracteres que dura diez minutos y se gasta al usarlo.

## De dónde salen los sitios (v35)
Si se pregunta por una pista, el sitio es uno donde **se ve**; si no, vale cualquiera. Todo en `public/sitios.js` y `public/vias.js`.
- **Los ejemplos exactos de la guía.** El primero es el de la foto que se enseña, así que solo sale si no hay otra cosa.
- **La misma carretera, más adelante** (`vias.js`): se sigue la vía del ejemplo en teselas de OpenFreeMap y se mira en el mismo ángulo. Comprobado mirando calles: con líneas y coche de Google funciona siempre. Con postes, guardarraíles y bolardos falla mucho, así que solo salen los de la lista `OJO`, mirados uno a uno. Con casas, paisaje y carteles no funciona y no se usa.
- **Tus mapas** (`metas.js`): los mapas de GeoGuessr hechos con Learnable Meta, con la explicación, la foto y el autor de cada pista. `dev/metas.py` los junta en un archivo (`plonk-mapas.json.gz`) que se carga una vez en Ajustes. Van delante de la guía en su tipo y en su país. **Ese archivo no se sube aquí**: textos, fotos y sitios son de los autores de cada mapa.
- **Un pueblo cualquiera** (`public/mapas/pueblos`, con `dev/pueblos.py`): partidas, «Ubicación aleatoria» y «En la calle».

Los que ya han salido se guardan en el móvil (`plonk_vistos_v1`) y no se repiten hasta gastarlos. El orden y las distancias de `PASOS` no se pueden cambiar sin rehacer `OJO`: sus letras son puestos de esa lista.

El mapa donde se marca (`mapa.js`) se dibuja con MapLibre GL (BSD) y teselas de OpenFreeMap (© OpenMapTiles, datos de OpenStreetMap). Sin WebGL cae en las de OpenStreetMap.

## Cursos

`public/curso.js`. `haceCurso` ordena las pistas por lo que ayudan (tipo, cuántos mapas las traen, cuántos sitios), une las repetidas (`esLoMismo`) y manda a «Sus regiones» las que son de una zona aunque vengan en un mapa del país entero (`esDeZona` por el texto, `juntos` por las coordenadas). Cada lección empieza por lo que peor te sabes de las anteriores; cada pocas hay una prueba sin ayuda (`colaPrueba`). Todo pasa al repaso: `|p` pregunta el país y `|z` la región, en su mapa. Al fallar en el mapa, `conCualTeLias` mira si donde has marcado se ve otra parecida: la compara (`contrasteHTML`), lo apunta en `S.lios` y las pregunta seguidas. Con mucho atrasado, el repaso va por tandas (`TANDA`).

## Diario

`public/diario.js` apunta en el aparato cada respuesta, ficha, aviso y error (`plonk_diario_v1`, 5.000 líneas como mucho). No se envía a ningún sitio: en Ajustes, «Guardar mis datos» baja un archivo, que se lee con `node dev/analiza.mjs archivo.json`. No subir esos archivos al repositorio.

## Diferenciar países y el mapita

`public/difer.js`. `clavesDe` elige las pistas de todo el país que lo separan de los otros elegidos (quita las que la guía dice que comparten, `laComparte`) y `colaDif` hace las mismas preguntas de cada uno. `ponMapita` enseña el sitio exacto tras cada respuesta. Los prefijos se contestan con una lista en el móvil (`enLista`) y `pintaFamilia` pinta los que empiezan igual.
