/* Pruebas de la app instalable y sin conexión (PWA). */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const pub = name => fileURLToPath(new URL(`../public/${name}`, import.meta.url));
const src = name => readFileSync(fileURLToPath(new URL(`../src/${name}`, import.meta.url)), 'utf8');

test('el manifiesto tiene nombre, modo app y colores', () => {
  const m = JSON.parse(readFileSync(pub('manifest.webmanifest'), 'utf8'));
  assert.equal(m.name, '3 Bandas');
  assert.equal(m.short_name, '3 Bandas');
  assert.equal(m.display, 'standalone');
  assert.equal(m.start_url, '/');
  assert.equal(m.background_color, '#15110e');
  assert.equal(m.theme_color, '#15110e');
});

test('el manifiesto incluye iconos 192 y 512 existentes', () => {
  const m = JSON.parse(readFileSync(pub('manifest.webmanifest'), 'utf8'));
  const sizes = m.icons.map(i => i.sizes);
  assert.ok(sizes.includes('192x192'));
  assert.ok(sizes.includes('512x512'));
  for (const icon of m.icons) {
    assert.ok(existsSync(pub(icon.src.replace(/^\//, ''))), `falta ${icon.src}`);
    assert.equal(icon.type, 'image/png');
  }
});

test('la página enlaza el manifiesto y el icono de iOS', () => {
  const html = src('pages/index.astro');
  assert.match(html, /rel="manifest" href="\/manifest\.webmanifest"/);
  assert.match(html, /rel="apple-touch-icon"/);
});

test('el service worker tiene ciclo de vida, caché y estrategia sin conexión', () => {
  const sw = readFileSync(pub('sw.js'), 'utf8');
  assert.match(sw, /const CACHE = /);
  assert.match(sw, /addEventListener\('install'/);
  assert.match(sw, /skipWaiting\(\)/);
  assert.match(sw, /addEventListener\('activate'/);
  assert.match(sw, /caches\.delete/);
  assert.match(sw, /addEventListener\('fetch'/);
  assert.match(sw, /caches\.match/);
  assert.match(sw, /cache\.put/);
});

test('la app registra el service worker', () => {
  assert.match(src('lib/app.js'), /serviceWorker\.register\('\/sw\.js'\)/);
});
