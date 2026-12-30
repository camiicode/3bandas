/* Pruebas de las reglas de composición adaptable (móvil y escritorio). */
import test from 'node:test';
import assert from 'node:assert/strict';
import { layout, fitTable, chooseRotation, sheetVisibility, DESKTOP_MIN_W, DESKTOP_MIN_H, PANEL_MAX_W } from '../src/lib/layout.js';

test('móvil vertical: sin panel lateral y mesa a pantalla completa', () => {
  const l = layout(390, 844);
  assert.equal(l.desktop, false);
  assert.equal(l.panelW, 0);
  assert.equal(l.stageW, 390);
  assert.equal(l.stageH, 844);
  assert.equal(l.pad, 0);
});

test('tableta vertical: sigue en modo móvil', () => {
  assert.equal(layout(768, 1024).desktop, false);
  assert.equal(layout(1023, 800).desktop, false);
});

test('ventana baja: sigue en modo móvil aunque sea ancha', () => {
  assert.equal(layout(1440, 500).desktop, false);
  assert.equal(layout(1440, DESKTOP_MIN_H - 1).desktop, false);
});

test('escritorio: panel lateral fijo y área de mesa al lado', () => {
  const l = layout(1440, 900);
  assert.equal(l.desktop, true);
  assert.equal(l.panelW, PANEL_MAX_W);
  assert.equal(l.stageW, 1440 - PANEL_MAX_W);
  assert.equal(l.stageH, 900);
  assert.ok(l.pad > 0);
});

test('escritorio en el ancho mínimo: el panel se reduce para dejar mesa', () => {
  const l = layout(DESKTOP_MIN_W, 768);
  assert.equal(l.desktop, true);
  assert.ok(l.panelW < PANEL_MAX_W && l.panelW > 0);
  assert.equal(l.stageW + l.panelW, DESKTOP_MIN_W);
  assert.ok(l.stageW > l.panelW);
});

test('fitTable: mesa limitada por altura, centrada en horizontal', () => {
  const f = fitTable(1060, 900, 1.59, 3.01, 18, 44, 54);
  assert.ok(Math.abs(f.k - (900 - 44 - 54 - 36) / 3.01) < 1e-9);
  assert.ok(Math.abs(f.ox - (1060 - 1.59 * f.k) / 2) < 1e-9);
  assert.ok(Math.abs(f.oy - (44 + (900 - 44 - 54 - 3.01 * f.k) / 2)) < 1e-9);
});

test('fitTable: mesa limitada por ancho y centrada en vertical', () => {
  const f = fitTable(390, 844, 1.59, 3.01, 0, 44, 54);
  assert.ok(Math.abs(f.k - 390 / 1.59) < 1e-9);
  assert.ok(Math.abs(f.ox) < 1e-9);
  assert.ok(f.oy >= 44);
});

test('fitTable: espacio más pequeño que la mesa no da escala negativa', () => {
  const f = fitTable(100, 80, 1.59, 3.01, 18, 44, 54);
  assert.equal(f.k, 0);
});

test('fitTable girada: intercambia el ancho y el alto de la mesa', () => {
  const f = fitTable(1060, 900, 1.59, 3.01, 18, 44, 54, true);
  assert.equal(f.rotate, true);
  const kw = (1060 - 36) / 3.01, kh = (900 - 44 - 54 - 36) / 1.59;
  assert.ok(Math.abs(f.k - Math.min(kw, kh)) < 1e-9);
  assert.ok(Math.abs(f.ox - (1060 - 3.01 * f.k) / 2) < 1e-9);
});

test('chooseRotation: en escritorio ancho conviene girar la mesa', () => {
  assert.equal(chooseRotation(1060, 900, 1.59, 3.01, 18, 44, 54), true);
});

test('chooseRotation: en un área alta no gira la mesa', () => {
  assert.equal(chooseRotation(500, 900, 1.59, 3.01, 18, 44, 54), false);
});

test('chooseRotation: no gira si la ganancia es despreciable', () => {
  // área donde la mesa cabe igual de grande en vertical que en horizontal
  const wide = 3.01 * 300 + 36, tall = 3.01 * 300 + 44 + 54 + 36;
  assert.equal(chooseRotation(wide, tall, 1.59, 3.01, 18, 44, 54), false);
});

test('hoja móvil: abierta muestra panel y fondo; cerrada oculta ambos', () => {
  assert.deepEqual(sheetVisibility(true, false), { lowHidden: false, shadeHidden: false });
  assert.deepEqual(sheetVisibility(false, false), { lowHidden: true, shadeHidden: true });
});

test('escritorio: el panel lateral queda visible y el fondo oscuro nunca se muestra', () => {
  assert.deepEqual(sheetVisibility(true, true), { lowHidden: false, shadeHidden: true });
  assert.deepEqual(sheetVisibility(false, true), { lowHidden: false, shadeHidden: true });
});
