/* Motor físico de carambolas a tres bandas.
   Unidades SI. Mesa de match: 1,42 x 2,84 m, bolas de 61,5 mm.
   x: ancho (0..1,42), y: largo (0..2,84), vista desde arriba. */

export const W = 1.42, H = 2.84, R = 0.03075, D = 2 * R, G = 9.81;
const TH = Math.asin(0.037 / R - 1), ST = Math.sin(TH), CT = Math.cos(TH); // altura de banda 37 mm
export const CLOTH = { // rodadura, rebote
  rapido: { mr: 0.0055, ec: 0.90 },
  medio: { mr: 0.0075, ec: 0.87 },
  lento: { mr: 0.0105, ec: 0.83 }
};
export const P = { mr: 0.0075, ec: 0.87, ms: 0.17, asp: 8, fc: 0.2, eb: 0.95, mb: 0.05, q: 1 };
export function setCloth(n) { Object.assign(P, CLOTH[n] || CLOTH.medio); }

// estado: 7 números por bola: x y vx vy wx wy wz
const S = new Float64Array(21);

function move(o, dt) {
  let vx = S[o + 2], vy = S[o + 3];
  const wz = S[o + 6];
  if (wz !== 0) { const d = P.asp * dt; S[o + 6] = Math.abs(wz) <= d ? 0 : wz - Math.sign(wz) * d; }
  if (vx === 0 && vy === 0 && S[o + 4] === 0 && S[o + 5] === 0) return;
  let ux = vx - R * S[o + 5], uy = vy + R * S[o + 4];
  const u = Math.sqrt(ux * ux + uy * uy);
  let t = dt;
  if (u > 1e-6) {
    const a = P.ms * G, ts = u / (3.5 * a);
    const k = ts < dt ? ts : dt;
    const ax = -a * ux / u, ay = -a * uy / u;
    S[o] += vx * k + 0.5 * ax * k * k; S[o + 1] += vy * k + 0.5 * ay * k * k;
    vx += ax * k; vy += ay * k;
    S[o + 4] += ay * k / (0.4 * R); S[o + 5] -= ax * k / (0.4 * R);
    t = dt - k;
    if (t <= 0) { S[o + 2] = vx; S[o + 3] = vy; return; }
  }
  const v = Math.sqrt(vx * vx + vy * vy), dv = P.mr * G * t;
  if (v <= dv) { S[o + 2] = S[o + 3] = S[o + 4] = S[o + 5] = 0; return; }
  const f = (v - dv) / v, m = (1 + f) * 0.5 * t;
  S[o] += vx * m; S[o + 1] += vy * m;
  vx *= f; vy *= f;
  S[o + 2] = vx; S[o + 3] = vy; S[o + 4] = -vy / R; S[o + 5] = vx / R;
}

// Choque con banda (modelo de Han). n = dirección hacia la banda.
function cushion(o, nx, ny) {
  const vn = S[o + 2] * nx + S[o + 3] * ny;
  if (vn <= 0) return false;
  // ejes locales: X hacia la banda, Y = Z x X
  const tx = -ny, ty = nx;
  const vt = S[o + 2] * tx + S[o + 3] * ty;
  let wX = S[o + 4] * nx + S[o + 5] * ny, wY = S[o + 4] * tx + S[o + 5] * ty, wZ = S[o + 6];
  const sx = vn * ST + R * wY, sy = -vt - R * wZ * CT + R * wX * ST;
  const PE = (1 + P.ec) * vn * CT, s = Math.sqrt(sx * sx + sy * sy);
  const PS = s / 3.5, lim = P.fc * PE;
  const q = s < 1e-9 ? 0 : (PS <= lim ? PS : lim) / s;
  const fx = sx * q, fy = sy * q;
  const PX = -fx * ST - PE * CT, PY = fy, PZ = fx * CT - PE * ST;
  const nvn = vn + PX, nvt = vt + PY, k = 1 / (0.4 * R);
  wX -= k * PY * ST; wY += k * (PX * ST - PZ * CT); wZ += k * PY * CT;
  S[o + 2] = nvn * nx + nvt * tx; S[o + 3] = nvn * ny + nvt * ty;
  S[o + 4] = wX * nx + wY * tx; S[o + 5] = wX * ny + wY * ty; S[o + 6] = wZ;
  return true;
}

