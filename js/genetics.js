import { setupPage, render, onChange, t, state, el, svgEl, reducedMotion } from './ui.js';
import { BASES, STEP, GAP, pairDNA, pairRNA, pairCodon, nucleotide } from './gen-pieces.js';
import { code, amino, kindColor } from './gen-code.js';

const copy = {
  pageTitle: ['Do ADN á proteína', 'Del ADN a la proteína'],
  level: ['Bioloxía, 1.º de Bacharelato', 'Biología, 1.º de Bachillerato'],
  title: ['Do ADN á proteína', 'Del ADN a la proteína'],
  lead: ['Un xene é unha receita escrita con catro letras. A célula cópiaa en ARN mensaxeiro e o ribosoma lea de tres en tres para unir aminoácidos.', 'Un gen es una receta escrita con cuatro letras. La célula la copia en ARN mensajero y el ribosoma la lee de tres en tres para unir aminoácidos.'],
  navPieces: ['As pezas', 'Las piezas'], navDiff: ['ADN, ARN e ARNm', 'ADN, ARN y ARNm'], navChain: ['A cadea', 'La cadena'], navTx: ['Transcrición', 'Transcripción'], navTl: ['Tradución', 'Traducción'], navTask: ['Tarefa', 'Tarea'],
  piecesTitle: ['Pezas que só encaixan cunha parella', 'Piezas que solo encajan con una pareja'],
  piecesIntro: ['Cada nucleótido ten tres partes: un fosfato, un azucre e unha base. As bases enfróntanse e únense con enlaces de hidróxeno. Aquí cada saínte é un enlace: A e T teñen 2, G e C teñen 3. Por iso A non pode emparellarse con C.', 'Cada nucleótido tiene tres partes: un fosfato, un azúcar y una base. Las bases se enfrentan y se unen con enlaces de hidrógeno. Aquí cada saliente es un enlace: A y T tienen 2, G y C tienen 3. Por eso A no puede emparejarse con C.'],
  tryGroup: ['Proba unha base', 'Prueba una base'],
  diffTitle: ['ADN, ARN e ARNm: parentes, non xemelgos', 'ADN, ARN y ARNm: parientes, no gemelos'],
  diffIntro: ['ARN é unha familia de moléculas. O ARN mensaxeiro (ARNm) é un dos seus membros: a copia dun xene que viaxa ata o ribosoma.', 'ARN es una familia de moléculas. El ARN mensajero (ARNm) es uno de sus miembros: la copia de un gen que viaja hasta el ribosoma.'],
  chainTitle: ['Unha cadea longa, lida por tripletes', 'Una cadena larga, leída por tripletes'],
  chainIntro: ['A cadea de arriba é a codificante (5′→3′) e a de abaixo, a molde (3′→5′). Cada grupo de tres letras da codificante corresponde a un codón do ARNm.', 'La cadena de arriba es la codificante (5′→3′) y la de abajo, la molde (3′→5′). Cada grupo de tres letras de la codificante corresponde a un codón del ARNm.'],
  geneGroup: ['Xene', 'Gen'], random: ['Xerar outro xene', 'Generar otro gen'], showCodons: ['Marcar tripletes', 'Marcar tripletes'],
  chainNote: ['Empeza sempre por ATG (no ARNm, AUG: metionina) e remata nun codón de parada (TAA, TAG ou TGA).', 'Empieza siempre por ATG (en el ARNm, AUG: metionina) y termina en un codón de parada (TAA, TAG o TGA).'],
  txTitle: ['Transcrición: do ADN ao ARNm', 'Transcripción: del ADN al ARNm'],
  txIntro: ['A ARN polimerase abre a dobre hélice e le a cadea molde. Por cada base coloca o ribonucleótido complementario (con U no lugar de T). O ARNm sae da burbulla e o ADN volve pecharse.', 'La ARN polimerasa abre la doble hélice y lee la cadena molde. Por cada base coloca el ribonucleótido complementario (con U en lugar de T). El ARNm sale de la burbuja y el ADN vuelve a cerrarse.'],
  modeGroup: ['Modo', 'Modo'], modeAuto: ['Animación', 'Animación'], modeManual: ['Faino ti', 'Hazlo tú'],
  play: ['Reproducir', 'Reproducir'], pause: ['Pausar', 'Pausar'], step: ['Paso a paso', 'Paso a paso'], stepCodon: ['Seguinte codón', 'Siguiente codón'], restart: ['Comezar de novo', 'Empezar de nuevo'],
  mrna: ['ARNm', 'ARNm'], protein: ['Proteína', 'Proteína'],
  tlTitle: ['Tradución: do ARNm á proteína', 'Traducción: del ARNm a la proteína'],
  tlIntro: ['O ribosoma percorre o ARNm codón a codón. Cada ARNt leva un anticodón que encaixa co codón e trae o seu aminoácido. Os aminoácidos únense en cadea ata chegar a un codón de parada.', 'El ribosoma recorre el ARNm codón a codón. Cada ARNt lleva un anticodón que encaja con el codón y trae su aminoácido. Los aminoácidos se unen en cadena hasta llegar a un codón de parada.'],
  codeTable: ['Táboa do código xenético', 'Tabla del código genético'],
  codeNote: ['Le a primeira base na esquerda, a segunda arriba e a terceira dentro de cada recadro. 61 codóns dan aminoácidos e 3 son de parada.', 'Lee la primera base a la izquierda, la segunda arriba y la tercera dentro de cada recuadro. 61 codones dan aminoácidos y 3 son de parada.'],
  offlineTitle: ['Agora, en papel', 'Ahora, en papel'],
  offline: ['Transcribe, traduce e descobre que pasa cando muda unha soa letra. As solucións están na versión para docentes e familias.', 'Transcribe, traduce y descubre qué pasa cuando cambia una sola letra. Las soluciones están en la versión para docentes y familias.'],
  taskPdf: ['Tarefa (PDF)', 'Tarea (PDF)'], taskOnline: ['Ver a tarefa en liña', 'Ver la tarea en línea'], sources: ['Fontes:', 'Fuentes:'],
};
setupPage({ copy, base: '../', current: 'apps' });
const $ = q => document.querySelector(q);
const motion = () => !reducedMotion.matches;

