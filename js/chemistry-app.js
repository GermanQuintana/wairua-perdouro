import { setupPage, render, onChange, t, state, el, svgEl, reducedMotion } from './ui.js';
import { families, summary } from './chem-families.js';
import { structures } from './chem-data.js';
import { elements, superscript } from './chem-elements.js';
import { createLewis } from './chem-lewis.js';
import { createViewer, rockSalt } from './chem-3d.js';

const copy = {
  pageTitle: ['Atlas de formulación', 'Atlas de formulación'],
  level: ['Física e Química, 1.º de Bacharelato', 'Física y Química, 1.º de Bachillerato'],
  title: ['Atlas de formulación', 'Atlas de formulación'],
  lead: ['Unha fórmula conta unha historia de electróns. Mira de que átomo vén cada un, xira as moléculas en 3D e descobre por que se unen así.', 'Una fórmula cuenta una historia de electrones. Mira de qué átomo viene cada uno, gira las moléculas en 3D y descubre por qué se unen así.'],
  navFamilies: ['Familias', 'Familias'], navLab: ['Laboratorio', 'Laboratorio'], navAtoms: ['Átomos', 'Átomos'], navPractice: ['Practica', 'Practica'], navSheet: ['Chuleta e tarefa', 'Chuleta y tarea'],
  mapTitle: ['As familias dunha ollada', 'Las familias de un vistazo'],
  mapIntro: ['Pulsa unha familia para abrila no laboratorio.', 'Pulsa una familia para abrirla en el laboratorio.'],
  inorganic: ['Inorgánica', 'Inorgánica'], organic: ['Orgánica', 'Orgánica'],
  colFamily: ['Familia', 'Familia'], colClue: ['Como recoñecela', 'Cómo reconocerla'], colExample: ['Exemplo', 'Ejemplo'],
  labTitle: ['Mira dentro da fórmula', 'Mira dentro de la fórmula'],
  labIntro: ['Escolle un composto. Na vista de electróns, cada punto é un electrón e a súa cor di de que átomo saíu. Na vista 3D ves a forma real da molécula.', 'Elige un compuesto. En la vista de electrones, cada punto es un electrón y su color dice de qué átomo salió. En la vista 3D ves la forma real de la molécula.'],
  viewGroup: ['Vista', 'Vista'], viewLewis: ['Electróns', 'Electrones'], view3d: ['Modelo 3D', 'Modelo 3D'],
  formBtn: ['Animar', 'Animar'], stageGroup: ['Que mostrar', 'Qué mostrar'], stageAfter: ['Unidos', 'Unidos'], stageCompare: ['Antes e despois', 'Antes y después'], e3d: ['Electróns', 'Electrones'], pairsGroup: ['Como mostrar os pares', 'Cómo mostrar los pares'], pairsDots: ['Pares en puntos', 'Pares en puntos'], pairsLines: ['Pares en liñas', 'Pares en líneas'],
  rotate: ['Xirar', 'Girar'], turnX: ['Xirar 90° arredor do eixo X', 'Girar 90° alrededor del eje X'], turnY: ['Xirar 90° arredor do eixo Y', 'Girar 90° alrededor del eje Y'], turnZ: ['Xirar 90° arredor do eixo Z', 'Girar 90° alrededor del eje Z'],
  spin: ['Xiro continuo', 'Giro continuo'], reset: ['Recolocar', 'Recolocar'], lattice: ['Ver a rede', 'Ver la red'],
  zoomIn: ['Ampliar', 'Ampliar'], zoomOut: ['Reducir', 'Reducir'], expand: ['Pantalla completa', 'Pantalla completa'],
  branchGroup: ['Rama da química', 'Rama de la química'], familyLabel: ['Familia', 'Familia'], examplesGroup: ['Exemplos', 'Ejemplos'],
  atomsTitle: ['Os átomos, un a un', 'Los átomos, uno a uno'],
  atomsIntro: ['As capas de electróns de cada elemento do composto. Os de valencia, na capa máis externa, son os que participan no enlace. Pulsa unha ficha para resaltar ese elemento no modelo.', 'Las capas de electrones de cada elemento del compuesto. Los de valencia, en la capa más externa, son los que participan en el enlace. Pulsa una ficha para resaltar ese elemento en el modelo.'],
  practiceTitle: ['Practica', 'Practica'], practiceIntro: ['Primeiro recoñece fórmulas; despois constrúe sales equilibrando cargas.', 'Primero reconoce fórmulas; después construye sales equilibrando cargas.'],
  next: ['Outro reto', 'Otro reto'], saltTitle: ['Constrúe unha sal', 'Construye una sal'], positive: ['Ión positivo', 'Ion positivo'], negative: ['Ión negativo', 'Ion negativo'],
  offlineTitle: ['Agora, sen pantalla', 'Ahora, sin pantalla'],
  offline: ['Leva a chuleta ao caderno e resolve a tarefa en papel. As solucións están na versión para docentes e familias.', 'Lleva la chuleta al cuaderno y resuelve la tarea en papel. Las soluciones están en la versión para docentes y familias.'],
  sheetPdf: ['Chuleta (PDF)', 'Chuleta (PDF)'], taskPdf: ['Tarefa (PDF)', 'Tarea (PDF)'], sheetOnline: ['Ver a chuleta en liña', 'Ver la chuleta en línea'],
  sources: ['Fontes:', 'Fuentes:'], sourcesNote: ['Xeometrías 3D calculadas con RDKit (campo de forzas MMFF).', 'Geometrías 3D calculadas con RDKit (campo de fuerzas MMFF).'],
};
setupPage({ copy, base: '../', current: 'apps' });

