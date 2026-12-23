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
Inspirado en Plonk It (Poppins, verde azulado, gris piedra, fotos sin marco) sin copiar su logotipo ni sus dibujos. Letra: Poppins (OFL). Banderas: flag-icons (MIT). `mapas/mundo.json` se hace con `dev/mundo.mjs` (Natural Earth). A partir de 900 px de ancho, el menú va arriba y las guías a dos columnas.

## De dónde salen los sitios (v30)
`public/sitios.js`. Las preguntas salen en pueblos y ciudades de todo el país (`public/mapas/pueblos`, con `dev/pueblos.py`), abiertos por coordenadas en el visor de Street View. Los que ya han salido se guardan en el móvil (`plonk_vistos_v1`) y no se repiten hasta gastarlos todos. Los enlaces de la guía se usan solo si no han salido nunca: sobre todo en bolardos, guardarraíles y países con poca calle fotografiada. Las fotos de la guía solo enseñan y explican; no se preguntan, salvo sin conexión.
