# Recetas de mejoras

Guía práctica para cambios comunes. En todos los casos: crea una rama nueva,
escribe primero la prueba en `tests/`, mira que falle, implementa, ejecuta
`npm test` y `npm run build`, actualiza `CHANGELOG.md` y abre un Pull Request
hacia `dev`.

## 1. Cambiar o agregar consejos en «Ayudas»

- Los textos están en `tips()` dentro de `src/lib/app.js`.
- Cada consejo es `T.push(['Título', 'Texto.'])`.
- Usa frases cortas en español y explica el «por qué».
- Si solo cambias texto, revisa que el panel no se desborde mirando la app en el
  móvil o el escritorio.

## 2. Ajustar el comportamiento de la mesa o la física

- Física: constantes `CLOTH` y `P` en `src/lib/engine.js`.
- Medidas de mesa y bolas: `W`, `H`, `R` en `src/lib/engine.js`.
- Diámetro de bola usada en dibujo y foto: se calcula con `R`.
- Cambia valores de a poco y ejecuta `npm test`; las pruebas de `photo.test.js`
  usan `R` y `W`. Si cambias medidas de mesa, revisa `tests/layout.test.js` y
  `tests/photo.test.js`.
- Prueba en la app que las carambolas y el arrastre sigan teniendo sentido.

## 3. Agregar un ajuste nuevo (ejemplo: velocidad o tema)

1. Agrega el valor por defecto en `st` en `src/lib/state.js`.
2. Agrega los botones en el diálogo `#dSet` de `src/pages/index.astro` con
   `data-v="..."` dentro de un `.seg`.
3. En `src/lib/app.js` registra el grupo con `seg('sNuevo', 'clave')` y muestra
   el selector dentro del diálogo. `seg()` guarda en `st` y marca `dirty` para
   volver a buscar jugadas al cerrar los ajustes.
4. Usa el valor en `solver.js`, `engine.js` o `app.js` según corresponda.
5. Si la lógica es pura, ponla en un módulo de `src/lib/` y prueba en `tests/`.

## 4. Agregar una posición guardada o un preset

- Presets actuales: `INI` en `src/lib/state.js` y botones «Salida», «Al azar» y
  «Reflejar» en el diálogo `#dPos`.
- Para un preset fijo, agrega la constante y un botón en `#dPos`; conéctalo en
  `app.js` usando `setB(...)` para que quede en el historial de deshacer.
- Para posiciones del usuario no hace falta tocar código: «Posición» ya tiene
  «Guardar la posición actual».

## 5. Crear un módulo puro nuevo

1. Crea `src/lib/nombre.js` sin tocar `document` ni `window`.
2. Exporta funciones pequeñas y comentadas en español.
3. Crea `tests/nombre.test.js` con `node:test` y `node:assert/strict`.
4. Impórtalo desde `src/lib/app.js` o `src/pages/index.astro` según se use.
5. Si son atajos, añade el caso en `src/lib/shortcuts.js` y su prueba.

## 6. Cambiar la interfaz o estilos

- Todos los estilos están en `src/styles/style.css`.
- Móvil es el diseño base; `html.desk` aplica en pantallas ≥ 1024 × 560.
- Usa las variables de color existentes (`--bg`, `--panel`, `--ink`, `--gold`,
  `--chalk`, `--line`, `--ok`).
- Mantén los botones con `min-height` cómodo para el dedo (44 px o más), foco
  visible y textos en español.
- Respeta `prefers-reduced-motion` y no quites `aria-live` de los mensajes.
- `tests/ui.test.js` revisa que sigan existiendo los tokens y estilos base.

## 7. Mejorar la detección de bolas desde una foto

- Reglas de color: función `ballMask()` en `src/lib/photo.js`.
- Filtros de forma y tamaño: `findBall()` en el mismo archivo.
- Si agregas una foto de ejemplo: cópiala a `src/assets/` y añádela a `PHOTOS`
  en `tests/photo.test.js` con las 4 esquinas del paño y los centros a mano.
- Las pruebas comparan el centro detectado con el centro marcado a mano (con
  tolerancia); no aflojes la tolerancia para tapar un fallo.
- La interfaz de la foto está en `app.js` (busca `/* ---------- importar foto`).

## 8. Cambiar la app instalable (PWA)

- Manifiesto: `public/manifest.webmanifest`. Iconos: `public/icons/`.
- Caché: `public/sw.js`. Si cambias recursos de la lista `SHELL`, sube la
  versión de `CACHE` (por ejemplo `tresbandas-v2`).
- `tests/pwa.test.js` comprueba manifiesto, iconos y ciclo del service worker.

## 9. Cambiar la mesa en horizontal o la composición

- Reglas puras: `src/lib/layout.js` (`layout`, `fitTable`, `chooseRotation`).
- Dibujo y puntero girados: `src/lib/table.js` (`XY`, `pt`).
- Pruebas: `tests/layout.test.js`.

## 10. Antes de abrir el Pull Request

- [ ] `npm test` pasa.
- [ ] `npm run build` pasa.
- [ ] Si cambió algo visual, lo miraste en móvil o escritorio, o lo dices en el PR.
- [ ] `CHANGELOG.md` tiene la entrada del milestone.
- [ ] `ROADMAP.md` tiene el milestone en curso o hecho.
- [ ] El PR va hacia `dev` y explica qué no se probó.
