# AGENTS.md

Guía para agentes de IA que trabajen en este repositorio. Sigue las reglas de
[camiicode/camiicoderules](https://github.com/camiicode/camiicoderules).

## Antes de tocar código

1. Lee este archivo, `ROADMAP.md`, `CONTRIBUTING.md` y `CHANGELOG.md`.
2. Revisa la estructura y las dependencias reales. No supongas.
3. Identifica el milestone o hotfix en `ROADMAP.md` y usa su número exacto.

## Reglas de trabajo

- Ramas: `master` (estable) y `dev` (integración). No hagas push directo a `master`.
- Crea una rama por milestone o hotfix: `milestone-X.Y.Z-slug` o `hotfix-X.Y.Z-slug`.
- Abre un Pull Request hacia `dev`. Requiere aprobación humana antes de mezclar.
- TDD obligatorio: escribe primero la prueba, mira que falle, implementa y mira que pase.
- Commits atómicos con Conventional Commits (`feat`, `fix`, `test`, `docs`, `refactor`, `chore`).
- No inventes nombres de milestone. Usa solo `MILESTONE-X.Y.Z` y `HOTFIX-X.Y.Z`.
- No agregues dependencias sin necesidad. El proyecto usa solo Astro y Node.
  `jpeg-js` es solo de desarrollo, para decodificar las fotos en las pruebas.
- No borres código sin comprobar sus dependencias. No sobrescribas cambios humanos.
- No toques archivos fuera del alcance pedido.
- Pide autorización antes de operaciones destructivas (borrar datos, reescribir historia, etc.).

## Principios

- Separación de responsabilidades: física (`engine`), búsqueda (`solver`), estado
  (`state`), mesa (`table`), interfaz (`app`), composición (`layout`) y foto (`photo`).
- Funciones puras y pequeñas cuando sea posible. `layout.js` no depende del DOM.
- Seguridad y accesibilidad: sin HTML dinámico con datos externos, controles con
  etiqueta y foco visible.
- Sin servidor ni base de datos. Todo funciona en el navegador.

## Alcance y comportamiento

- La app es de una sola página. No agregues backend, cuentas, analítica ni rutas extra.
- La interfaz está en español. Textos cortos y claros.
- El archivo original `TresBandas (1).html` (fuera del repo) no se toca.

## Comandos

```bash
npm install
npm run dev       # servidor local en http://localhost:4321
npm run build     # compila a dist/
npm run preview   # sirve dist/
npm test          # pruebas con node --test
```

## Verificación

- Ejecuta la prueba más pequeña que cubra el cambio.
- Para un cambio visual, indica que no lo miraste si no lo hiciste.
- No declares un resultado que no viste.
