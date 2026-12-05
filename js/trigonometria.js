import { setupPage, render, onChange, t, state, el, svgEl, reducedMotion } from './ui.js';

const copy = {
  pageTitle: ['Trigonometría', 'Trigonometría'],
  level: ['Matemáticas, 1.º de Bacharelato', 'Matemáticas, 1.º de Bachillerato'],
  title: ['Trigonometría que se move', 'Trigonometría que se mueve'],
  lead: ['Seno, coseno e tanxente non son fórmulas para memorizar: son o que mide a sombra dun punto que xira. Entende iso e o resto vén só.', 'Seno, coseno y tangente no son fórmulas para memorizar: son lo que mide la sombra de un punto que gira. Entiende eso y lo demás viene solo.'],
  navWhy: ['Para que serve', 'Para qué sirve'], navCircle: ['O círculo', 'El círculo'], navSimilar: ['Por que funciona', 'Por qué funciona'], navWave: ['A onda', 'La onda'], navMeasure: ['Mide ti', 'Mide tú'], navTask: ['Tarefa', 'Tarea'],
  whyTitle: ['Para que serve?', '¿Para qué sirve?'],
  whyIntro: ['Para medir o que non podes tocar e para describir todo o que xira ou se repite.', 'Para medir lo que no puedes tocar y para describir todo lo que gira o se repite.'],
  circleTitle: ['O círculo onde nace todo', 'El círculo donde nace todo'],
  circleIntro: ['Unha circunferencia de raio 1 centrada na orixe. Move o punto P: a súa coordenada x é o coseno do ángulo e a súa coordenada y, o seno. Nada máis.', 'Una circunferencia de radio 1 centrada en el origen. Mueve el punto P: su coordenada x es el coseno del ángulo y su coordenada y, el seno. Nada más.'],
  spin: ['Xirar', 'Girar'], stop: ['Parar', 'Parar'], angle: ['Ángulo θ', 'Ángulo θ'], presets: ['Ángulos notables', 'Ángulos notables'],
  formulasTitle: ['As fórmulas, mirando o debuxo', 'Las fórmulas, mirando el dibujo'],
  cosText: ['Canto avanza P en horizontal.', 'Cuánto avanza P en horizontal.'],
  sinText: ['Canto sobe P en vertical.', 'Cuánto sube P en vertical.'],
  tanText: ['A pendente do raio: canto sobe por cada unidade que avanza. Lese na recta x = 1.', 'La pendiente del radio: cuánto sube por cada unidad que avanza. Se lee en la recta x = 1.'],
  pythText: ['É Pitágoras: os catetos son x e y e a hipotenusa, o raio, mide 1.', 'Es Pitágoras: los catetos son x e y y la hipotenusa, el radio, mide 1.'],
  simTitle: ['Por que funciona en calquera triángulo', 'Por qué funciona en cualquier triángulo'],
  simIntro: ['Fai medrar o triángulo sen cambiar o ángulo. Os lados cambian, pero as divisións entre eles quedan fixas. Esas divisións son o seno, o coseno e a tanxente.', 'Haz crecer el triángulo sin cambiar el ángulo. Los lados cambian, pero las divisiones entre ellos quedan fijas. Esas divisiones son el seno, el coseno y la tangente.'],
  size: ['Tamaño', 'Tamaño'], grow: ['Facelo medrar', 'Hacerlo crecer'],
  waveTitle: ['Do círculo á onda', 'Del círculo a la onda'],
  waveIntro: ['Se o punto xira sen parar e debuxas a súa altura co paso do tempo, aparece a curva do seno. Por iso as ondas do son, a luz ou as mareas descríbense con senos.', 'Si el punto gira sin parar y dibujas su altura con el paso del tiempo, aparece la curva del seno. Por eso las ondas del sonido, la luz o las mareas se describen con senos.'],
  pause: ['Pausar', 'Pausar'], play: ['Reproducir', 'Reproducir'], showCos: ['Mostrar tamén o coseno', 'Mostrar también el coseno'],
  waveNote: ['Na costa de Burela a marea sobe e baixa dúas veces ao día. A súa altura segue unha curva moi parecida a un seno, cun período de arredor de 12 horas e 25 minutos.', 'En la costa de Burela la marea sube y baja dos veces al día. Su altura sigue una curva muy parecida a un seno, con un periodo de alrededor de 12 horas y 25 minutos.'],
  measureTitle: ['Mide unha torre sen subir', 'Mide una torre sin subir'],
  measureIntro: ['Afástate, mide o ángulo co que ves o alto e aplica a tanxente: altura = distancia × tan α + altura dos teus ollos.', 'Aléjate, mide el ángulo con el que ves lo alto y aplica la tangente: altura = distancia × tan α + altura de tus ojos.'],
  distance: ['Distancia', 'Distancia'], elevation: ['Ángulo de elevación α', 'Ángulo de elevación α'],
  offlineTitle: ['Agora, en papel', 'Ahora, en papel'],
  offline: ['A chuleta resume en dúas páxinas o círculo, as razóns, os ángulos notables e os teoremas do seno e do coseno. A tarefa: puntos da circunferencia, signos, unha torre, unha rampla, un barco e a sombra de Spot. As solucións están na versión para docentes e familias.', 'La chuleta resume en dos páginas el círculo, las razones, los ángulos notables y los teoremas del seno y del coseno. La tarea: puntos de la circunferencia, signos, una torre, una rampa, un barco y la sombra de Spot. Las soluciones están en la versión para docentes y familias.'],
  taskPdf: ['Tarefa (PDF)', 'Tarea (PDF)'], sheetPdf: ['Chuleta (PDF)', 'Chuleta (PDF)'], sheetOnline: ['Ver a chuleta en liña', 'Ver la chuleta en línea'], taskOnline: ['Ver a tarefa en liña', 'Ver la tarea en línea'],
};
setupPage({ copy, base: '../', current: 'apps' });
const $ = q => document.querySelector(q);
const rad = d => d * Math.PI / 180;
const fmt = (n, digits = 3) => (Math.abs(n) < 5e-4 ? '0' : n.toFixed(digits).replace('-', '−').replace('.', ','));
const exact = { 0: ['1', '0', '0', '0'], 30: ['√3/2', '1/2', '√3/3', 'π/6'], 45: ['√2/2', '√2/2', '1', 'π/4'], 60: ['1/2', '√3/2', '√3', 'π/3'], 90: ['0', '1', '—', 'π/2'], 120: ['−1/2', '√3/2', '−√3', '2π/3'], 135: ['−√2/2', '√2/2', '−1', '3π/4'], 150: ['−√3/2', '1/2', '−√3/3', '5π/6'], 180: ['−1', '0', '0', 'π'], 210: ['−√3/2', '−1/2', '√3/3', '7π/6'], 270: ['0', '−1', '—', '3π/2'], 300: ['1/2', '−√3/2', '−√3', '5π/3'], 330: ['√3/2', '−1/2', '−√3/3', '11π/6'], 360: ['1', '0', '0', '2π'] };

