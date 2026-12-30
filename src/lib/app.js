/* Controles, paneles, búsqueda, animación y ajustes. */
import * as E from './engine.js';
import { search } from './solver.js';
import { COL, NOM, INI, st, vm, save, ids, pos, num, esSalida } from './state.js';
import { AC, initTable, size, draw, dock } from './table.js';
import { layout, sheetVisibility } from './layout.js';
import { photoToTable, applyH, detectBalls, fitBalls, warpImage } from './photo.js';
import { shortcut, wheelForce } from './shortcuts.js';
import { createHistory } from './history.js';
import { encodePosition, shareUrl, readHash } from './share.js';
import { positionKey, pushShot, formatWhen } from './shotlog.js';

const $ = id => document.getElementById(id);
const now = $('now');
const NO_SHOT = 'No encontré una carambola con margen suficiente. Mueve un poco las bolas o prueba con el nivel Avanzado en Ajustes.';
const isDesk = () => document.documentElement.classList.contains('desk');
/* ---------- enlace con posición compartida ---------- */
const shared = readHash(location.hash);
if (shared) {
  st.balls = shared.balls; st.cue = shared.cue; save();
  try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
}
/* ---------- historial de posiciones ---------- */
const hist = createHistory(30); hist.reset(st.balls);
function histUI() { $('pUndo').disabled = !hist.canUndo(); $('pRedo').disabled = !hist.canRedo(); }
function recordPos() { hist.record(st.balls); histUI(); }
function applyPos(b) { st.balls = b; save(); find(); histUI(); }
function undoPos() { const b = hist.undo(); if (b) applyPos(b); }
function redoPos() { const b = hist.redo(); if (b) applyPos(b); }

/* ---------- historial de jugadas de la sesión ---------- */
let shotsLog = [];
function logShot() {
  const o = vm.shots[0]; if (!o) return;
  const key = positionKey(st.cue, st.balls);
  shotsLog = pushShot(shotsLog, { key, at: Date.now(), label: name(o.r), p: o.p, cue: st.cue, balls: JSON.parse(JSON.stringify(st.balls)) });
}
function histListUI() {
  const box = $('histList'), now = Date.now();
  if (!shotsLog.length) {
    const p = document.createElement('p'); p.textContent = 'Aún no hay jugadas. Mueve las bolas o elige una posición para que aparezcan.'; p.style.margin = 0;
    return box.replaceChildren(p);
  }
  box.replaceChildren(...shotsLog.map(e => {
    const r = document.createElement('div'), b = document.createElement('button'); r.className = 'row';
    b.textContent = `${e.label} · ${Math.round(e.p * 100)} % — ${formatWhen(now, e.at)}`;
    b.onclick = () => {
      st.cue = e.cue; cueUI(); st.balls = JSON.parse(JSON.stringify(e.balls));
      recordPos(); save(); $('dHist').close(); find();
    };
    r.append(b); return r;
  }));
}

/* ---------- comparar: varias jugadas a la vez ---------- */
function good() { // las que superan 25 % y la mitad de la mejor; como mucho 3
  const m = Math.max(0, ...vm.shots.map(o => o.p)); return vm.shots.map((o, i) => ({ o, i })).filter(a => a.o.p >= Math.max(.25, m / 2)).slice(0, 3);
}
function compare(v) {
  vm.alts = null; $('alt').hidden = true; $('cmp').setAttribute('aria-pressed', false);
  if (!v) return;
  stop(); if (vm.vary) $('fin').onclick(); sheet(false); $('side').hidden = true; $('cmp').setAttribute('aria-pressed', true);
  vm.alts = good().map((a, n) => ({ i: a.i, n, o: a.o, tr: E.sim(pos(), a.o.sh, true) }));
  $('alt').replaceChildren(...vm.alts.map(a => {
    const b = document.createElement('button'), d = document.createElement('i'); d.style.background = AC[a.n];
    b.append(d, Math.round(a.o.p * 100) + ' %'); b.setAttribute('aria-label', name(a.o.r)); b.onclick = () => pick(a.i); return b;
  })); $('alt').hidden = false; draw();
}
$('cmp').onclick = () => { if (vm.alts) { compare(false); dock(); draw(); } else compare(true); };

