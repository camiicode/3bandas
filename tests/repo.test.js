/* Pruebas de la documentación para agentes, familias y del CI. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const read = path => readFileSync(fileURLToPath(new URL(`../${path}`, import.meta.url)), 'utf8');

test('AGENTS.md permite a un agente nuevo empezar sin preguntar lo básico', () => {
  const a = read('AGENTS.md');
  for (const heading of [
    '## Qué es este proyecto',
    '## Inicio rápido',
    '## Mapa del proyecto',
    '## Cómo hacer un cambio',
    '## Reglas que no se rompen',
    '## Verificación y reporte'
  ]) assert.ok(a.includes(heading), `Falta la sección "${heading}" en AGENTS.md`);
  assert.match(a, /npm install/);
  assert.match(a, /npm test/);
  assert.match(a, /npm run build/);
  assert.match(a, /docs\/ARQUITECTURA\.md/);
  assert.match(a, /docs\/RECETAS-MEJORAS\.md/);
  assert.match(a, /no hagas merge|no mezcles/i);
});

test('CONTRIBUTING.md explica el flujo para familia y para agentes', () => {
  const c = read('CONTRIBUTING.md');
  assert.match(c, /familia/i);
  assert.match(c, /fork/i);
  assert.match(c, /agente/i);
  assert.match(c, /dev/);
  assert.match(c, /Pull Request/i);
});

test('README enlaza la guía de contribución, arquitectura y recetas', () => {
  const r = read('README.md');
  assert.match(r, /CONTRIBUTING\.md/);
  assert.match(r, /docs\/ARQUITECTURA\.md/);
  assert.match(r, /docs\/RECETAS-MEJORAS\.md/);
  assert.match(r, /AGENTS\.md/);
});

test('la arquitectura y las recetas describen las piezas reales del proyecto', () => {
  const a = read('docs/ARQUITECTURA.md');
  for (const m of ['engine', 'solver', 'state', 'table', 'app', 'layout', 'photo', 'localStorage', 'service worker']) {
    assert.match(a, new RegExp(m, 'i'), `ARQUITECTURA.md debe mencionar ${m}`);
  }
  const r = read('docs/RECETAS-MEJORAS.md');
  for (const m of ['Consejos', 'Ajustes', 'prueba', 'Pull Request']) {
    assert.match(r, new RegExp(m, 'i'), `RECETAS-MEJORAS.md debe mencionar ${m}`);
  }
});

test('el CI ejecuta pruebas y compilación en cada Pull Request hacia dev', () => {
  const y = read('.github/workflows/ci.yml');
  assert.match(y, /pull_request/);
  assert.match(y, /dev/);
  assert.match(y, /npm ci/);
  assert.match(y, /npm test/);
  assert.match(y, /npm run build/);
});

test('las plantillas piden lo mínimo para revisar un cambio familiar', () => {
  const p = read('.github/pull_request_template.md');
  assert.match(p, /dev/);
  assert.match(p, /npm test/);
  const f = read('.github/ISSUE_TEMPLATE/feature_request.md');
  assert.match(f, /palabras|familia/i);
});