// ——— para que serve ———
const usesData = [
  { icon: '<path d="M20 52h40M44 52V14l-6 6M24 52l20-38" /><circle cx="20" cy="46" r="3"/>', title: ['Alturas sen subir', 'Alturas sin subir'], text: ['Edificios, árbores, faros ou montes: abonda cunha distancia e un ángulo.', 'Edificios, árboles, faros o montes: basta con una distancia y un ángulo.'] },
  { icon: '<path d="M8 20h18v32M26 20 58 46"/><path d="M50 46h12l-3 5H53z"/>', title: ['Distancias no mar', 'Distancias en el mar'], text: ['Desde un cantil ou un barco, calcular a que distancia está a costa.', 'Desde un acantilado o un barco, calcular a qué distancia está la costa.'] },
  { icon: '<path d="M8 50h48V36L8 50z"/><path d="M44 50a12 12 0 0 0-2-8"/>', title: ['Ramplas e pendentes', 'Rampas y pendientes'], text: ['Unha pendente do 6 % é un ángulo de só 3,4°. Así se deseñan accesos e estradas.', 'Una pendiente del 6 % es un ángulo de solo 3,4°. Así se diseñan accesos y carreteras.'] },
  { icon: '<path d="M4 32c8-20 16-20 24 0s16 20 24 0 8-14 8-14"/>', title: ['Ondas que se repiten', 'Ondas que se repiten'], text: ['Son, luz, mareas, corrente alterna: todo o que oscila descríbese con senos.', 'Sonido, luz, mareas, corriente alterna: todo lo que oscila se describe con senos.'] },
  { icon: '<circle cx="32" cy="32" r="20"/><path d="M32 32l14-10"/><circle cx="46" cy="22" r="3"/>', title: ['Xirar en pantalla', 'Girar en pantalla'], text: ['Videoxogos, animacións e GPS usan seno e coseno para rotar e orientar.', 'Videojuegos, animaciones y GPS usan seno y coseno para rotar y orientar.'] },
];
function uses() {
  $('#uses').replaceChildren(...usesData.map(u => { const a = el('article', { class: 'use' }); a.innerHTML = `<svg viewBox="0 0 64 64" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${u.icon}</svg>`; a.append(el('h3', { text: t(u.title) }), el('p', { text: t(u.text) })); return a; }));
}