/* ---------- búsqueda ---------- */
function clear() { stop(); compare(false); $('cmp').disabled = true; vm.shots = []; vm.sel = -1; vm.cur = null; vm.tr = null; sheet(false); $('adj').hidden = true; vm.vary = false; $('side').hidden = true; bar(); $('list').textContent = ''; $('ttl').textContent = ''; $('sub').textContent = ''; $('tips').replaceChildren(); gauges(); }
function find() {
  clear(); E.setCloth(st.cl); const me = ++vm.job, it = search(pos().map(p => p.slice()), st.lv, esSalida(), st.plan === 'si'), pb = $('prog').firstElementChild;
  vm.busy = true; msg('Buscando jugadas…'); draw();
  (function step() {
    if (me !== vm.job) return; const t = performance.now(); let r;
    do r = it.next(); while (!r.done && performance.now() - t < 24);
    if (!r.done) { pb.style.width = (r.value * 100).toFixed(0) + '%'; return void setTimeout(step, 0); }
    vm.busy = false; pb.style.width = '0'; vm.shots = r.value; listing();
    $('cmp').disabled = good().length < 2; if (vm.shots.length) { pick(0); logShot(); } else { msg(NO_SHOT); $('ttl').textContent = 'Sin jugadas'; $('sub').textContent = NO_SHOT; }
  })();
}
function msg(t) { now.children[0].textContent = ''; now.children[1].textContent = t; }
function bar() {
  const o = vm.shots[vm.sel]; now.children[2].style.display = o ? '' : 'none'; now.disabled = !o; now.style.opacity = 1;
  $('prev').disabled = !o || vm.sel === 0; $('next').disabled = !o || vm.sel === vm.shots.length - 1; $('go').disabled = !o;
  if (o) { now.children[0].textContent = Math.round(o.p * 100) + '\u00a0%'; now.children[1].textContent = name(o.r) + ', ' + (vm.sel + 1) + '\u00a0de\u00a0' + vm.shots.length; }
}
function sheet(v) {
  const s = sheetVisibility(!!v, isDesk());
  $('low').hidden = s.lowHidden; $('shade').hidden = s.shadeHidden;
  if (v) { $('low').scrollTop = 0; const c = $('list').children[vm.sel]; if (c) c.scrollIntoView({ inline: 'nearest', block: 'nearest' }); }
}
const L = c => c === 'L' ? 'larga' : 'corta';
function name(r) {
  if (r.before >= 3) return 'Tres bandas antes'; if (r.before === 2) return 'Dos bandas antes'; if (r.before === 1) return 'Banda antes';
  const s = r.seq.slice(0, 3);
  if (s === 'LLL') return 'Cruzada'; if (r.seq.length >= 5) return 'Vuelta de ' + r.seq.length + ' bandas';
  if (r.runs < 0) return 'Contraefecto';
  return { LCL: 'Natural por la larga', CLC: 'Natural por la corta', CLL: 'Corta y dos largas', LLC: 'Dos largas y corta', LCC: 'Larga y dos cortas', CCL: 'Dos cortas y larga', CCC: 'De corta a corta' }[s] || 'Tres bandas';
}
function listing() {
  $('list').replaceChildren(...vm.shots.map((o, i) => {
    const b = document.createElement('button'); b.className = 's'; b.innerHTML = '<b></b><span></span>';
    b.firstChild.textContent = Math.round(o.p * 100) + ' %'; b.lastChild.textContent = name(o.r); b.onclick = () => pick(i); return b;
  })); $('list').scrollLeft = 0;
}
function pick(i) {
  compare(false);
  stop(); vm.sel = i; vm.cur = Object.assign({}, vm.shots[i].sh); setVar(false); show(); bar();
  [...$('list').children].forEach((c, j) => c.setAttribute('aria-pressed', j === i));
}
function show() {
  vm.tr = E.sim(pos(), vm.cur, true, true); const o = vm.shots[vm.sel];
  $('ttl').textContent = name(o.r);
  const q = o.r.seq, w = [...q].map(L), n = ids(), fb = NOM[n[o.r.first]];
  if (o.r.before) w.splice(o.r.before, 0, fb); else w.unshift(fb);
  w.push(NOM[n[3 - o.r.first]]); $('sub').textContent = w.join(' → ') + (esSalida() ? '. En la salida hay que tocar primero la roja.' : '');
  gauges(); tips(o); dock(); draw();
}

