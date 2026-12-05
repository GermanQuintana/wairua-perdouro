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

export function createViewer(canvas, { onChange } = {}) {
  const ctx = canvas.getContext('2d');
  let R = initial(), structure = null, zoom = 1, labels = true, highlight = null, spin = false, spinAxis = 'y', raf = 0, tween = null, last = 0;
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
  const radiusOf = a => (structure.lattice ? (a.ion === 'an' ? .78 : .5) : elements[a.el].r * (a.q < 0 && !structure.bonds.length ? 1.5 : 1));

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
    structure.bonds.forEach(b => items.push({ kind: 'bond', z: (proj[b.a].z + proj[b.b].z) / 2 - .01, b }));
    structure.atoms.forEach((a, i) => items.push({ kind: 'atom', z: proj[i].z, i }));
    items.sort((p, q) => p.z - q.z);
    for (const it of items) {
      if (it.kind === 'bond') {
        const { a, b, o } = it.b, A = proj[a], B = proj[b];
        const dx = B.x - A.x, dy = B.y - A.y, len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len;
        const lw = (structure.lattice ? 2 : 9) * devicePixelRatio * zoom * (A.f + B.f) / 2;
        const n = Math.max(1, o);
        for (let k = 0; k < n; k++) {
          const off = (k - (n - 1) / 2) * lw * 1.25;
          const mx = (A.x + B.x) / 2 + nx * off, my = (A.y + B.y) / 2 + ny * off;
          ctx.lineCap = 'round';
          ctx.lineWidth = n > 1 ? lw * .62 : lw;
          if (structure.lattice) { ctx.strokeStyle = dark ? 'rgba(255,255,255,.18)' : 'rgba(0,0,0,.18)'; ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y); ctx.stroke(); continue; }
          for (const [P, el, ex, ey] of [[A, structure.atoms[a].el, mx, my], [B, structure.atoms[b].el, mx, my]]) {
            const g = ctx.createLinearGradient(P.x + nx * off - nx * lw, P.y + ny * off - ny * lw, P.x + nx * off + nx * lw, P.y + ny * off + ny * lw);
            g.addColorStop(0, shade(elements[el].color, -.45)); g.addColorStop(.5, shade(elements[el].color, .15)); g.addColorStop(1, shade(elements[el].color, -.55));
            ctx.strokeStyle = highlight && highlight !== el ? (dark ? '#2a3138' : '#c6cdd4') : g;
            ctx.beginPath(); ctx.moveTo(P.x + nx * off, P.y + ny * off); ctx.lineTo(ex, ey); ctx.stroke();
          }
        }
      } else {
        const a = structure.atoms[it.i], P = proj[it.i], col = elements[a.el].color;
        const r = radiusOf(a) * s * P.f;
        const dim = highlight && highlight !== a.el;
        const g = ctx.createRadialGradient(P.x - r * .35, P.y - r * .4, r * .1, P.x, P.y, r);
        g.addColorStop(0, dim ? shade(col, .2) : '#ffffff'); g.addColorStop(.28, shade(col, .12)); g.addColorStop(1, shade(col, -.62));
        ctx.globalAlpha = dim ? .25 : 1;
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(P.x, P.y, r, 0, Math.PI * 2); ctx.fill();
        if (labels && r > 9 * devicePixelRatio) {
          ctx.fillStyle = ['H', 'C', 'S', 'Al', 'Cl', 'Ca'].includes(a.el) ? '#0d1820' : '#fff';
          ctx.font = `700 ${Math.max(10, r * .62)}px Atkinson Next, system-ui, sans-serif`;
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          const q = a.q ? (Math.abs(a.q) > 1 ? Math.abs(a.q) : '') + (a.q > 0 ? '+' : '−') : '';
          ctx.fillText(a.el + q, P.x, P.y + 1);
        }
        ctx.globalAlpha = 1;
      }
    }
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
    set(s) { structure = s; fit(); draw(); },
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