// ——— círculo unitario ———
let theta = 35, spinning = false, spinRaf = 0;
function unit() {
  const svg = $('#unit'); svg.replaceChildren();
  const a = rad(theta), c = Math.cos(a), s = Math.sin(a), tan = s / c, P = [c, -s];
  const q = theta % 360 === 0 ? 0 : Math.floor((theta % 360) / 90) + 1;
  const onAxis = theta % 90 === 0;
  // cuadrante
  if (!onAxis) { const sx = [1, -1, -1, 1][q - 1], sy = [-1, -1, 1, 1][q - 1]; svg.append(svgEl('rect', { x: sx > 0 ? 0 : -1.6, y: sy > 0 ? 0 : -1.45, width: 1.6, height: 1.45, class: 'quad' })); }
  for (let v = -1.5; v <= 1.5; v += .5) { svg.append(svgEl('line', { x1: v, y1: -1.45, x2: v, y2: 1.45, class: 'grid' }), svgEl('line', { x1: -1.6, y1: v, x2: 1.6, y2: v, class: 'grid' })); }
  svg.append(svgEl('line', { x1: -1.65, y1: 0, x2: 1.65, y2: 0, class: 'axis' }), svgEl('line', { x1: 0, y1: 1.5, x2: 0, y2: -1.5, class: 'axis' }));
  svg.append(svgEl('text', { x: 1.6, y: -.06, class: 'ax-label' }, 'x'), svgEl('text', { x: .06, y: -1.42, class: 'ax-label' }, 'y'));
  [[1, .14, '1'], [-1, .14, '−1'], [.06, -1.04, '1'], [.06, 1.1, '−1']].forEach(([x, y, l]) => svg.append(svgEl('text', { x, y, class: 'tick' }, l)));
  svg.append(svgEl('circle', { cx: 0, cy: 0, r: 1, class: 'unit-circle' }));
  svg.append(svgEl('line', { x1: 1, y1: -1.5, x2: 1, y2: 1.5, class: 'tan-axis' }));
  // tanxente
  if (Math.abs(c) > 1e-6) {
    const ty = Math.max(-1.5, Math.min(1.5, tan));
    svg.append(svgEl('line', { x1: 0, y1: 0, x2: 1, y2: -ty * (Math.abs(tan) > 1.5 ? 1 : 1), class: 'ray', 'stroke-dasharray': '.03 .03' }));
    svg.append(svgEl('line', { x1: 1, y1: 0, x2: 1, y2: -ty, class: 'seg tan' }));
    svg.append(svgEl('text', { x: 1.05, y: -ty / 2 + .03, class: 'seg-label tan' }, 'tan θ'));
  }
  svg.append(svgEl('line', { x1: 0, y1: 0, x2: c, y2: 0, class: 'seg cos' }));
  svg.append(svgEl('line', { x1: c, y1: 0, x2: c, y2: -s, class: 'seg sin' }));
  svg.append(svgEl('line', { x1: 0, y1: 0, x2: P[0], y2: P[1], class: 'radius' }));
  svg.append(svgEl('text', { x: c / 2, y: s >= 0 ? .13 : -.06, class: 'seg-label cos', 'text-anchor': 'middle' }, 'cos θ'));
  // sen θ vai polo lado de dentro do segmento (cara ao eixo y) para non chocar coa tanxente, que vive en x = 1
  svg.append(svgEl('text', { x: c + (c >= 0 ? -.05 : .05), y: -s / 2 + .03, class: 'seg-label sin', 'text-anchor': c >= 0 ? 'end' : 'start' }, 'sen θ'));
  svg.append(svgEl('text', { x: c / 2 - s * .09, y: -s / 2 - c * .09, class: 'seg-label r', 'text-anchor': 'middle' }, '1'));
  // arco do ángulo
  const ar = .22, large = theta % 360 > 180 ? 1 : 0;
  if (theta % 360) svg.append(svgEl('path', { d: `M${ar} 0 A${ar} ${ar} 0 ${large} 0 ${ar * c} ${-ar * s}`, class: 'arc' }));
  svg.append(svgEl('text', { x: .34 * Math.cos(a / 2), y: -.34 * Math.sin(a / 2) + .03, class: 'theta', 'text-anchor': 'middle' }, 'θ'));
  svg.append(svgEl('circle', { cx: P[0], cy: P[1], r: .11, class: 'halo' }), svgEl('circle', { cx: P[0], cy: P[1], r: .055, class: 'point', tabindex: 0 }));
  svg.append(svgEl('text', { x: P[0] + (c >= 0 ? .1 : -.1), y: P[1] + (s >= 0 ? -.1 : .17), class: 'p-label', 'text-anchor': c >= 0 ? 'start' : 'end' }, `P(${fmt(c, 2)}; ${fmt(s, 2)})`));
  svg.setAttribute('aria-label', `θ = ${theta}°. cos θ = ${fmt(c)}, ${t(['sen', 'sen'])} θ = ${fmt(s)}`);
  // panel
  const ex = exact[theta];
  $('#theta').value = theta; $('#theta-out').textContent = theta + '°';
  $('#v-cos').textContent = fmt(c) + (ex ? `  (${ex[0]})` : '');
  $('#v-sin').textContent = fmt(s) + (ex ? `  (${ex[1]})` : '');
  $('#v-tan').textContent = Math.abs(c) < 1e-9 ? t(['non existe (x = 0)', 'no existe (x = 0)']) : fmt(tan) + (ex ? `  (${ex[2]})` : '');
  $('#bar-sin').style.width = (s * s * 100) + '%'; $('#bar-cos').style.width = (c * c * 100) + '%';
  $('#bar-sin').textContent = s * s > .14 ? `sen² ${fmt(s * s, 2)}` : ''; $('#bar-cos').textContent = c * c > .14 ? `cos² ${fmt(c * c, 2)}` : '';
  const signs = q ? [['+', '+', '+'], ['+', '−', '−'], ['−', '−', '+'], ['−', '+', '−']][q - 1] : null;
  $('#quadrant').innerHTML = onAxis ? t(['P está sobre un eixo: unha das coordenadas é 0.', 'P está sobre un eje: una de las coordenadas es 0.']) : `${t(['Cuadrante', 'Cuadrante'])} ${['I', 'II', 'III', 'IV'][q - 1]}: ${t(['sen', 'sen'])} ${signs[0]}, cos ${signs[1]}, tan ${signs[2]}. ` + t(['Os signos son os das coordenadas de P; a tanxente é positiva cando x e y teñen o mesmo signo.', 'Los signos son los de las coordenadas de P; la tangente es positiva cuando x e y tienen el mismo signo.']);
  $('#rad').textContent = `${theta}° = ${fmt(rad(theta), 3)} rad${ex ? ' = ' + ex[3] : ''} · ${t(['radiáns = graos × π / 180', 'radianes = grados × π / 180'])}`;
}
function presets() {
  $('#presets').replaceChildren(...[0, 30, 45, 60, 90, 120, 135, 150, 180, 210, 270, 300, 330].map(v => el('button', { type: 'button', class: 'chip', text: v + '°', 'aria-pressed': String(v === theta), onclick: () => { stopSpin(); animateTo(v); } })));
}
function animateTo(target) {
  if (reducedMotion.matches) { theta = target; unit(); presets(); return; }
  const from = theta, delta = ((target - from + 540) % 360) - 180, t0 = performance.now();
  const step = now => { const p = Math.min(1, (now - t0) / 600), e = 1 - Math.pow(1 - p, 3); theta = Math.round((from + delta * e + 360) % 360); unit(); if (p < 1) requestAnimationFrame(step); else { theta = target; unit(); presets(); } };
  requestAnimationFrame(step);
}
function spinLoop(now) {
  if (!spinning) return;
  spinLoop.last = spinLoop.last || now;
  const dt = now - spinLoop.last; spinLoop.last = now;
  spinLoop.acc = (spinLoop.acc || 0) + dt * .045;
  if (spinLoop.acc >= 1) { theta = (theta + Math.floor(spinLoop.acc)) % 360; spinLoop.acc %= 1; unit(); }
  spinRaf = requestAnimationFrame(spinLoop);
}
function stopSpin() { spinning = false; cancelAnimationFrame(spinRaf); $('#spin').textContent = t(copy.spin); }
$('#spin').addEventListener('click', () => { if (spinning) { stopSpin(); presets(); return; } spinning = true; spinLoop.last = 0; $('#spin').textContent = t(copy.stop); spinRaf = requestAnimationFrame(spinLoop); });
$('#theta').addEventListener('input', e => { stopSpin(); theta = Number(e.target.value) % 360; unit(); presets(); });
{
  const svg = $('#unit'); let drag = false;
  const move = e => { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; const m = svg.getScreenCTM(); if (!m) return; const l = p.matrixTransform(m.inverse()); theta = Math.round((Math.atan2(-l.y, l.x) * 180 / Math.PI + 360) % 360); unit(); };
  svg.addEventListener('pointerdown', e => { stopSpin(); drag = true; svg.setPointerCapture(e.pointerId); move(e); });
  svg.addEventListener('pointermove', e => { if (drag) move(e); });
  svg.addEventListener('pointerup', () => { drag = false; presets(); });
  svg.addEventListener('keydown', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { theta = (theta + 359) % 360; unit(); } if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { theta = (theta + 1) % 360; unit(); } });
}

