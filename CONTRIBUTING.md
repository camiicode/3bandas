# CONTRIBUTING.md

Guía para contribuir a 3 Bandas. El proyecto sigue las reglas de
[camiicode/camiicoderules](https://github.com/camiicode/camiicoderules).

## Para la familia: aportar sin ser programador/a

El repositorio es público: puedes usar tu propia cuenta de GitHub sin pedir
permiso para probar cambios. La forma más fácil es trabajar con un agente de IA.

1. Crea una cuenta gratis en [GitHub](https://github.com) si aún no tienes.
2. Conecta tu cuenta de GitHub a tu agente de IA y dile que trabaje en el
   repositorio `camiicode/3bandas`. Si prefieres no tocar el repo original, pide
   que haga un **fork** a tu cuenta.
3. Pide la mejora en tus palabras. Ejemplos: «quiero que el consejo de fuerza
   diga también los metros», «agrega una posición guardada de salida», «cambia
   los colores para que se lean mejor en el móvil». Si puedes, adjunta una foto
   o un ejemplo de cómo se ve ahora.
4. Pide al agente que siga `AGENTS.md`: rama nueva, prueba primero, `npm test`,
   `npm run build` y Pull Request hacia `dev`.
5. Revisa el Pull Request en GitHub. Mira la pestaña **Checks** (debe estar en
   verde) y, si puedes, abre el preview del PR en el móvil y en el escritorio.
6. Espera a que otra persona de la familia apruebe y mezcle el Pull Request. No
   hace falta que tú hagas merge ni que toques `master`.

No compartas contraseñas ni tokens de GitHub con nadie. Si un agente pide
permisos, usa solo los del repositorio y revisa lo que va a hacer.

### Si solo quieres proponer una idea

Abre un **Issue** con la plantilla «Mejora» y cuéntalo en tus palabras. No hace
falta saber programar ni escribir código.

## Para agentes de IA y personas que programan

Lee `AGENTS.md` antes de tocar código. Ahí están el mapa del proyecto, las
recetas y las reglas. En resumen:

### Ramas

- `master`: versión estable publicada. No se hace push directo.
- `dev`: integración. Aquí llegan los Pull Requests aprobados.
- Trabajo nuevo: `milestone-X.Y.Z-slug` desde `dev`.
- Correcciones: `hotfix-X.Y.Z-slug` desde `dev`.
- Si un PR anterior sigue abierto: crea tu rama desde la rama de ese PR y abre
  tu Pull Request hacia ella. Al fusionarse, GitHub lo reorienta a `dev`.

Ejemplo: `milestone-1.12.0-nuevos-consejos`.

### Flujo

1. Busca o crea el milestone en `ROADMAP.md` con su número exacto.
2. Crea la rama desde `dev` (o desde la rama anterior si vas apilado).
3. Escribe la prueba primero y comprueba que falla.
4. Implementa lo mínimo para que pase.
5. Ejecuta `npm test` y `npm run build`.
6. Haz commits atómicos con Conventional Commits en español.
7. Abre un Pull Request hacia `dev` con la plantilla.
8. Espera la aprobación humana. No mezcles sin autorización.
9. Si el PR anterior se fusionó en su rama base y no en `dev`, abre un PR de
   integración de la rama final hacia `dev`.

El CI de GitHub (`.github/workflows/ci.yml`) ejecuta `npm test` y
`npm run build` en cada Pull Request hacia `dev` o `master`.

### Commits

Formato: `tipo(alcance): descripción breve en español`.

Tipos: `feat`, `fix`, `test`, `docs`, `refactor`, `chore`.

Ejemplos:

- `test(layout): add adaptive layout rules tests`
- `feat(layout): add desktop sidebar layout`
- `docs: add project rules and roadmap`

### Pruebas

- Usa `node --test`. Sin dependencias nuevas sin justificar.
- Cubre casos normales, límites y errores.
- No modifiques una prueba para ocultar un fallo.
- Para fotos, `src/assets/` tiene tres ejemplos y `jpeg-js` es solo de desarrollo.

### Estilo

- Módulos ES, sin frameworks de interfaz.
- La interfaz se escribe en español, con frases cortas.
- No agregues servidor, base de datos ni dependencias innecesarias.
- Revisa `docs/ARQUITECTURA.md` y `docs/RECETAS-MEJORAS.md` antes de inventar
  una estructura nueva.
