/* Pruebas del historial de jugadas de la sesión. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { positionKey, pushShot, formatWhen } from '../src/lib/shotlog.js';

const entry = (key, label = 'Natural por la larga', p = 0.7, at = 1000) => ({ key, at, label, p, cue: 'w', balls: {} });

test('positionKey cambia si cambian las bolas o la bola jugadora', () => {
  const a = { w: [0.163, 0.204], y: [0.384, 0.54], r: [0.976, 2.809] };
  const b = { w: [0.163, 0.204], y: [0.384, 0.55], r: [0.976, 2.809] };
  assert.notEqual(positionKey('w', a), positionKey('w', b));
  assert.notEqual(positionKey('w', a), positionKey('y', a));
  assert.equal(positionKey('w', a), positionKey('w', JSON.parse(JSON.stringify(a))));
});

test('pushShot guarda la más reciente primero', () => {
  let log = [];
  log = pushShot(log, entry('a', 'A'));
  log = pushShot(log, entry('b', 'B'));
  assert.deepEqual(log.map(e => e.key), ['b', 'a']);
});

test('pushShot no repite posiciones ya registradas', () => {
  let log = [];
  log = pushShot(log, entry('a', 'A'));
  log = pushShot(log, entry('b', 'B'));
  log = pushShot(log, entry('a', 'A nueva'));
  assert.equal(log.length, 2);
  assert.deepEqual(log.map(e => e.key), ['b', 'a']);
  assert.equal(log[1].label, 'A');
});

test('pushShot respeta el máximo y ignora entradas vacías', () => {
  let log = [];
  for (let i = 0; i < 5; i++) log = pushShot(log, entry('k' + i), 3);
  assert.deepEqual(log.map(e => e.key), ['k4', 'k3', 'k2']);
  assert.equal(pushShot(log, null), log);
});

test('formatWhen describe hace cuánto fue', () => {
  const base = 10_000_000;
  assert.equal(formatWhen(base + 20_000, base), 'ahora');
  assert.equal(formatWhen(base + 5 * 60_000, base), 'hace 5 min');
  assert.equal(formatWhen(base + 2 * 3_600_000, base), 'hace 2 h');
  assert.equal(formatWhen(base + 3 * 86_400_000, base), 'hace 3 d');
});
