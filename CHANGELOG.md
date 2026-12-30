# CHANGELOG.md

Todos los cambios importantes de este proyecto se anotan aquí.
Formato basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/).
Las versiones siguen `MILESTONE-X.Y.Z` y `HOTFIX-X.Y.Z`.

## [Unreleased]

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