/* ---------- indicadores ---------- */
function frac(f) { return f > .92 ? 'Llena' : f > .7 ? '3/4 de bola' : f > .58 ? '2/3 de bola' : f > .42 ? 'Media bola' : f > .29 ? '1/3 de bola' : f > .18 ? '1/4 de bola' : f > .09 ? 'Fina' : 'Muy fina'; }
function hour(a, b) { let h = Math.atan2(a, b) / Math.PI * 6; if (h < 0) h += 12; let q = Math.round(h * 2) / 2; if (q >= 12) q -= 12; const f = Math.floor(q) || 12; return f + (q % 1 ? ':30' : ''); }
const lasRel = h => (/^1(:|$)/.test(h) ? 'la ' : 'las ') + h;
const mm = () => Math.round(Math.hypot(vm.cur.a, vm.cur.b) * E.R * 1000);
const pow = v => v < 2 ? 1 : v < 2.8 ? 2 : v < 3.8 ? 3 : v < 4.9 ? 4 : 5, PN = ['', 'Suave', 'Media suave', 'Media', 'Fuerte', 'Muy fuerte'];
// diamante de la primera banda hacia donde apunta la línea del taco
function aimRail() {
  const cur = vm.cur, c = pos()[0], dx = Math.cos(cur.phi), dy = Math.sin(cur.phi), o = .06;
  const tx = dx > 0 ? (E.W + o - c[0]) / dx : dx < 0 ? (-o - c[0]) / dx : 1e9, ty = dy > 0 ? (E.H + o - c[1]) / dy : dy < 0 ? (-o - c[1]) / dy : 1e9;
  return tx < ty ? { t: 'larga ' + (dx > 0 ? 'derecha' : 'izquierda'), n: Math.min(8, Math.max(0, (c[1] + dy * tx) / E.H * 8)), from: 'abajo' }
    : { t: 'corta de ' + (dy > 0 ? 'arriba' : 'abajo'), n: Math.min(4, Math.max(0, (c[0] + dx * ty) / E.W * 4)), from: 'la izquierda' };
}
function gauges() {
  const cur = vm.cur, tr = vm.tr;
  const cc = COL[st.cue];
  let s = `<circle r="46" fill="${cc}"/><path d="M-46 0H46M0-46V46" stroke="#0003"/><circle r="25" fill="none" stroke="#0003" stroke-dasharray="3 3"/>`;
  if (cur) s += `<circle cx="${cur.a * 46}" cy="${-cur.b * 46}" r="8.5" fill="#d92c1a" stroke="#fff" stroke-width="1.5"/>`;
  $('gA').innerHTML = $('gM').innerHTML = s; $('tA').textContent = cur ? (mm() < 3 ? 'Centro' : 'A ' + lasRel(hour(cur.a, cur.b)) + ', ' + mm() + '\u00a0mm') : '–';
  const lit = cur ? pow(cur.v) : 0; [...$('pips').children].forEach((e, i) => { e.className = i < lit ? 'on' : ''; e.style.height = 6 + i * 3 + 'px'; });
  $('tF').textContent = lit ? PN[lit] : '–';
  if (!cur || !tr) { $('gB').innerHTML = `<circle r="26" fill="#3b3028"/>`; $('tB').textContent = '–'; $('hB').textContent = 'Cantidad'; return; }
  const o = vm.shots[vm.sel].r;
  if (o.before) {
    const a = aimRail(); $('hB').textContent = 'Apunta a banda';
    let h = '<path d="M-52 8H52" stroke="#1c6a9c" stroke-width="10"/><path d="M-52-6H52" stroke="#4a2c1c" stroke-width="18"/>'; const c = Math.floor(a.n);
    for (let i = -1; i <= 2; i++) { const x = (c + i - a.n) * 34; if (Math.abs(x) < 52 && c + i >= 0) h += `<circle cx="${x}" cy="-6" r="2.6" fill="#e9dcc2"/><text x="${x}" y="-20" fill="#b3a493" font-size="14" text-anchor="middle" font-family="Barlow">${c + i}</text>`; }
    $('gB').innerHTML = h + '<path d="M0 34V0M-5 8L0-1L5 8" stroke="#f0b93a" stroke-width="3" fill="none"/>'; $('tB').textContent = 'Diamante ' + num(a.n);
  } else {
    const f = E.offsetOf(pos(), o.first, cur.phi), oc = COL[ids()[o.first]]; $('hB').textContent = 'Cantidad';
    $('gB').innerHTML = `<g transform="translate(${-f * 26})"><circle r="26" fill="${oc}"/><circle cx="${f * 52}" r="26" fill="${cc}" fill-opacity=".5" stroke="#fff" stroke-width="2" stroke-dasharray="4 3"/></g>`;
    $('tB').textContent = Math.abs(f) >= 1 ? 'No la toca' : frac(1 - Math.abs(f)) + (Math.abs(f) > .08 ? (f > 0 ? ', derecha' : ', izquierda') : '');
  }
}

