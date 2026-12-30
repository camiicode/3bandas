/* Importar una foto de la mesa: perspectiva, detección de bolas y ajuste.
   Funciones puras, sin dependencias del DOM. */
import { W, H, R, D } from './engine.js';

const clamp = (v, a, b) => Math.min(Math.max(v, a), b);
const px = p => Array.isArray(p) ? p : [p.x, p.y];

/* Resuelve un sistema lineal A·x = b por eliminación gaussiana. */
function solve(A, b) {
  const n = b.length;
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
    [A[c], A[p]] = [A[p], A[c]]; [b[c], b[p]] = [b[p], b[c]];
    const d = A[c][c] || 1e-12;
    for (let r = c + 1; r < n; r++) {
      const f = A[r][c] / d;
      if (!f) continue;
      for (let k = c; k < n; k++) A[r][k] -= f * A[c][k];
      b[r] -= f * b[c];
    }
  }
  const x = new Array(n).fill(0);
  for (let r = n - 1; r >= 0; r--) {
    let s = b[r];
    for (let k = r + 1; k < n; k++) s -= A[r][k] * x[k];
    x[r] = s / (A[r][r] || 1e-12);
  }
  return x;
}

/* Homografía 3×3 (fila por fila) que lleva 4 puntos de origen a 4 de destino. */
export function homography(src, dst) {
  const A = [], b = [];
  for (let i = 0; i < 4; i++) {
    const [x, y] = px(src[i]), [u, v] = px(dst[i]);
    A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); b.push(u);
    A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); b.push(v);
  }
  const h = solve(A, b);
  return [h[0], h[1], h[2], h[3], h[4], h[5], h[6], h[7], 1];
}

/* Aplica una homografía a un punto. */
export function applyH(m, x, y) {
  const w = m[6] * x + m[7] * y + m[8] || 1e-12;
  return [(m[0] * x + m[1] * y + m[2]) / w, (m[3] * x + m[4] * y + m[5]) / w];
}

/* Homografía de píxeles de la foto a coordenadas de la mesa (0..W, 0..H).
   quad: esquinas del paño en la foto, en orden: lejana izquierda, lejana
   derecha, cercana derecha, cercana izquierda. */
export function photoToTable(quad) {
  const src = [quad[3], quad[2], quad[1], quad[0]];
  const dst = [[0, 0], [W, 0], [W, H], [0, H]];
  return homography(src, dst);
}

/* Homografía inversa: de coordenadas de la mesa a píxeles de la foto. */
export function tableToPhoto(quad) {
  const src = [[0, 0], [W, 0], [W, H], [0, H]];
  const dst = [quad[3], quad[2], quad[1], quad[0]];
  return homography(src, dst);
}

/* Endereza la foto al rectángulo de la mesa (outW × outH, arriba = lejano).
   srcData: RGBA de la foto; devuelve RGBA nuevo. Lo que cae fuera se rellena oscuro. */
export function warpImage(srcData, sw, sh, quad, outW, outH) {
  const m = tableToPhoto(quad);
  const out = new Uint8ClampedArray(outW * outH * 4);
  for (let oy = 0; oy < outH; oy++) for (let ox = 0; ox < outW; ox++) {
    const gx = (ox + 0.5) / outW * W, gy = (1 - (oy + 0.5) / outH) * H;
    const [px, py] = applyH(m, gx, gy);
    const sx = Math.round(px - 0.5), sy = Math.round(py - 0.5);
    const o = (oy * outW + ox) * 4;
    if (sx >= 0 && sx < sw && sy >= 0 && sy < sh) {
      const i = (sy * sw + sx) * 4;
      out[o] = srcData[i]; out[o + 1] = srcData[i + 1]; out[o + 2] = srcData[i + 2]; out[o + 3] = 255;
    } else {
      out[o] = 18; out[o + 1] = 13; out[o + 2] = 10; out[o + 3] = 255;
    }
  }
  return out;
}

/* true si el punto está dentro del quad, con un margen relativo opcional. */
export function pointInQuad(x, y, quad, margin = 0) {
  const cx = (px(quad[0])[0] + px(quad[1])[0] + px(quad[2])[0] + px(quad[3])[0]) / 4;
  const cy = (px(quad[0])[1] + px(quad[1])[1] + px(quad[2])[1] + px(quad[3])[1]) / 4;
  const s = 1 + 2 * margin;
  const q = quad.map(p => { const [x0, y0] = px(p); return [cx + (x0 - cx) * s, cy + (y0 - cy) * s]; });
  let inside = false;
  for (let i = 0, j = 3; i < 4; j = i++) {
    const [xi, yi] = q[i], [xj, yj] = q[j];
    if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
  }
  return inside;
}