// Choque bola-bola con rozamiento. Devuelve true si se acercaban.
function hitBalls(i, j) {
  let dx = S[j] - S[i], dy = S[j + 1] - S[i + 1];
  const d = Math.sqrt(dx * dx + dy * dy); dx /= d; dy /= d;
  const rvx = S[i + 2] - S[j + 2], rvy = S[i + 3] - S[j + 3];
  const vn = rvx * dx + rvy * dy;
  if (vn <= 1e-9) return false;
  // retroceder al instante exacto del contacto
  const back = Math.min((D - d) / vn, 0.01);
  if (back > 0) {
    S[i] -= S[i + 2] * back; S[i + 1] -= S[i + 3] * back; S[j] -= S[j + 2] * back; S[j + 1] -= S[j + 3] * back;
    dx = S[j] - S[i]; dy = S[j + 1] - S[i + 1];
    const e = Math.sqrt(dx * dx + dy * dy); dx /= e; dy /= e;
  }
  const n = rvx * dx + rvy * dy; if (n <= 0) return false;
  const Pn = 0.5 * (1 + P.eb) * n;
  const tx = -dy, ty = dx;
  const st = rvx * tx + rvy * ty + R * (S[i + 6] + S[j + 6]);
  let Pt = -Math.sign(st) * Math.min(P.mb * Pn, Math.abs(st) / 7);
  S[i + 2] += -Pn * dx + Pt * tx; S[i + 3] += -Pn * dy + Pt * ty;
  S[j + 2] += Pn * dx - Pt * tx; S[j + 3] += Pn * dy - Pt * ty;
  S[i + 6] += Pt / (0.4 * R); S[j + 6] += Pt / (0.4 * R);
  return true;
}

/* pos=[[x,y] jugadora,[x,y],[x,y]]; shot={phi,a,b,v}
   a: efecto lateral (+ derecha), b: altura (+ arriba), en radios de bola.
   Devuelve {ok, first, seq, ...}. Con trace guarda recorrido y sucesos. */