const $ = q => document.querySelector(q);
let stage = 'after', branch = 'inorganic', familyIndex = 0, exampleIndex = 0, view = 'lewis', pairs = 'dots', zoom = 1, highlight = null, lattice = false, animating = false;
let quizIndex = 0, answered = false, score = 0, rounds = 0;
const lewis = createLewis($('#lewis'));
const viewer = createViewer($('#viewer3d'), { onChange: ({ spin }) => $('#spin').setAttribute('aria-pressed', String(spin)) });
const current = () => families[branch][familyIndex].examples[exampleIndex];
const structure = () => structures[current().f];

// ——— análise de electróns ———
function analyse(s) {
  const atoms = s.atoms, bonds = s.bonds, ionic = new Set(atoms.map(a => a.frag)).size > 1;
  const around = atoms.map((a, i) => a.lone + 2 * bonds.filter(b => b.a === i || b.b === i).reduce((n, b) => n + b.o, 0));
  const bondsOf = i => bonds.filter(b => b.a === i || b.b === i);
  const shared = bonds.reduce((n, b) => n + b.o, 0), lone = atoms.reduce((n, a) => n + a.lone, 0);
  const transferred = atoms.filter(a => elements[a.el].metal && a.q > 0).reduce((n, a) => n + a.q, 0);
  return { ionic, around, bondsOf, shared, lone, transferred };
}

const countBy = list => list.reduce((m, x) => m.set(x, (m.get(x) || 0) + 1), new Map());

