/* Pruebas de importar una foto: homografía, detección de bolas y ajuste. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import jpeg from 'jpeg-js';
import { W, H, R, D } from '../src/lib/engine.js';
import { homography, applyH, photoToTable, tableToPhoto, pointInQuad, detectBalls, fitBalls, warpImage } from '../src/lib/photo.js';

const asset = name => fileURLToPath(new URL(`../src/assets/${name}`, import.meta.url));
const loadPhoto = name => {
  const raw = readFileSync(asset(name));
  const { width, height, data } = jpeg.decode(raw, { useTArray: true });
  return { width, height, data };
};

// Cada foto con las 4 esquinas del paño marcadas a mano: lejana izquierda,
// lejana derecha, cercana derecha, cercana izquierda.
const PHOTOS = [
  {
    name: 'foto-1.jpg',
    quad: [[137, 203], [354, 202], [460, 422], [19, 423]],
    centers: { w: [82, 393], y: [157, 353], r: [286, 202] }
  },
  {
    name: 'foto-2.jpg',
    quad: [[66, 180], [610, 198], [610, 418], [136, 494]],
    centers: { w: [319, 456], y: [268, 222], r: [232, 399] }
  },
  {
    name: 'foto-3.jpg',
    quad: [[-125, 257], [190, 254], [367, 461], [-95, 498]],
    centers: { w: [192, 366], y: [109, 464], r: [319, 443] }
  }
];

test('homografía: lleva las 4 esquinas de origen a las de destino', () => {
  const src = [[0, 0], [1, 0], [1, 1], [0, 1]];
  const dst = [[10, 20], [110, 25], [130, 220], [5, 200]];
  const m = homography(src, dst);
  src.forEach(([x, y], i) => {
    const [u, v] = applyH(m, x, y);
    assert.ok(Math.abs(u - dst[i][0]) < 1e-6);
    assert.ok(Math.abs(v - dst[i][1]) < 1e-6);
  });
});

test('photoToTable: una foto de frente lleva el centro del paño al centro de la mesa', () => {
  const quad = [[0, 0], [200, 0], [200, 400], [0, 400]];
  const m = photoToTable(quad);
  const [x, y] = applyH(m, 100, 200);
  assert.ok(Math.abs(x - W / 2) < 1e-6);
  assert.ok(Math.abs(y - H / 2) < 1e-6);
  const [x2, y2] = applyH(m, 200, 0); // esquina de arriba a la derecha en la foto
  assert.ok(Math.abs(x2 - W) < 1e-6);
  assert.ok(Math.abs(y2 - H) < 1e-6);
});

test('pointInQuad: acepta el interior y un margen pequeño fuera del paño', () => {
  const quad = [[10, 10], [110, 10], [110, 110], [10, 110]];
  assert.equal(pointInQuad(50, 50, quad), true);
  assert.equal(pointInQuad(200, 50, quad), false);
  assert.equal(pointInQuad(50, 700, quad), false);
});

test('detecta las bolas en una imagen sintética y las ubica en la mesa', () => {
  const w = 200, h = 320;
  const data = new Uint8ClampedArray(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    data[i * 4] = 70; data[i * 4 + 1] = 120; data[i * 4 + 2] = 190; data[i * 4 + 3] = 255;
  }
  const disc = (cx, cy, rgb) => {
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if ((x - cx) ** 2 + (y - cy) ** 2 <= 9 * 9) {
        const i = (y * w + x) * 4;
        data[i] = rgb[0]; data[i + 1] = rgb[1]; data[i + 2] = rgb[2];
      }
    }
  };
  disc(60, 250, [225, 215, 185]);  // blanca
  disc(120, 160, [245, 180, 25]);  // amarilla
  disc(165, 70, [225, 35, 30]);    // roja
  const quad = [[20, 20], [180, 20], [180, 300], [20, 300]];
  const r = detectBalls(data, w, h, quad);
  const near = (p, gx, gy) => p && Math.hypot(p.x - gx, p.y - gy) < 0.06;
  assert.ok(near(r.w, (60 - 20) / 160 * W, (300 - 250) / 280 * H));
  assert.ok(near(r.y, (120 - 20) / 160 * W, (300 - 160) / 280 * H));
  assert.ok(near(r.r, (165 - 20) / 160 * W, (300 - 70) / 280 * H));
});

for (const photo of PHOTOS) {
  test(`detecta blanca, amarilla y roja en ${photo.name}`, () => {
    const img = loadPhoto(photo.name);
    const r = detectBalls(img.data, img.width, img.height, photo.quad);
    for (const kind of ['w', 'y', 'r']) {
      assert.ok(r[kind], `no detectó la bola ${kind} en ${photo.name}`);
      const [ex, ey] = photo.centers[kind];
      const dpx = Math.hypot(r[kind].px.x - ex, r[kind].px.y - ey);
      assert.ok(dpx < 14, `bola ${kind} en ${photo.name} a ${dpx.toFixed(1)} px del centro esperado`);
    }
  });

  test(`las bolas de ${photo.name} quedan dentro de la mesa`, () => {
    const img = loadPhoto(photo.name);
    const r = detectBalls(img.data, img.width, img.height, photo.quad);
    for (const kind of ['w', 'y', 'r']) {
      const b = r[kind];
      assert.ok(b.x >= R - 1e-9 && b.x <= W - R + 1e-9);
      assert.ok(b.y >= R - 1e-9 && b.y <= H - R + 1e-9);
    }
  });
}

test('tableToPhoto es la inversa de photoToTable', () => {
  const quad = [[137, 203], [354, 202], [460, 422], [19, 423]];
  const a = tableToPhoto(quad), b = photoToTable(quad);
  const [px, py] = applyH(a, 0.4, 1.2);
  const [gx, gy] = applyH(b, px, py);
  assert.ok(Math.abs(gx - 0.4) < 1e-6);
  assert.ok(Math.abs(gy - 1.2) < 1e-6);
  const [tlx, tly] = applyH(a, 0, H);
  assert.ok(Math.abs(tlx - 137) < 1e-6 && Math.abs(tly - 203) < 1e-6);
});

test('warpImage: endereza una foto y respeta la orientación de la mesa', () => {
  const sw = 20, sh = 40;
  const data = new Uint8ClampedArray(sw * sh * 4);
  for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x++) {
    const i = (y * sw + x) * 4;
    const top = y < sh / 2; // arriba de la foto = rincón lejano (y = H)
    data[i] = top ? 220 : 30; data[i + 1] = top ? 30 : 60; data[i + 2] = top ? 30 : 200; data[i + 3] = 255;
  }
  const quad = [[0, 0], [sw, 0], [sw, sh], [0, sh]];
  const out = warpImage(data, sw, sh, quad, 10, 20);
  const at = (x, y) => { const i = (y * 10 + x) * 4; return [out[i], out[i + 1], out[i + 2]]; };
  const top = at(5, 2), bottom = at(5, 17);
  assert.ok(top[0] > 150 && top[2] < 100, 'la parte lejana debe quedar arriba en rojo');
  assert.ok(bottom[2] > 120 && bottom[0] < 100, 'la parte cercana debe quedar abajo en azul');
  assert.equal(out.length, 10 * 20 * 4);
});

test('warpImage: rellena de oscuro lo que queda fuera de la foto', () => {
  const sw = 10, sh = 10, data = new Uint8ClampedArray(sw * sh * 4).fill(255);
  const quad = [[-50, 0], [sw + 50, 0], [sw + 50, sh], [-50, sh]];
  const out = warpImage(data, sw, sh, quad, 20, 40);
  let dark = 0;
  for (let i = 0; i < out.length; i += 4) if (out[i] < 40 && out[i + 1] < 40 && out[i + 2] < 40) dark++;
  assert.ok(dark > 0, 'debe haber zonas oscuras fuera de la foto');
});

test('fitBalls: mantiene las bolas dentro de la mesa y sin superponerse', () => {
  const b = fitBalls({ w: { x: 0.5, y: 0.5 }, y: { x: 0.5, y: 0.5 }, r: { x: 9, y: -5 } });
  assert.ok(b.w.x >= R && b.w.x <= W - R);
  assert.ok(b.r.y >= R && b.r.y <= H - R);
  const d = Math.hypot(b.w.x - b.y.x, b.w.y - b.y.y);
  assert.ok(d >= D, 'las bolas quedan superpuestas');
});