/* ---------- recomendaciones ---------- */
function largos(v) { // recorrido de la bola sola, a lo largo de la mesa
  const r = E.sim([[.71, .4], [.04, .04], [1.38, .04]], { phi: Math.PI / 2, a: 0, b: .2, v }, true); let s = 0;
  for (let i = 1; i < r.fr.length; i++) s += Math.hypot(r.fr[i][1] - r.fr[i - 1][1], r.fr[i][2] - r.fr[i - 1][2]); return s / E.H;
}
function tips(o) {
  const cur = vm.cur, T = [], r = o.r, n = ids(), f = r.before ? 0 : E.offsetOf(pos(), r.first, cur.phi), a = cur.a, b = cur.b, fn = NOM[n[r.first]], sn = NOM[n[3 - r.first]];
  if (r.before) { const q = aimRail(); T.push(['Dónde apuntar', `Línea del taco al diamante ${num(q.n)} de la banda ${q.t}, contando desde ${q.from}. La bola toca ${r.before === 1 ? 'una banda' : r.before + ' bandas'} antes de llegar a ${fn}.`]); }
  else { const s = Math.abs(f), m = Math.round(s * E.D * 1000); T.push(['Dónde apuntar', s < .08 ? `De lleno al centro de ${fn}.` : `Toma ${fn} por su lado ${f > 0 ? 'derecho' : 'izquierdo'}: ${frac(1 - s).toLowerCase()}. La línea del taco pasa ${m} mm a la ${f > 0 ? 'derecha' : 'izquierda'} de su centro` + (m > 31 ? `, es decir, ${m - 31} mm por fuera del borde.` : ', todavía dentro de la bola.')]); }
  const lat = Math.abs(a) < .08 ? 'sin efecto lateral' : `efecto ${Math.abs(a) < .28 ? 'moderado' : 'máximo o casi'} a la ${a > 0 ? 'derecha' : 'izquierda'}`;
  const alt = b > .15 ? 'taco alto' : b < -.12 ? 'taco bajo' : 'a media altura';
  const run = r.runs > 0 ? ' En la primera banda el efecto va a favor: la bola abre y corre más.' : r.runs < 0 ? ' En la primera banda el efecto va en contra: la bola frena y cierra el ángulo.' : '';
  T.push(['Efecto', `${lat[0].toUpperCase() + lat.slice(1)}, ${alt}.` + run]);
  T.push(['Fuerza', `${PN[pow(cur.v)]}: como para que la bola sola recorra unos ${num(largos(cur.v))} largos de mesa.`]);
  let go = b < -.12 ? 'Golpe seco con el taco nivelado; no lo levantes de atrás.' : b > .15 ? 'Acompaña: deja que la suela siga unos 15 cm después de la bola.' : 'Taco nivelado y golpe parejo, acompañando unos 10 cm.';
  if (!r.before && 1 - Math.abs(f) < .25) go += ' Es bola fina: fija la vista en el borde y no aceleres de golpe.';
  else if (!r.before && 1 - Math.abs(f) > .7) go += ' Es bola gruesa: la jugadora pierde mucha velocidad, atraviésala con decisión.';
  T.push(['El golpe', go]);
  const d = o.d, rate = e => e[1] ? e[0] / e[1] : 0, w = [];
  const lf = rate(d.side[1]), rt = rate(d.side[0]);
  if (Math.abs(lf - rt) > .14) {
    if (r.before || Math.abs(f) < .08) w.push(`si dudas, apunta un poco más a la ${lf > rt ? 'izquierda' : 'derecha'}`);
    else { const thick = f > 0 ? lf : rt, thin = f > 0 ? rt : lf; w.push(`si dudas, tómala más ${thick > thin ? 'gruesa' : 'fina'}`); }
  }
  if (Math.abs(rate(d.pow[1]) - rate(d.pow[0])) > .14) w.push(rate(d.pow[1]) > rate(d.pow[0]) ? 'mejor pasarte de fuerza que quedarte corto' : 'mejor un poco menos de fuerza que de más');
  if (Math.abs(a) > .08 && Math.abs(rate(d.sp[1]) - rate(d.sp[0])) > .14) { const mas = (rate(d.sp[1]) > rate(d.sp[0])) === (a > 0); w.push(mas ? 'no te quedes corto de efecto' : 'no te pases de efecto'); }
  if (w.length) { const s = w.join('; '); T.push(['Hacia dónde fallar', s[0].toUpperCase() + s.slice(1) + '.']); }
  if (d.kiss > .08) T.push(['Cuidado con el choque', `En ${Math.round(d.kiss * 100)} de cada 100 intentos simulados las bolas se estorban y se pierde la carambola. Mira en la animación por dónde se cruzan.`]);
  if (o.nx != null) {
    const all = vm.shots.filter(q => q.nx != null).map(q => q.nx), avg = all.reduce((x, y) => x + y, 0) / all.length, d = o.nx - avg;
    const mp = Math.max(...vm.shots.map(q => q.p));
    T.push(['La siguiente carambola', `Si haces esta, la próxima te quedaría cerca del ${Math.round(o.nx * 20) * 5} % de acierto` + (all.length > 1 && d > .03 ? ', mejor que con las otras opciones.' : all.length > 1 && d < -.03 ? ', peor que con las otras opciones.' : '.') + (vm.sel === 0 && o.p < mp - .005 ? ` Va de primera por eso, aunque otra tiene más acierto ahora (${Math.round(mp * 100)} %).` : '') + ' Con «Ver jugada» ves dónde paran las bolas.']);
  }
  T.push(['Acierto estimado: ' + Math.round(o.p * 100) + ' %', `Simulado con los errores normales de un jugador de nivel ${st.lv}. Sirve para comparar jugadas entre sí; tu mesa puede variar.`]);
  $('tips').replaceChildren(...T.map(([h, t]) => { const li = document.createElement('li'), s = document.createElement('strong'), p = document.createElement('span'); s.textContent = h; p.textContent = t; li.append(s, p); return li; }));
}

/* ---------- animación ---------- */
const PLAY = '<svg viewBox="0 0 18 18" fill="currentColor"><path d="M4 2l12 7-12 7z"/></svg>', PAUSE = '<svg viewBox="0 0 18 18" fill="currentColor"><path d="M3 3h12v12H3z"/></svg>';
function stop() { if (vm.anim) { cancelAnimationFrame(vm.anim.id); vm.anim = null; } $('go').innerHTML = PLAY; }
$('go').onclick = () => {
  if (vm.anim) { stop(); draw(); return; } if (!vm.tr) return;
  sheet(false); $('go').innerHTML = PAUSE; const F = vm.tr.fr; let i = 0, t = 0, last = 0; vm.anim = { f: F[0], id: 0 }; const me = vm.anim;
  const tk = ts => {
    if (vm.anim !== me) return; if (last) t += Math.min(.05, (ts - last) / 1000) * (vm.slow ? .35 : 1) * (vm.tr.ok && t > vm.tr.t + .5 ? 2 : 1); last = ts;
    while (i < F.length - 1 && F[i + 1][0] <= t) i++;
    if (i >= F.length - 1) { vm.anim.f = F[i]; draw(); setTimeout(() => { if (vm.anim === me) { stop(); draw(); } }, 1500); return; }
    const a = F[i], b = F[i + 1], q = Math.max(0, (t - a[0]) / (b[0] - a[0])); vm.anim.f = a.map((x, j) => x + (b[j] - x) * q);
    draw(); vm.anim.id = requestAnimationFrame(tk);
  }; vm.anim.id = requestAnimationFrame(tk);
};
$('slow').onclick = e => { vm.slow = !vm.slow; $('slow').setAttribute('aria-pressed', vm.slow); };

