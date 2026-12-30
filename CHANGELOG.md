# CHANGELOG.md

Todos los cambios importantes de este proyecto se anotan aquí.
Formato basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/).
Las versiones siguen `MILESTONE-X.Y.Z` y `HOTFIX-X.Y.Z`.

## [Unreleased]

### Fixed — HOTFIX-1.10.1

- En escritorio, el panel lateral ya no deja pegado el fondo oscuro de la hoja
  móvil: el fondo se oculta siempre y la mesa vuelve a responder.
- `sheetVisibility()` en `src/lib/layout.js` con pruebas unitarias.

### Added — MILESTONE-1.11.0

- Repositorio preparado para que cualquier agente de IA y cualquier miembro de
  la familia aporte mejoras: `AGENTS.md` completo, `CONTRIBUTING.md` para
  familiares y agentes, `docs/ARQUITECTURA.md` y `docs/RECETAS-MEJORAS.md`.
- CI de GitHub Actions que ejecuta `npm test` y `npm run build` en cada Pull
  Request hacia `dev` o `master` y en cada push a `dev`.
- Plantillas de PR e Issue actualizadas.

### Added — MILESTONE-1.10.0

- Mejora de UI/UX: tokens de diseño, transiciones, realce al pasar el ratón,
  acciones principales destacadas, diálogos con sombra y fondo desenfocado.
- Accesibilidad: mensajes dinámicos con `aria-live`, movimiento reducido y
  cabecera ajustada en pantallas estrechas.
- Pruebas en `tests/ui.test.js`.

### Added — MILESTONE-1.9.0

- Mesa en horizontal en escritorio: giro automático si cabe más grande, botón
  «Girar» para alternar y preferencia guardada en `localStorage`.
- Arrastre de bolas y ayudas adaptados a la mesa girada.
- Pruebas de composición girada en `tests/layout.test.js`.

### Added — MILESTONE-1.8.0

- Historial de jugadas de la sesión: hasta 20 posiciones analizadas con su
  jugada recomendada y acierto; se abre desde «Posición» y restaura la posición.
- Módulo `src/lib/shotlog.js` con pruebas unitarias.

### Added — MILESTONE-1.7.0

- App instalable y sin conexión (PWA): manifiesto web, iconos 192 y 512 y
  service worker que guarda la interfaz y los recursos tras la primera visita.

### Added — MILESTONE-1.6.0

- Exportar la foto procesada: vista superior de la mesa corregida con las bolas
  marcadas, descargable en PNG desde el diálogo de foto.
- `tableToPhoto` y `warpImage` en `src/lib/photo.js` con pruebas unitarias.

### Added — MILESTONE-1.5.0

- Compartir la posición de las bolas con un enlace: botón en «Posición», hash
  `#p=...` con la posición y la bola jugadora, hoja de compartir o portapapeles.
- Módulo `src/lib/share.js` con pruebas unitarias.

### Added — MILESTONE-1.4.0

- Deshacer y rehacer cambios de posición de las bolas: botones en «Posición»
  y atajos Ctrl+Z, Ctrl+Shift+Z y Ctrl+Y.
- Historial de hasta 30 posiciones en `src/lib/history.js`, con pruebas unitarias.

### Added — MILESTONE-1.3.0

- Atajos de teclado para escritorio: ← y → cambian de jugada, Espacio reproduce,
  C compara, V varía, Enter confirma y Escape cierra.
- Rueda del ratón sobre la mesa para ajustar la fuerza y clic derecho para volver
  a la jugada recomendada.
- Mandos y textos más grandes en el panel lateral de escritorio.
- Módulo `src/lib/shortcuts.js` con pruebas unitarias.

### Added — MILESTONE-1.2.0

- Importar una foto de la mesa para ubicar las bolas: se marcan las cuatro esquinas
  del paño, se corrige la perspectiva con una homografía y se detectan las bolas
  blanca, amarilla y roja por color.
- Ajuste manual de esquinas y bolas antes de confirmar. La posición se guarda en
  `localStorage` como las demás.
- Módulo `src/lib/photo.js` con pruebas unitarias y pruebas con fotos reales
  (`tests/photo.test.js`, `jpeg-js` solo como dependencia de desarrollo).

### Added — MILESTONE-1.1.0

- Reglas de composición adaptable en `src/lib/layout.js` con pruebas unitarias.
- Vista de escritorio: la mesa queda a la izquierda y las jugadas y ayudas en un panel
  lateral fijo a la derecha (pantallas de al menos 1024 × 560).
- Diálogos centrados en escritorio.

## [1.0.1] — MILESTONE-1.0.1 — 2026-12-30

### Added

- Reglas de proyecto en `AGENTS.md`, `ROADMAP.md`, `CHANGELOG.md` y `CONTRIBUTING.md`.
- Plantillas de Pull Request e Issue en `.github/`.
- Script `npm test` con `node --test`.

## [1.0.0] — MILESTONE-1.0.0 — 2026-12-29

### Added

- Proyecto Astro con una sola página y canvas.
- Módulos ES: `engine.js`, `solver.js`, `state.js`, `table.js` y `app.js`.
- Fuentes Barlow locales en `public/fonts/`.
- Configuración de publicación en Cloudflare Pages.

### Changed

- Sustituido el HTML único original por el proyecto Astro.