// ——— xenes ———
const presets = [
  { id: 'a', label: ['Xene longo', 'Gen largo'], seq: 'ATGGCTTCAAAGGGCTGGCACTATGAACTGTAA' },
  { id: 'b', label: ['Xene da tarefa', 'Gen de la tarea'], seq: 'ATGGCATTCGGATAA' },
];
function randomGene() {
  const b = 'ACGT', stops = ['TAA', 'TAG', 'TGA'];
  let s = 'ATG';
  while (s.length < 30) { const c = Array.from({ length: 3 }, () => b[Math.floor(Math.random() * 4)]).join(''); if (!stops.includes(c)) s += c; }
  return s + stops[Math.floor(Math.random() * 3)];
}
let gene = presets[0].seq, geneId = 'a';
const template = () => [...gene].map(b => pairDNA[b]).join('');
const mrnaOf = () => gene.replace(/T/g, 'U');
const codons = () => mrnaOf().match(/.{3}/g);
const aaName = k => (k === '*' ? 'STOP' : amino[k][0]);

// ——— pezas ———
let tryTop = 'A', trying = false;
function pairDemo(candidate = null, phase = 1, ok = true) {
  const svg = $('#pair-demo'); svg.replaceChildren();
  const y1 = 46, x = 200;
  svg.append(svgEl('text', { x: 40, y: 50, class: 'end' }, t(['cadea 1', 'cadena 1'])));
  nucleotide(svg, x, y1, tryTop, 1);
  if (candidate) {
    const offset = ok ? (1 - phase) * 70 : (phase < .5 ? (1 - phase * 2) * 70 + 12 * phase * 2 : 12 + (phase - .5) * 2 * 58);
    nucleotide(svg, x, y1 + GAP + offset, candidate, -1, { cls: ok ? '' : 'wrong' });
  } else {
    svg.append(svgEl('rect', { x: x - 16, y: y1 + 52, width: 32, height: 64, rx: 6, class: 'slot' }));
    svg.append(svgEl('text', { x, y: y1 + 90, class: 'slot-q' }, '?'));
  }
  // parellas de referencia
  [['A', 'T'], ['G', 'C'], ['A', 'U']].forEach(([a, b], i) => {
    const xx = 300 + i * 34;
    nucleotide(svg, xx, 120, a, 1, { label: true, rna: b === 'U' });
    nucleotide(svg, xx, 120 + GAP, b, -1, { rna: b === 'U' });
  });
  svg.append(svgEl('text', { x: 334, y: 110, class: 'end' }, t(['parellas', 'parejas'])));
  svg.setAttribute('aria-label', t(['Peza de', 'Pieza de']) + ' ' + t(BASES[tryTop].name));
}
function tryBase(b) {
  if (trying) return;
  const ok = pairDNA[tryTop] === b;
  const msg = $('#try-msg');
  const top = BASES[tryTop], cand = BASES[b];
  let why;
  if (ok) why = t([`Encaixa: ${tryTop}–${b}, ${top.bonds} enlaces de hidróxeno. Unha purina (longa) xunto a unha pirimidina (curta) sempre ocupan o mesmo ancho.`, `Encaja: ${tryTop}–${b}, ${top.bonds} enlaces de hidrógeno. Una purina (larga) junto a una pirimidina (corta) siempre ocupan el mismo ancho.`]);
  else if (b === 'U') why = t(['O U é do ARN. Na dobre hélice de ADN úsase T.', 'El U es del ARN. En la doble hélice de ADN se usa T.']);
  else if (top.purine === cand.purine) why = t([top.purine ? 'Dúas purinas son demasiado longas: chocan.' : 'Dúas pirimidinas son demasiado curtas: non chegan a tocarse.', top.purine ? 'Dos purinas son demasiado largas: chocan.' : 'Dos pirimidinas son demasiado cortas: no llegan a tocarse.']);
  else why = t([`O tamaño vale, pero ${tryTop} ten ${top.bonds} enlaces e ${b} ten ${cand.bonds}: os saíntes non coinciden cos ocos.`, `El tamaño vale, pero ${tryTop} tiene ${top.bonds} enlaces y ${b} tiene ${cand.bonds}: los salientes no coinciden con los huecos.`]);
  msg.textContent = why;
  if (!motion()) { pairDemo(b, 1, ok); return; }
  trying = true;
  const t0 = performance.now(), dur = ok ? 700 : 900;
  const frame = now => {
    const p = Math.min(1, (now - t0) / dur);
    pairDemo(b, ok ? 1 - Math.pow(1 - p, 3) : p, ok);
    if (p < 1) requestAnimationFrame(frame);
    else { trying = false; if (ok) setTimeout(() => { tryTop = 'AGTC'[('AGTC'.indexOf(tryTop) + 1) % 4]; pairDemo(); tryButtons(); }, 1400); }
  };
  requestAnimationFrame(frame);
}
function tryButtons() {
  $('#try').replaceChildren(...['A', 'T', 'C', 'G', 'U'].map(b => el('button', { type: 'button', class: 'chip base-chip', style: `--b:${BASES[b].color}`, text: b, 'aria-label': t(BASES[b].name), onclick: () => tryBase(b) })));
}
function facts() {
  const rows = [
    [['Purinas (dous aneis)', 'Purinas (dos anillos)'], ['A e G. Pezas longas.', 'A y G. Piezas largas.']],
    [['Pirimidinas (un anel)', 'Pirimidinas (un anillo)'], ['T, C e U. Pezas curtas.', 'T, C y U. Piezas cortas.']],
    [['Enlaces de hidróxeno', 'Enlaces de hidrógeno'], ['A–T e A–U: 2. G–C: 3.', 'A–T y A–U: 2. G–C: 3.']],
    [['Azucre', 'Azúcar'], ['ADN: desoxirribosa. ARN: ribosa, cun –OH máis (o punto branco).', 'ADN: desoxirribosa. ARN: ribosa, con un –OH más (el punto blanco).']],
  ];
  $('#facts').replaceChildren(...rows.map(([a, b]) => el('div', {}, el('dt', { text: t(a) }), el('dd', { text: t(b) }))));
}