/* ---------- variar ---------- */
function setVar(v) { vm.vary = v; $('adj').hidden = !v; if (v) { if (!st.open) { st.open = true; save(); } sync(); dock(); if (+$('side').offsetTop > window.innerHeight - 510) $('side').style.top = Math.max(48, window.innerHeight - 510) + 'px'; } }
$('var').onclick = () => { stop(); sheet(false); setVar(true); draw(); };
$('fin').onclick = () => { stop(); vm.cur = Object.assign({}, vm.shots[vm.sel].sh); setVar(false); show(); };
$('now').onclick = () => { if (vm.shots[vm.sel]) { if (vm.vary) $('fin').onclick(); sheet(true); } };
$('hide').onclick = $('shade').onclick = () => sheet(false);
$('prev').onclick = () => pick(vm.sel - 1); $('next').onclick = () => pick(vm.sel + 1);
$('tab').onclick = () => { st.open = !st.open; save(); dock(); };
$('undo').onclick = () => { vm.cur = Object.assign({}, vm.shots[vm.sel].sh); redo(); sync(); };
function sync() {
  const r = vm.shots[vm.sel].r;
  $('rS').value = r.before ? 0 : Math.round(E.offsetOf(pos(), r.first, vm.cur.phi) * 100); $('rV').value = Math.round(vm.cur.v * 10); labels();
}
function labels() {
  const r = vm.shots[vm.sel].r, tr = vm.tr;
  $('lS').textContent = r.before ? 'Mira: ' + $('tB').textContent.toLowerCase() : $('tB').textContent;
  $('lV').textContent = 'Fuerza: ' + PN[pow(vm.cur.v)].toLowerCase();
  $('res').className = tr.ok ? 'ok' : 'no';
  $('res').textContent = tr.ok ? `Carambola con ${tr.seq.length} bandas` : tr.why === 'bandas' ? `No vale: llega con ${tr.seq.length} ${tr.seq.length === 1 ? 'banda' : 'bandas'}` : tr.why === 'segunda' ? 'Falla: no llega a la otra bola' : 'Falla: no toca ninguna bola';
}
function redo() { stop(); vm.tr = E.sim(pos(), vm.cur, true, true); gauges(); labels(); draw(); }
$('rS').oninput = e => { const r = vm.shots[vm.sel].r, v = +e.target.value; vm.cur.phi = r.before ? vm.shots[vm.sel].sh.phi - v / 100 * .1 : E.aimAt(pos(), r.first, v / 100); redo(); };
$('rV').oninput = e => { vm.cur.v = e.target.value / 10; redo(); };
let da = false; const gA = $('gA');
const mv = e => { if (!da || !vm.cur) return; const q = gA.getBoundingClientRect(); let a = ((e.clientX - q.left) / q.width - .5) * 100 / 46, b = -((e.clientY - q.top) / q.height - .5) * 100 / 46; const m = Math.hypot(a, b); if (m > .54) { a *= .54 / m; b *= .54 / m; } vm.cur.a = a; vm.cur.b = b; redo(); };
gA.addEventListener('pointerdown', e => { if (!vm.cur) return; if (!vm.vary) setVar(true); da = true; try { gA.setPointerCapture(e.pointerId); } catch (_) {} mv(e); });
gA.addEventListener('pointermove', mv); ['pointerup', 'pointercancel'].forEach(n => gA.addEventListener(n, () => { da = false; }));

/* ---------- posición y ajustes ---------- */
function cueUI() { $('cueC').setAttribute('fill', COL[st.cue]); $('cueT').textContent = st.cue === 'w' ? 'Blanca' : 'Amarilla'; }
$('cue').onclick = () => { st.cue = st.cue === 'w' ? 'y' : 'w'; save(); cueUI(); find(); };
document.querySelectorAll('dialog').forEach(d => { d.addEventListener('click', e => { if (e.target === d || e.target.hasAttribute('data-close')) d.close(); }); });
const setB = b => { st.balls = JSON.parse(JSON.stringify(b)); recordPos(); save(); $('dPos').close(); find(); };
$('bPos').onclick = () => { savedUI(); $('pShare').textContent = 'Compartir posición'; $('dPos').showModal(); };
$('pIni').onclick = () => { st.cue = 'w'; cueUI(); setB(INI); };
$('pMir').onclick = () => { const b = {}; for (const n in st.balls) b[n] = [E.W - st.balls[n][0], st.balls[n][1]]; setB(b); };
$('pRnd').onclick = () => { let b; const q = () => [.05 + Math.random() * (E.W - .1), .05 + Math.random() * (E.H - .1)], d = (x, y) => Math.hypot(x[0] - y[0], x[1] - y[1]); do b = { w: q(), y: q(), r: q() }; while (d(b.w, b.y) < .1 || d(b.w, b.r) < .1 || d(b.y, b.r) < .1); setB(b); };
$('pSave').onclick = () => { st.sn = (st.sn || 0) + 1; st.saved.unshift({ n: 'Posición ' + st.sn, b: JSON.parse(JSON.stringify(st.balls)), c: st.cue }); save(); savedUI(); };
$('pUndo').onclick = undoPos; $('pRedo').onclick = redoPos;
$('pHist').onclick = () => { histListUI(); $('dPos').close(); $('dHist').showModal(); };
$('pShare').onclick = async () => {
  const btn = $('pShare'), url = shareUrl(location.href, encodePosition(st.balls, st.cue));
  try {
    if (navigator.share) { await navigator.share({ title: '3 Bandas', text: 'Mira esta posición de tres bandas', url }); return; }
  } catch (e) { if (e && e.name === 'AbortError') return; }
  try {
    await navigator.clipboard.writeText(url);
    btn.textContent = 'Enlace copiado'; setTimeout(() => { btn.textContent = 'Compartir posición'; }, 1800);
  } catch (e) { window.prompt('Copia este enlace para compartir la posición:', url); }
};
function savedUI() {
  if (!st.saved.length) { const p = document.createElement('p'); p.textContent = 'Aún no has guardado ninguna.'; p.style.margin = 0; return $('saved').replaceChildren(p); }
  $('saved').replaceChildren(...st.saved.map((s, i) => {
    const r = document.createElement('div'); r.className = 'row'; const a = document.createElement('button'), x = document.createElement('button');
    a.textContent = s.n; a.onclick = () => { st.cue = s.c; cueUI(); setB(s.b); }; x.textContent = 'Borrar'; x.onclick = () => { st.saved.splice(i, 1); save(); savedUI(); }; r.append(a, x); return r;
  }));
}
let dirty = false, rotated = false;
function seg(id, key) { const u = () => [...$(id).children].forEach(b => b.setAttribute('aria-pressed', b.dataset.v === st[key])); [...$(id).children].forEach(b => { b.onclick = () => { if (st[key] !== b.dataset.v) { st[key] = b.dataset.v; dirty = true; save(); u(); } }; }); u(); }
seg('sPl', 'plan'); seg('sLv', 'lv'); seg('sCl', 'cl');
$('bSet').onclick = () => $('dSet').showModal(); $('dSet').addEventListener('close', () => { if (dirty) { dirty = false; find(); } });