// ——— semellanza ———
let simAngle = 35, simSize = 70, growing = 0;
function sim() {
  const svg = $('#sim'); svg.replaceChildren();
  const a = rad(simAngle), A = [40, 300];
  const draw = (size, cls) => {
    const hyp = size * 4.2, adj = hyp * Math.cos(a), opp = hyp * Math.sin(a);
    const B = [A[0] + adj, A[1]], C = [A[0] + adj, A[1] - opp];
    svg.append(svgEl('path', { d: `M${A} L${B} L${C} Z`, class: cls }));
    return { hyp, adj, opp, B, C };
  };
  [100, 70, 40].forEach(sz => { if (Math.abs(sz - simSize) > 4) draw(sz, 'ghost'); });
  const T = draw(simSize, 'tri');
  const { B, C } = T;
  svg.append(svgEl('path', { d: `M${B[0] - 14} ${B[1]} v-14 h14`, class: 'right-angle' }));
  svg.append(svgEl('line', { x1: A[0], y1: A[1], x2: B[0], y2: B[1], class: 'seg-px cos' }), svgEl('line', { x1: B[0], y1: B[1], x2: C[0], y2: C[1], class: 'seg-px sin' }), svgEl('line', { x1: A[0], y1: A[1], x2: C[0], y2: C[1], class: 'seg-px hyp' }));
  svg.append(svgEl('path', { d: `M${A[0] + 40} ${A[1]} A40 40 0 0 0 ${A[0] + 40 * Math.cos(a)} ${A[1] - 40 * Math.sin(a)}`, class: 'arc-px' }));
  svg.append(svgEl('text', { x: A[0] + 52 * Math.cos(a / 2), y: A[1] - 52 * Math.sin(a / 2) + 5, class: 'theta-px' }, 'θ'));
  const L = v => fmt(v / 42, 1);
  svg.append(svgEl('text', { x: (A[0] + B[0]) / 2, y: A[1] + 22, class: 'lab-px cos', 'text-anchor': 'middle' }, `${t(['contiguo', 'contiguo'])} ${L(T.adj)}`));
  svg.append(svgEl('text', { x: B[0] + 8, y: (B[1] + C[1]) / 2, class: 'lab-px sin' }, `${t(['oposto', 'opuesto'])} ${L(T.opp)}`));
  svg.append(svgEl('text', { x: (A[0] + C[0]) / 2 - 12, y: (A[1] + C[1]) / 2 - 10, class: 'lab-px hyp', 'text-anchor': 'end' }, `${t(['hipotenusa', 'hipotenusa'])} ${L(T.hyp)}`));
  $('#sim-angle-out').textContent = simAngle + '°'; $('#sim-size-out').textContent = '×' + fmt(simSize / 70, 2);
  $('#sim-angle').value = simAngle; $('#sim-size').value = Math.round(simSize);
  const o = T.opp / 42, h = T.hyp / 42, c = T.adj / 42;
  $('#ratios').innerHTML = `<tr class="sin"><th>sen θ</th><td>${t(['oposto', 'opuesto'])} / ${t(['hipotenusa', 'hipotenusa'])}</td><td>${fmt(o, 1)} / ${fmt(h, 1)}</td><td><b>${fmt(Math.sin(a))}</b></td></tr>
    <tr class="cos"><th>cos θ</th><td>${t(['contiguo', 'contiguo'])} / ${t(['hipotenusa', 'hipotenusa'])}</td><td>${fmt(c, 1)} / ${fmt(h, 1)}</td><td><b>${fmt(Math.cos(a))}</b></td></tr>
    <tr class="tan"><th>tan θ</th><td>${t(['oposto', 'opuesto'])} / ${t(['contiguo', 'contiguo'])}</td><td>${fmt(o, 1)} / ${fmt(c, 1)}</td><td><b>${fmt(Math.tan(a))}</b></td></tr>`;
  svg.setAttribute('aria-label', t(['Triángulo rectángulo con ángulo', 'Triángulo rectángulo con ángulo']) + ` ${simAngle}°`);
}
$('#sim-angle').addEventListener('input', e => { simAngle = Number(e.target.value); sim(); });
$('#sim-size').addEventListener('input', e => { simSize = Number(e.target.value); sim(); });
$('#grow').addEventListener('click', () => {
  if (reducedMotion.matches) { simSize = simSize > 60 ? 30 : 100; sim(); return; }
  cancelAnimationFrame(growing); const t0 = performance.now();
  const step = now => { const p = Math.min(1, (now - t0) / 2200); simSize = 30 + 70 * (p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2); sim(); if (p < 1) growing = requestAnimationFrame(step); };
  growing = requestAnimationFrame(step);
});

