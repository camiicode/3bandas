/* Buscador de carambolas y estimación de acierto. */
import { sim, aimAt, offsetOf } from './engine.js';

export const LEVEL = { // desviación típica: ángulo (rad), efecto, altura, fuerza
  inicial: [0.0085, 0.09, 0.09, 0.13],
  medio: [0.0045, 0.055, 0.055, 0.08],
  avanzado: [0.0022, 0.03, 0.03, 0.05]
};
// muestras normales fijas (Halton + Box-Muller) para que el resultado sea repetible
const NS = 120, Z = [];
(function () {
  const h = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
  for (let i = 1; i <= NS; i++) {
    const u = h(i, 2), v = h(i, 3), p = h(i, 5), q = h(i, 7), m = Math.sqrt(-2 * Math.log(u)), n = Math.sqrt(-2 * Math.log(p));
    Z.push([m * Math.cos(6.28318 * v), m * Math.sin(6.28318 * v), n * Math.cos(6.28318 * q), n * Math.sin(6.28318 * q)]);
  }
})();

export function robust(pos, sh, lv, n, detail) {
  const L = LEVEL[lv] || LEVEL.medio; let ok = 0, kissFail = 0;
  const side = [[0, 0], [0, 0]], pow = [[0, 0], [0, 0]], sp = [[0, 0], [0, 0]];
  for (let i = 0; i < n; i++) {
    const z = Z[i];
    const r = sim(pos, { phi: sh.phi + z[0] * L[0], a: sh.a + z[1] * L[1], b: sh.b + z[2] * L[2], v: sh.v * (1 + z[3] * L[3]) });
    if (r.ok) ok++; else if (r.kiss) kissFail++;
    if (detail) {
      const g = (arr, q, m) => { if (Math.abs(q) > 0.4) { const e = arr[q > 0 ? 1 : 0]; e[1]++; if (r.ok) e[0]++; } };
      g(side, z[0]); g(sp, z[1]); g(pow, z[3]);
    }
  }
  return detail ? { p: ok / n, kiss: kissFail / n, side, pow, sp } : ok / n;
}

// Mini búsqueda: acierto de la mejor carambola que se encuentra rápido en una posición.
const QG = [];
for (let b = 1; b <= 2; b++) for (let s = -0.92; s <= 0.921; s += 0.1) for (const a of [-0.4, 0, 0.4]) for (const v of [2.7, 4.2]) QG.push([b, s, a, v]);
export function quick(pos, lv) {
  const h = [];
  for (const [b, s, a, v] of QG) { const sh = { phi: aimAt(pos, b, s), a, b: 0.1, v }; if (sim(pos, sh).ok) h.push({ sh, p: 0 }); }
  for (const o of h) o.p = robust(pos, o.sh, lv, 12);
  h.sort((x, y) => y.p - x.p); let q = 0;
  for (const o of h.slice(0, 3)) q = Math.max(q, robust(pos, o.sh, lv, 40));
  return q;
}
// Recta que lleva la mini búsqueda al acierto de la búsqueda completa (ajustada con posiciones al azar)
const NEXT = { inicial: [0.26, 0.5], medio: [0.46, 0.48], avanzado: [0.7, 0.3] };
// Acierto esperado en la carambola siguiente: promedio sobre finales con pequeños errores
export function* after(pos, sh, lv, from, n) {
  const L = LEVEL[lv] || LEVEL.medio, ends = []; let s = 0;
  for (let i = from || 0; i < NS && ends.length < (n || 6); i++) {
    const z = Z[i], r = sim(pos, { phi: sh.phi + z[0] * L[0], a: sh.a + z[1] * L[1], b: sh.b + z[2] * L[2], v: sh.v * (1 + z[3] * L[3]) }, false, true);
    if (r.ok) ends.push(r.end);
  }
  for (const e of ends) { s += quick(e, lv); yield 0; }
  if (!ends.length) return null;
  const c = NEXT[lv] || NEXT.medio; return Math.min(0.98, c[0] + c[1] * s / ends.length);
}

