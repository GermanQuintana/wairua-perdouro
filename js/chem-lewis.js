// Estrutura de Lewis en SVG: cada electrón leva a cor do átomo do que procede.
import { svgEl } from './ui.js';
import { elements, chargeLabel } from './chem-elements.js';

const S = 64;            // píxeles por unidade de coordenada 2D
const DOT = 4.3;         // raio do electrón
const radius = el => (el === 'H' ? 15 : 20);
const ease = x => (x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

function layout(structure) {
  const { atoms, bonds } = structure;
  const ionic = new Set(atoms.map(a => a.frag)).size > 1;
  const pos = atoms.map(a => ({ x: a.f[0] * S, y: -a.f[1] * S }));
  const electrons = []; // {x, y, origin, kind}
  const bondDraw = [];
  for (const b of bonds) {
    const A = pos[b.a], B = pos[b.b];
    const dx = B.x - A.x, dy = B.y - A.y, len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len, nx = -uy, ny = ux;
    const mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2;
    b.pairs.forEach((pair, k) => {
      const off = (k - (b.o - 1) / 2) * 13;
      const cx = mx + nx * off, cy = my + ny * off;
      // o electrón máis próximo a cada átomo leva a orixe dese átomo se a ten
      let near = pair.includes(b.a) ? b.a : pair[0];
      let far = pair.slice(); far.splice(far.indexOf(near), 1); far = far[0];
      electrons.push({ x: cx - ux * 5.6, y: cy - uy * 5.6, origin: near, kind: 'bond', bond: b }, { x: cx + ux * 5.6, y: cy + uy * 5.6, origin: far, kind: 'bond', bond: b });
    });
    bondDraw.push({ b, A, B, ux, uy, nx, ny, len });
  }
  atoms.forEach((a, i) => {
    if (!a.lone) return;
    const dirs = [];
    for (const b of bonds) if (b.a === i || b.b === i) { const o = pos[b.a === i ? b.b : b.a]; dirs.push(Math.atan2(o.y - pos[i].y, o.x - pos[i].x)); }
    // sen enlaces dentro do fragmento: mira lonxe do centro do composto se é un ión
    const picked = [];
    const groups = Math.ceil(a.lone / 2);
    const ref = dirs.length ? dirs : (ionic ? [Math.atan2(-pos[i].y, -pos[i].x)] : []);
    const usedRef = dirs.length ? ref : [];
    if (!dirs.length) picked.push(ref.length ? ref[0] + Math.PI / 4 : -Math.PI / 2);
    while (picked.length < groups) {
      let best = 0, bestScore = -1;
      for (let s = 0; s < 72; s++) {
        const ang = s * Math.PI / 36;
        const all = [...usedRef, ...picked];
        const score = all.length ? Math.min(...all.map(d => Math.abs(Math.atan2(Math.sin(ang - d), Math.cos(ang - d))))) : 1;
        if (score > bestScore + 1e-6) { bestScore = score; best = ang; }
      }
      picked.push(best);
    }
    const dist = radius(a.el) + 11;
    let left = a.lone, k = 0;
    picked.forEach(ang => {
      const cx = pos[i].x + Math.cos(ang) * dist, cy = pos[i].y + Math.sin(ang) * dist, px = -Math.sin(ang), py = Math.cos(ang);
      const n = left >= 2 ? 2 : 1; left -= n;
      for (let j = 0; j < n; j++) {
        const off = n === 2 ? (j ? 4.9 : -4.9) : 0;
        electrons.push({ x: cx + px * off, y: cy + py * off, origin: a.lo[k++], kind: 'lone', atom: i });
      }
    });
  });
  return { pos, electrons, bondDraw, ionic };
}

function startPositions(structure, L) {
  // Antes de unirse: átomos separados, cada un cos seus electróns de valencia arredor (puntos de Lewis do átomo illado).
  const { atoms } = structure;
  const cx = L.pos.reduce((s, p) => s + p.x, 0) / L.pos.length, cy = L.pos.reduce((s, p) => s + p.y, 0) / L.pos.length;
  const spread = L.ionic ? 1.4 : (L.pos.length <= 4 ? 2.3 : 1.9);
  const start = L.pos.map(p => ({ x: cx + (p.x - cx) * spread, y: cy + (p.y - cy) * spread }));
  const byOrigin = new Map();
  L.electrons.forEach((e, idx) => { if (!byOrigin.has(e.origin)) byOrigin.set(e.origin, []); byOrigin.get(e.origin).push(idx); });
  const eStart = new Array(L.electrons.length);
  // posicións de Lewis: un por lado e logo emparellar (arriba, dereita, abaixo, esquerda)
  const sides = [-Math.PI / 2, 0, Math.PI / 2, Math.PI];
  for (const [origin, list] of byOrigin) {
    const p = start[origin], d = radius(atoms[origin].el) + 11;
    const n = list.length, slots = [];
    sides.forEach((side, si) => {
      const count = n >= 4 ? 1 + (si < n - 4 ? 1 : 0) : (si < n ? 1 : 0);
      for (let j = 0; j < count; j++) slots.push({ side, off: count === 2 ? (j ? 4.9 : -4.9) : 0 });
    });
    list.forEach((idx, k) => {
      const { side, off } = slots[k] || { side: k, off: 0 };
      eStart[idx] = { x: p.x + Math.cos(side) * d - Math.sin(side) * off, y: p.y + Math.sin(side) * d + Math.cos(side) * off };
    });
  }
  return { start, eStart };
}

export function createLewis(svg) {
  let anim = 0;
  const state = { structure: null, mode: 'dots', highlight: null };

  function draw(progress = 1, starts = null) {
    const { structure } = state;
    const L = state.L;
    svg.replaceChildren();
    const p = ease(progress);
    const lerp = (a, b) => a + (b - a) * p;
    const atomPos = L.pos.map((q, i) => (starts ? { x: lerp(starts.start[i].x, q.x), y: lerp(starts.start[i].y, q.y) } : q));
    const gBonds = svgEl('g', { class: 'bonds' });
    const showLines = state.mode === 'lines' && progress >= 1;
    if (showLines) {
      for (const d of L.bondDraw) {
        const ra = radius(structure.atoms[d.b.a].el) + 3, rb = radius(structure.atoms[d.b.b].el) + 3;
        for (let k = 0; k < d.b.o; k++) {
          const off = (k - (d.b.o - 1) / 2) * 8;
          gBonds.append(svgEl('line', { x1: d.A.x + d.ux * ra + d.nx * off, y1: d.A.y + d.uy * ra + d.ny * off, x2: d.B.x - d.ux * rb + d.nx * off, y2: d.B.y - d.uy * rb + d.ny * off, class: 'lw-bond' }));
        }
      }
    }
    svg.append(gBonds);
    // corchetes dos ións
    if (L.ionic && progress >= 1) {
      const frags = new Map();
      structure.atoms.forEach((a, i) => { if (!frags.has(a.frag)) frags.set(a.frag, []); frags.get(a.frag).push(i); });
      for (const ids of frags.values()) {
        const q = ids.reduce((s, i) => s + structure.atoms[i].q, 0);
        if (!q) continue;
        const pts = [];
        ids.forEach(i => { const r = radius(structure.atoms[i].el); pts.push([L.pos[i].x - r, L.pos[i].y - r], [L.pos[i].x + r, L.pos[i].y + r]); });
        L.electrons.forEach(e => { if (ids.includes(e.atom) || (e.bond && ids.includes(e.bond.a))) pts.push([e.x - DOT, e.y - DOT], [e.x + DOT, e.y + DOT]); });
        const x0 = Math.min(...pts.map(v => v[0])) - 8, x1 = Math.max(...pts.map(v => v[0])) + 8, y0 = Math.min(...pts.map(v => v[1])) - 8, y1 = Math.max(...pts.map(v => v[1])) + 8;
        svg.append(svgEl('path', { d: `M${x0 + 8} ${y0}H${x0}V${y1}H${x0 + 8}M${x1 - 8} ${y0}H${x1}V${y1}H${x1 - 8}`, class: 'lw-bracket' }));
        svg.append(svgEl('text', { x: x1 + 4, y: y0 + 6, class: 'lw-charge' }, chargeLabel(q).replace(/^$/, '')));
      }
    }
    const gAtoms = svgEl('g');
    structure.atoms.forEach((a, i) => {
      const e = elements[a.el], q = atomPos[i];
      const g = svgEl('g', { class: 'lw-atom' + (state.highlight && state.highlight !== a.el ? ' dim' : ''), 'data-el': a.el });
      g.append(svgEl('circle', { cx: q.x, cy: q.y, r: radius(a.el), fill: e.color, 'fill-opacity': .16, stroke: e.color, 'stroke-width': 2 }));
      g.append(svgEl('text', { x: q.x, y: q.y + 6.5, class: 'lw-symbol' }, a.el));
      if (a.q && !L.ionic && progress >= 1) g.append(svgEl('text', { x: q.x + radius(a.el) - 2, y: q.y - radius(a.el) + 4, class: 'lw-formal' }, (Math.abs(a.q) > 1 ? Math.abs(a.q) : '') + (a.q > 0 ? '+' : '−')));
      gAtoms.append(g);
    });
    svg.append(gAtoms);
    const gE = svgEl('g', { class: 'electrons' });
    L.electrons.forEach((el, idx) => {
      if (showLines && el.kind === 'bond') return;
      const origin = structure.atoms[el.origin];
      let x = el.x, y = el.y;
      if (starts) {
        const delay = Math.min(.35, (idx % 12) * .025);
        const local = Math.max(0, Math.min(1, (progress - delay) / (1 - delay)));
        const k = ease(local);
        x = starts.eStart[idx].x + (el.x - starts.eStart[idx].x) * k;
        y = starts.eStart[idx].y + (el.y - starts.eStart[idx].y) * k;
      }
      gE.append(svgEl('circle', { cx: x, cy: y, r: DOT, fill: elements[origin.el].color, class: 'lw-e' + (state.highlight && state.highlight !== origin.el ? ' dim' : '') }));
    });
    svg.append(gE);
  }

  function fit() {
    const L = state.L, pts = [];
    L.pos.forEach(p => pts.push(p));
    if (state.starts) state.starts.start.forEach(p => pts.push(p));
    const pad = 58;
    const x0 = Math.min(...pts.map(p => p.x)) - pad, x1 = Math.max(...pts.map(p => p.x)) + pad, y0 = Math.min(...pts.map(p => p.y)) - pad, y1 = Math.max(...pts.map(p => p.y)) + pad;
    const w = Math.max(x1 - x0, 360), h = Math.max(y1 - y0, 220);
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    const z = state.zoom || 1;
    svg.setAttribute('viewBox', `${cx - w / 2 / z} ${cy - h / 2 / z} ${w / z} ${h / z}`);
  }

  return {
    set(structure) { cancelAnimationFrame(anim); state.structure = structure; state.L = layout(structure); state.starts = startPositions(structure, state.L); fit(); draw(1); },
    mode(m) { state.mode = m; draw(1); },
    zoom(z) { state.zoom = z; fit(); },
    highlight(el) { state.highlight = el; draw(1); },
    animate(onDone) {
      cancelAnimationFrame(anim);
      const t0 = performance.now(), dur = 2600, hold = 500;
      const step = now => {
        const t = now - t0;
        const pr = t < hold ? 0 : Math.min(1, (t - hold) / dur);
        draw(pr, state.starts);
        if (pr < 1) anim = requestAnimationFrame(step); else onDone?.();
      };
      anim = requestAnimationFrame(step);
    },
    stop() { cancelAnimationFrame(anim); draw(1); },
    layout: () => state.L,
  };
}
