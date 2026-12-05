import { setupPage, render, onChange, t, state, el } from './ui.js';
import { courses, apps, animations, videos, tasks } from '../data/catalog.js';

const copy = {
  pageTitle: ['Aula', 'Aula'],
  title: ['Que imos descubrir hoxe?', '¿Qué vamos a descubrir hoy?'],
  lede: ['Apps para experimentar, animacións que explican paso a paso e tarefas para facer en papel.', 'Apps para experimentar, animaciones que explican paso a paso y tareas para hacer en papel.'],
  who: ['Entro como', 'Entro como'],
  student: ['Alumnado', 'Alumnado'], teacher: ['Docente', 'Docente'], family: ['Familia', 'Familia'],
  studentHint: ['Explorar e practicar', 'Explorar y practicar'], teacherHint: ['Preparar a clase', 'Preparar la clase'], familyHint: ['Acompañar na casa', 'Acompañar en casa'],
  teamAlt: ['Spot, SofIA e Neko', 'Spot, SofIA y Neko'],
  course: ['Curso', 'Curso'],
  appsTitle: ['Apps interactivas', 'Apps interactivas'],
  appsText: ['Toca, xira e equivócate sen medo: cada app explica o que pasa mentres experimentas.', 'Toca, gira y equivócate sin miedo: cada app explica lo que pasa mientras experimentas.'],
  animTitle: ['Animacións', 'Animaciones'],
  animText: ['Procesos que se entenden mellor vendo como cambian. Cada unha abre a parte exacta da app.', 'Procesos que se entienden mejor viendo cómo cambian. Cada una abre la parte exacta de la app.'],
  videosTitle: ['Vídeos formativos', 'Vídeos formativos'],
  videosText: ['Estamos preparando os primeiros vídeos. Aparecerán aquí cando estean listos.', 'Estamos preparando los primeros vídeos. Aparecerán aquí cuando estén listos.'],
  tasksTitle: ['Tarefas para facer en papel', 'Tareas para hacer en papel'],
  colTask: ['Tarefa', 'Tarea'], colTime: ['Tempo', 'Tiempo'], colFiles: ['Descargas', 'Descargas'],
  friendsTitle: ['Spot, Neko e SofIA', 'Spot, Neko y SofIA'],
  friendsText: ['Aparecen nas apps e nas tarefas. Cada un propón unha forma de mirar.', 'Aparecen en las apps y en las tareas. Cada uno propone una forma de mirar.'],
  spot: ['Explora o que hai arredor e fai a primeira pregunta.', 'Explora lo que hay alrededor y plantea la primera pregunta.'],
  neko: ['Observa os detalles, busca patróns e contrasta ideas.', 'Observa los detalles, busca patrones y contrasta ideas.'],
  sofia: ['Axúdache a explicar o aprendido coas túas palabras.', 'Te ayuda a explicar lo aprendido con tus palabras.'],
  projectTitle: ['Aprender tamén fóra da pantalla', 'Aprender también fuera de la pantalla'],
  projectBody: ['Este proxecto educativo de WAIRUA nace en Burela e da curiosidade do alumnado. Combina explicacións visuais, actividades interactivas e exercicios imprimibles. As solucións van á parte para deixar espazo a pensar, probar e equivocarse. O acceso é público, gratuíto e sen rexistro.', 'Este proyecto educativo de WAIRUA nace en Burela y de la curiosidad del alumnado. Combina explicaciones visuales, actividades interactivas y ejercicios imprimibles. Las soluciones van aparte para dejar espacio a pensar, probar y equivocarse. El acceso es público, gratuito y sin registro.'],
  projectStatus: ['O proxecto está en construción. Xa están listos formulación, xenética e trigonometría de 1.º de Bacharelato; o resto de cursos e materias irán chegando.', 'El proyecto está en construcción. Ya están listos formulación, genética y trigonometría de 1.º de Bachillerato; el resto de cursos y materias irán llegando.'],
};
setupPage({ copy, current: 'aula' });

const params = new URLSearchParams(location.search);
let role = ['student', 'teacher', 'family'].includes(params.get('perfil')) ? params.get('perfil') : 'student';
let course = courses[params.get('curso')] ? params.get('curso') : 'bach1';
const accent = { chem: 'var(--chem)', gen: 'var(--gen)', math: 'var(--math)', science: 'var(--brand)' };