// ——— onda ———
let wavePhase = 0, wavePlaying = !reducedMotion.matches, waveRaf = 0;
function wave() {
  const svg = $('#wave'); svg.replaceChildren();
  const cx = 130, cy = 150, R = 100, gx = 280, gw = 590, span = 4 * Math.PI;
  const ph = wavePhase % span, x = Math.cos(ph), y = Math.sin(ph), showCos = $('#show-cos').checked;
  const gxOf = v => gx + v / span * gw;
  svg.append(svgEl('line', { x1: 20, y1: cy, x2: 880, y2: cy, class: 'axis-px' }));
  svg.append(svgEl('line', { x1: gx, y1: cy - R - 20, x2: gx, y2: cy + R + 20, class: 'axis-px' }));
  [1, 2, 3, 4].forEach(k => { svg.append(svgEl('line', { x1: gxOf(k * Math.PI), y1: cy - 5, x2: gxOf(k * Math.PI), y2: cy + 5, class: 'axis-px' })); svg.append(svgEl('text', { x: gxOf(k * Math.PI), y: cy + 24, class: 'tick-px' }, k === 1 ? 'π' : k + 'π')); });
  svg.append(svgEl('line', { x1: gx - 6, y1: cy - R, x2: gx + 6, y2: cy - R, class: 'axis-px' }), svgEl('text', { x: gx - 12, y: cy - R + 5, class: 'tick-px', 'text-anchor': 'end' }, '1'));
  svg.append(svgEl('line', { x1: gx - 6, y1: cy + R, x2: gx + 6, y2: cy + R, class: 'axis-px' }), svgEl('text', { x: gx - 12, y: cy + R + 5, class: 'tick-px', 'text-anchor': 'end' }, '−1'));
  svg.append(svgEl('circle', { cx, cy, r: R, class: 'unit-px' }));
  const pts = n => Array.from({ length: n + 1 }, (_, i) => { const v = ph * i / n; return [gxOf(v), v]; });
  const sinPath = pts(160).map(([X, v], i) => `${i ? 'L' : 'M'}${X} ${cy - R * Math.sin(v)}`).join(' ');
  if (showCos) svg.append(svgEl('path', { d: pts(160).map(([X, v], i) => `${i ? 'L' : 'M'}${X} ${cy - R * Math.cos(v)}`).join(' '), class: 'curve cos' }));
  svg.append(svgEl('path', { d: sinPath, class: 'curve sin' }));
  const Px = cx + R * x, Py = cy - R * y;
  svg.append(svgEl('line', { x1: cx, y1: cy, x2: Px, y2: Py, class: 'radius-px' }));
  svg.append(svgEl('line', { x1: Px, y1: cy, x2: Px, y2: Py, class: 'seg-px sin' }));
  if (showCos) svg.append(svgEl('line', { x1: cx, y1: cy, x2: Px, y2: cy, class: 'seg-px cos' }));
  svg.append(svgEl('line', { x1: Px, y1: Py, x2: gxOf(ph), y2: Py, class: 'link' }));
  svg.append(svgEl('circle', { cx: Px, cy: Py, r: 8, class: 'point-px' }), svgEl('circle', { cx: gxOf(ph), cy: Py, r: 6, class: 'head sin' }));
  if (showCos) svg.append(svgEl('circle', { cx: gxOf(ph), cy: cy - R * x, r: 6, class: 'head cos' }));
  svg.append(svgEl('text', { x: 880, y: cy - 10, class: 'tick-px', 'text-anchor': 'end' }, 'θ'));
  svg.append(svgEl('text', { x: gx + 10, y: 26, class: 'lab-px sin' }, `y = ${t(['sen', 'sen'])} θ`));
  if (showCos) svg.append(svgEl('text', { x: gx + 130, y: 26, class: 'lab-px cos' }, 'y = cos θ'));
  svg.setAttribute('aria-label', t(['Un punto xira na circunferencia e debuxa a curva do seno', 'Un punto gira en la circunferencia y dibuja la curva del seno']));
}
function waveLoop(now) {
  const dt = Math.min(50, now - (waveLoop.last || now)); waveLoop.last = now;
  wavePhase += dt * .0016; wave();
  if (wavePlaying && !document.hidden) waveRaf = requestAnimationFrame(waveLoop); else { waveRaf = 0; waveLoop.last = 0; }
}
$('#wave-play').addEventListener('click', () => { wavePlaying = !wavePlaying; $('#wave-play').textContent = t(wavePlaying ? copy.pause : copy.play); if (wavePlaying && !waveRaf) waveRaf = requestAnimationFrame(waveLoop); });
$('#show-cos').addEventListener('change', wave);
document.addEventListener('visibilitychange', () => { if (!document.hidden && wavePlaying && !waveRaf) waveRaf = requestAnimationFrame(waveLoop); });
// só anima cando a onda está á vista
new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && wavePlaying && !waveRaf) waveRaf = requestAnimationFrame(waveLoop); else if (!e.isIntersecting) { cancelAnimationFrame(waveRaf); waveRaf = 0; waveLoop.last = 0; } })).observe($('#wave'));

