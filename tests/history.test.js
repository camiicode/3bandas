/* Pruebas del historial de posiciones (deshacer y rehacer). */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHistory } from '../src/lib/history.js';

const pos = (x) => ({ w: { x, y: 0.5 }, y: { x: 1, y: 1 }, r: { x: 0.3, y: 2 } });

test('sin cambios no hay nada que deshacer ni rehacer', () => {
  const h = createHistory(10);
  h.reset(pos(0.1));
  assert.equal(h.canUndo(), false);
  assert.equal(h.canRedo(), false);
  assert.equal(h.undo(), null);
  assert.equal(h.redo(), null);
});

test('deshacer vuelve a la posición anterior y rehacer la recupera', () => {
  const h = createHistory(10);
  h.reset(pos(0.1));
  h.record(pos(0.2));
  h.record(pos(0.3));
  assert.equal(h.canUndo(), true);
  assert.equal(h.canRedo(), false);
  assert.deepEqual(h.undo(), pos(0.2));
  assert.deepEqual(h.undo(), pos(0.1));
  assert.equal(h.undo(), null);
  assert.equal(h.canRedo(), true);
  assert.deepEqual(h.redo(), pos(0.2));
  assert.deepEqual(h.redo(), pos(0.3));
  assert.equal(h.redo(), null);
});

test('registrar una posición nueva borra el futuro', () => {
  const h = createHistory(10);
  h.reset(pos(0.1));
  h.record(pos(0.2));
  h.undo();
  h.record(pos(0.9));
  assert.equal(h.canRedo(), false);
  assert.deepEqual(h.undo(), pos(0.1));
});

test('no guarda posiciones repetidas', () => {
  const h = createHistory(10);
  h.reset(pos(0.1));
  assert.equal(h.record(pos(0.1)), false);
  assert.equal(h.canUndo(), false);
});

test('respeta el límite del historial', () => {
  const h = createHistory(2);
  h.reset(pos(0));
  h.record(pos(1));
  h.record(pos(2));
  h.record(pos(3));
  assert.deepEqual(h.undo(), pos(2));
  assert.deepEqual(h.undo(), pos(1));
  assert.equal(h.undo(), null);
});

test('devuelve copias: cambiar el resultado no altera el historial', () => {
  const h = createHistory(10);
  h.reset(pos(0.1));
  h.record(pos(0.2));
  const b = h.undo();
  b.w.x = 99;
  assert.deepEqual(h.redo(), pos(0.2));
  assert.equal(h.undo().w.x, 0.1);
});
