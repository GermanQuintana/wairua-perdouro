// Fichas imprimibles: escolle idioma, engade cabeceira/pé a cada folla e, só ao xerar o PDF de solucións,
// enche os recadros .sol co contido privado (window.__SOLUTIONS__), que non está no repositorio.
const params = new URLSearchParams(location.search);
const lang = params.get('lang') === 'es' ? 'es' : 'gl';
const es = lang === 'es';
document.documentElement.lang = lang;
const body = document.body;
const d = body.dataset;

document.querySelectorAll('body > article[lang]').forEach(a => { a.hidden = a.lang !== lang; });
const article = document.querySelector(`body > article[lang="${lang}"]`);
const title = article.querySelector('h1')?.textContent || '';
document.title = `${title} · WAIRUA × PERDOURO`;

const solutions = window.__SOLUTIONS__?.[lang];
if (solutions) body.classList.add('with-solutions');

const sheets = [...article.querySelectorAll('.sheet')];
sheets.forEach((sheet, i) => {
  const isFirst = i === 0, isLast = i === sheets.length - 1;
  const head = document.createElement('header');
  head.className = 'head';
  head.innerHTML = `<img class="logo" src="../assets/marca/wairua-mini.webp" alt="wairua">
    <div><div class="brandline"><b>WAIRUA × PERDOURO</b> · ${es ? d.levelEs : d.levelGl}</div><p class="subject">${es ? d.subjectEs : d.subjectGl}${solutions ? (es ? ' · Versión docentes y familias' : ' · Versión docentes e familias') : ''}</p></div>
    <img class="mascot" src="../assets/mascotas/mini/${d.mascot || "spot"}.webp" alt="">`;
  if (isFirst || sheet.classList.contains('new-page')) sheet.prepend(head);
  const foot = document.createElement('footer');
  foot.className = 'foot';
  foot.innerHTML = `<span>${title}</span><span>${d.kind === 'sheet' ? (es ? 'Para consultar mientras practicas' : 'Para consultar mentres practicas') : d.kind === 'open' ? (es ? 'Investigación abierta: no hay una única respuesta' : 'Investigación aberta: non hai unha única resposta') : solutions ? (es ? 'Solucionario · uso de docentes y familias' : 'Solucionario · uso de docentes e familias') : (es ? 'Resuélvelo tú: las soluciones están aparte' : 'Resólveo ti: as solucións están á parte')}</span><span>WAIRUA × PERDOURO</span>`;
  if (isLast) sheet.append(foot);
});

if (solutions) {
  article.querySelectorAll('.sol[data-sol]').forEach(box => {
    box.dataset.label = es ? 'Solución' : 'Solución';
    box.innerHTML = solutions[box.dataset.sol] || '';
  });
  article.querySelectorAll('.key-banner').forEach(b => { b.textContent = es ? 'Solucionario: respuestas y explicación paso a paso. No lo compartas con el alumnado antes de que intente la tarea.' : 'Solucionario: respostas e explicación paso a paso. Non o compartas co alumnado antes de que intente a tarefa.'; });
}

const bar = document.querySelector('.bar');
if (bar) {
  const back = bar.querySelector('[data-back]');
  back.textContent = es ? 'Volver al aula' : 'Volver á aula';
  back.href = '../aula.html' + (es ? '?lang=es' : '') + '#tarefas';
  const print = bar.querySelector('[data-print]');
  print.textContent = es ? 'Imprimir o guardar como PDF' : 'Imprimir ou gardar como PDF';
  print.addEventListener('click', () => window.print());
  const other = bar.querySelector('[data-other]');
  other.textContent = es ? 'Ver en galego' : 'Ver en castellano';
  other.href = location.pathname + (es ? '' : '?lang=es');
}