// ——— comparación ———
function compare() {
  const cols = [
    { id: 'dna', name: 'ADN', sub: ['Ácido desoxirribonucleico', 'Ácido desoxirribonucleico'], rows: [['Desoxirribosa', 'Desoxirribosa'], ['A, T, C, G', 'A, T, C, G'], ['Dúas cadeas antiparalelas (dobre hélice)', 'Dos cadenas antiparalelas (doble hélice)'], ['Núcleo (e mitocondrias)', 'Núcleo (y mitocondrias)'], ['Garda a información de forma estable', 'Guarda la información de forma estable'], ['Dura toda a vida da célula', 'Dura toda la vida de la célula']] },
    { id: 'rna', name: 'ARN', sub: ['Ácido ribonucleico: a familia', 'Ácido ribonucleico: la familia'], rows: [['Ribosa', 'Ribosa'], ['A, U, C, G', 'A, U, C, G'], ['Unha cadea, que pode dobrarse sobre si mesma', 'Una cadena, que puede plegarse sobre sí misma'], ['Núcleo e citoplasma', 'Núcleo y citoplasma'], ['Tipos: ARNm (mensaxe), ARNt (trae aminoácidos), ARNr (forma o ribosoma)', 'Tipos: ARNm (mensaje), ARNt (trae aminoácidos), ARNr (forma el ribosoma)'], ['Depende do tipo', 'Depende del tipo']] },
    { id: 'mrna', name: 'ARNm', sub: ['ARN mensaxeiro: un tipo de ARN', 'ARN mensajero: un tipo de ARN'], rows: [['Ribosa', 'Ribosa'], ['A, U, C, G, lidas en codóns', 'A, U, C, G, leídas en codones'], ['Unha cadea lineal', 'Una cadena lineal'], ['Fórmase no núcleo e viaxa ao ribosoma', 'Se forma en el núcleo y viaja al ribosoma'], ['Leva a copia dun só xene', 'Lleva la copia de un solo gen'], ['Curta: minutos ou horas', 'Corta: minutos u horas']] },
  ];
  const labels = [['Azucre', 'Azúcar'], ['Bases', 'Bases'], ['Cadeas', 'Cadenas'], ['Onde', 'Dónde'], ['Función', 'Función'], ['Vida', 'Vida']];
  $('#compare').replaceChildren(...cols.map(c => {
    const seq = c.id === 'dna' ? 'ATGC' : c.id === 'rna' ? 'AUGC' : 'AUGGCU';
    const x0 = 100 - (seq.length - 1) * STEP / 2, w = (seq.length - 1) * STEP + 56, h = c.id === 'dna' ? GAP + 40 : 96;
    const svg = svgEl('svg', { viewBox: `${x0 - 22} 10 ${w} ${h}`, class: 'mini', 'aria-hidden': 'true' });
    [...seq].forEach((b, i) => {
      nucleotide(svg, x0 + i * STEP, 24, b, 1, { rna: c.id !== 'dna' });
      if (c.id === 'dna') nucleotide(svg, x0 + i * STEP, 24 + GAP, pairDNA[b], -1);
    });
    if (c.id === 'mrna') [0, 1].forEach(k => svg.append(svgEl('path', { d: `M${x0 + k * 3 * STEP - 12} 98 v8 h${2 * STEP + 24} v-8`, class: 'codon-bracket' })));
    return el('article', { class: 'cmp ' + c.id }, svg, el('h3', { text: c.name }), el('p', { class: 'soft', text: t(c.sub) }), el('dl', {}, ...c.rows.map((r, i) => el('div', {}, el('dt', { text: t(labels[i]) }), el('dd', { text: t(r) })))));
  }));
}

