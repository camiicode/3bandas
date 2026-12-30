/* Pruebas de compartir posición con un enlace. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { W, H, R } from '../src/lib/engine.js';
import { encodePosition, decodePosition, shareUrl, readHash } from '../src/lib/share.js';

const balls = { w: [0.163, 0.204], y: [0.384, 0.54], r: [0.976, 2.809] };

test('codificar y decodificar conserva la posición y la bola jugadora', () => {
  for (const cue of ['w', 'y']) {
    const token = encodePosition(balls, cue);
    const out = decodePosition(token);
    assert.equal(out.cue, cue);
    for (const k of ['w', 'y', 'r']) {
      assert.ok(Math.abs(out.balls[k][0] - balls[k][0]) < 0.0011);
      assert.ok(Math.abs(out.balls[k][1] - balls[k][1]) < 0.0011);
    }
  }
});

test('el token es seguro para una URL (solo números, letras y comas)', () => {
  assert.match(encodePosition(balls, 'w'), /^[a-z0-9,]+$/i);
});

test('rechaza tokens inválidos', () => {
  assert.equal(decodePosition(''), null);
  assert.equal(decodePosition('x,1,2,3,4,5,6'), null);
  assert.equal(decodePosition('w,1,2,3'), null);
  assert.equal(decodePosition('w,abc,2,3,4,5,6'), null);
  assert.equal(decodePosition('w,1,2,3,4,5,NaN'), null);
  assert.equal(decodePosition('w,-1,2,3,4,5,6'), null);
  assert.equal(decodePosition(`w,${W + 1},2,3,4,5,6`), null);
  assert.equal(decodePosition(`w,1,${H + 1},3,4,5,6`), null);
  assert.equal(decodePosition(null), null);
});

test('normaliza posiciones pegadas a la banda', () => {
  const out = decodePosition(encodePosition({ w: [0, 0], y: [W, H], r: [0.5, 0.5] }, 'w'));
  assert.ok(out.balls.w[0] >= R && out.balls.w[1] >= R);
  assert.ok(out.balls.y[0] <= W - R && out.balls.y[1] <= H - R);
});

test('shareUrl arma el enlace con el hash', () => {
  const token = encodePosition(balls, 'w');
  const url = shareUrl('https://3bandas.camiicode.dev/', token);
  assert.equal(url, 'https://3bandas.camiicode.dev/#p=' + token);
  assert.equal(readHash('#p=' + token).cue, 'w');
});

test('readHash ignora hashes sin posición válida', () => {
  assert.equal(readHash(''), null);
  assert.equal(readHash('#otra-cosa'), null);
  assert.equal(readHash('#p=roto'), null);
  assert.equal(readHash('#foo=1&p=' + encodePosition(balls, 'y')).cue, 'y');
});