/* Buscador por etapas; es un generador para no congelar la pantalla. */
export function* search(pos, lv, salida, plan) {
  const found = new Map();
  const SP = [-0.45, -0.22, 0, 0.22, 0.45], HT = [-0.25, 0.05, 0.3], VS = [1.9, 2.7, 3.7, 5];
  const phis = [];
  for (let b = 1; b <= 2; b++) for (let s = -0.94; s <= 0.941; s += 0.047) phis.push(aimAt(pos, b, s));
  for (let k = 0; k < 300; k++) {
    const phi = k * 2 * Math.PI / 300, dx = Math.cos(phi), dy = Math.sin(phi); let direct = false;
    for (let b = 1; b <= 2; b++) if ((pos[b][0] - pos[0][0]) * dx + (pos[b][1] - pos[0][1]) * dy > 0 && Math.abs(offsetOf(pos, b, phi)) < 1) direct = true;
    if (!direct) phis.push(phi);
  }
  const total = SP.length * HT.length * VS.length * phis.length; let c = 0;
  for (const a of SP) for (const b of HT) {
    if (Math.hypot(a, b) > 0.54) { c += VS.length * phis.length; continue; }
    for (const v of VS) for (const phi of phis) {
      c++;
      if (c % 24 === 0) yield 0.8 * c / total;
      const sh = { phi, a, b, v }, r = sim(pos, sh);
      if (!r.ok || r.seq.length > 7 || (salida && (r.first !== 2 || r.before))) continue;
      const s = r.before ? 0 : offsetOf(pos, r.first, phi);
      const key = r.first + '|' + r.before + '|' + r.seq.slice(0, 5) + '|' + (r.before ? Math.round(phi * 4) : s > 0 ? 'd' : 'i');
      const w = 1 - 0.06 * v - 0.12 * Math.abs(a) - 0.25 * r.kiss - 0.04 * (r.seq.length - 3) + (r.kiss ? -0.3 : 0);
      let g = found.get(key); if (!g) found.set(key, g = []);
      g.push({ sh, w });
    }
  }
  // tamizar: pocas muestras primero, más para los mejores
  let cand = [];
  const groups = [...found.entries()].sort((x, y) => y[1].length - x[1].length).slice(0, 60);
  let gi = 0;
  for (const [key, g] of groups) {
    g.sort((x, y) => y.w - x.w);
    const step = Math.max(1, Math.floor(g.length / 16)), pick = [];
    for (let i = 0; i < g.length && pick.length < 16; i += step) pick.push(g[i]);
    let best = null;
    for (const q of pick) { const p = robust(pos, q.sh, lv, 14) + 0.1 * q.w; if (!best || p > best.p) best = { p, sh: q.sh, key }; yield 0.8 + 0.08 * gi / groups.length; }
    if (best) cand.push(best); gi++;
  }
  cand.sort((x, y) => y.p - x.p); cand = cand.slice(0, 16);
  const out = [];
  for (let i = 0; i < cand.length; i++) {
    // ajuste fino local
    let sh = cand[i].sh, p = robust(pos, sh, lv, 40), st = [0.012, 0.08, 0.08, 0.1];
    for (let it = 0; it < 3; it++) {
      for (const [k, d] of [['phi', 1], ['phi', -1], ['a', 1], ['a', -1], ['b', 1], ['b', -1], ['v', 1], ['v', -1]]) {
        const j = 'phi a b v'.split(' ').indexOf(k), n = Object.assign({}, sh);
        n[k] = k === 'v' ? n.v * (1 + d * st[3]) : n[k] + d * st[j];
        if (Math.hypot(n.a, n.b) > 0.54 || n.v > 6 || n.v < 1.2) continue;
        if (!sim(pos, n).ok) continue;
        const q = robust(pos, n, lv, 40); if (q > p + 0.001) { p = q; sh = n; }
        yield 0.88 + 0.12 * (i + it / 3) / cand.length;
      }
      st = st.map(x => x / 2);
    }
    const r = sim(pos, sh); if (!r.ok) continue;
    const d = robust(pos, sh, lv, NS, true);
    out.push({ sh, r, p: d.p, d });
  }
  out.sort((x, y) => y.p - x.p);
  const seen = new Set(), res = [];
  for (const o of out) {
    const s = o.r.before ? Math.round(o.sh.phi * 6) : (offsetOf(pos, o.r.first, o.sh.phi) > 0 ? 'd' : 'i');
    const k = o.r.first + '|' + o.r.before + '|' + o.r.seq.slice(0, 3) + '|' + s;
    if (seen.has(k) || o.p < 0.04) continue; seen.add(k); res.push(o);
    if (res.length >= 8) break;
  }
  /* Dos carambolas por delante: valor = p + p·(acierto de la siguiente).
     Solo se estudian las que llegan al menos a la mitad de la mejor. */
  if (plan && res.length) {
    const top = res.filter(o => o.p >= res[0].p / 2); let i = 0;
    for (const o of top) { const it = after(pos, o.sh, lv); let q; while (!(q = it.next()).done) yield 0.99; o.nx = q.value; i++; }
    const k = top.filter(o => o.nx !== null), m = k.length ? k.reduce((a, o) => a + o.nx, 0) / k.length : 0;
    res.forEach(o => { o.val = o.p * (1 + (o.nx == null ? m : o.nx)); });
    res.sort((x, y) => y.val - x.val);
  }
  return res;
}
