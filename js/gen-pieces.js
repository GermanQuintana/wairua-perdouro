// Pezas de nucleótidos: as purinas (A, G) son longas e levan saíntes; as pirimidinas (T, C, U) son curtas e levan ocos.
// O número de saíntes é o número de enlaces de hidróxeno: A–T/U ten 2 e G–C ten 3. Purina + pirimidina sempre miden o mesmo.
import { svgEl } from './ui.js';

export const BASES = {
  A: { color: '#ff8a4c', purine: true, bonds: 2, name: ['Adenina', 'Adenina'] },
  G: { color: '#ffcf3f', purine: true, bonds: 3, name: ['Guanina', 'Guanina'] },
  T: { color: '#38c8f2', purine: false, bonds: 2, name: ['Timina', 'Timina'] },
  C: { color: '#8f7bff', purine: false, bonds: 3, name: ['Citosina', 'Citosina'] },
  U: { color: '#44e0a0', purine: false, bonds: 2, name: ['Uracilo', 'Uracilo'] },
};
export const STEP = 30;           // separación entre nucleótidos
export const W = 24;              // ancho da peza
export const LP = 44, LY = 28;    // lonxitude purina / pirimidina
export const GAP = LP + LY + 14;  // distancia entre esqueletos dunha parella (inclúe o azucre)
export const pairDNA = { A: 'T', T: 'A', G: 'C', C: 'G' };
export const pairRNA = { A: 'U', T: 'A', G: 'C', C: 'G' };     // ADN molde → ARN
export const pairCodon = { A: 'U', U: 'A', G: 'C', C: 'G' };   // codón → anticodón

const pegs = n => (n === 2 ? [-5.5, 5.5] : [-8, 0, 8]);
const PEG = 6, PW = 4.4;

/** Camiño da base. dir = 1 apunta cara abaixo, −1 cara arriba. */
export function basePath(x, y, base, dir) {
  const b = BASES[base], len = b.purine ? LP : LY, tip = y + dir * len, left = x - W / 2, right = x + W / 2;
  let d = `M${left} ${y} L${left} ${tip}`;
  for (const c of pegs(b.bonds)) {
    const out = b.purine ? dir * PEG : -dir * PEG;
    d += ` L${x + c - PW} ${tip} L${x + c - PW} ${tip + out} L${x + c + PW} ${tip + out} L${x + c + PW} ${tip}`;
  }
  return d + ` L${right} ${tip} L${right} ${y} Z`;
}

/** Un nucleótido: azucre (pentágono), fosfato e base. rna = ribosa (cun punto OH extra). */
export function nucleotide(g, x, y, base, dir, { rna = false, label = true, opacity = 1, dim = false, cls = '' } = {}) {
  const grp = svgEl('g', { class: 'nt ' + cls, opacity });
  const b = BASES[base];
  grp.append(svgEl('path', { d: basePath(x, y + dir * 7, base, dir), fill: b.color, 'fill-opacity': dim ? .35 : 1, class: 'base' }));
  const r = 8, pts = Array.from({ length: 5 }, (_, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / 5; return `${x + r * Math.cos(a)},${y + r * Math.sin(a) * dir}`; }).join(' ');
  grp.append(svgEl('polygon', { points: pts, class: rna ? 'sugar ribose' : 'sugar' }));
  if (rna) grp.append(svgEl('circle', { cx: x + 8, cy: y - dir * 6, r: 2.6, class: 'oh' }));
  grp.append(svgEl('circle', { cx: x + STEP / 2, cy: y - dir * 3, r: 4, class: 'phosphate' }));
  if (label) grp.append(svgEl('text', { x, y: y + dir * (b.purine ? 30 : 23) + 5, class: 'base-letter' }, base));
  g.append(grp);
  return grp;
}

export function backbone(g, x1, x2, y, rna) { g.append(svgEl('line', { x1, y1: y, x2, y2: y, class: rna ? 'backbone rna' : 'backbone' })); }
