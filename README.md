# 3 Bandas

Aplicativo web para fanáticos del billar a tres bandas que quieren aprender a jugar mejor este deporte.

Calcula carambolas a tres bandas sobre una mesa de match (1,42 × 2,84 m), estima el acierto de cada jugada según tu nivel y te da indicadores para apuntar: ataque, cantidad de bola, fuerza, efecto, altura y el diamante de la banda.

## Cómo funciona

- **Mesa:** arrastra cualquier bola con el dedo o el ratón para cambiar la posición.
- **Foto:** en «Posición» puedes elegir una foto de la mesa, marcar las 4 esquinas del paño y detectar las bolas por color. Todo ocurre en el navegador. También puedes exportar la mesa corregida con las bolas marcadas como imagen PNG.
- **Buscador:** simula la física de las bolas (rodadura, efecto, bandas, choque) y busca las mejores carambolas. Funciona por etapas para no congelar la pantalla.
- **Ayudas:** indica el ataque, la cantidad de bola, la fuerza, el diamante de la banda y consejos de la jugada.
- **Comparar:** muestra varias jugadas a la vez en la mesa.
- **Ver jugada:** anima el recorrido de las bolas.
- **Variar:** ajusta la jugada recomendada con dos controles deslizantes.
- **Ajustes:** nivel del jugador, "pensar en la siguiente carambola" y tipo de paño.
- **Escritorio:** atajos de teclado (← →, Espacio, C, V, Enter, Escape), rueda del ratón para ajustar la fuerza, clic derecho para volver a la jugada recomendada y botón «Girar» para poner la mesa en horizontal.
- **Deshacer:** vuelve a una posición anterior o rehace el cambio con los botones de «Posición» o con Ctrl+Z / Ctrl+Y.
- **Compartir:** genera un enlace con la posición actual (`#p=...`) para enviarlo por WhatsApp, correo o donde quieras.
- **Historial:** en «Posición» ves las últimas jugadas analizadas en la sesión y puedes volver a cualquiera.
- **Guardar:** las posiciones y los ajustes se guardan en el navegador (`localStorage`). No hay servidor ni base de datos.
- **Sin conexión:** la app es instalable (PWA). Después de la primera visita puedes abrirla sin internet desde el móvil o el escritorio.

## Desarrollo

Requiere Node.js 18 o superior.

```bash
npm install
npm run dev       # servidor de desarrollo en http://localhost:4321
npm run build     # compila el sitio a dist/
npm run preview   # sirve la compilación
npm test          # pruebas unitarias con node --test
```

## Cómo aportar (familia y agentes)

Cualquier miembro de la familia puede aportar una mejora con su propia cuenta de GitHub, sin saber programar:

- **Con un agente de IA:** conecta tu cuenta de GitHub y pídele que lea `AGENTS.md` y `CONTRIBUTING.md`. El agente crea la rama, escribe la prueba, ejecuta `npm test` y `npm run build`, y abre un Pull Request hacia `dev`.
- **Si solo tienes una idea:** abre un Issue con la plantilla «Mejora» y cuéntalo en tus palabras.
- **Revisión:** el CI de GitHub ejecuta pruebas y compilación en cada Pull Request. Otra persona de la familia revisa, aprueba y mezcla. Nadie hace push directo a `master`.
- El repositorio es público: puedes trabajar en un **fork** de tu cuenta y abrir el Pull Request hacia `camiicode/3bandas`.

Más detalles en `CONTRIBUTING.md`.

## Reglas y documentación

El proyecto sigue las reglas de [camiicode/camiicoderules](https://github.com/camiicode/camiicoderules).

- `AGENTS.md`: guía para agentes de IA (inicio rápido, mapa, reglas y verificación).
- `CONTRIBUTING.md`: cómo aportar desde la familia y desde un agente; ramas, commits y Pull Requests.
- `docs/ARQUITECTURA.md`: cómo se conectan los módulos, la foto y la PWA.
- `docs/RECETAS-MEJORAS.md`: recetas paso a paso para mejoras comunes.
- `ROADMAP.md`: milestones y siguientes mejoras.
- `CHANGELOG.md`: cambios por versión.

## Estructura

```text
public/
  favicon.svg
  manifest.webmanifest  manifiesto de la PWA
  sw.js             service worker (caché sin conexión)
  icons/            iconos 192 y 512
  fonts/            fuentes Barlow (woff2)
src/
  pages/index.astro  página única (HTML)
  styles/style.css   estilos
  lib/
    engine.js        motor físico de bolas y bandas
    solver.js        buscador de carambolas y estimación de acierto
    state.js         constantes, estado guardado y estado de la vista
    layout.js        reglas de composición adaptable (móvil y escritorio)
    shortcuts.js     atajos de teclado y rueda del ratón
    history.js       historial de posiciones (deshacer y rehacer)
    share.js         enlace para compartir una posición
    shotlog.js       historial de jugadas de la sesión
    photo.js         homografía de la foto y detección de bolas por color
    table.js         dibujo de la mesa en canvas y arrastre de bolas
    app.js           controles, paneles, animación y ajustes
tests/
  layout.test.js     pruebas de las reglas de composición
  shortcuts.test.js  pruebas de atajos de teclado y rueda
  history.test.js    pruebas del historial de posiciones
  share.test.js      pruebas de compartir posición con enlace
  shotlog.test.js    pruebas del historial de jugadas
  pwa.test.js        pruebas del manifiesto y el service worker
  ui.test.js         pruebas de estilos y accesibilidad de la interfaz
  photo.test.js      pruebas de homografía y detección de bolas (3 fotos de ejemplo)
```

Construido con [Astro](https://astro.build). El resultado es un sitio estático.

## Publicación

El sitio se publica en **https://3bandas.camiicode.dev** con Cloudflare Pages.

- Comando de compilación`:` `npm run build`
- Directorio de salida`:` `dist`
- Rama`:` `master`
