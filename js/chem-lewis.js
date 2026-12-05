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
    const dative = b.pairs.find(pr => pr[0] === pr[1]);
    bondDraw.push({ b, A, B, ux, uy, nx, ny, len, donor: dative ? dative[0] : null });
  }
  atoms.forEach((a, i) => {
    if (!a.lone) return;
    const dirs = [];
    for (const b of bonds) if (b.a === i || b.b === i) { const o = pos[b.a === i ? b.b : b.a]; dirs.push(Math.atan2(o.y - pos[i].y, o.x - pos[i].x)); }
    const toward = o => Math.atan2(pos[o].y - pos[i].y, pos[o].x - pos[i].x);
    // electróns que veñen doutro fragmento (o metal que os cedeu): o seu par mira cara a ese átomo
    const foreign = [...new Set(a.lo.filter(o => o !== i && atoms[o].frag !== a.frag))];
    const groups = Math.ceil(a.lone / 2);
    const picked = [];
    if (!dirs.length) foreign.slice(0, groups).forEach(o => picked.push(toward(o)));
    if (!dirs.length && !picked.length) picked.push(ionic ? Math.atan2(-pos[i].y, -pos[i].x) + Math.PI / 4 : -Math.PI / 2);
    while (picked.length < groups) {
      let best = 0, bestScore = -1;
      for (let s = 0; s < 72; s++) {
        const ang = s * Math.PI / 36;
        const all = [...dirs, ...picked];
        const score = Math.min(...all.map(d => Math.abs(Math.atan2(Math.sin(ang - d), Math.cos(ang - d)))));
        if (score > bestScore + 1e-6) { bestScore = score; best = ang; }
      }
      picked.push(best);
    }
    const dist = radius(a.el) + 11;
    const slots = [];
    let left = a.lone;
    picked.forEach(ang => {
      const cx = pos[i].x + Math.cos(ang) * dist, cy = pos[i].y + Math.sin(ang) * dist, px = -Math.sin(ang), py = Math.cos(ang);
      const n = left >= 2 ? 2 : 1; left -= n;
      for (let j = 0; j < n; j++) { const off = n === 2 ? (j ? 4.9 : -4.9) : 0; slots.push({ x: cx + px * off, y: cy + py * off, ang }); }
    });
    // primeiro colócanse os electróns alleos, no oco máis orientado ao seu átomo de orixe
    const order = a.lo.map((o, k) => ({ o, k })).sort((p, q) => (q.o !== i) - (p.o !== i));
    const free = slots.slice();
    for (const { o } of order) {
      let pick = 0;
      if (o !== i) {
        const want = toward(o);
        let bestD = 9;
        free.forEach((sl, j) => { const d = Math.abs(Math.atan2(Math.sin(sl.ang - want), Math.cos(sl.ang - want))); if (d < bestD - 1e-6) { bestD = d; pick = j; } });
      }
      const sl = free.splice(pick, 1)[0];
      electrons.push({ x: sl.x, y: sl.y, origin: o, kind: 'lone', atom: i });
    }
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

// Debuxa unha escena (átomos + electróns) cunhas posicións dadas, nun grupo <g>.
function scene(structure, L, atomPos, ePos, opt) {
  const g = svgEl('g', { class: opt.cls || '' });
  const { atoms } = structure;
  const showLines = opt.mode === 'lines' && opt.final;
  const hi = opt.highlight;
  // ións: corchetes, carga e liña de atracción entre ións
  const boxes = [];
  if (L.ionic && opt.final) {
    const frags = new Map();
    atoms.forEach((a, i) => { if (!frags.has(a.frag)) frags.set(a.frag, []); frags.get(a.frag).push(i); });
    for (const ids of frags.values()) {
      const q = ids.reduce((n, i) => n + atoms[i].q, 0);
      if (!q) continue;
      const pts = [];
      ids.forEach(i => { const r = radius(atoms[i].el); pts.push([atomPos[i].x - r, atomPos[i].y - r], [atomPos[i].x + r, atomPos[i].y + r]); });
      L.electrons.forEach((e, k) => { if (ids.includes(e.atom) || (e.bond && ids.includes(e.bond.a))) pts.push([ePos[k].x - DOT, ePos[k].y - DOT], [ePos[k].x + DOT, ePos[k].y + DOT]); });
      const x0 = Math.min(...pts.map(v => v[0])) - 8, x1 = Math.max(...pts.map(v => v[0])) + 8, y0 = Math.min(...pts.map(v => v[1])) - 8, y1 = Math.max(...pts.map(v => v[1])) + 8;
      boxes.push({ x0, x1, y0, y1, q, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 });
      g.append(svgEl('path', { d: `M${x0 + 8} ${y0}H${x0}V${y1}H${x0 + 8}M${x1 - 8} ${y0}H${x1}V${y1}H${x1 - 8}`, class: 'lw-bracket' }));
      g.append(svgEl('text', { x: x1 + 4, y: y0 + 6, class: 'lw-charge' }, chargeLabel(q)));
    }
    // cada catión únese ao anión máis próximo cunha liña discontinua: atracción electrostática (enlace iónico)
    const edge = (b, dx, dy) => { const tx = dx ? (b.x1 - b.x0) / 2 / Math.abs(dx) : Infinity, ty = dy ? (b.y1 - b.y0) / 2 / Math.abs(dy) : Infinity, k = Math.min(tx, ty); return [b.cx + dx * k, b.cy + dy * k]; };
    boxes.filter(b => b.q > 0).forEach(c => {
      const an = boxes.filter(b => b.q < 0).sort((p, q) => Math.hypot(p.cx - c.cx, p.cy - c.cy) - Math.hypot(q.cx - c.cx, q.cy - c.cy))[0];
      if (!an) return;
      const dx = an.cx - c.cx, dy = an.cy - c.cy, len = Math.hypot(dx, dy) || 1;
      const [ax, ay] = edge(c, dx / len, dy / len), [bx, by] = edge(an, -dx / len, -dy / len);
      if (Math.hypot(bx - ax, by - ay) < 20) return;
      g.append(svgEl('line', { x1: ax + dx / len * 6, y1: ay + dy / len * 6, x2: bx - dx / len * 6, y2: by - dy / len * 6, class: 'lw-ionic' }));
      g.append(svgEl('text', { x: (ax + bx) / 2, y: (ay + by) / 2 - 8, class: 'lw-ionic-label' }, opt.ionicLabel));
    });
  }
  if (showLines) {
    for (const d of L.bondDraw) {
      const A = atomPos[d.b.a], B = atomPos[d.b.b];
      const ra = radius(atoms[d.b.a].el) + 4, rb = radius(atoms[d.b.b].el) + 4;
      for (let k = 0; k < d.b.o; k++) {
        const off = (k - (d.b.o - 1) / 2) * 8;
        const dat = d.donor !== null && k === d.b.pairs.findIndex(pr => pr[0] === pr[1]);
        // enlace coordinado: frecha desde o átomo que pon os dous electróns
        const fromA = !dat || d.donor === d.b.a;
        const P = fromA ? A : B, Q = fromA ? B : A, rp = fromA ? ra : rb, rq = fromA ? rb : ra, sx = fromA ? 1 : -1;
        g.append(svgEl('line', { x1: P.x + sx * d.ux * rp + d.nx * off, y1: P.y + sx * d.uy * rp + d.ny * off, x2: Q.x - sx * d.ux * rq + d.nx * off, y2: Q.y - sx * d.uy * rq + d.ny * off, class: 'lw-bond' + (dat ? ' dative' : ''), 'marker-end': dat ? 'url(#lw-arrow)' : null }));
      }
    }
  }
  atoms.forEach((a, i) => {
    const e = elements[a.el], q = atomPos[i];
    const ga = svgEl('g', { class: 'lw-atom' + (hi && hi !== a.el ? ' dim' : ''), 'data-el': a.el });
    ga.append(svgEl('circle', { cx: q.x, cy: q.y, r: radius(a.el), fill: e.color, 'fill-opacity': .16, stroke: e.color, 'stroke-width': 2 }));
    ga.append(svgEl('text', { x: q.x, y: q.y + 6.5, class: 'lw-symbol' }, a.el));
    if (a.q && !L.ionic && opt.final) ga.append(svgEl('text', { x: q.x + radius(a.el) - 2, y: q.y - radius(a.el) + 4, class: 'lw-formal' }, (Math.abs(a.q) > 1 ? Math.abs(a.q) : '') + (a.q > 0 ? '+' : '−')));
    g.append(ga);
  });
  L.electrons.forEach((el, k) => {
    if (showLines && el.kind === 'bond') return;
    const origin = atoms[el.origin];
    g.append(svgEl('circle', { cx: ePos[k].x, cy: ePos[k].y, r: DOT, fill: elements[origin.el].color, class: 'lw-e' + (hi && hi !== origin.el ? ' dim' : '') }));
  });
  return g;
}

const bbox = (pts, pad) => ({ x0: Math.min(...pts.map(p => p.x)) - pad, x1: Math.max(...pts.map(p => p.x)) + pad, y0: Math.min(...pts.map(p => p.y)) - pad, y1: Math.max(...pts.map(p => p.y)) + pad });
const shift = (list, dx, dy) => list.map(p => ({ x: p.x + dx, y: p.y + dy }));

export function createLewis(svg) {
  let anim = 0;
  const state = { structure: null, mode: 'dots', highlight: null, view: 'after', labels: { before: 'Antes', after: 'Despois', ionic: 'iónico' } };

  function defs() {
    const d = svgEl('defs');
    const m = svgEl('marker', { id: 'lw-arrow', viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 6, markerHeight: 6, orient: 'auto-start-reverse' });
    m.append(svgEl('path', { d: 'M0 0L10 5L0 10z', class: 'lw-arrowhead' }));
    const m2 = svgEl('marker', { id: 'lw-move', viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 5, markerHeight: 5, orient: 'auto' });
    m2.append(svgEl('path', { d: 'M0 0L10 5L0 10z', class: 'lw-movehead' }));
    d.append(m, m2);
    return d;
  }
  const finalE = () => state.L.electrons.map(e => ({ x: e.x, y: e.y }));

  function setView(x0, y0, w, h) {
    const z = state.zoom || 1, cx = x0 + w / 2, cy = y0 + h / 2;
    svg.setAttribute('viewBox', `${cx - w / 2 / z} ${cy - h / 2 / z} ${w / z} ${h / z}`);
  }

  function drawAfter() {
    const L = state.L;
    svg.replaceChildren(defs(), scene(state.structure, L, L.pos, finalE(), { final: true, mode: state.mode, highlight: state.highlight, ionicLabel: state.labels.ionic }));
    const b = bbox([...L.pos, ...L.electrons], 52);
    const w = Math.max(b.x1 - b.x0, 360), h = Math.max(b.y1 - b.y0, 220);
    setView((b.x0 + b.x1) / 2 - w / 2, (b.y0 + b.y1) / 2 - h / 2, w, h);
  }

  // Antes e despois, quietos e lado a lado
  function drawCompare() {
    const L = state.L, S0 = state.starts, st = state.structure;
    const bA = bbox([...S0.start, ...S0.eStart], 34), bB = bbox([...L.pos, ...L.electrons], 34);
    const wA = bA.x1 - bA.x0, hA = bA.y1 - bA.y0, wB = bB.x1 - bB.x0, hB = bB.y1 - bB.y0, gap = 90;
    // lado a lado ou un enriba do outro: o que deixe as figuras máis grandes no escenario
    const box = svg.getBoundingClientRect(), sw = box.width || 800, sh = box.height || 380;
    const side = { W: wA + gap + wB, H: Math.max(hA, hB) + 40 }, stack = { W: Math.max(wA, wB), H: hA + hB + 40 + 70 };
    const vertical = Math.min(sw / stack.W, sh / stack.H) > Math.min(sw / side.W, sh / side.H) * 1.15;
    let dxA, dyA, dxB, dyB, labA, labB, arrow, W, H;
    if (!vertical) {
      const hgt = Math.max(hA, hB);
      dxA = -bA.x0; dyA = -bA.y0 + (hgt - hA) / 2 + 40; dxB = wA + gap - bB.x0; dyB = -bB.y0 + (hgt - hB) / 2 + 40;
      labA = [wA / 2, 22]; labB = [wA + gap + wB / 2, 22];
      arrow = `M${wA + 14} ${40 + hgt / 2}H${wA + gap - 14}`; W = side.W; H = hgt + 60;
    } else {
      const wid = Math.max(wA, wB);
      dxA = -bA.x0 + (wid - wA) / 2; dyA = -bA.y0 + 30; dxB = -bB.x0 + (wid - wB) / 2; dyB = -bB.y0 + 30 + hA + 70;
      labA = [wid / 2, 18]; labB = [wid / 2, 30 + hA + 58];
      arrow = `M${wid / 2} ${30 + hA + 4}V${30 + hA + 40}`; W = wid; H = hA + hB + 110;
    }
    const posA = shift(S0.start, dxA, dyA), eA = shift(S0.eStart, dxA, dyA);
    const posB = shift(L.pos, dxB, dyB), eB = shift(finalE(), dxB, dyB);
    svg.replaceChildren(defs());
    svg.append(scene(st, L, posA, eA, { final: false, mode: 'dots', highlight: state.highlight, cls: 'lw-before' }));
    // frechas: cada electrón que cambia de átomo (ións) indica a onde vai
    if (L.ionic) {
      L.electrons.forEach((e, k) => {
        if (e.kind !== 'lone' || e.origin === e.atom) return;
        const tx = posA[e.atom].x + (L.electrons[k].x - L.pos[e.atom].x), ty = posA[e.atom].y + (L.electrons[k].y - L.pos[e.atom].y);
        const sx = eA[k].x, sy = eA[k].y, mx = (sx + tx) / 2, my = Math.min(sy, ty) - 46;
        const d = Math.hypot(tx - sx, ty - sy) || 1;
        svg.append(svgEl('path', { d: `M${sx} ${sy - 7} Q${mx} ${my} ${tx - (tx - sx) / d * 7} ${ty - 9}`, class: 'lw-move', 'marker-end': 'url(#lw-move)', stroke: elements[st.atoms[e.origin].el].color }));
      });
    }
    svg.append(scene(st, L, posB, eB, { final: true, mode: state.mode, highlight: state.highlight, ionicLabel: state.labels.ionic }));
    svg.append(svgEl('text', { x: labA[0], y: labA[1], class: 'lw-stage-label' }, state.labels.before));
    svg.append(svgEl('text', { x: labB[0], y: labB[1], class: 'lw-stage-label' }, state.labels.after));
    svg.append(svgEl('path', { d: arrow, class: 'lw-step', 'marker-end': 'url(#lw-arrow)' }));
    const w = Math.max(W, 420), h = Math.max(H, 220);
    setView(W / 2 - w / 2, H / 2 - h / 2, w, h);
  }

  function drawFrame(progress) {
    const L = state.L, S0 = state.starts;
    const p = ease(progress), lerp = (a, b, k) => a + (b - a) * k;
    const pos = L.pos.map((q, i) => ({ x: lerp(S0.start[i].x, q.x, p), y: lerp(S0.start[i].y, q.y, p) }));
    const eP = L.electrons.map((e, idx) => {
      const delay = Math.min(.35, (idx % 12) * .025), k = ease(Math.max(0, Math.min(1, (progress - delay) / (1 - delay))));
      return { x: lerp(S0.eStart[idx].x, e.x, k), y: lerp(S0.eStart[idx].y, e.y, k) };
    });
    svg.replaceChildren(defs(), scene(state.structure, L, pos, eP, { final: progress >= 1, mode: state.mode, highlight: state.highlight, ionicLabel: state.labels.ionic }));
    const b = bbox([...S0.start, ...S0.eStart, ...L.pos], 52);
    const w = Math.max(b.x1 - b.x0, 360), h = Math.max(b.y1 - b.y0, 220);
    setView((b.x0 + b.x1) / 2 - w / 2, (b.y0 + b.y1) / 2 - h / 2, w, h);
  }

  const redraw = () => { cancelAnimationFrame(anim); if (!state.L) return; if (state.view === 'compare') drawCompare(); else drawAfter(); };

  return {
    set(structure) { state.structure = structure; state.L = layout(structure); state.starts = startPositions(structure, state.L); redraw(); },
    mode(m) { state.mode = m; redraw(); },
    view(v) { state.view = v; redraw(); },
    labels(l) { Object.assign(state.labels, l); redraw(); },
    zoom(z) { state.zoom = z; redraw(); },
    highlight(el) { state.highlight = el; redraw(); },
    animate(onDone) {
      cancelAnimationFrame(anim);
      const t0 = performance.now(), dur = 2600, hold = 700;
      const step = now => {
        const t = now - t0, pr = t < hold ? 0 : Math.min(1, (t - hold) / dur);
        drawFrame(pr);
        if (pr < 1) anim = requestAnimationFrame(step); else { onDone?.(); redraw(); }
      };
      anim = requestAnimationFrame(step);
    },
    stop: redraw,
    layout: () => state.L,
  };
}