/* Máscara de píxeles con el color de cada bola:
   blanca/crema (cálida y clara), amarilla (cálida y saturada) y roja (hue rojo). */
function ballMask(data, w, h, kind) {
  const mask = new Uint8Array(w * h), n = w * h;
  for (let i = 0, j = 0; i < n; i++, j += 4) {
    const r = data[j] / 255, g = data[j + 1] / 255, b = data[j + 2] / 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
    if (d < 1e-6) continue;
    const v = mx, sat = d / mx;
    let hue;
    if (mx === r) hue = (g - b) / d;
    else if (mx === g) hue = 2 + (b - r) / d;
    else hue = 4 + (r - g) / d;
    hue = ((hue / 6) % 1 + 1) % 1 * 360;
    let ok = false;
    if (kind === 'r') ok = (hue <= 20 || hue >= 335) && sat > 0.55 && v > 0.3;
    else if (kind === 'y') ok = hue > 20 && hue < 68 && sat > 0.55 && v > 0.4;
    else ok = hue > 25 && hue < 75 && sat > 0.14 && sat <= 0.58 && v > 0.45;
    if (ok) mask[i] = 1;
  }
  return mask;
}

/* Busca la mejor mancha circular de cada color dentro del paño. */
function findBall(mask, w, h, quad) {
  const minA = Math.max(20, 0.00008 * w * w), maxA = 0.025 * w * w;
  const a0 = 0.0012 * w * w;
  const stack = new Int32Array(w * h);
  let best = null;
  for (let i = 0; i < w * h; i++) {
    if (!mask[i]) continue;
    mask[i] = 0;
    let sp = 0, area = 0, sx = 0, sy = 0, minx = w, maxx = 0, miny = h, maxy = 0;
    stack[sp++] = i;
    while (sp) {
      const k = stack[--sp], x = k % w, y = (k / w) | 0;
      area++; sx += x; sy += y;
      if (x < minx) minx = x; if (x > maxx) maxx = x;
      if (y < miny) miny = y; if (y > maxy) maxy = y;
      if (x > 0 && mask[k - 1]) { mask[k - 1] = 0; stack[sp++] = k - 1; }
      if (x < w - 1 && mask[k + 1]) { mask[k + 1] = 0; stack[sp++] = k + 1; }
      if (y > 0 && mask[k - w]) { mask[k - w] = 0; stack[sp++] = k - w; }
      if (y < h - 1 && mask[k + w]) { mask[k + w] = 0; stack[sp++] = k + w; }
    }
    if (area < minA || area > maxA) continue;
    const bw = maxx - minx + 1, bh = maxy - miny + 1;
    const aspect = bw / bh, extent = area / (bw * bh);
    if (aspect < 0.4 || aspect > 2.5 || extent < 0.34) continue;
    const cx = sx / area, cy = sy / area;
    if (!pointInQuad(cx, cy, quad, 0.08)) continue;
    const score = extent * Math.exp(-Math.abs(Math.log(area / a0)) * 0.25);
    if (!best || score > best.score) best = { score, x: cx, y: cy };
  }
  return best;
}

/* Detecta las tres bolas en una foto (RGBA) y devuelve su posición en la mesa
   y en píxeles de la foto. Si una bola no aparece, su valor es null. */
export function detectBalls(data, w, h, quad) {
  const m = photoToTable(quad);
  const out = {};
  for (const kind of ['w', 'y', 'r']) {
    const b = findBall(ballMask(data, w, h, kind), w, h, quad);
    if (!b) { out[kind] = null; continue; }
    const [tx, ty] = applyH(m, b.x, b.y);
    out[kind] = { x: clamp(tx, R, W - R), y: clamp(ty, R, H - R), px: { x: b.x, y: b.y } };
  }
  return out;
}

/* Ajusta las bolas a la mesa: dentro de los límites y sin superponerse. */
export function fitBalls(balls) {
  const out = {};
  for (const k of ['w', 'y', 'r']) {
    const b = balls[k] || {};
    out[k] = { x: clamp(Number(b.x) || 0, R, W - R), y: clamp(Number(b.y) || 0, R, H - R) };
  }
  const min = D + 0.004;
  for (let it = 0; it < 24; it++) {
    for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) {
      const a = out['wyr'[i]], b = out['wyr'[j]];
      let dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
      if (d >= min) continue;
      if (d < 1e-6) { dx = 1; dy = 0; d = 1; }
      const push = (min - d) / 2;
      a.x = clamp(a.x - dx / d * push, R, W - R); a.y = clamp(a.y - dy / d * push, R, H - R);
      b.x = clamp(b.x + dx / d * push, R, W - R); b.y = clamp(b.y + dy / d * push, R, H - R);
    }
  }
  return out;
}