/* ---------- importar foto ---------- */
const ph = { img: null, iw: 0, ih: 0, data: null, corners: [], balls: null, drag: null, view: null };
const phCv = $('phCv'), phCtx = phCv.getContext('2d'), PH_KINDS = ['w', 'y', 'r'];
function phLayout() {
  const r = phCv.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
  const cw = Math.max(1, Math.round(r.width)), ch = Math.max(1, Math.round(r.height));
  if (phCv.width !== Math.round(cw * dpr) || phCv.height !== Math.round(ch * dpr)) { phCv.width = Math.round(cw * dpr); phCv.height = Math.round(ch * dpr); }
  phCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { cw, ch };
}
function phView() {
  const { cw, ch } = phLayout();
  if (!ph.img) return { cw, ch, dw: 0, dh: 0, ox: 0, oy: 0 };
  const asp = ph.iw / ph.ih;
  // margen lateral para marcar esquinas fuera de la foto (mesas cortadas)
  const dw = Math.min(cw / 1.72, ch * 0.96 * asp), dh = dw / asp;
  return { cw, ch, dw, dh, ox: (cw - dw) / 2, oy: (ch - dh) / 2 };
}
const phToCv = (p, v) => [v.ox + p.x * v.dw / ph.iw, v.oy + p.y * v.dh / ph.ih];
const cvToPh = (x, y, v) => ({ x: (x - v.ox) * ph.iw / v.dw, y: (y - v.oy) * ph.ih / v.dh });
function phDraw() {
  const v = ph.view = phView();
  phCtx.clearRect(0, 0, v.cw, v.ch); phCtx.fillStyle = '#120d0a'; phCtx.fillRect(0, 0, v.cw, v.ch);
  if (!ph.img) return;
  phCtx.drawImage(ph.img, v.ox, v.oy, v.dw, v.dh);
  if (ph.corners.length === 4) {
    phCtx.beginPath(); ph.corners.forEach((p, i) => { const [x, y] = phToCv(p, v); i ? phCtx.lineTo(x, y) : phCtx.moveTo(x, y); }); phCtx.closePath();
    phCtx.strokeStyle = '#6db9e8cc'; phCtx.lineWidth = 2; phCtx.setLineDash([6, 4]); phCtx.stroke(); phCtx.setLineDash([]);
  }
  if (ph.balls) for (const k of PH_KINDS) {
    const p = ph.balls[k]; if (!p) continue; const [x, y] = phToCv(p, v);
    phCtx.beginPath(); phCtx.arc(x, y, 11, 0, 7); phCtx.fillStyle = COL[k]; phCtx.fill();
    phCtx.lineWidth = 2.5; phCtx.strokeStyle = '#111'; phCtx.stroke();
    phCtx.lineWidth = 1.5; phCtx.strokeStyle = '#fff'; phCtx.beginPath(); phCtx.arc(x, y, 11, 0, 7); phCtx.stroke();
  }
  ph.corners.forEach((p, i) => {
    const [x, y] = phToCv(p, v);
    phCtx.beginPath(); phCtx.arc(x, y, 13, 0, 7); phCtx.fillStyle = '#f0b93a'; phCtx.fill();
    phCtx.lineWidth = 2; phCtx.strokeStyle = '#241a05'; phCtx.stroke();
    phCtx.fillStyle = '#241a05'; phCtx.font = '600 15px "Barlow Condensed", sans-serif'; phCtx.textAlign = 'center'; phCtx.textBaseline = 'middle'; phCtx.fillText(String(i + 1), x, y + 1);
  });
}
function phMove(e) {
  if (!ph.drag) return; const r = phCv.getBoundingClientRect(), v = ph.view;
  const p = cvToPh(e.clientX - r.left, e.clientY - r.top, v);
  if (ph.drag.type === 'corner') {
    ph.corners[ph.drag.i] = { x: Math.min(Math.max(p.x, -ph.iw), ph.iw * 2), y: Math.min(Math.max(p.y, 0), ph.ih) };
    if (ph.balls) $('phMsg').textContent = 'Esquinas ajustadas. Toca «Detectar bolas» si quieres recalcular, o «Usar posición». ';
  } else ph.balls[ph.drag.k] = { x: Math.min(Math.max(p.x, 0), ph.iw), y: Math.min(Math.max(p.y, 0), ph.ih) };
  phDraw();
}
phCv.addEventListener('pointerdown', e => {
  if (!ph.img) return; const r = phCv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, v = ph.view;
  let hit = null;
  if (ph.balls) for (const k of PH_KINDS) { const [bx, by] = phToCv(ph.balls[k], v); if (Math.hypot(x - bx, y - by) <= 20) { hit = { type: 'ball', k }; break; } }
  if (!hit) ph.corners.forEach((p, i) => { const [bx, by] = phToCv(p, v); if (!hit && Math.hypot(x - bx, y - by) <= 22) hit = { type: 'corner', i }; });
  if (!hit) return; e.preventDefault(); try { phCv.setPointerCapture(e.pointerId); } catch (_) {}
  ph.drag = hit; phMove(e);
});
phCv.addEventListener('pointermove', phMove);
['pointerup', 'pointercancel'].forEach(n => phCv.addEventListener(n, () => { ph.drag = null; }));
function phLoad(file) {
  if (!file) return;
  const url = URL.createObjectURL(file), img = new Image();
  img.onload = () => {
    URL.revokeObjectURL(url);
    const max = 900, sc = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
    ph.iw = Math.max(1, Math.round(img.naturalWidth * sc)); ph.ih = Math.max(1, Math.round(img.naturalHeight * sc));
    const c = document.createElement('canvas'); c.width = ph.iw; c.height = ph.ih;
    const g = c.getContext('2d'); g.drawImage(img, 0, 0, ph.iw, ph.ih);
    ph.data = g.getImageData(0, 0, ph.iw, ph.ih).data;
    ph.img = c; ph.balls = null;
    ph.corners = [{ x: ph.iw * 0.14, y: ph.ih * 0.18 }, { x: ph.iw * 0.86, y: ph.ih * 0.18 }, { x: ph.iw * 0.86, y: ph.ih * 0.82 }, { x: ph.iw * 0.14, y: ph.ih * 0.82 }];
    $('phDetect').disabled = false; $('phApply').disabled = true; $('phExport').disabled = true;
    $('phMsg').textContent = '1. Arrastra los 4 puntos a las esquinas del paño. Si la mesa sale cortada, pon las esquinas que faltan en el margen. 2. Toca «Detectar bolas».';
    phDraw();
  };
  img.onerror = () => { URL.revokeObjectURL(url); $('phMsg').textContent = 'No se pudo abrir esa foto. Prueba con otra.'; };
  img.src = url;
}
$('phFile').onchange = e => { const f = e.target.files && e.target.files[0]; phLoad(f); e.target.value = ''; };
$('phPick').onclick = () => $('phFile').click();
$('phDetect').onclick = () => {
  if (!ph.img) return;
  const r = detectBalls(ph.data, ph.iw, ph.ih, ph.corners), v = ph.view;
  const mid = ph.corners.reduce((a, p) => ({ x: a.x + p.x / 4, y: a.y + p.y / 4 }), { x: 0, y: 0 });
  ph.balls = {}; let found = 0;
  PH_KINDS.forEach((k, i) => {
    if (r[k] && r[k].px) { ph.balls[k] = { x: r[k].px.x, y: r[k].px.y }; found++; }
    else ph.balls[k] = { x: mid.x + (i - 1) * Math.max(16, v.dw * 0.05), y: mid.y };
  });
  $('phApply').disabled = false; $('phExport').disabled = false;
  $('phMsg').textContent = `Bolas detectadas: ${found} de 3. ` + (found < 3 ? 'Arrastra las marcas que falten hasta cada bola. ' : 'Si alguna no quedó justo, arrástrala. ') + 'Después toca «Usar posición».';
  phDraw();
};
$('phApply').onclick = () => {
  if (!ph.img || !ph.balls) return;
  const M = photoToTable(ph.corners), raw = {};
  for (const k of PH_KINDS) { const p = ph.balls[k], [x, y] = applyH(M, p.x, p.y); raw[k] = { x, y }; }
  const b = fitBalls(raw);
  st.balls = { w: [b.w.x, b.w.y], y: [b.y.x, b.y.y], r: [b.r.x, b.r.y] };
  recordPos(); save(); $('dPhoto').close(); find();
};
$('phExport').onclick = () => {
  if (!ph.img || !ph.balls) return;
  const outW = 600, outH = 1200;
  const pixels = warpImage(ph.data, ph.iw, ph.ih, ph.corners, outW, outH);
  const c = document.createElement('canvas'); c.width = outW; c.height = outH;
  const g = c.getContext('2d'); g.putImageData(new ImageData(pixels, outW, outH), 0, 0);
  const M = photoToTable(ph.corners), rad = E.R / E.W * outW * 1.35;
  for (const k of PH_KINDS) {
    const p = ph.balls[k]; if (!p) continue;
    const [tx, ty] = applyH(M, p.x, p.y), x = tx / E.W * outW, y = (1 - ty / E.H) * outH;
    g.beginPath(); g.arc(x, y, rad, 0, 7); g.fillStyle = COL[k]; g.fill();
    g.lineWidth = 3; g.strokeStyle = '#1a120c'; g.stroke();
    g.lineWidth = 2; g.strokeStyle = '#fff'; g.beginPath(); g.arc(x, y, rad, 0, 7); g.stroke();
  }
  g.fillStyle = 'rgba(21,17,14,.86)'; g.fillRect(0, outH - 62, outW, 62);
  g.fillStyle = '#f3eadb'; g.font = '600 24px "Barlow Condensed", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('3 Bandas · posición desde una foto', outW / 2, outH - 32);
  g.strokeStyle = '#f0b93a'; g.lineWidth = 3; g.strokeRect(4, 4, outW - 8, outH - 8);
  const a = document.createElement('a'); a.download = 'tres-bandas-foto.png'; a.href = c.toDataURL('image/png');
  document.body.appendChild(a); a.click(); a.remove();
};
$('pPhoto').onclick = () => {
  $('dPos').close(); $('dPhoto').showModal();
  ph.img = null; ph.balls = null; ph.corners = []; ph.drag = null;
  $('phDetect').disabled = true; $('phApply').disabled = true; $('phExport').disabled = true;
  $('phMsg').textContent = 'Elige una foto de la mesa. Se procesa en tu dispositivo; no se sube a ningún lado.';
  phDraw(); $('phFile').click();
};
$('dPhoto').addEventListener('close', () => { ph.drag = null; ph.img = null; ph.balls = null; phDraw(); });

