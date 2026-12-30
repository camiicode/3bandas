# AGENTS.md

Guía para agentes de IA que trabajen en este repositorio. Cualquier agente que
lea `AGENTS.md` debe poder entender el proyecto, hacer una mejora pequeña y
abrir un Pull Request sin adivinar. El proyecto sigue las reglas de
[camiicode/camiicoderules](https://github.com/camiicode/camiicoderules).

## Qué es este proyecto

3 Bandas es una app web familiar para aprender y practicar billar a tres bandas.
Calcula carambolas sobre una mesa de match (1,42 × 2,84 m), estima el acierto de
cada jugada y da indicadores para apuntar.

- El proyecto original lo creó un tío de la familia en un solo archivo HTML.
- Ahora está separado en módulos ES dentro de Astro y es más fácil de mejorar.
- Es de una sola página, sin servidor, sin cuentas y sin base de datos.
- Todo se guarda en el navegador (`localStorage`, clave `tresbandas`).
- La interfaz está en español y se publica como sitio estático en Cloudflare Pages.

## Inicio rápido

Requisitos: Node.js 18 o superior y npm. No hay variables de entorno ni secretos.

```bash
npm install
npm test          # pruebas con node --test (rápidas, sin red)
npm run build     # compila el sitio a dist/
npm run dev       # servidor local en http://localhost:4321
npm run preview   # sirve dist/
```

Si el puerto 4321 está ocupado por otro servidor de Astro, usa
`npm run preview -- --port 4322`.

## Mapa del proyecto

| Archivo | Responsabilidad |
| --- | --- |
| `src/pages/index.astro` | HTML de la página única: cabecera, paneles, diálogos y canvas. |
| `src/styles/style.css` | Todos los estilos (móvil, escritorio `html.desk`, foto, diálogos). |
| `src/lib/engine.js` | Física pura de bolas y bandas (`sim`, `aimAt`, `offsetOf`). |
| `src/lib/solver.js` | Búsqueda de carambolas por etapas y cálculo del acierto. |
| `src/lib/state.js` | Constantes, estado guardado (`st`) y estado de la vista (`vm`). |
| `src/lib/table.js` | Dibujo de la mesa en canvas, giro 90° y arrastre de bolas. |
| `src/lib/app.js` | Controles, paneles, animación, ajustes y coordinación general. |
| `src/lib/layout.js` | Reglas puras de composición móvil/escritorio y giro de mesa. |
| `src/lib/photo.js` | Homografía, detección de bolas por color y exportar foto. |
| `src/lib/shortcuts.js` | Atajos de teclado y rueda del ratón. |
| `src/lib/history.js` | Historial de posiciones para deshacer y rehacer. |
| `src/lib/share.js` | Codificar/decodificar posición en el hash de la URL. |
| `src/lib/shotlog.js` | Historial de jugadas de la sesión. |
| `public/manifest.webmanifest`, `public/sw.js` | PWA instalable y caché sin conexión. |
| `public/icons/`, `public/fonts/` | Iconos e fuentes locales. |
| `tests/*.test.js` | Pruebas unitarias con `node --test` (una por módulo). |
| `docs/ARQUITECTURA.md` | Cómo se conectan los módulos y el flujo de datos. |
| `docs/RECETAS-MEJORAS.md` | Recetas paso a paso para mejoras comunes. |

Los módulos de `src/lib/` no usan frameworks de interfaz. `layout.js`, `photo.js`,
`shortcuts.js`, `history.js`, `share.js` y `shotlog.js` son puros (sin DOM) y se
pueden probar en Node.

## Cómo hacer un cambio

1. Lee este archivo, `ROADMAP.md`, `CHANGELOG.md` y `CONTRIBUTING.md`.
2. Revisa el estado real del repo con `git status` y `git log --oneline -5`.
3. Identifica el milestone en `ROADMAP.md` (número exacto `MILESTONE-X.Y.Z` o
   `HOTFIX-X.Y.Z`) o agrega uno nuevo respetando la numeración.
4. Crea una rama desde `dev` (o desde la rama de un PR anterior aún abierto si
   vas a apilarte sobre él):
   `git checkout -b milestone-X.Y.Z-slug origin/dev`.
5. TDD obligatorio: escribe primero la prueba en `tests/` y mira que falle.
6. Implementa lo mínimo para que pase. Consulta `docs/RECETAS-MEJORAS.md`.
7. Ejecuta `npm test` y `npm run build`. Luego revisa el cambio en el navegador si
   es visual y reporta lo que no pudiste verificar.
8. Actualiza `CHANGELOG.md`, `ROADMAP.md` y `README.md` si cambia el uso.
9. Haz commits atómicos con Conventional Commits en español:
   `test(photo): ...`, `feat(ui): ...`, `fix(solver): ...`, `docs: ...`.
10. Abre un Pull Request hacia `dev` con la plantilla. No hagas merge ni push a
    `master`; la aprobación y mezcla son humanas.

### PRs apilados

Si un PR anterior todavía no se ha fusionado, puedes crear la rama nueva a partir
de la rama de ese PR y abrir el Pull Request hacia ella. Cuando el PR anterior se
fusione, GitHub reorienta el nuevo hacia `dev`. Si un PR se fusionó en su rama
base y no en `dev`, abre un Pull Request de integración de la rama final hacia
`dev` para no dejar cambios fuera.

## Reglas que no se rompen

- No hagas push directo a `master` ni fusiones PRs sin autorización humana.
- No agregues backend, cuentas, base de datos, analítica ni rutas extra.
- No agregues dependencias sin necesidad. El proyecto usa Astro y Node;
  `jpeg-js` es solo de desarrollo para decodificar fotos en las pruebas.
- No inventes nombres de milestone. Usa `MILESTONE-X.Y.Z` y `HOTFIX-X.Y.Z`.
- No modifiques una prueba para ocultar un fallo ni borres código sin comprobar
  quién lo usa.
- No toques archivos fuera del alcance pedido. El archivo original
  `TresBandas (1).html` no está en el repo y no se toca.
- No ejecutes operaciones destructivas (reescribir historia, borrar datos o
  ramas ajenas, `npm audit fix --force`) sin pedir autorización.
- No pegues secretos ni tokens en el código, en commits ni en issues.
- La interfaz y los textos nuevos van en español, cortos y claros.
- Si un cambio afecta a `public/sw.js`, sube la versión de `CACHE` para que los
  navegadores descarguen los recursos nuevos.

## Verificación y reporte

- Ejecuta la prueba más pequeña que cubra el cambio; antes del PR, `npm test` y
  `npm run build` completos.
- Para cambios visuales, si no abres el navegador, dilo claramente en el PR.
- No declares que algo funciona si no lo viste funcionar.
- En el PR indica: qué cambia, cómo se probó, qué no se probó y riesgos.

## Límites y seguridad

- La app no tiene servicios externos, claves ni datos personales.
- Las fotos se procesan solo en el navegador; no se suben a ningún servidor.
- Los enlaces para compartir posición guardan las bolas en el hash `#p=...`.
- Cualquier persona de la familia puede aportar desde su cuenta de GitHub
  haciendo un fork y abriendo un Pull Request; el CI revisa pruebas y build.
