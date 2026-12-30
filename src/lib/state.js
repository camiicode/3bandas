/* Constantes de la app, estado persistente y estado de la vista. */
import { W, H } from './engine.js';

export const RAIL = 0.085, TW = W + 2 * RAIL, TH = H + 2 * RAIL;
export const COL = { w: '#f7f1e3', y: '#f6c431', r: '#dc3a28' };
export const NOM = { w: 'la blanca', y: 'la amarilla', r: 'la roja' };
export const INI = { w: [0.71 - 0.1825, 0.71], y: [0.71, 0.71], r: [0.71, 2.13] };

const KEY = 'tresbandas';
const clone = x => JSON.parse(JSON.stringify(x));

export const st = { balls: clone(INI), cue: 'w', lv: 'medio', cl: 'medio', plan: 'si', saved: [], rot: 'auto' };
try { const o = JSON.parse(localStorage.getItem(KEY)); if (o && o.balls && o.balls.w) Object.assign(st, o); } catch (e) {}
export const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} };

export const ids = () => [st.cue, st.cue === 'w' ? 'y' : 'w', 'r'];
export const pos = () => ids().map(k => st.balls[k]);
export const num = (x, d) => x.toFixed(d === undefined ? 1 : d).replace('.', ',');
export const esSalida = () => st.cue === 'w' && ['w', 'y', 'r'].every(n => Math.hypot(st.balls[n][0] - INI[n][0], st.balls[n][1] - INI[n][1]) < 1e-6);

// Estado mutable de la vista (lo comparten la mesa y los controles).
export const vm = {
  shots: [], sel: -1, cur: null, tr: null, anim: null,
  job: 0, busy: false, drag: null, slow: false, vary: false, alts: null
};