/* ---------- atajos de escritorio ---------- */
document.addEventListener('keydown', e => {
  if (document.querySelector('dialog[open]')) return;
  const tag = e.target && e.target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
  const a = shortcut(e.key, e);
  if (!a) return;
  if (a === 'undo') { undoPos(); e.preventDefault(); }
  else if (a === 'redo') { redoPos(); e.preventDefault(); }
  else if (a === 'prev' || a === 'next') {
    const i = vm.sel + (a === 'next' ? 1 : -1);
    if (i >= 0 && i < vm.shots.length) { pick(i); e.preventDefault(); }
  } else if (a === 'play') {
    if (vm.shots[vm.sel] && !$('go').disabled) { $('go').onclick(); e.preventDefault(); }
  } else if (a === 'compare') {
    if (!$('cmp').disabled) { $('cmp').onclick(); e.preventDefault(); }
  } else if (a === 'vary') {
    if (vm.shots[vm.sel]) { e.preventDefault(); if (vm.vary) $('fin').onclick(); else $('var').onclick(); }
  } else if (a === 'apply') {
    if (vm.vary) { $('fin').onclick(); e.preventDefault(); }
  } else if (a === 'close') {
    if (vm.vary) $('fin').onclick();
    else if (!$('low').hidden) sheet(false);
  }
});
$('stage').addEventListener('wheel', e => {
  if (!vm.shots[vm.sel] || document.querySelector('dialog[open]')) return;
  e.preventDefault();
  if (!vm.vary) { setVar(true); draw(); }
  const el = $('rV'), val = wheelForce(+el.value, e.deltaY);
  if (val !== +el.value) { el.value = val; $('rV').oninput({ target: el }); }
}, { passive: false });
$('tb').addEventListener('contextmenu', e => {
  if (!vm.shots[vm.sel] || document.querySelector('dialog[open]')) return;
  e.preventDefault();
  if (vm.vary) $('fin').onclick();
});

