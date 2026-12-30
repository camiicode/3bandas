/* Mesa: dibujo en canvas y arrastre de bolas. */
import * as E from './engine.js';
import { RAIL, TW, TH, COL, st, vm, ids, pos } from './state.js';
import { layout, fitTable } from './layout.js';

const cv = document.getElementById('tb'), g = cv.getContext('2d'), stage = document.getElementById('stage');
let k = 1, cw = 0, ch = 0, ox = 0, oy = 0;
const cbs = { onStop() {}, onEdit() {}, onEnd() {} };

export const AC = ['#ffffff', '#ffd84d', '#ffa184', '#9df29b'];

export function initTable(callbacks) { Object.assign(cbs, callbacks); }

export function size() {
  const L = layout(stage.clientWidth, stage.clientHeight), f = fitTable(L.stageW, L.stageH, TW, TH, L.pad, L.top, L.bottom);
  cw = L.stageW; ch = L.stageH; k = f.k; ox = f.ox; oy = f.oy;
  const q = window.devicePixelRatio || 1; cv.width = cw * q; cv.height = ch * q; cv.style.width = cw + 'px'; cv.style.height = ch + 'px';
  g.setTransform(q, 0, 0, q, 0, 0); if (vm.cur && !vm.alts) dock(); draw();
}

const X = x => ox + (x + RAIL) * k, Y = y => oy + (TH - y - RAIL) * k;
function line(pts, c, w, dash) { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(X(p[0]), Y(p[1])) : g.moveTo(X(p[0]), Y(p[1]))); g.strokeStyle = c; g.lineWidth = w; g.setLineDash(dash || []); g.stroke(); g.setLineDash([]); }
function ball(p, c, big) {
  const r = E.R * k * (big ? 1.25 : 1.08), x = X(p[0]), y = Y(p[1]);
  g.beginPath(); g.arc(x + 1.2, y + 1.8, r, 0, 7); g.fillStyle = '#0005'; g.fill();
  g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = c; g.fill();
  g.beginPath(); g.arc(x - r * .33, y - r * .36, r * .24, 0, 7); g.fillStyle = '#fffb'; g.fill();
}

export function draw() {
  const { alts, tr, anim, drag, cur } = vm;
  g.clearRect(0, 0, cw, ch);
  const m = 0.035; g.fillStyle = '#14527b'; g.fillRect(X(-m), Y(E.H + m), (E.W + 2 * m) * k, (E.H + 2 * m) * k);
  g.fillStyle = '#1c6a9c'; g.fillRect(X(0), Y(E.H), E.W * k, E.H * k);
  g.fillStyle = '#e9dcc2'; const d = 0.06, dot = (x, y) => { g.beginPath(); g.arc(X(x), Y(y), Math.max(1.5, .008 * k), 0, 7); g.fill(); };
  for (let i = 0; i <= 8; i++) { dot(-d, i * E.H / 8); dot(E.W + d, i * E.H / 8); }
  for (let i = 0; i <= 4; i++) { dot(i * E.W / 4, -d); dot(i * E.W / 4, E.H + d); }
  const id = ids(), P = pos();
  if (alts && !drag) drawAlts();
  if (tr && !drag && !alts) {
    const F = tr.fr, tE = tr.ok ? tr.t : tr.total, U = F.filter(f => f[0] <= tE + 0.01);
    if (!anim) {
      line(U.map(f => [f[3], f[4]]), COL[id[1]] + '99', 1.5, [2, 4]); line(U.map(f => [f[5], f[6]]), '#ff8a75cc', 1.5, [2, 4]);
      const cp = [[F[0][1], F[0][2]]]; let ei = 0;
      for (const f of U) { while (ei < tr.ev.length && tr.ev[ei].t <= f[0]) { const e = tr.ev[ei++]; if (e.k !== 'K' && e.t <= tE + 1e-9) cp.push([e.x, e.y]); } cp.push([f[1], f[2]]); }
      line(cp, '#0a2f4a88', 4.5); line(cp, '#fff', 2);
      // taco
      const a = cur.phi, c = P[0], q = (r, o) => [c[0] - Math.cos(a) * r, c[1] - Math.sin(a) * r];
      g.save(); g.beginPath(); g.rect(0, 0, cw, ch); g.clip(); g.lineCap = 'round'; line([q(.05), q(.62)], '#e9c891', 3.5); line([q(.05), q(.064)], '#6db9e8', 3.5); g.lineCap = 'butt'; g.restore();
      for (const e of tr.ev) {
        if (e.k === 'B' || e.k === 'F') { g.beginPath(); g.arc(X(e.x), Y(e.y), E.R * k, 0, 7); g.strokeStyle = '#fff'; g.lineWidth = 1.4; g.stroke(); }
      }
    }
  }
  if (anim) { const f = anim.f; id.forEach((b, i) => ball([f[1 + 2 * i], f[2 + 2 * i]], COL[b])); }
  else id.slice().reverse().forEach(b => ball(st.balls[b], COL[b], drag && drag.b === b));
  if (tr && !drag && !alts) {
    const now = anim ? anim.f[0] : 1e9;
    for (const e of tr.ev) if ((e.k === 'L' || e.k === 'C') && e.t <= now) {
      const nx = e.k === 'L' ? Math.sign(e.x - E.W / 2) : 0, ny = e.k === 'C' ? Math.sign(e.y - E.H / 2) : 0;
      const x = X(e.x + nx * .051), y = Y(e.y + ny * .051);
      g.beginPath(); g.arc(x, y, 8.5, 0, 7); g.fillStyle = e.n <= 3 ? '#f0b93a' : '#d8c9b2'; g.fill();
      g.fillStyle = '#241a05'; g.font = '600 13px "Barlow Condensed",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(e.n, x, y + .5);
    }
  }
  if (drag) { const p = st.balls[drag.b]; g.beginPath(); g.arc(X(p[0]), Y(p[1]), 26, 0, 7); g.strokeStyle = '#fff9'; g.lineWidth = 2; g.stroke(); }
}