function countPanel() {
  const s = structure(), A = analyse(s), box = $('#count');
  const byEl = countBy(s.atoms.map(a => a.el));
  const parts = [...byEl].map(([e, n]) => {
    const metal = elements[e].metal;
    const v = metal ? s.atoms.find(a => a.el === e).q : elements[e].valence;
    return { e, n, v };
  });
  const total = parts.reduce((x, p) => x + p.n * p.v, 0);
  const sum = parts.map(p => `<span class="term"><span class="tag" style="--c:${elements[p.e].color}">${p.e}</span> ${p.n} × ${p.v}</span>`).join(' + ');
  const rows = [];
  rows.push(`<p class="sum"><strong>${t(A.ionic ? ['Electróns que interveñen', 'Electrones que intervienen'] : ['Electróns de valencia', 'Electrones de valencia'])}</strong><span class="how">${t(A.ionic ? ['átomos × electróns que cede ou achega cada un', 'átomos × electrones que cede o aporta cada uno'] : ['átomos × electróns de valencia de cada un', 'átomos × electrones de valencia de cada uno'])}</span>${sum} = <b>${total} e⁻</b></p>`);
  if (A.transferred) rows.push(`<p>${t(['O metal cede', 'El metal cede'])} <b>${A.transferred}</b> ${t(A.transferred === 1 ? ['electrón', 'electrón'] : ['electróns', 'electrones'])} ${t(['ao non metal: os puntos coa cor do metal están agora no anión.', 'al no metal: los puntos con el color del metal están ahora en el anión.'])}</p>`);
  if (A.shared) rows.push(`<p>${t(['Pares compartidos', 'Pares compartidos'])}: <b>${A.shared}</b> (${A.shared * 2} e⁻) · ${t(['Pares libres', 'Pares libres'])}: <b>${A.lone / 2}</b> (${A.lone} e⁻)</p>`);
  // comprobación por tipo de átomo
  const seen = new Map();
  s.atoms.forEach((a, i) => {
    if (elements[a.el].metal && a.q > 0) return;
    const key = a.el + '|' + A.around[i] + '|' + a.lone;
    if (!seen.has(key)) seen.set(key, { a, i, n: 0 });
    seen.get(key).n++;
  });
  const checks = [...seen.values()].map(({ a, i }) => {
    const target = a.el === 'H' ? 2 : 8, got = A.around[i];
    const status = got === target ? '✓' : got > target ? t(['octeto ampliado', 'octeto ampliado']) : '';
    const bondE = got - a.lone;
    return `<li><span class="tag" style="--c:${elements[a.el].color}">${a.el}${a.q && A.ionic ? superscript(Math.abs(a.q) > 1 ? Math.abs(a.q) : '').replace('¹', '') + (a.q > 0 ? '⁺' : '⁻') : ''}</span> ${a.lone} ${t(['libres', 'libres'])} + ${bondE} ${t(['compartidos', 'compartidos'])} = <b>${got}</b> ${status}</li>`;
  });
  if (checks.length) rows.push(`<p class="sub">${t(['Electróns arredor de cada átomo', 'Electrones alrededor de cada átomo'])}</p><ul class="checks">${checks.join('')}</ul>`);
  if ([...seen.values()].some(({ a, i }) => A.around[i] > 8)) rows.push(`<p class="hint">${t(['O xofre está no 3.º período e pode rodearse de máis de 8 electróns. Tamén se pode debuxar con cargas formais (S⁺–O⁻) cumprindo o octeto; esta é a representación habitual en Bacharelato.', 'El azufre está en el 3.er periodo y puede rodearse de más de 8 electrones. También se puede dibujar con cargas formales (S⁺–O⁻) cumpliendo el octeto; esta es la representación habitual en Bachillerato.'])}</p>`);
  if (s.atoms.some(a => a.q) && !A.ionic) rows.push(`<p class="hint">${t(['No HNO₃ o nitróxeno pon os dous electróns dun enlace (por iso ese par ten dous puntos azuis) e queda con carga formal +; ese osíxeno queda con −.', 'En el HNO₃ el nitrógeno pone los dos electrones de un enlace (por eso ese par tiene dos puntos azules) y queda con carga formal +; ese oxígeno queda con −.'])}</p>`);
  box.innerHTML = rows.join('');
}