/* ---------- inicio ---------- */
initTable({
  onStop: () => stop(),
  onEdit: () => { vm.job++; clear(); },
  onEnd: () => { recordPos(); save(); find(); }
});
function fit() {
  const L = layout(window.innerWidth, window.innerHeight);
  document.documentElement.classList.toggle('desk', L.desktop);
  document.documentElement.style.setProperty('--panel-w', L.panelW + 'px');
  const s = sheetVisibility(false, L.desktop);
  $('low').hidden = s.lowHidden; $('shade').hidden = s.shadeHidden;
}
function resize() { fit(); rotated = size(st.rot); $('rot').setAttribute('aria-pressed', rotated); if ($('dPhoto').open) phDraw(); }
$('rot').onclick = () => { st.rot = rotated ? 'v' : 'h'; save(); rotated = size(st.rot); $('rot').setAttribute('aria-pressed', rotated); };
window.addEventListener('resize', resize); cueUI(); stop(); fit(); rotated = size(st.rot); $('rot').setAttribute('aria-pressed', rotated); histUI(); if (document.fonts) document.fonts.ready.then(draw); find();
if ('serviceWorker' in navigator) window.addEventListener('load', () => { navigator.serviceWorker.register('/sw.js').catch(() => {}); });
window.__t = { get shots() { return vm.shots; }, get busy() { return vm.busy; }, st };
