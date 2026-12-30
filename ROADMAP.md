# ROADMAP.md

Hoja de ruta de 3 Bandas. Los nombres siguen las reglas de
[camiicode/camiicoderules](https://github.com/camiicode/camiicoderules):
`MILESTONE-X.Y.Z` y `HOTFIX-X.Y.Z`. No se usan sufijos alfabéticos.

## Hecho

### MILESTONE-1.0.0 — Migración a Astro y publicación

- Código separado en módulos ES: `engine`, `solver`, `state`, `table`, `app`.
- Fuentes Barlow locales en `public/fonts/`.
- Publicación en Cloudflare Pages en `https://3bandas.camiicode.dev`.
- Cerrado en el commit `97ab4e3`.

### MILESTONE-1.0.1 — Reglas de proyecto y documentación

- `AGENTS.md`, `ROADMAP.md`, `CHANGELOG.md`, `CONTRIBUTING.md`.
- Plantillas de Pull Request e Issue.
- Ramas `master` y `dev`. Pruebas con `node --test`.

### MILESTONE-1.1.0 — Vista adaptable para escritorio

- En pantallas anchas (≥ 1024 × 560) la mesa ocupa la izquierda y las jugadas y
  ayudas pasan a un panel lateral fijo a la derecha.
- Los diálogos se centran en escritorio.
- En móvil todo queda igual: hoja inferior y mesa a pantalla completa.
- Reglas de composición en `src/lib/layout.js` con pruebas unitarias.
- Cerrado con el Pull Request #1.

### MILESTONE-1.2.0 — Importar foto para ubicar las bolas

- Cargar una foto de la mesa desde el dispositivo (sin servidor).
- Marcar las cuatro esquinas de la mesa como referencia, también fuera de la
  foto si la mesa sale cortada.
- Corregir la perspectiva con una homografía y detectar las bolas por color.
- Permitir ajustar a mano las esquinas y las bolas antes de confirmar.
- Guardar la posición resultante en `localStorage`, como las demás posiciones.
- Pruebas con tres fotos de ejemplo en `src/assets/` y con una imagen sintética.
- Pull Request #2.

### MILESTONE-1.3.0 — Herramientas de escritorio

- Atajos de teclado: ← y → cambian de jugada, Espacio reproduce, C compara,
  V varía, Enter confirma y Escape cierra.
- La rueda del ratón sobre la mesa ajusta la fuerza de la jugada.
- El clic derecho vuelve a la jugada recomendada.
- Mandos y textos más grandes en escritorio.
- Reglas de atajos en `src/lib/shortcuts.js` con pruebas unitarias.
- Pull Request #3.

### MILESTONE-1.4.0 — Deshacer y rehacer posiciones

- Historial de posiciones de bolas (hasta 30 cambios).
- Botones «Deshacer» y «Rehacer» en el diálogo «Posición».
- Atajos Ctrl+Z, Ctrl+Shift+Z y Ctrl+Y.
- Cubre arrastrar bolas, presets, posiciones guardadas y la foto importada.
- Historial en `src/lib/history.js` con pruebas unitarias.
- Pull Request #4.

### MILESTONE-1.5.0 — Compartir posición con un enlace

- Botón «Compartir posición» en el diálogo «Posición».
- La posición y la bola jugadora viajan en el hash de la URL (`#p=...`).
- Usa la hoja de compartir del dispositivo o copia el enlace al portapapeles.
- Al abrir un enlace compartido, carga la posición y limpia el hash.
- Codificación y validación en `src/lib/share.js` con pruebas unitarias.
- Pull Request #5.

### MILESTONE-1.6.0 — Exportar la foto procesada

- Enderezar la foto importada a la vista superior de la mesa.
- Dibujar las bolas detectadas o ajustadas sobre la mesa corregida.
- Descargar el resultado como imagen PNG desde el diálogo de foto.
- `tableToPhoto` y `warpImage` en `src/lib/photo.js` con pruebas unitarias.
- Pull Request #6.

### MILESTONE-1.7.0 — Funcionar sin conexión (PWA)

- Manifiesto web con nombre, colores e iconos 192 y 512.
- Service worker que guarda la interfaz y los recursos la primera vez que se
  abren; después la app funciona sin conexión.
- Registro del service worker y enlaces de instalación en la página.
- Pruebas de configuración de la PWA en `tests/pwa.test.js`.
- Pull Request #7.

### MILESTONE-1.8.0 — Historial de jugadas

- Registra automáticamente hasta 20 posiciones analizadas en la sesión, sin
  repetir la misma posición.
- Diálogo «Historial de jugadas» desde «Posición»; tocar una entrada restaura
  la posición y la bola jugadora.
- Lógica en `src/lib/shotlog.js` con pruebas unitarias.
- Pull Request #8.

### MILESTONE-1.9.0 — Mesa en horizontal (escritorio)

- En escritorio la mesa se gira 90° automáticamente si así cabe más grande.
- Botón «Girar» en la cabecera para alternar vertical u horizontal; se recuerda
  la elección en `localStorage`.
- El dibujo, las bandas, los números y el arrastre de bolas funcionan girados.
- `fitTable` con opción de giro y `chooseRotation` en `src/lib/layout.js` con
  pruebas unitarias.
- Pull Request #9.

### MILESTONE-1.10.0 — Mejora de UI/UX

- Tokens de diseño (radio y sombra), transiciones suaves y realce al pasar el
  ratón solo en dispositivos con puntero fino.
- Acciones principales destacadas en oro (detectar, usar posición, ver jugada)
  y botones destructivos diferenciados.
- Diálogos con sombra, borde y fondo desenfocado; títulos de sección más claros.
- Mensajes dinámicos con `aria-live="polite"` para lectores de pantalla.
- Respeta `prefers-reduced-motion` y ajusta la cabecera en pantallas estrechas.
- Pruebas de estilos y accesibilidad en `tests/ui.test.js`.
- Pull Request #10. Integración en `dev` con el Pull Request #11.

## En curso

### HOTFIX-1.10.1 — Overlay de escritorio

- En escritorio el fondo oscuro de la hoja móvil ya no se muestra al pulsar
  «Ver jugada» ni al cambiar de jugada; el panel lateral sigue visible y la mesa
  responde siempre.
- `sheetVisibility()` en `src/lib/layout.js` con pruebas unitarias y regla CSS
  defensiva para `html.desk #shade`.
- Caché del service worker actualizada a `tresbandas-v2`.

### MILESTONE-1.11.0 — Repositorio listo para agentes y familia

- `AGENTS.md` completo: propósito, inicio rápido, mapa de módulos, flujo de
  trabajo, PRs apilados, reglas y verificación.
- `docs/ARQUITECTURA.md` y `docs/RECETAS-MEJORAS.md` en español.
- `CONTRIBUTING.md` con pasos para familiares sin programar y para agentes.
- CI de GitHub Actions que ejecuta `npm test` y `npm run build` en cada PR.
- Plantillas de PR e Issue más claras para aportes familiares.
- Pruebas de documentación y CI en `tests/repo.test.js`.