function bondTypes() {
  const s = structure(), A = analyse(s), rows = [];
  const ionCharge = frag => s.atoms.filter(a => a.frag === frag).reduce((n, a) => n + a.q, 0);
  const rank = e => (e === 'H' ? 2 : e === 'O' ? 1 : 0);
  const ionName = frag => { const ids = s.atoms.filter(a => a.frag === frag); const c = [...countBy(ids.map(a => a.el))].sort((x, y) => rank(x[0]) - rank(y[0])); const q = ionCharge(frag); return c.map(([e, n]) => e + (n > 1 ? String(n).replace(/\d/g, d => '₀₁₂₃₄₅₆₇₈₉'[d]) : '')).join('') + (Math.abs(q) > 1 ? superscript(Math.abs(q)) : '') + (q > 0 ? '⁺' : '⁻'); };
  const glyph = k => `<svg class="bt-glyph ${k}" viewBox="0 0 40 12" aria-hidden="true">${k === 'ionic' ? '<line x1="2" y1="6" x2="38" y2="6"/>' : k === 'dative' ? '<line x1="2" y1="6" x2="31" y2="6"/><path d="M30 1l8 5-8 5z"/>' : k === 'double' ? '<line x1="2" y1="3" x2="38" y2="3"/><line x1="2" y1="9" x2="38" y2="9"/>' : k === 'triple' ? '<line x1="2" y1="1.5" x2="38" y2="1.5"/><line x1="2" y1="6" x2="38" y2="6"/><line x1="2" y1="10.5" x2="38" y2="10.5"/>' : '<line x1="2" y1="6" x2="38" y2="6"/>'}</svg>`;
  if (A.ionic) {
    const frags = [...new Set(s.atoms.map(a => a.frag))];
    const cat = [...new Set(frags.filter(f => ionCharge(f) > 0).map(ionName))], an = [...new Set(frags.filter(f => ionCharge(f) < 0).map(ionName))];
    rows.push({ k: 'ionic', name: t(['Iónico', 'Iónico']), text: `${cat.join(', ')} ${t(['e', 'y'])} ${an.join(', ')}: ` + t(['o metal cede electróns e os ións de carga oposta atráense. Non hai pares compartidos entre eles.', 'el metal cede electrones y los iones de carga opuesta se atraen. No hay pares compartidos entre ellos.']) });
  }
  const groups = new Map();
  s.bonds.forEach(b => {
    const ea = s.atoms[b.a].el, eb = s.atoms[b.b].el;
    const dat = b.pairs.find(p => p[0] === p[1]);
    const inIon = A.ionic && ionCharge(s.atoms[b.a].frag) !== 0;
    if (dat) {
      const don = s.atoms[dat[0]].el, acc = dat[0] === b.a ? eb : ea;
      const key = 'dative|' + don + acc; if (!groups.has(key)) groups.set(key, { k: 'dative', n: 0, label: `${don}→${acc}`, inIon });
      groups.get(key).n++;
      if (b.o > 1) { const k2 = 'cov' + (b.o - 1) + '|' + [ea, eb].sort().join(''); if (!groups.has(k2)) groups.set(k2, { k: ['single', 'double', 'triple'][b.o - 2], o: b.o - 1, n: 0, label: [ea, eb].sort().join(['–', '=', '≡'][b.o - 2]), inIon }); groups.get(k2).n++; }
      return;
    }
    const pair = [ea, eb].sort((x, y) => (x === 'C' ? -1 : y === 'C' ? 1 : x.localeCompare(y)));
    const key = 'cov' + b.o + '|' + pair.join('');
    if (!groups.has(key)) groups.set(key, { k: ['single', 'double', 'triple'][b.o - 1], o: b.o, n: 0, label: pair.join(['–', '=', '≡'][b.o - 1]), inIon });
    groups.get(key).n++;
  });
  for (const g of groups.values()) {
    const where = g.inIon ? t([' (dentro do ión)', ' (dentro del ion)']) : '';
    if (g.k === 'dative') rows.push({ k: 'dative', name: t(['Covalente coordinado', 'Covalente coordinado']), text: `${g.n} × ${g.label}${where}: ` + t(['os dous electróns do par saen do mesmo átomo (frecha).', 'los dos electrones del par salen del mismo átomo (flecha).']) });
    else rows.push({ k: g.k, name: t([['Covalente simple', 'Covalente dobre', 'Covalente triplo'][g.o - 1], ['Covalente simple', 'Covalente doble', 'Covalente triple'][g.o - 1]]), text: `${g.n} × ${g.label}${where}: ` + t([[ '1 par compartido; cada átomo pon 1 electrón.', '2 pares compartidos.', '3 pares compartidos.'][g.o - 1], ['1 par compartido; cada átomo pone 1 electrón.', '2 pares compartidos.', '3 pares compartidos.'][g.o - 1]]) });
  }
  $('#bond-types').innerHTML = `<p class="sub">${t(['Enlaces neste composto', 'Enlaces en este compuesto'])}</p><ul>${rows.map(r => `<li>${glyph(r.k)}<div><strong>${r.name}</strong><span>${r.text}</span></div></li>`).join('')}</ul>`;
}

// ——— átomos ———
function bohr(e, data) {
  const size = 150, c = size / 2, svg = svgEl('svg', { viewBox: `0 0 ${size} ${size}`, class: 'bohr', 'aria-hidden': 'true' });
  const shells = data.shells, n = shells.length, r0 = 17, step = (c - 8 - r0) / n;
  svg.append(svgEl('circle', { cx: c, cy: c, r: r0 - 2, fill: data.color, 'fill-opacity': .25, stroke: data.color }));
  svg.append(svgEl('text', { x: c, y: c + 5, class: 'bohr-sym' }, e));
  shells.forEach((count, k) => {
    const r = r0 + step * (k + 1), outer = k === n - 1;
    svg.append(svgEl('circle', { cx: c, cy: c, r, fill: 'none', class: 'bohr-ring' }));
    for (let j = 0; j < count; j++) {
      const ang = -Math.PI / 2 + j * 2 * Math.PI / count + k * .3;
      svg.append(svgEl('circle', { cx: c + r * Math.cos(ang), cy: c + r * Math.sin(ang), r: outer ? 4 : 2.6, fill: outer ? data.color : 'var(--ink-faint)', class: outer ? 'bohr-val' : '' }));
    }
  });
  return svg;
}

