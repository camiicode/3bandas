# Arquitectura de 3 Bandas

Documento corto para entender cómo está armada la app antes de cambiarla.

## Idea general

- Es **una sola página** (`src/pages/index.astro`), publicada como archivos
  estáticos.
- **No hay servidor ni base de datos.** Todo se calcula en el navegador.
- El estado del usuario se guarda en `localStorage` con la clave `tresbandas`
  (posición de las bolas, bola jugadora, nivel, paño, ajustes, posiciones
  guardadas y orientación de la mesa).
- La interfaz está en español. Los módulos de lógica están en `src/lib/`.

## Flujo de datos

```text
index.astro (HTML + botones + canvas + diálogos)
      │
      ▼
   app.js  ──► state.js (st = datos guardados, vm = datos de la vista)
      │  ├──► engine.js   física: sim(), aimAt(), offsetOf()
      │  ├──► solver.js   búsqueda por etapas: search(), robust(), quick()
      │  ├──► table.js    dibujo en canvas, giro y arrastre: draw(), place()
      │  ├──► layout.js   medidas móvil/escritorio y mesa girada
      │  ├──► photo.js    foto: homografía, detectar bolas, exportar
      │  ├──► shortcuts.js atajos de teclado y rueda
      │  ├──► history.js  deshacer / rehacer posiciones
      │  ├──► share.js    enlace con la posición (#p=...)
      │  └──► shotlog.js  historial de jugadas de la sesión
      ▼
   table.js dibuja mesa, recorrido, taco, bandas numeradas y bolas
```

## Módulos

- **`state.js`**: constantes de la mesa (`W`, `H`, `R`, `RAIL`), estado guardado
  `st`, estado de la vista `vm` y utilidades (`ids`, `pos`, `esSalida`).
  `st` se carga al inicio y `save()` lo escribe en `localStorage`.
- **`engine.js`**: simulación física pura. `sim(pos, shot, trace, rest)`
  devuelve si la carambola vale, qué bola toca primero, bandas y choques.
  `P` y `CLOTH` controlan rodadura, rebotes y efecto.
- **`solver.js`**: busca carambolas probando ángulos, efecto, altura y fuerza.
  Usa un generador para avanzar por etapas y no congelar la pantalla. Calcula
  el acierto por simulación con errores normales (`robust`) y la siguiente
  carambola (`after`).
- **`layout.js`**: funciones puras de composición. `layout()` reparte móvil o
  escritorio (panel lateral fijo si hay ≥ 1024 × 560); `fitTable()` y
  `chooseRotation()` calculan la escala y si conviene girar la mesa 90°.
- **`table.js`**: dueño del canvas. Dibuja mesa, diamantes, trayectorias, taco,
  números de banda y bolas. Convierte coordenadas de mesa a píxeles (`XY`) y de
  puntero a mesa (`pt`) para que el arrastre funcione también girado.
- **`photo.js`**: todo lo de importar una foto. Resuelve la homografía que lleva
  la foto a la mesa, busca píxeles por color (HSV) dentro de las cuatro
  esquinas, agrupa píxeles en manchas y elige la más redonda. `fitBalls()`
  coloca las bolas dentro de la mesa sin superponerse. `warpImage()` genera la
  vista superior para exportar.
- **`app.js`**: conecta todo. Crea las jugadas, pinta indicadores y consejos,
  anima la jugada, gestiona «Variar», ajustes, posiciones, foto, atajos,
  historial y enlace compartido. Busca elementos del HTML con `$('id')`.
- **`shortcuts.js`, `history.js`, `share.js`, `shotlog.js`**: lógica pura de
  escritorio, deshacer/rehacer, enlaces y lista de jugadas.

## Cómo se calcula una jugada

1. `app.js` toma la posición actual (`pos()`) y lanza `solver.search()`.
2. El buscador simula muchas combinaciones y se queda con las mejores.
3. Al elegir una jugada, `app.js` guarda la jugada actual en `vm.cur`, traza el
   recorrido con `engine.sim(..., true, true)` y actualiza indicadores y consejos.
4. `table.js` dibuja la jugada; «Ver jugada» anima los fotogramas guardados.
5. «Variar» cambia ángulo y fuerza y vuelve a simular en vivo.

## Foto

- El usuario elige una imagen; se dibuja en un canvas de trabajo (máximo 900 px
  de lado) y no sale del dispositivo.
- Marca las 4 esquinas del paño (lejana izquierda, lejana derecha, cercana
  derecha, cercana izquierda). Pueden quedar fuera de la foto si la mesa sale
  cortada; por eso el lienzo tiene margen lateral.
- `detectBalls()` clasifica píxeles por color, agrupa componentes conexas,
  descarta manchas pequeñas o alargadas y devuelve la posición en metros.
- El usuario puede arrastrar las marcas antes de aplicar la posición.

## PWA y sin conexión

- `public/manifest.webmanifest` define nombre, colores e iconos (192 y 512).
- `public/sw.js` guarda la interfaz, fuentes e iconos en la caché
  `tresbandas-v1`. La navegación intenta primero la red y cae a la caché; los
  recursos se sirven desde la caché y se guardan al vuelo.
- `app.js` registra el service worker al cargar la ventana.

## Pruebas y compilación

- `npm test` usa `node --test` y descubre `tests/*.test.js`.
- La lógica pura (motor, buscador, layout, foto, atajos, historial, enlaces,
  historial de jugadas) se prueba sin navegador.
- `tests/photo.test.js` decodifica las 3 fotos de ejemplo de `src/assets/` con
  `jpeg-js` (solo dependencia de desarrollo).
- `npm run build` compila la página a `dist/`; el CI de GitHub ejecuta ambas
  cosas en cada Pull Request.
- La publicación en Cloudflare Pages la maneja la persona dueña del proyecto;
  el comando es `npm run build` y la salida es `dist/`.
