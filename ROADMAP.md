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

## En curso

### MILESTONE-1.1.0 — Vista adaptable para escritorio

- En pantallas anchas (≥ 1024 × 560) la mesa ocupa la izquierda y las jugadas y
  ayudas pasan a un panel lateral fijo a la derecha.
- Los diálogos se centran en escritorio.
- En móvil todo queda igual: hoja inferior y mesa a pantalla completa.
- Reglas de composición en `src/lib/layout.js` con pruebas unitarias.

## Siguiente

### MILESTONE-1.2.0 — Importar foto para ubicar las bolas

- Cargar una foto de la mesa desde el dispositivo (sin servidor).
- Marcar las cuatro esquinas de la mesa como referencia.
- Detectar las bolas por color y permitir ajuste manual.
- Guardar la posición resultante en `localStorage`, como las demás posiciones.