function roleText(el, s, A) {
  const idx = s.atoms.map((a, i) => i).filter(i => s.atoms[i].el === el);
  const a0 = s.atoms[idx[0]];
  const d = elements[el];
  if (d.metal && a0.q > 0) {
    const base = t(['Cede', 'Cede']) + ` ${a0.q} e⁻ → ${el}${a0.q > 1 ? superscript(a0.q) : ''}⁺. `;
    if (el === 'Fe') return base + t(['Perde os 2 electróns 4s e 1 dos 3d.', 'Pierde los 2 electrones 4s y 1 de los 3d.']);
    return base + t(['Queda coa configuración do gas nobre anterior.', 'Queda con la configuración del gas noble anterior.']);
  }
  const phrases = new Map();
  idx.forEach(i => {
    const a = s.atoms[i], bs = A.bondsOf(i), order = bs.reduce((n, b) => n + b.o, 0);
    const received = a.lo.filter(o => o !== i && elements[s.atoms[o].el].metal).length;
    let p;
    if (!bs.length) p = t(['recibe', 'recibe']) + ` ${received} e⁻ → ${el}${Math.abs(a.q) > 1 ? superscript(Math.abs(a.q)) : ''}⁻ ` + t(['e completa', 'y completa']) + ` ${el === 'H' ? 2 : 8}`;
    else {
      const names = bs.map(b => b.o).sort().reverse().map(o => t([['simple', 'dobre', 'triplo'][o - 1], ['simple', 'doble', 'triple'][o - 1]]));
      p = `${t(bs.length === 1 ? ['enlace', 'enlace'] : ['enlaces', 'enlaces'])} ${names.join(' + ')} (${order} ${t(order === 1 ? ['par compartido', 'par compartido'] : ['pares compartidos', 'pares compartidos'])})`;
      p += a.lone ? `, ${a.lone / 2} ${t(a.lone === 2 ? ['par libre', 'par libre'] : ['pares libres', 'pares libres'])}` : `, ${t(['sen pares libres', 'sin pares libres'])}`;
      if (a.q) p += `, ${t(['carga formal', 'carga formal'])} ${a.q > 0 ? '+' : '−'}${Math.abs(a.q)}`;
      if (received) p += `; ${t(['leva', 'lleva'])} ${received} e⁻ ${t(['do metal', 'del metal'])}`;
    }
    phrases.set(p, (phrases.get(p) || 0) + 1);
  });
  return [...phrases].map(([p, n]) => (idx.length > 1 ? `${n} ${el}: ` : '') + p).join('. ') + '.';
}

function atomsPanel() {
  const s = structure(), A = analyse(s), box = $('#atoms');
  const list = [...countBy(s.atoms.map(a => a.el))];
  box.replaceChildren(...list.map(([e, n]) => {
    const d = elements[e];
    const card = el('button', { type: 'button', class: 'atom-card', style: `--c:${d.color}`, 'aria-pressed': String(highlight === e), onclick: () => { highlight = highlight === e ? null : e; lewis.highlight(highlight); viewer.highlight(highlight); atomsPanel(); } });
    card.append(bohr(e, d));
    const info = el('div', { class: 'atom-info' });
    info.append(el('h3', {}, el('span', { class: 'sym', text: e }), ' ', t(d.name), n > 1 ? el('span', { class: 'times', text: ` × ${n}` }) : null));
    info.append(el('dl', {},
      el('div', {}, el('dt', { text: t(['Número atómico', 'Número atómico']) }), el('dd', { text: 'Z = ' + d.Z })),
      el('div', {}, el('dt', { text: t(['Electróns totais', 'Electrones totales']) }), el('dd', { text: String(d.Z) })),
      el('div', {}, el('dt', { text: t(['De valencia', 'De valencia']) }), el('dd', { text: String(d.valence) })),
      el('div', {}, el('dt', { text: t(['Capas', 'Capas']) }), el('dd', { text: d.shells.join(' · ') })),
      el('div', { class: 'wide' }, el('dt', { text: t(['Configuración', 'Configuración']) }), el('dd', { text: d.config })),
      el('div', { class: 'wide' }, el('dt', { text: t(['Grupo e período', 'Grupo y periodo']) }), el('dd', { text: `${t(['Grupo', 'Grupo'])} ${d.group}, ${t(['período', 'periodo'])} ${d.period}` }))));
    if (d.valenceNote) info.append(el('p', { class: 'hint', text: t(d.valenceNote) }));
    info.append(el('p', { class: 'role', text: t(['Neste composto: ', 'En este compuesto: ']) + roleText(e, s, A) }));
    card.append(info);
    return card;
  }));
}