function drawAlts() {
  vm.alts.slice().reverse().forEach(a => {
    const c = AC[a.n], cp = [], ev = a.tr.ev.filter(e => e.k !== 'K' && e.t <= a.tr.t + 1e-9); let j = 0;
    for (const f of a.tr.fr) { if (f[0] > a.tr.t + .01) break; while (j < ev.length && ev[j].t <= f[0]) { cp.push([ev[j].x, ev[j].y]); j++; } cp.push([f[1], f[2]]); }
    line(cp, '#0a2f4a99', 5); line(cp, c, 2.4);
    const e = ev.find(q => q.k === 'B'); g.beginPath(); g.arc(X(e.x), Y(e.y), E.R * k, 0, 7); g.strokeStyle = c; g.lineWidth = 1.6; g.stroke();
  });
}

// coloca el panel lateral donde menos tape bolas y recorrido
export function dock() {
  const tr = vm.tr; if (!tr) return;
  const w = st.open ? 118 : 38, h = st.open ? 300 : 84, y0 = 48, y1 = ch - 60 - h, P = []; let best = null;
  for (const f of tr.fr) if (f[0] <= tr.t) P.push([X(f[1]), Y(f[2]), 1]);
  pos().forEach(p => P.push([X(p[0]), Y(p[1]), 60])); const tot = P.length;
  for (const s of ['r', 'l']) for (let i = 0; i <= 8; i++) {
    const y = y0 + (y1 - y0) * i / 8, a = s === 'r' ? cw - w - 8 : -8, c = P.reduce((n, p) => n + (p[0] > a && p[0] < a + w + 16 && p[1] > y - 10 && p[1] < y + h + 10 ? p[2] : 0), 0) + Math.abs(i - 4) * .4 + (s === 'l' ? 1 : 0);
    if (!best || c < best.c) best = { c, s, y };
  }
  const e = document.getElementById('side'); e.hidden = false; e.className = best.s + (st.open ? ' open' : ''); e.style.top = best.y + 'px'; e.style.height = h + 'px';
}

const inX = x => Math.min(Math.max(x, E.R + .001), E.W - E.R - .001), inY = y => Math.min(Math.max(y, E.R + .001), E.H - E.R - .001);
export function place(b, x, y) {
  x = inX(x); y = inY(y);
  for (let it = 0; it < 12; it++) for (const n of ['w', 'y', 'r']) if (n !== b) {
    const q = st.balls[n]; let dx = x - q[0], dy = y - q[1], d = Math.hypot(dx, dy), m = E.D + .003;
    if (d < m) { if (d < 1e-6) { dx = 1; dy = .3; d = 1.044; } x = inX(q[0] + dx / d * m + (it > 5 ? .01 : 0)); y = inY(q[1] + dy / d * m + (it > 5 ? .01 : 0)); }
  }
  for (const n of ['w', 'y', 'r']) if (n !== b && Math.hypot(x - st.balls[n][0], y - st.balls[n][1]) < E.D + .001) return;
  st.balls[b] = [x, y];
}

const pt = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left - ox) / k - RAIL, TH - (e.clientY - r.top - oy) / k - RAIL]; };
cv.addEventListener('pointerdown', e => {
  if (e.button !== 0) return;
  cbs.onStop(); const p = pt(e); let b = null, bd = 30 / k;
  for (const n of ['w', 'y', 'r']) { const d = Math.hypot(p[0] - st.balls[n][0], p[1] - st.balls[n][1]); if (d < bd) { bd = d; b = n; } }
  if (!b) return; try { cv.setPointerCapture(e.pointerId); } catch (_) {}
  vm.drag = { b, dx: st.balls[b][0] - p[0], dy: st.balls[b][1] - p[1], moved: false, sx: p[0], sy: p[1] }; draw();
});
cv.addEventListener('pointermove', e => {
  if (!vm.drag) return; const p = pt(e);
  if (!vm.drag.moved) { if (Math.hypot(p[0] - vm.drag.sx, p[1] - vm.drag.sy) * k < 4) return; vm.drag.moved = true; cbs.onEdit(); }
  place(vm.drag.b, p[0] + vm.drag.dx, p[1] + vm.drag.dy); draw();
});
const end = () => { if (!vm.drag) return; const m = vm.drag.moved; vm.drag = null; if (m) { cbs.onEnd(); } else draw(); };
cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