// ——— cadea ———
function chain() {
  const svg = $('#chain'), seq = gene, tmp = template(), n = seq.length, x0 = 60, y1 = 64, showC = $('#show-codons').checked;
  const width = x0 * 2 + n * STEP, height = y1 + GAP + 70;
  svg.setAttribute('viewBox', `0 0 ${width} ${height}`); svg.style.width = width + 'px'; svg.replaceChildren();
  if (showC) codons().forEach((c, k) => {
    const x = x0 + k * 3 * STEP - STEP / 2;
    svg.append(svgEl('rect', { x: x + 2, y: 8, width: 3 * STEP - 4, height: height - 16, rx: 10, class: 'codon-band' + (k % 2 ? ' alt' : '') }));
    const aa = code[c];
    svg.append(svgEl('text', { x: x + 1.5 * STEP, y: 26, class: 'codon-label' }, c));
    svg.append(svgEl('text', { x: x + 1.5 * STEP, y: height - 18, class: 'aa-label' + (aa === '*' ? ' stop' : '') }, aaName(aa)));
  });
  svg.append(svgEl('line', { x1: x0, y1, x2: x0 + (n - 1) * STEP, y2: y1, class: 'backbone' }));
  svg.append(svgEl('line', { x1: x0, y1: y1 + GAP, x2: x0 + (n - 1) * STEP, y2: y1 + GAP, class: 'backbone' }));
  [...seq].forEach((b, i) => { nucleotide(svg, x0 + i * STEP, y1, b, 1); nucleotide(svg, x0 + i * STEP, y1 + GAP, tmp[i], -1); });
  svg.append(svgEl('text', { x: 24, y: y1 + 4, class: 'end' }, '5′'), svgEl('text', { x: width - 30, y: y1 + 4, class: 'end' }, '3′'));
  svg.append(svgEl('text', { x: 24, y: y1 + GAP + 4, class: 'end' }, '3′'), svgEl('text', { x: width - 30, y: y1 + GAP + 4, class: 'end' }, '5′'));
  svg.setAttribute('aria-label', `${t(['Cadea codificante', 'Cadena codificante'])} 5′ ${seq} 3′`);
}
function geneButtons() {
  $('#genes').replaceChildren(...presets.map(p => el('button', { type: 'button', class: 'chip', 'aria-pressed': String(geneId === p.id), text: t(p.label), onclick: () => { gene = p.seq; geneId = p.id; newGene(); } })));
}