// ——— torre ———
let mDist = 40, mAngle = 28;
function tower() {
  const svg = $('#tower'); svg.replaceChildren();
  const eye = 1.6, h = mDist * Math.tan(rad(mAngle)) + eye;
  const ground = 300, ox = 70, sc = Math.min(6.5, 470 / mDist, 250 / h);
  const ex = ox, ey = ground - eye * sc, tx = ox + mDist * sc, ty = ground - h * sc;
  svg.append(svgEl('rect', { x: 0, y: ground, width: 640, height: 40, class: 'ground' }));
  svg.append(svgEl('rect', { x: tx, y: ty, width: 34, height: h * sc, class: 'tower' }));
  for (let yy = ty + 14; yy < ground - 10; yy += 26) svg.append(svgEl('rect', { x: tx + 12, y: yy, width: 10, height: 12, class: 'window' }));
  // persoa
  const s = sc * 1.6 / 1.6;
  svg.append(svgEl('circle', { cx: ex, cy: ey - 2, r: Math.max(4, s * .22), class: 'person' }));
  svg.append(svgEl('line', { x1: ex, y1: ey + 2, x2: ex, y2: ground, class: 'person-line' }));
  svg.append(svgEl('line', { x1: ex, y1: ey, x2: tx, y2: ey, class: 'dash' }));
  svg.append(svgEl('line', { x1: ex, y1: ey, x2: tx, y2: ty, class: 'sight' }));
  svg.append(svgEl('path', { d: `M${ex + 46} ${ey} A46 46 0 0 0 ${ex + 46 * Math.cos(rad(mAngle))} ${ey - 46 * Math.sin(rad(mAngle))}`, class: 'arc-px' }));
  svg.append(svgEl('text', { x: ex + 56 * Math.cos(rad(mAngle / 2)) + 4, y: ey - 56 * Math.sin(rad(mAngle / 2)) + 5, class: 'theta-px' }, 'α'));
  svg.append(svgEl('line', { x1: tx - 8, y1: ey, x2: tx - 8, y2: ty, class: 'seg-px sin' }));
  svg.append(svgEl('text', { x: tx - 14, y: (ey + ty) / 2, class: 'lab-px sin', 'text-anchor': 'end' }, `d · tan α = ${fmt(h - eye, 2)} m`));
  svg.append(svgEl('text', { x: (ex + tx) / 2, y: ground + 26, class: 'lab-px cos', 'text-anchor': 'middle' }, `d = ${mDist} m`));
  svg.append(svgEl('text', { x: ex + 10, y: ground - 4, class: 'lab-px' }, '1,6 m'));
  svg.append(svgEl('text', { x: tx + 42, y: ty + 16, class: 'lab-px big' }, `h ≈ ${fmt(h, 1)} m`));
  $('#m-dist').value = mDist; $('#m-angle').value = mAngle;
  $('#m-dist-out').textContent = mDist + ' m'; $('#m-angle-out').textContent = mAngle + '°';
  $('#calc').innerHTML = `<p>tan ${mAngle}° = ${fmt(Math.tan(rad(mAngle)))}</p><p>${mDist} × ${fmt(Math.tan(rad(mAngle)))} = ${fmt(h - eye, 2)} m</p><p>${fmt(h - eye, 2)} + 1,6 = <b>${fmt(h, 2)} m</b></p><p class="soft">${t(['A tanxente converte o ángulo nunha proporción: por cada metro que te afastas, o alto sobe tan α metros.', 'La tangente convierte el ángulo en una proporción: por cada metro que te alejas, lo alto sube tan α metros.'])}</p>`;
  svg.setAttribute('aria-label', `${t(['Torre de', 'Torre de'])} ${fmt(h, 1)} m`);
}
$('#m-dist').addEventListener('input', e => { mDist = Number(e.target.value); tower(); });
$('#m-angle').addEventListener('input', e => { mAngle = Number(e.target.value); tower(); });

onChange(() => { uses(); unit(); presets(); sim(); wave(); tower(); $('#spin').textContent = t(spinning ? copy.stop : copy.spin); $('#wave-play').textContent = t(wavePlaying ? copy.pause : copy.play); $('#dl-task').href = `../descargas/trigonometria-tarefa-${state.lang}.pdf`; $('#dl-sheet').href = `../descargas/trigonometria-chuleta-${state.lang}.pdf`; });
render();
if (wavePlaying) waveRaf = requestAnimationFrame(waveLoop);