// ——— vista ———
function caption(phase) {
  const s = structure(), A = analyse(s);
  const c = $('#caption');
  if (view === '3d') { c.textContent = lattice ? t(['Rede cristalina: cada ión rodéase de 6 de signo contrario. A fórmula só indica a proporción 1:1.', 'Red cristalina: cada ion se rodea de 6 de signo contrario. La fórmula solo indica la proporción 1:1.']) : A.ionic ? t(['Unidade fórmula: ións separados. No sólido real forman unha rede.', 'Unidad fórmula: iones separados. En el sólido real forman una red.']) : t(['Arrastra para xirar en X e Y. Usa os botóns para xirar 90° arredor de cada eixo.', 'Arrastra para girar en X e Y. Usa los botones para girar 90° alrededor de cada eje.']); return; }
  if (phase === 'after' && stage === 'compare') c.textContent = A.ionic ? t(['Antes, átomos neutros; despois, ións. As frechas indican a onde vai cada electrón que cede o metal, e a liña discontinua é a atracción entre ións.', 'Antes, átomos neutros; después, iones. Las flechas indican adónde va cada electrón que cede el metal, y la línea discontinua es la atracción entre iones.']) : t(['Antes, cada átomo só cos seus electróns de valencia; despois, unidos: cada par compartido ten un electrón de cada átomo.', 'Antes, cada átomo solo con sus electrones de valencia; después, unidos: cada par compartido tiene un electrón de cada átomo.']);
  else if (phase === 'before') c.textContent = t(['Antes: cada átomo só, cos seus electróns de valencia.', 'Antes: cada átomo solo, con sus electrones de valencia.']);
  else if (phase === 'moving') c.textContent = A.ionic ? t(['O metal cede os seus electróns de valencia ao non metal…', 'El metal cede sus electrones de valencia al no metal…']) : t(['Os átomos achéganse e comparten pares de electróns…', 'Los átomos se acercan y comparten pares de electrones…']);
  else c.textContent = A.ionic ? t(['Despois: ións con cargas opostas que se atraen. Cada punto conserva a cor do átomo do que saíu.', 'Después: iones con cargas opuestas que se atraen. Cada punto conserva el color del átomo del que salió.']) : t(['Cada enlace é un par de electróns; cada átomo achega un, e por iso o par ten dúas cores.', 'Cada enlace es un par de electrones; cada átomo aporta uno, y por eso el par tiene dos colores.']);
}

function legend() {
  const s = structure();
  $('#legend').replaceChildren(...[...new Set(s.atoms.map(a => a.el))].map(e => el('span', {}, el('i', { style: `background:${elements[e].color}` }), `${e} · ${t(elements[e].name)}`)));
}

const hasLattice = () => ['NaCl', 'CaO'].includes(current().f);
function setStructure() {
  const s = structure();
  lewis.labels({ before: t(['Antes: átomos separados', 'Antes: átomos separados']), after: t(['Despois: unidos', 'Después: unidos']), ionic: t(['atracción iónica', 'atracción iónica']) });
  lewis.set(s); lewis.mode(pairs); lewis.view(stage); lewis.highlight(highlight);
  const lat = lattice && hasLattice();
  viewer.set(lat ? rockSalt(current().f === 'NaCl' ? 'Na' : 'Ca', current().f === 'NaCl' ? 'Cl' : 'O', current().f === 'NaCl' ? 1 : 2) : s);
  viewer.highlight(highlight);
  $('#lewis').setAttribute('aria-label', `${t(['Estrutura de Lewis de', 'Estructura de Lewis de'])} ${current().f}`);
  $('#viewer3d').setAttribute('aria-label', `${t(['Modelo 3D de', 'Modelo 3D de'])} ${current().f}. ${t(['Usa as frechas para xirar.', 'Usa las flechas para girar.'])}`);
}

