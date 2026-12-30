/* Pruebas de acabado visual y accesibilidad de la interfaz. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const css = readFileSync(fileURLToPath(new URL('../src/styles/style.css', import.meta.url)), 'utf8');
const html = readFileSync(fileURLToPath(new URL('../src/pages/index.astro', import.meta.url)), 'utf8');

test('estilos: tokens de diseño, realce al pasar el ratón y movimiento reducido', () => {
  assert.match(css, /--radius:/);
  assert.match(css, /--shadow:/);
  assert.match(css, /@media \(hover:hover\) and \(pointer:fine\)/);
  assert.match(css, /@media \(prefers-reduced-motion:reduce\)/);
  assert.match(css, /dialog::backdrop\{[^}]*backdrop-filter:blur/);
});

test('estilos: acciones principales destacadas y botones de borrar diferenciados', () => {
  assert.match(css, /#phApply:not\(:disabled\)[^{]*\{[^}]*var\(--gold\)/);
  assert.match(css, /\.row button:last-child:not\(:first-child\)/);
});

test('accesibilidad: los mensajes que cambian se anuncian con aria-live', () => {
  assert.match(html, /id="phMsg"[^>]*aria-live="polite"|aria-live="polite"[^>]*id="phMsg"/);
  assert.match(html, /id="res"[^>]*aria-live="polite"|aria-live="polite"[^>]*id="res"/);
});

test('escritorio: el fondo oscuro de la hoja móvil no puede quedar visible', () => {
  assert.match(css, /html\.desk #shade\{display:none\}/);
});
