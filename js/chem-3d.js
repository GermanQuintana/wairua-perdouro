// Visor 3D de bólas e varas en canvas. Xeometría real (RDKit/MMFF). Xira arrastrando (eixos X e Y)
// e cos botóns (X, Y, Z). Inclúe unha rede tipo NaCl para os sólidos iónicos que a teñen.
import { elements } from './chem-elements.js';

const mul = (A, B) => A.map((r, i) => B[0].map((_, j) => r[0] * B[0][j] + r[1] * B[1][j] + r[2] * B[2][j]));
const rot = (axis, a) => {
  const c = Math.cos(a), s = Math.sin(a);
  if (axis === 'x') return [[1, 0, 0], [0, c, -s], [0, s, c]];
  if (axis === 'y') return [[c, 0, s], [0, 1, 0], [-s, 0, c]];
  return [[c, -s, 0], [s, c, 0], [0, 0, 1]];
};
const apply = (R, p) => [R[0][0] * p[0] + R[0][1] * p[1] + R[0][2] * p[2], R[1][0] * p[0] + R[1][1] * p[1] + R[1][2] * p[2], R[2][0] * p[0] + R[2][1] * p[1] + R[2][2] * p[2]];
const initial = () => mul(rot('x', -.35), rot('y', .5));

function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const m = v => Math.round(f > 0 ? v + (255 - v) * f : v * (1 + f));
  return `rgb(${m(r)},${m(g)},${m(b)})`;
}

export function rockSalt(cation, anion, charge = 1) {
  const atoms = [], bonds = [];
  for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) {
    const isCat = (x + y + z) % 2 !== 0;
    atoms.push({ el: isCat ? cation : anion, q: isCat ? charge : -charge, p: [x * 2.6, y * 2.6, z * 2.6], ion: isCat ? 'cat' : 'an' });
  }
  atoms.forEach((a, i) => atoms.forEach((b, j) => { if (j > i && Math.abs(Math.hypot(...a.p.map((v, k) => v - b.p[k])) - 2.6) < .01) bonds.push({ a: i, b: j, o: 0 }); }));
  return { atoms, bonds, lattice: true };
}

// Direccións dos pares libres en 3D: lonxe dos enlaces e, nos ións sen enlaces, cara ao átomo que cedeu o electrón.
const sphere = Array.from({ length: 160 }, (_, i) => { const y = 1 - (i + .5) * 2 / 160, r = Math.sqrt(1 - y * y), th = i * 2.399963; return [Math.cos(th) * r, y, Math.sin(th) * r]; });
const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const norm = v => { const l = Math.hypot(...v) || 1; return v.map(c => c / l); };
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const ATOM = .78; // as esferas a 78 % do raio covalente deixan ver enlaces e electróns

function loneElectrons(st) {
  const out = [];
  st.atoms.forEach((a, i) => {
    if (!a.lone) return;
    const bdirs = st.bonds.filter(b => b.a === i || b.b === i).map(b => norm(sub3(st.atoms[b.a === i ? b.b : b.a].p, a.p)));
    const foreign = [...new Set(a.lo.filter(o => st.atoms[o].frag !== a.frag))];
    const groups = Math.ceil(a.lone / 2), picked = [];
    if (!bdirs.length) foreign.slice(0, groups).forEach(o => picked.push(norm(sub3(st.atoms[o].p, a.p))));
    if (!bdirs.length && !picked.length) picked.push([0, 1, 0]);
    while (picked.length < groups) {
      let best = sphere[0], score = -9;
      for (const v of sphere) { const sc = -Math.max(...[...bdirs, ...picked].map(d => dot(v, d))); if (sc > score) { score = sc; best = v; } }
      picked.push(best);
    }
    const r = elements[a.el].r * (a.q < 0 && !st.bonds.length ? 1.5 : 1) * ATOM + .2;
    const slots = []; let left = a.lone;
    picked.forEach(d => {
      const perp = norm(cross(d, Math.abs(d[1]) < .9 ? [0, 1, 0] : [1, 0, 0]));
      const n = left >= 2 ? 2 : 1; left -= n;
      for (let j = 0; j < n; j++) { const off = n === 2 ? (j ? .11 : -.11) : 0; slots.push({ d, p: [0, 1, 2].map(k => a.p[k] + d[k] * r + perp[k] * off) }); }
    });
    const order = a.lo.slice().sort((x, y) => (y !== i) - (x !== i));
    const free = slots.slice();
    for (const o of order) {
      let pick = 0;
      if (o !== i) { const want = norm(sub3(st.atoms[o].p, a.p)); let bd = -9; free.forEach((sl, j) => { const v = dot(sl.d, want); if (v > bd) { bd = v; pick = j; } }); }
      out.push({ p: free.splice(pick, 1)[0].p, origin: o });
    }
  });
  return out;
}