function drawView() {
  document.querySelectorAll('[data-view]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.view === view)));
  document.querySelectorAll('[data-pairs]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.pairs === pairs)));
  document.querySelectorAll('[data-stage]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.stage === stage)));
  document.querySelectorAll('[data-for]').forEach(n => { n.hidden = n.dataset.for !== view; });
  $('#lewis').toggleAttribute('hidden', view !== 'lewis');
  $('#viewer3d').hidden = view !== '3d';
  $('#lattice').hidden = !hasLattice();
  $('#lattice').setAttribute('aria-pressed', String(lattice && hasLattice()));
  if (view === '3d') viewer.redraw();
  caption('after');
}

// ——— táboas, selector e quiz ———
function tables() {
  for (const key of ['inorganic', 'organic']) {
    $('#summary-' + key).replaceChildren(...families[key].map((fam, index) => {
      const active = branch === key && familyIndex === index;
      const btn = el('button', { type: 'button', 'aria-pressed': String(active), text: t(fam.name), onclick: () => { branch = key; familyIndex = index; exampleIndex = 0; resetQuiz(); lattice = false; draw(); $('#laboratorio').scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth' }); } });
      return el('tr', { 'data-active': String(active) }, el('th', { scope: 'row' }, btn), el('td', { text: t(summary[key][index]) }), el('td', { class: 'mono', text: fam.examples[0].f }));
    }));
  }
}
function selector() {
  document.querySelectorAll('[data-branch]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.branch === branch)));
  const sel = $('#family-select');
  sel.replaceChildren(...families[branch].map((f, i) => el('option', { value: i, text: t(f.name), selected: i === familyIndex })));
  const fam = families[branch][familyIndex];
  $('#examples').replaceChildren(...fam.examples.map((ex, i) => el('button', { type: 'button', class: 'chip', 'aria-pressed': String(i === exampleIndex), text: ex.f, onclick: () => { exampleIndex = i; lattice = false; draw(); } })));
  $('#formula').textContent = current().f;
  $('#cname').textContent = t(current().n);
  $('#rule').textContent = t(fam.rule);
}
function resetQuiz() { quizIndex = 0; answered = false; score = 0; rounds = 0; }
function quiz() {
  const fam = families[branch][familyIndex], item = fam.examples[quizIndex % fam.examples.length];
  $('#quiz-progress').textContent = `${t(fam.name)}${rounds ? ` · ${score}/${rounds}` : ''}`;
  $('#quiz-question').textContent = t(['Cal é a fórmula de ', '¿Cuál es la fórmula de ']) + t(item.n).toLowerCase() + '?';
  $('#quiz-options').replaceChildren(...fam.examples.map(sample => el('button', {
    type: 'button', class: 'chip mono', disabled: answered, text: sample.f,
    'data-state': answered ? (sample === item ? 'right' : 'other') : null,
    onclick: () => { if (answered) return; answered = true; rounds++; const ok = sample === item; if (ok) score++; $('#quiz-feedback').textContent = (ok ? t(['Correcto. ', 'Correcto. ']) : t(['Non é esa. ', 'No es esa. '])) + `${t(item.n)}: ${item.f}. ` + t(fam.rule); $('#quiz-feedback').dataset.ok = String(ok); quiz(); },
  })));
  if (!answered) $('#quiz-feedback').textContent = '';
}

// ——— sales ———
const ions = { Na: [1, 'Na', 'Na'], K: [1, 'K', 'K'], Ca: [2, 'Ca', 'Ca'], Al: [3, 'Al', 'Al'], Fe: [3, 'Fe', 'Fe'], NH4: [1, 'NH₄', 'N', true], Cl: [1, 'Cl', 'Cl'], O: [2, 'O', 'O'], NO3: [1, 'NO₃', 'N', true], SO4: [2, 'SO₄', 'S', true], CO3: [2, 'CO₃', 'C', true] };
const sub = n => String(n).replace(/\d/g, d => '₀₁₂₃₄₅₆₇₈₉'[d]);
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
function salt() {
  const [qp, fp, ep, polyP] = ions[$('#cation').value], [qn, fn, en, polyN] = ions[$('#anion').value];
  const lcm = qp * qn / gcd(qp, qn), np = lcm / qp, nn = lcm / qn;
  const part = (f, n, poly) => (n === 1 ? f : (poly ? `(${f})` : f) + sub(n));
  $('#salt-formula').textContent = part(fp, np, polyP) + part(fn, nn, polyN);
  $('#salt-explain').textContent = `${np} × (+${qp}) + ${nn} × (−${qn}) = 0. ` + t(['Os subíndices dan a proporción mínima de ións.', 'Los subíndices dan la proporción mínima de iones.']);
  const make = (f, q, sign, color, n) => Array.from({ length: n }, (_, i) => el('span', { class: 'ion ' + sign, style: `--c:${color};animation-delay:${i * 80}ms`, text: f + (q > 1 ? superscript(q) : '') + (sign === 'pos' ? '⁺' : '⁻') }));
  $('#salt-visual').replaceChildren(el('div', {}, ...make(fp, qp, 'pos', elements[ep].color, np)), el('div', {}, ...make(fn, qn, 'neg', elements[en].color, nn)));
}

function draw() {
  tables(); selector(); setStructure(); drawView(); bondTypes(); countPanel(); atomsPanel(); legend(); quiz(); salt();
  $('#dl-sheet').href = `../descargas/formulacion-chuleta-${state.lang}.pdf`;
  $('#dl-task').href = `../descargas/formulacion-tarefa-${state.lang}.pdf`;
}

// ——— eventos ———
document.querySelectorAll('[data-branch]').forEach(b => b.addEventListener('click', () => { branch = b.dataset.branch; familyIndex = exampleIndex = 0; lattice = false; resetQuiz(); draw(); }));
$('#family-select').addEventListener('change', e => { familyIndex = Number(e.target.value); exampleIndex = 0; lattice = false; resetQuiz(); draw(); });
document.querySelectorAll('[data-view]').forEach(b => b.addEventListener('click', () => { view = b.dataset.view; if (view !== '3d') viewer.spin(false); drawView(); }));
document.querySelectorAll('[data-pairs]').forEach(b => b.addEventListener('click', () => { pairs = b.dataset.pairs; lewis.mode(pairs); drawView(); }));
document.querySelectorAll('[data-stage]').forEach(b => b.addEventListener('click', () => { stage = b.dataset.stage; lewis.view(stage); drawView(); }));
$('#e3d').addEventListener('click', () => { const on = $('#e3d').getAttribute('aria-pressed') !== 'true'; $('#e3d').setAttribute('aria-pressed', String(on)); viewer.electrons(on); });
$('#form-bond').addEventListener('click', () => {
  if (animating) return;
  animating = true; caption('before'); $('#form-bond').disabled = true;
  setTimeout(() => caption('moving'), 500);
  lewis.view('after'); lewis.animate(() => { animating = false; $('#form-bond').disabled = false; lewis.view(stage); caption('after'); });
});
document.querySelectorAll('[data-turn]').forEach(b => b.addEventListener('click', () => viewer.turn(b.dataset.turn, 90)));
$('#spin').addEventListener('click', () => viewer.spin(!viewer.spinning));
$('#reset3d').addEventListener('click', () => { viewer.spin(false); viewer.reset(); });
$('#lattice').addEventListener('click', () => { lattice = !lattice; setStructure(); drawView(); });
$('#zoom-in').addEventListener('click', () => { zoom = Math.min(2.2, zoom * 1.2); lewis.zoom(zoom); viewer.zoom(1.2); });
$('#zoom-out').addEventListener('click', () => { zoom = Math.max(.6, zoom / 1.2); lewis.zoom(zoom); viewer.zoom(1 / 1.2); });
$('#expand').addEventListener('click', () => {
  const wrap = $('.stage-wrap'), on = !wrap.classList.contains('full');
  wrap.classList.toggle('full', on); document.body.classList.toggle('no-scroll', on);
  $('#expand').setAttribute('aria-expanded', String(on));
  setTimeout(() => viewer.redraw(), 60);
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('.stage-wrap').classList.contains('full')) $('#expand').click(); });
$('#quiz-next').addEventListener('click', () => { quizIndex++; answered = false; quiz(); });
$('#cation').addEventListener('change', salt); $('#anion').addEventListener('change', salt);

// enlace directo a un composto: ?composto=CO₂
const wanted = new URLSearchParams(location.search).get('composto');
if (wanted) for (const [k, list] of Object.entries(families)) list.forEach((f, i) => f.examples.forEach((ex, j) => { if (ex.f === wanted) { branch = k; familyIndex = i; exampleIndex = j; } }));
onChange(draw);
render();