export function sim(pos, shot, trace, rest) {
  const dx = Math.cos(shot.phi), dy = Math.sin(shot.phi), v = shot.v;
  for (let i = 0; i < 3; i++) { const o = i * 7; S[o] = pos[i][0]; S[o + 1] = pos[i][1]; for (let k = 2; k < 7; k++) S[o + k] = 0; }
  const w = 2.5 * v / R;
  S[2] = v * dx; S[3] = v * dy; S[4] = -dy * w * shot.b; S[5] = dx * w * shot.b; S[6] = w * shot.a;
  let first = 0, seq = '', before = 0, ok = false, done = false, t = 0, kiss = 0, tEnd = 0, why = '', near = 9;
  let runs = 0, vHit = 0;
  const ev = trace ? [] : null, fr = trace ? [[0, S[0], S[1], S[7], S[8], S[14], S[15]]] : null;
  let nextF = 0;
  const tMax = trace || rest ? 40 : 16;
  while (t < tMax) {
    const v0 = S[2] * S[2] + S[3] * S[3], v1 = S[9] * S[9] + S[10] * S[10], v2 = S[16] * S[16] + S[17] * S[17];
    const vm = Math.max(v0, v1, v2);
    if (vm < 1e-5 && (t > 0.05)) { break; }
    if (!done && v0 < 1e-5 && v1 < 1e-5 && v2 < 1e-5) break;
    const dt = Math.min(0.008, 0.014 / Math.sqrt(vm + 1e-9)) * P.q;
    move(0, dt); if (v1 > 0) move(7, dt); if (v2 > 0) move(14, dt);
    t += dt;
    for (let i = 0; i < 3; i++) {
      const o = i * 7; let c = 0;
      for (let pass = 0; pass < 2; pass++) {
        let nx = 0, ny = 0, pen = 0;
        if (pass === 0) { if (S[o] < R) { nx = -1; pen = R - S[o]; } else if (S[o] > W - R) { nx = 1; pen = S[o] - W + R; } }
        else { if (S[o + 1] < R) { ny = -1; pen = R - S[o + 1]; } else if (S[o + 1] > H - R) { ny = 1; pen = S[o + 1] - H + R; } }
        if (pen <= 0) continue;
        const vn = S[o + 2] * nx + S[o + 3] * ny;
        if (vn > 1e-9) {
          const back = Math.min(pen / vn, 0.01);
          S[o] -= S[o + 2] * back; S[o + 1] -= S[o + 3] * back;
          const vt = -S[o + 2] * ny + S[o + 3] * nx, wz = S[o + 6];
          cushion(o, nx, ny);
          if (i === 0 && !done) {
            c = pass === 0 ? 'L' : 'C'; // larga / corta
            if (seq === '') runs = Math.abs(wz) < 8 ? 0 : (wz * vt < 0 ? 1 : -1);
            seq += c;
            if (ev) ev.push({ t, k: c, x: S[0], y: S[1], n: seq.length });
          }
        }
        if (nx) S[o] = Math.min(Math.max(S[o], R), W - R); else S[o + 1] = Math.min(Math.max(S[o + 1], R), H - R);
      }
    }
    for (let p = 0; p < 3; p++) {
      const i = p < 2 ? 0 : 7, j = p === 0 ? 7 : 14;
      const ex = S[j] - S[i], ey = S[j + 1] - S[i + 1], d2 = ex * ex + ey * ey;
      if (d2 < D * D) {
        const sp = Math.hypot(S[2], S[3]);
        if (hitBalls(i, j)) {
          if (p < 2) {
            const b = p + 1;
            if (!first) { first = b; before = seq.length; if (ev) ev.push({ t, k: 'B', b, x: S[0], y: S[1], ox: S[j], oy: S[j + 1] }); }
            else if (b !== first) {
              if (!done) {
                done = true; tEnd = t; ok = seq.length >= 3; vHit = sp; if (!ok) why = 'bandas';
                if (ev) ev.push({ t, k: 'F', b, x: S[0], y: S[1], ok });
                if (!trace && !(rest && ok)) return { ok, first, seq, before, kiss, t, why, runs, vHit };
              }
            } else if (!done) { kiss++; if (ev) ev.push({ t, k: 'K', x: S[0], y: S[1] }); }
          } else if (!done) { kiss += 1; if (ev) ev.push({ t, k: 'K', x: S[7], y: S[8] }); }
        }
      }
    }
    if (trace) { if (t >= nextF) { fr.push([t, S[0], S[1], S[7], S[8], S[14], S[15]]); nextF = t + 0.012; } if (done && t > tEnd + 1.6 && !(rest && ok)) break; }
    else if (v0 < 1e-5 && t > 0.1 && !(rest && done)) break;
  }
  if (!done) why = first ? 'segunda' : 'primera';
  const r = { ok, first, seq, before, kiss, t: done ? tEnd : t, why, runs, vHit };
  if (rest) r.end = [0, 7, 14].map(o => [S[o], S[o + 1]]);
  if (trace) { r.ev = ev; r.fr = fr; r.total = t; }
  return r;
}

// ángulo de tiro para golpear la bola b con desplazamiento s (−1..1, + = pasar por la derecha)
export function aimAt(pos, b, s) {
  const dx = pos[b][0] - pos[0][0], dy = pos[b][1] - pos[0][1], d = Math.hypot(dx, dy);
  return Math.atan2(dy, dx) - Math.asin(Math.max(-1, Math.min(1, s * D / d)));
}
// desplazamiento real con que la línea de tiro pasa por la bola b
export function offsetOf(pos, b, phi) {
  const dx = pos[b][0] - pos[0][0], dy = pos[b][1] - pos[0][1];
  return (Math.cos(phi) * dy - Math.sin(phi) * dx) / D;
}

export const _S = S;
