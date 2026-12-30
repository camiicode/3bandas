# CONTRIBUTING.md

Guía para contribuir a 3 Bandas. Sigue las reglas de
[camiicode/camiicoderules](https://github.com/camiicode/camiicoderules).

## Ramas

- `master`: versión estable publicada. No se hace push directo.
- `dev`: integración. Aquí llegan los Pull Requests aprobados.
- Trabajo nuevo: `milestone-X.Y.Z-slug` desde `dev`.
- Correcciones: `hotfix-X.Y.Z-slug` desde `dev`.

Ejemplo: `milestone-1.1.0-desktop-layout`.

## Flujo

1. Busca o crea el milestone en `ROADMAP.md` con su número exacto.
2. Crea la rama desde `dev`.
3. Escribe la prueba primero y comprueba que falla.
4. Implementa lo mínimo para que pase.
5. Ejecuta `npm test` y `npm run build`.
6. Haz commits atómicos con Conventional Commits.
7. Abre un Pull Request hacia `dev` con la plantilla.
8. Espera la aprobación humana. No mezcles sin autorización.

## Commits

Formato: `tipo(alcance): descripción breve en español`.

Tipos: `feat`, `fix`, `test`, `docs`, `refactor`, `chore`.

Ejemplos:

- `test(layout): add adaptive layout rules tests`
- `feat(layout): add desktop sidebar layout`
- `docs: add project rules and roadmap`

## Pruebas

- Usa `node --test`. Sin dependencias nuevas.
- Cubre casos normales, límites y errores.
- No modifiques una prueba para ocultar un fallo.

## Estilo

- Módulos ES, sin frameworks de interfaz.
- La interfaz se escribe en español, con frases cortas.
- No agregues servidor, base de datos ni dependencias innecesarias.