export function createViewer(canvas, { onChange } = {}) {
  const ctx = canvas.getContext('2d');
  let R = initial(), structure = null, showE = true, lone = [], ionicLinks = [], zoom = 1, labels = true, highlight = null, spin = false, spinAxis = 'y', raf = 0, tween = null, last = 0;
  let scale = 60, center = [0, 0, 0];

  function resize() {
    const r = canvas.getBoundingClientRect();
    canvas.width = Math.max(1, r.width * devicePixelRatio);
    canvas.height = Math.max(1, r.height * devicePixelRatio);
    fit();
    draw();
  }
  function fit() {
    if (!structure) return;
    const pts = structure.atoms.map(a => a.p);
    center = [0, 1, 2].map(k => pts.reduce((s, p) => s + p[k], 0) / pts.length);
    const ext = Math.max(1.2, ...pts.map(p => Math.hypot(p[0] - center[0], p[1] - center[1], p[2] - center[2]))) + .9;
    scale = Math.min(canvas.width, canvas.height) / (2 * ext) * 1.12;
  }
  const radiusOf = a => (structure.lattice ? (a.ion === 'an' ? .78 : .5) : elements[a.el].r * (a.q < 0 && !structure.bonds.some(b => b.a === structure.atoms.indexOf(a) || b.b === structure.atoms.indexOf(a)) ? 1.5 : 1) * ATOM);

  function draw() {
    if (!structure) return;
    const w = canvas.width, h = canvas.height, dark = document.documentElement.dataset.theme !== 'day';
    ctx.clearRect(0, 0, w, h);
    const s = scale * zoom, cam = 14;
    const proj = structure.atoms.map(a => {
      const v = apply(R, a.p.map((c, k) => c - center[k]));
      const f = cam / (cam - v[2]);
      return { x: w / 2 + v[0] * s * f, y: h / 2 - v[1] * s * f, z: v[2], f };
    });
    const items = [];
    const dpr = devicePixelRatio, eR = Math.max(2.6 * dpr, .075 * s);
    const ecol = o => elements[structure.atoms[o].el].color;
    // cada enlace pártese en dúas metades; cada metade debúxase xusto antes do seu átomo, así nunca tapa átomos nin letras
    structure.bonds.forEach(b => {
      const A = proj[b.a], B = proj[b.b];
      items.push({ kind: 'half', z: A.z - 1e-3, b, from: b.a, to: b.b });
      items.push({ kind: 'half', z: B.z - 1e-3, b, from: b.b, to: b.a });
      if (showE && !structure.lattice) b.pairs.forEach((pair, k) => items.push({ kind: 'bondE', z: Math.max(A.z, B.z) + 2e-3, b, k, pair }));
    });
    ionicLinks.forEach(l => items.push({ kind: 'ionic', z: Math.min(proj[l[0]].z, proj[l[1]].z) - .5, l }));
    structure.atoms.forEach((a, i) => items.push({ kind: 'atom', z: proj[i].z, i }));
    if (showE && !structure.lattice) lone.forEach(e => { const v = apply(R, e.p.map((c, k) => c - center[k])), f = cam / (cam - v[2]); items.push({ kind: 'e', z: v[2], x: w / 2 + v[0] * s * f, y: h / 2 - v[1] * s * f, f, o: e.origin }); });
    items.sort((p, q) => p.z - q.z);
    const geom = b => { const A = proj[b.a], B = proj[b.b], dx = B.x - A.x, dy = B.y - A.y, len = Math.hypot(dx, dy) || 1; return { A, B, ux: dx / len, uy: dy / len, nx: -dy / len, ny: dx / len, len }; };
    const bondW = (A, B) => (structure.lattice ? 2 : 5) * dpr * zoom * (A.f + B.f) / 2;
    const dimCol = dark ? '#2a3138' : '#c6cdd4';
    const electron = (x, y, f, o) => {
      const el = structure.atoms[o].el, dim = highlight && highlight !== el;
      ctx.globalAlpha = dim ? .25 : 1;
      ctx.beginPath(); ctx.arc(x, y, eR * f, 0, Math.PI * 2);
      ctx.fillStyle = ecol(o); ctx.fill();
      ctx.lineWidth = 1.2 * dpr; ctx.strokeStyle = dark ? '#000' : '#0a1521'; ctx.stroke();
      ctx.globalAlpha = 1;
    };
    for (const it of items) {
      if (it.kind === 'half') {
        const { A, B, nx, ny } = geom(it.b), P = proj[it.from], Q = proj[it.to];
        const lw = bondW(A, B), n = Math.max(1, it.b.o), el = structure.atoms[it.from].el;
        ctx.lineCap = 'butt';
        for (let k = 0; k < n; k++) {
          const off = (k - (n - 1) / 2) * lw * 1.5;
          const mx = (P.x + Q.x) / 2 + nx * off, my = (P.y + Q.y) / 2 + ny * off;
          ctx.lineWidth = n > 1 ? lw * .7 : lw;
          if (structure.lattice) { ctx.strokeStyle = dark ? 'rgba(255,255,255,.18)' : 'rgba(0,0,0,.18)'; }
          else { const g = ctx.createLinearGradient(P.x + nx * off - nx * lw, P.y + ny * off - ny * lw, P.x + nx * off + nx * lw, P.y + ny * off + ny * lw); g.addColorStop(0, shade(elements[el].color, -.5)); g.addColorStop(.5, shade(elements[el].color, .05)); g.addColorStop(1, shade(elements[el].color, -.6)); ctx.strokeStyle = highlight && highlight !== el ? dimCol : g; }
          ctx.beginPath(); ctx.moveTo(P.x + nx * off, P.y + ny * off); ctx.lineTo(mx, my); ctx.stroke();
        }
      } else if (it.kind === 'bondE') {
        const { A, B, ux, uy, nx, ny } = geom(it.b), lw = bondW(A, B), n = it.b.o;
        const side = n > 1 ? (it.k - (n - 1) / 2) * lw * 1.5 : lw * 1.1;
        const mx = (A.x + B.x) / 2 + nx * side, my = (A.y + B.y) / 2 + ny * side, gap = eR * 1.15 * (A.f + B.f) / 2;
        // o electrón máis próximo a cada átomo leva a cor do átomo que o puxo
        const nearA = it.pair.includes(it.b.a) ? it.b.a : it.pair[0];
        const rest = it.pair.slice(); rest.splice(rest.indexOf(nearA), 1);
        electron(mx - ux * gap, my - uy * gap, (A.f + B.f) / 2, nearA);
        electron(mx + ux * gap, my + uy * gap, (A.f + B.f) / 2, rest[0]);
      } else if (it.kind === 'e') {
        electron(it.x, it.y, it.f, it.o);
      } else if (it.kind === 'ionic') {
        const P = proj[it.l[0]], Q = proj[it.l[1]];
        ctx.setLineDash([6 * dpr, 6 * dpr]); ctx.lineWidth = 2 * dpr; ctx.strokeStyle = dark ? 'rgba(255,255,255,.45)' : 'rgba(10,21,33,.45)';
        ctx.beginPath(); ctx.moveTo(P.x, P.y); ctx.lineTo(Q.x, Q.y); ctx.stroke(); ctx.setLineDash([]);
      } else {
        const a = structure.atoms[it.i], P = proj[it.i], col = elements[a.el].color;
        const r = radiusOf(a) * s * P.f;
        const dim = highlight && highlight !== a.el;
        const g = ctx.createRadialGradient(P.x - r * .35, P.y - r * .4, r * .1, P.x, P.y, r);
        g.addColorStop(0, dim ? shade(col, .2) : shade(col, .55)); g.addColorStop(.35, shade(col, .1)); g.addColorStop(1, shade(col, -.62));
        ctx.globalAlpha = dim ? .25 : 1;
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(P.x, P.y, r, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 1;
      }
    }
    // letras ao final: só as de átomos que ningún outro átomo tapa
    if (labels) structure.atoms.forEach((a, i) => {
      const P = proj[i], r = radiusOf(a) * s * P.f;
      if (r < 8 * dpr || (highlight && highlight !== a.el)) return;
      if (structure.atoms.some((b, j) => j !== i && proj[j].z > P.z && Math.hypot(proj[j].x - P.x, proj[j].y - P.y) < radiusOf(b) * s * proj[j].f + r * .3)) return;
      const q = a.q ? (Math.abs(a.q) > 1 ? Math.abs(a.q) : '') + (a.q > 0 ? '+' : '−') : '';
      ctx.font = `800 ${Math.max(11 * dpr, r * .66)}px Atkinson Next, system-ui, sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const light = ['H', 'C', 'S', 'Al', 'Cl', 'Ca'].includes(a.el);
      ctx.lineWidth = 3 * dpr; ctx.strokeStyle = light ? 'rgba(255,255,255,.7)' : 'rgba(0,0,0,.6)'; ctx.strokeText(a.el + q, P.x, P.y + 1);
      ctx.fillStyle = light ? '#0d1820' : '#fff'; ctx.fillText(a.el + q, P.x, P.y + 1);
    });
    drawAxes(w, h, dark);
  }

  function drawAxes(w, h, dark) {
    const o = [44 * devicePixelRatio, h - 44 * devicePixelRatio], L = 28 * devicePixelRatio;
    const axes = [['x', [1, 0, 0], '#ff6b6b'], ['y', [0, 1, 0], '#5fe08a'], ['z', [0, 0, 1], '#5b9bff']].map(([n, v, c]) => ({ n, v: apply(R, v), c })).sort((a, b) => a.v[2] - b.v[2]);
    ctx.lineWidth = 2.5 * devicePixelRatio; ctx.lineCap = 'round';
    ctx.font = `700 ${12 * devicePixelRatio}px Atkinson Next, system-ui`;
    for (const a of axes) {
      ctx.strokeStyle = a.c; ctx.fillStyle = a.c; ctx.globalAlpha = a.v[2] < -.2 ? .45 : 1;
      ctx.beginPath(); ctx.moveTo(o[0], o[1]); ctx.lineTo(o[0] + a.v[0] * L, o[1] - a.v[1] * L); ctx.stroke();
      ctx.fillText(a.n, o[0] + a.v[0] * (L + 10 * devicePixelRatio), o[1] - a.v[1] * (L + 10 * devicePixelRatio));
    }
    ctx.globalAlpha = 1; void dark;
  }

  function loop(now) {
    const dt = Math.min(50, now - (last || now)); last = now;
    let busy = false;
    if (tween) {
      const d = Math.min(tween.left, dt * .0034);
      R = mul(rot(tween.axis, d * Math.sign(tween.total)), R); tween.left -= d;
      if (tween.left <= 1e-4) tween = null; busy = true;
    }
    if (spin) { R = mul(rot(spinAxis, dt * .0006), R); busy = true; }
    draw();
    if (busy && !document.hidden) raf = requestAnimationFrame(loop); else { raf = 0; last = 0; }
  }
  const kick = () => { if (!raf) { last = 0; raf = requestAnimationFrame(loop); } };

  // arrastre: horizontal xira arredor de Y, vertical arredor de X
  let drag = null;
  canvas.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY }; canvas.setPointerCapture(e.pointerId); canvas.classList.add('dragging'); });
  canvas.addEventListener('pointermove', e => {
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag = { x: e.clientX, y: e.clientY };
    R = mul(rot('x', dy * .01), mul(rot('y', dx * .01), R)); draw();
  });
  const end = () => { drag = null; canvas.classList.remove('dragging'); };
  canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end);
  canvas.addEventListener('wheel', e => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); zoom = Math.min(2.4, Math.max(.5, zoom * (e.deltaY < 0 ? 1.08 : .92))); draw(); }, { passive: false });
  canvas.addEventListener('keydown', e => {
    const map = { ArrowLeft: ['y', -.15], ArrowRight: ['y', .15], ArrowUp: ['x', -.15], ArrowDown: ['x', .15] };
    if (map[e.key]) { e.preventDefault(); R = mul(rot(...map[e.key]), R); draw(); }
  });
  new ResizeObserver(resize).observe(canvas);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && spin) kick(); });

  return {
    set(s) {
      structure = s; lone = s.lattice ? [] : loneElectrons(s);
      ionicLinks = [];
      if (!s.lattice && new Set(s.atoms.map(a => a.frag)).size > 1) {
        const q = f => s.atoms.filter(a => a.frag === f).reduce((n, a) => n + a.q, 0);
        s.atoms.forEach((a, i) => { if (!(a.q > 0 && q(a.frag) > 0)) return; let best = -1, bd = 1e9; s.atoms.forEach((b, j) => { if (q(b.frag) < 0 && b.el !== 'H') { const d = Math.hypot(...sub3(a.p, b.p)); if (d < bd) { bd = d; best = j; } } }); if (best >= 0) ionicLinks.push([i, best]); });
      }
      fit(); draw();
    },
    electrons(on) { showE = on; draw(); },
    reset() { R = initial(); zoom = 1; tween = null; draw(); },
    turn(axis, deg = 90) { tween = { axis, total: deg * Math.PI / 180, left: Math.abs(deg * Math.PI / 180) }; kick(); },
    spin(on, axis = spinAxis) { spin = on; spinAxis = axis; if (on) kick(); onChange?.({ spin }); },
    get spinning() { return spin; },
    zoom(f) { zoom = Math.min(2.4, Math.max(.5, f === 1 ? 1 : zoom * f)); draw(); return zoom; },
    labels(on) { labels = on; draw(); },
    highlight(el) { highlight = el; draw(); },
    redraw: draw,
  };
}
