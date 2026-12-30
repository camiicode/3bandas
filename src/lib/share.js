/* Compartir una posición con un enlace. Funciones puras. */
import { W, H, R } from './engine.js';

const KEYS = ['w', 'y', 'r'];
const clamp = (v, a, b) => Math.min(Math.max(v, a), b);
const q = v => Math.round(v * 1000);

/* Codifica las bolas (x,y en metros, al milímetro) y la bola jugadora. */
export function encodePosition(balls, cue) {
  const out = [cue === 'y' ? 'y' : 'w'];
  for (const k of KEYS) out.push(q(balls[k][0]), q(balls[k][1]));
  return out.join(',');
}

/* Decodifica un token. Devuelve { balls, cue } o null si no es válido. */
export function decodePosition(token) {
  if (typeof token !== 'string' || !token) return null;
  const p = token.split(',');
  if (p.length !== 7 || (p[0] !== 'w' && p[0] !== 'y')) return null;
  const nums = p.slice(1).map(s => (/^-?\d+$/.test(s) ? Number(s) : NaN));
  if (nums.some(n => !Number.isFinite(n))) return null;
  const balls = {};
  let i = 0;
  for (const k of KEYS) {
    const x = nums[i++] / 1000, y = nums[i++] / 1000;
    if (x < 0 || x > W || y < 0 || y > H) return null;
    balls[k] = [clamp(x, R, W - R), clamp(y, R, H - R)];
  }
  return { balls, cue: p[0] };
}

/* Enlace completo con la posición en el hash (#p=...). */
export function shareUrl(base, token) {
  return base.split('#')[0] + '#p=' + token;
}

/* Lee la posición del hash de la URL; devuelve null si no hay o es inválida. */
export function readHash(hash) {
  if (typeof hash !== 'string') return null;
  const m = /(?:^#|&)p=([^&]+)/.exec(hash);
  return m ? decodePosition(m[1]) : null;
}