// ——— transcrición ———
const TX = { laneY: 34, codY: 196, x0: 50 };
let txP = -1, txMode = 'auto', txPlaying = false, txRaf = 0, txTarget = null;
const smooth = v => (v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v));
function drawTx() {
  const svg = $('#tx'), seq = gene, tmp = template(), n = seq.length, tY = TX.codY + GAP;
  const width = TX.x0 * 2 + n * STEP + 40, height = tY + 50;
  svg.setAttribute('viewBox', `0 0 ${width} ${height}`); svg.style.width = width + 'px'; svg.replaceChildren();
  const X = i => TX.x0 + i * STEP, p = txP;
  // polimerase
  const pc = X(p - 3.5);
  svg.append(svgEl('ellipse', { cx: pc, cy: (TX.codY + tY) / 2 - 18, rx: 6.2 * STEP, ry: 92, class: 'polymerase' }));
  svg.append(svgEl('text', { x: pc, y: tY + 38, class: 'pol-label' }, t(['ARN polimerase', 'ARN polimerasa'])));
  const coding = [], rna = [];
  for (let i = 0; i < n; i++) {
    const d = i - p, open = smooth((d + 10) / 2) * smooth((1.5 - d) / 2);
    coding.push({ x: X(i), y: TX.codY - 76 * open, o: 1 - .45 * open });
    if (i < p) {
      const frac = Math.min(1, p - i), peel = smooth((-8.5 - d) / 2.5);
      rna.push({ x: X(i), y: TX.codY + (TX.laneY - TX.codY) * peel - 40 * (1 - frac), o: frac, b: pairRNA[tmp[i]] });
    }
  }
  const line = (pts, cls) => { if (pts.length > 1) svg.append(svgEl('polyline', { points: pts.map(q => `${q.x},${q.y}`).join(' '), class: cls })); };
  line(coding, 'backbone'); line(rna.filter(r => r.o >= 1), 'backbone rna');
  svg.append(svgEl('line', { x1: X(0), y1: tY, x2: X(n - 1), y2: tY, class: 'backbone' }));
  coding.forEach((q, i) => nucleotide(svg, q.x, q.y, seq[i], 1, { opacity: q.o }));
  [...tmp].forEach((b, i) => nucleotide(svg, X(i), tY, b, -1, { cls: Math.round(p) === i && txMode === 'manual' ? 'current' : '' }));
  rna.forEach(r => nucleotide(svg, r.x, r.y, r.b, 1, { rna: true, opacity: r.o }));
  svg.append(svgEl('text', { x: 14, y: TX.codY + 4, class: 'end' }, '5′'), svgEl('text', { x: 14, y: tY + 4, class: 'end' }, '3′'));
  svg.append(svgEl('text', { x: X(n - 1) + 26, y: TX.codY + 4, class: 'end' }, '3′'), svgEl('text', { x: X(n - 1) + 26, y: tY + 4, class: 'end' }, '5′'));
  svg.append(svgEl('text', { x: X(0) - 36, y: TX.laneY + 4, class: 'end rna-end' }, 'ARNm 5′'));
  svg.setAttribute('aria-label', t(['Transcrición en curso', 'Transcripción en curso']));
  const built = Math.max(0, Math.min(n, Math.floor(p)));
  const m = mrnaOf().slice(0, built);
  $('#tx-mrna').textContent = '5′ ' + (m.match(/.{1,3}/g) || []).join(' ') + (built === n ? ' 3′' : ' …');
  // seguir a polimerase
  const sc = $('#tx-scroll');
  if (!sc.matches(':hover') || txPlaying) sc.scrollLeft = Math.max(0, pc - sc.clientWidth / 2);
  if (txMode === 'manual') manualPrompt(); else $('#tx-msg').textContent = built >= n ? t(['Transcrición completa: o ARNm ten a mesma secuencia que a cadea codificante, con U no lugar de T.', 'Transcripción completa: el ARNm tiene la misma secuencia que la cadena codificante, con U en lugar de T.']) : (p >= 0 ? t(['Molde ', 'Molde ']) + `${tmp[Math.max(0, Math.min(n - 1, Math.floor(p)))]} → ARN ${pairRNA[tmp[Math.max(0, Math.min(n - 1, Math.floor(p)))]]}` : t(['A polimerase únese ao inicio do xene.', 'La polimerasa se une al inicio del gen.']));
}
function txLoop(now) {
  const dt = Math.min(60, now - (txLoop.last || now)); txLoop.last = now;
  const n = gene.length;
  if (txTarget !== null) { txP = Math.min(txTarget, txP + dt * .0035); if (txP >= txTarget) { txP = txTarget; txTarget = null; } }
  else if (txPlaying) { txP += dt * .0024; if (txP >= n + 9) { txP = n + 9; txPlaying = false; } }
  drawTx(); txButtons();
  if (txPlaying || txTarget !== null) txRaf = requestAnimationFrame(txLoop); else { txRaf = 0; txLoop.last = 0; }
}
const txKick = () => { if (!txRaf) txRaf = requestAnimationFrame(txLoop); };
function txButtons() { $('#tx-play').textContent = t(txPlaying ? copy.pause : copy.play); document.querySelectorAll('[data-txmode]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.txmode === txMode))); document.querySelectorAll('[data-txfor]').forEach(n => { n.hidden = n.dataset.txfor !== txMode; }); }
function manualPrompt() {
  const n = gene.length, i = Math.round(txP);
  if (i >= n) { $('#tx-ask').textContent = t(['Feito!', '¡Hecho!']); $('#tx-choices').replaceChildren(); return; }
  $('#tx-ask').textContent = t(['Molde', 'Molde']) + ` ${template()[i]} →`;
  if (!$('#tx-choices').children.length) $('#tx-choices').replaceChildren(...['A', 'U', 'C', 'G'].map(b => el('button', { type: 'button', class: 'chip base-chip', style: `--b:${BASES[b].color}`, text: b, onclick: () => manualPick(b) })));
}
function manualPick(b) {
  const i = Math.round(txP), want = pairRNA[template()[i]];
  if (txTarget !== null) return;
  if (b === want) { $('#tx-msg').textContent = t(['Encaixa.', 'Encaja.']) + ` ${template()[i]}–${b}`; txTarget = i + 1; if (motion()) txKick(); else { txP = i + 1; txTarget = null; drawTx(); } }
  else $('#tx-msg').textContent = b === 'T' ? '' : (t(['Non encaixa: ', 'No encaja: ']) + `${template()[i]} ${t(['necesita', 'necesita'])} ${want}` + (template()[i] === 'A' ? t([' (no ARN non hai T: vai U).', ' (en el ARN no hay T: va U).']) : '.'));
}

// ——— tradución ———
const TL = { x0: 60, mY: 300 };
let tlR = 0, tlPlaying = false, tlRaf = 0, tlTarget = null;
function trnaShape(svg, x, y, opacity) {
  // brazo en T simplificado: tronco que acaba no anticodón
  const g = svgEl('g', { opacity, class: 'trna' });
  g.append(svgEl('path', { d: `M${x - 42} ${y - 16} h84 a10 10 0 0 1 10 10 v14 h-30 v14 h-48 v-14 h-30 v-14 a10 10 0 0 1 10 -10 z`, class: 'trna-body' }));
  g.append(svgEl('path', { d: `M${x - 10} ${y - 16} v-40 h20 v40`, class: 'trna-body' }));
  svg.append(g);
}
function drawTl() {
  const svg = $('#tl'), m = mrnaOf(), cs = codons(), n = m.length, nc = cs.length;
  const width = TL.x0 * 2 + n * STEP + 60, height = TL.mY + 60;
  svg.setAttribute('viewBox', `0 0 ${width} ${height}`); svg.style.width = width + 'px'; svg.replaceChildren();
  const cx = k => TL.x0 + (k * 3 + 1) * STEP;
  const r = tlR, k = Math.min(nc - 1, Math.floor(r)), f = Math.min(1, r - Math.floor(r));
  const done = r >= nc;
  // ribosoma (subunidades)
  const shift = smooth((f - .5) * 2);
  const rc = done ? cx(nc - .5) + 40 : cx(k - .5 + shift);
  const leaving = done ? 1 : 0;
  svg.append(svgEl('ellipse', { cx: rc, cy: TL.mY - 64, rx: 3.3 * STEP * 1.1, ry: 86, class: 'ribo large', opacity: 1 - leaving * .5 }));
  svg.append(svgEl('ellipse', { cx: rc, cy: TL.mY + 18, rx: 3.3 * STEP, ry: 26, class: 'ribo small', opacity: 1 - leaving * .5 }));
  svg.append(svgEl('text', { x: rc, y: TL.mY + 50, class: 'pol-label' }, t(['Ribosoma', 'Ribosoma'])));
  // ARNm
  cs.forEach((c, j) => {
    const x = cx(j) - 1.5 * STEP;
    svg.append(svgEl('rect', { x: x + 2, y: TL.mY - 48, width: 3 * STEP - 4, height: 66, rx: 8, class: 'codon-band' + (j === k && !done ? ' active' : j % 2 ? ' alt' : '') }));
  });
  svg.append(svgEl('line', { x1: TL.x0, y1: TL.mY, x2: TL.x0 + (n - 1) * STEP, y2: TL.mY, class: 'backbone rna' }));
  [...m].forEach((b, i) => nucleotide(svg, TL.x0 + i * STEP, TL.mY, b, -1, { rna: true }));
  svg.append(svgEl('text', { x: 20, y: TL.mY + 4, class: 'end' }, '5′'), svgEl('text', { x: TL.x0 + (n - 1) * STEP + 24, y: TL.mY + 4, class: 'end' }, '3′'));
  // ARNt: o do codón actual baixa; o anterior segue no sitio P; os máis antigos marchan
  const aY = TL.mY - GAP;
  for (let j = 0; j <= Math.min(k, nc - 1); j++) {
    const aa = code[cs[j]];
    if (aa === '*') continue;
    if (done) break;
    let dy = 0, op = 1;
    if (j === k) { dy = -150 * (1 - smooth(f * 2)); op = smooth(f * 3); }
    else if (j === k - 1) { dy = -60 * smooth((f - .55) * 2.2); op = 1 - smooth((f - .55) * 2.2); }
    else continue;
    const x = cx(j);
    trnaShape(svg, x, aY + dy - 22, op);
    [...cs[j]].forEach((b, q) => nucleotide(svg, x + (q - 1) * STEP, aY + dy, pairCodon[b], 1, { rna: true, opacity: op }));
    svg.append(svgEl('text', { x: x + 2 * STEP, y: aY + dy - 30, class: 'anticodon', opacity: op }, `3′ ${[...cs[j]].map(b => pairCodon[b]).join('')} 5′`));
  }
  // cadea de aminoácidos
  const joined = done ? nc - 1 : (f > .5 ? k + 1 : k);
  const beads = [];
  for (let j = 0; j < Math.min(joined, nc); j++) if (code[cs[j]] !== '*') beads.push(code[cs[j]]);
  const anchorX = done ? cx(nc - 1) : cx(f > .5 ? k : k - 1);
  const floatUp = done ? 1 : 0;
  const stemTop = aY - 22 - 56;
  if (beads.length && !done) svg.append(svgEl('line', { x1: anchorX, y1: 70, x2: anchorX, y2: stemTop, class: 'peptide thin' }));
  // primeiro os enlaces peptídicos, despois as bólas: a liña nunca tapa as letras
  const BX = 42, by = 70 - floatUp * 20, bx = j => anchorX - (beads.length - 1 - j) * BX;
  if (beads.length > 1) svg.append(svgEl('line', { x1: bx(0), y1: by, x2: bx(beads.length - 1), y2: by, class: 'peptide' }));
  beads.forEach((a, j) => {
    svg.append(svgEl('circle', { cx: bx(j), cy: by, r: 17, fill: kindColor[amino[a][3]], class: 'aa' }));
    svg.append(svgEl('text', { x: bx(j), y: by + 4, class: 'aa-text' }, amino[a][0]));
  });
  // aminoácido que chega co ARNt
  if (!done && code[cs[k]] !== '*' && f <= .5) {
    const a = code[cs[k]], y = stemTop - 18 - 150 * (1 - smooth(f * 2));
    svg.append(svgEl('circle', { cx: cx(k), cy: y, r: 17, fill: kindColor[amino[a][3]], class: 'aa', opacity: smooth(f * 3) }));
    svg.append(svgEl('text', { x: cx(k), y: y + 4, class: 'aa-text', opacity: smooth(f * 3) }, amino[a][0]));
  }
  if (!done && code[cs[k]] === '*') svg.append(svgEl('text', { x: cx(k), y: aY - 30, class: 'stop-label', opacity: smooth(f * 3) }, 'STOP'));
  const protein = beads.map(a => amino[a][0]).join('–');
  $('#tl-protein').textContent = protein || '…';
  const cur = cs[k], aa = code[cur];
  $('#tl-msg').textContent = done ? t(['Codón de parada: o ribosoma sepárase e libera a proteína.', 'Codón de parada: el ribosoma se separa y libera la proteína.']) + ` ${beads.length} ${t(['aminoácidos', 'aminoácidos'])}.`
    : aa === '*' ? `${cur}: ${t(['parada. Ningún ARNt encaixa aquí; entra un factor de liberación.', 'parada. Ningún ARNt encaja aquí; entra un factor de liberación.'])}`
    : `${t(['Codón', 'Codón'])} ${cur} → ${t(['anticodón', 'anticodón'])} ${[...cur].map(b => pairCodon[b]).join('')} → ${amino[aa][Number(state.lang === 'es') + 1]}${k === 0 ? t([' (inicio)', ' (inicio)']) : ''}`;
  const sc = $('#tl-scroll');
  if (!sc.matches(':hover') || tlPlaying) sc.scrollLeft = Math.max(0, rc - sc.clientWidth / 2);
  highlightCode(done ? null : cur);
}
function tlLoop(now) {
  const dt = Math.min(60, now - (tlLoop.last || now)); tlLoop.last = now;
  const nc = codons().length;
  if (tlTarget !== null) { tlR = Math.min(tlTarget, tlR + dt * .0011); if (tlR >= tlTarget) { tlR = tlTarget; tlTarget = null; } }
  else if (tlPlaying) { tlR += dt * .0005; if (tlR >= nc) { tlR = nc; tlPlaying = false; } }
  drawTl(); $('#tl-play').textContent = t(tlPlaying ? copy.pause : copy.play);
  if (tlPlaying || tlTarget !== null) tlRaf = requestAnimationFrame(tlLoop); else { tlRaf = 0; tlLoop.last = 0; }
}
const tlKick = () => { if (!tlRaf) tlRaf = requestAnimationFrame(tlLoop); };

function codeGrid() {
  const b = 'UCAG';
  const table = el('table', { class: 'gcode' });
  table.append(el('tr', {}, el('th', {}), ...[...b].map(x => el('th', { scope: 'col', text: x }))));
  for (const a of b) table.append(el('tr', {}, el('th', { scope: 'row', text: a }), ...[...b].map(c => el('td', {}, ...[...b].map(d => { const k = code[a + c + d]; return el('span', { 'data-codon': a + c + d, class: k === '*' ? 'stop' : '', html: `${a + c + d} <b>${aaName(k)}</b>` }); })))));
  $('#code-grid').replaceChildren(table);
}
function highlightCode(c) { document.querySelectorAll('[data-codon]').forEach(s => s.classList.toggle('on', s.dataset.codon === c)); }

function newGene() {
  txPlaying = tlPlaying = false; txTarget = tlTarget = null; txP = -1; tlR = 0;
  $('#tx-choices').replaceChildren();
  geneButtons(); chain(); drawTx(); drawTl(); txButtons();
}

// ——— eventos ———
$('#random').addEventListener('click', () => { gene = randomGene(); geneId = 'r'; newGene(); });
$('#show-codons').addEventListener('change', chain);
document.querySelectorAll('[data-txmode]').forEach(b => b.addEventListener('click', () => { txMode = b.dataset.txmode; txPlaying = false; txTarget = null; txP = Math.max(0, Math.round(Math.max(txP, 0))); if (txP >= gene.length) txP = 0; $('#tx-choices').replaceChildren(); drawTx(); txButtons(); }));
$('#tx-play').addEventListener('click', () => { if (txP >= gene.length + 8) txP = -1; txPlaying = !txPlaying; if (!motion()) { txP = gene.length + 9; txPlaying = false; drawTx(); } txButtons(); txKick(); });
$('#tx-step').addEventListener('click', () => { txPlaying = false; txTarget = Math.min(gene.length + 9, Math.floor(txP) + 1); if (!motion()) { txP = txTarget; txTarget = null; drawTx(); } else txKick(); });
$('#tx-reset').addEventListener('click', () => { txPlaying = false; txTarget = null; txP = txMode === 'manual' ? 0 : -1; $('#tx-choices').replaceChildren(); drawTx(); txButtons(); });
$('#tl-play').addEventListener('click', () => { if (tlR >= codons().length) tlR = 0; tlPlaying = !tlPlaying; if (!motion()) { tlR = codons().length; tlPlaying = false; drawTl(); } tlKick(); });
$('#tl-step').addEventListener('click', () => { tlPlaying = false; const nc = codons().length; if (tlR >= nc) tlR = 0; tlTarget = Math.min(nc, Math.floor(tlR) + 1); if (!motion()) { tlR = tlTarget; tlTarget = null; drawTl(); } else tlKick(); });
$('#tl-reset').addEventListener('click', () => { tlPlaying = false; tlTarget = null; tlR = 0; drawTl(); });

onChange(() => { pairDemo(); tryButtons(); facts(); compare(); geneButtons(); chain(); drawTx(); drawTl(); codeGrid(); txButtons(); $('#dl-task').href = `../descargas/xenetica-tarefa-${state.lang}.pdf`; });
render();