const art = {
  chem: `<svg class="art" viewBox="0 0 320 200" aria-hidden="true"><defs>${['#ff4d4d', '#9aa7b4', '#f2f2f2'].map((c, i) => `<radialGradient id="ac${i}" cx="35%" cy="30%" r="70%"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="${c}"/><stop offset="1" stop-color="#1d2730"/></radialGradient>`).join('')}</defs>
    <g stroke="#cfd8df" stroke-width="7" stroke-linecap="round" opacity=".8"><path d="M118 112 160 92"/><path d="M160 92 204 112"/><path d="M160 92 160 50"/><path d="M118 112 92 142"/><path d="M118 112 112 70"/></g>
    <g fill="none" stroke="var(--accent)" stroke-width="1.5" opacity=".55"><ellipse cx="160" cy="100" rx="120" ry="42" transform="rotate(-14 160 100)"/><ellipse cx="160" cy="100" rx="120" ry="42" transform="rotate(22 160 100)" stroke-dasharray="2 7"/></g>
    <circle cx="204" cy="118" r="24" fill="url(#ac0)"/><circle cx="160" cy="92" r="26" fill="url(#ac1)"/><circle cx="118" cy="112" r="22" fill="url(#ac1)"/><circle cx="160" cy="46" r="13" fill="url(#ac2)"/><circle cx="92" cy="146" r="12" fill="url(#ac2)"/><circle cx="110" cy="66" r="12" fill="url(#ac2)"/>
    <g fill="var(--accent)"><circle cx="236" cy="104" r="4"/><circle cx="236" cy="116" r="4"/><circle cx="214" cy="148" r="4"/><circle cx="202" cy="150" r="4"/></g></svg>`,
  gen: `<svg class="art" viewBox="0 0 320 200" aria-hidden="true"><g stroke="var(--ink-faint)" stroke-width="3" fill="none"><path d="M40 60 H280"/><path d="M40 140 H280"/></g>
    ${[['#ff8a3d', '#3dd6ff', 2], ['#7d6bff', '#ffd23f', 3], ['#3dd6ff', '#ff8a3d', 2], ['#ffd23f', '#7d6bff', 3], ['#ff8a3d', '#3dd6ff', 2]].map(([a, b, n], i) => { const x = 58 + i * 46; const pegs = n === 2 ? [7, 20] : [3, 14, 25]; return `<rect x="${x}" y="62" width="34" height="36" rx="4" fill="${a}"/>${pegs.map(p => `<rect x="${x + p}" y="97" width="7" height="8" fill="${a}"/>`).join('')}<rect x="${x}" y="105" width="34" height="34" rx="4" fill="${b}"/>${pegs.map(p => `<rect x="${x + p}" y="105" width="7" height="8" fill="var(--raise)"/>`).join('')}`; }).join('')}
    <text x="160" y="178" text-anchor="middle" fill="var(--accent)" font-family="Atkinson Mono, monospace" font-size="17" letter-spacing="3">AUG · GCU · UCA</text></svg>`,
  math: `<svg class="art" viewBox="0 0 320 200" aria-hidden="true"><g stroke="var(--ink-faint)" stroke-width="1.2"><path d="M20 100 H300"/><path d="M80 20 V180"/></g>
    <circle cx="80" cy="100" r="52" fill="none" stroke="var(--ink-soft)" stroke-width="2"/>
    <path d="M80 100 L125 74" stroke="var(--ink)" stroke-width="3"/><path d="M80 100 H125" stroke="#3dd6ff" stroke-width="4"/><path d="M125 100 V74" stroke="#ff5fa2" stroke-width="4"/>
    <circle cx="125" cy="74" r="7" fill="var(--accent)"/>
    <path d="M140 100 ${Array.from({ length: 61 }, (_, i) => `L${140 + i * 2.6} ${100 - 52 * Math.sin(i / 60 * Math.PI * 2 + Math.PI / 6)}`).join(' ')}" fill="none" stroke="var(--accent)" stroke-width="3" stroke-linecap="round"/>
    <path d="M125 74 H140" stroke="#ff5fa2" stroke-dasharray="3 4" stroke-width="2"/></svg>`,
};
const icons = {
  bond: '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="20" cy="32" r="12" fill="#9aa7b4"/><circle cx="44" cy="32" r="12" fill="#ff4d4d"/><circle cx="32" cy="27" r="3" fill="#9aa7b4"/><circle cx="32" cy="37" r="3" fill="#ff4d4d"/></svg>',
  orbit: '<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="var(--accent)" stroke-width="2"><ellipse cx="32" cy="32" rx="26" ry="10"/><ellipse cx="32" cy="32" rx="26" ry="10" transform="rotate(60 32 32)"/><ellipse cx="32" cy="32" rx="26" ry="10" transform="rotate(120 32 32)"/></g><circle cx="32" cy="32" r="6" fill="var(--accent)"/></svg>',
  helix: '<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke-width="3"><path d="M10 14 C30 14 34 50 54 50" stroke="var(--accent)"/><path d="M10 50 C30 50 34 14 54 14" stroke="#3dd6ff"/></g><g stroke="var(--ink-soft)" stroke-width="2"><path d="M18 16v32M46 16v32"/></g></svg>',
  ribo: '<svg viewBox="0 0 64 64" aria-hidden="true"><ellipse cx="32" cy="24" rx="20" ry="13" fill="var(--accent)" opacity=".85"/><ellipse cx="32" cy="42" rx="24" ry="10" fill="var(--accent)" opacity=".5"/><path d="M4 46 H60" stroke="var(--ink)" stroke-width="3"/></svg>',
  wave: '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="16" cy="32" r="12" fill="none" stroke="var(--ink-soft)" stroke-width="2"/><path d="M28 32 C34 12 40 12 46 32 S58 52 62 32" fill="none" stroke="var(--accent)" stroke-width="3"/><circle cx="24" cy="25" r="4" fill="var(--accent)"/></svg>',
  tri: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M6 54 H58 V14 Z" fill="none" stroke="var(--accent)" stroke-width="3"/><path d="M6 54 H36 V31 Z" fill="var(--accent)" opacity=".35"/></svg>',
};

function inCourse(item) { return item.course === 'all' || item.course === course; }
function emptyNote() { return el('p', { class: 'note', text: t(['Aínda non hai recursos para este curso. Mentres tanto, podes explorar os de 1.º de Bacharelato.', 'Aún no hay recursos para este curso. Mientras tanto, puedes explorar los de 1.º de Bachillerato.']) }); }

function draw() {
  document.querySelectorAll('[data-role]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.role === role)));
  document.querySelector('#role-note').textContent = t({
    student: ['Verás as apps e as tarefas sen solucións, para que penses ti primeiro.', 'Verás las apps y las tareas sin soluciones, para que pienses tú primero.'],
    teacher: ['Verás tamén as solucións de cada tarefa nun PDF protexido con clave.', 'Verás también las soluciones de cada tarea en un PDF protegido con clave.'],
    family: ['Verás tamén as solucións nun PDF con clave, para acompañar sen dar a resposta.', 'Verás también las soluciones en un PDF con clave, para acompañar sin dar la respuesta.'],
  }[role]);
  const select = document.querySelector('#course');
  select.replaceChildren(...Object.entries(courses).map(([k, v]) => el('option', { value: k, text: t(v), selected: k === course })));

  const appList = document.querySelector('#app-list');
  const visibleApps = apps.filter(inCourse);
  appList.replaceChildren(...(visibleApps.length ? visibleApps.map(a => {
    const card = el('a', { class: 'app-card ' + a.id, href: a.href });
    card.innerHTML = art[a.id];
    card.append(el('div', { class: 'body' }, el('span', { class: 'subject', text: t(a.subject) }), el('h3', { text: t(a.title) }), el('p', { text: t(a.text) }), el('span', { class: 'cta', text: t(['Abrir a app', 'Abrir la app']) })));
    return card;
  }) : [emptyNote()]));

  const animList = document.querySelector('#anim-list');
  const visibleAnim = animations.filter(inCourse);
  animList.replaceChildren(...(visibleAnim.length ? visibleAnim.map(a => {
    const link = el('a', { class: 'anim ' + a.app, href: a.href });
    link.innerHTML = icons[a.icon];
    link.append(el('div', {}, el('strong', { text: t(a.title) }), el('span', { text: t(a.text) })));
    return link;
  }) : [emptyNote()]));

  document.querySelector('#video-list').replaceChildren(...videos.map(v => el('div', { class: 'video-slot ' + v.app }, el('span', { class: 'pending', text: t(['En preparación', 'En preparación']) }), el('strong', { text: t(v.title) }))));

  document.querySelector('#tasks-text').textContent = t(role === 'student'
    ? ['Descarga, imprime e resolve. As solucións están na versión para docentes e familias.', 'Descarga, imprime y resuelve. Las soluciones están en la versión para docentes y familias.']
    : ['Cada tarefa ten a versión do alumnado e outra coas solucións explicadas, nun PDF protexido con clave.', 'Cada tarea tiene la versión del alumnado y otra con las soluciones explicadas, en un PDF protegido con clave.']);
  const rows = tasks.filter(inCourse).map(task => {
    const links = el('div', { class: 'links' });
    {
      links.append(el('a', { href: `${task.student}-${state.lang}.pdf`, download: true, text: t(task.sheet ? ['Chuleta (PDF)', 'Chuleta (PDF)'] : ['Tarefa (PDF)', 'Tarea (PDF)']) }));
      links.append(el('a', { href: task.page, text: t(['Ver en liña', 'Ver en línea']) }));
      if (task.key && role !== 'student') links.append(el('a', { class: 'key', href: `${task.key}-${state.lang}.pdf`, download: true, text: t(['Solucións (PDF con clave)', 'Soluciones (PDF con clave)']) }));
    }
    const tr = el('tr', { style: `--accent:${accent[task.app]}` }, el('td', {}, el('span', { class: 'title', text: t(task.title) })), el('td', { text: t(task.time) }), el('td', {}, links));
    return tr;
  });
  document.querySelector('#task-list').replaceChildren(...rows);
  const url = new URL(location.href);
  url.searchParams.set('perfil', role); url.searchParams.set('curso', course);
  history.replaceState(null, '', url);
}

document.querySelectorAll('[data-role]').forEach(b => b.addEventListener('click', () => { role = b.dataset.role; render(); }));
document.querySelector('#course').addEventListener('change', e => { course = e.target.value; render(); });
onChange(draw);
render();
