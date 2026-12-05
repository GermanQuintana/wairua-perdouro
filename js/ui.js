// Cromo común: cabeceira, pé, idioma (galego por defecto), tema (noite por defecto) e textos GL/ES.
// Sen cookies nin almacenamento: as preferencias viaxan na URL (?lang=es&tema=dia).

const common = {
  skip: ['Saltar ao contido', 'Saltar al contenido'],
  navAula: ['Aula', 'Aula'],
  navApps: ['Apps', 'Apps'],
  navAnim: ['Animacións', 'Animaciones'],
  navVideos: ['Vídeos', 'Vídeos'],
  navTasks: ['Tarefas', 'Tareas'],
  langGroup: ['Idioma', 'Idioma'],
  toDay: ['Cambiar a modo día', 'Cambiar a modo día'],
  toNight: ['Cambiar a modo noite', 'Cambiar a modo noche'],
  legal: ['Información legal', 'Información legal'],
  privacy: ['Privacidade', 'Privacidad'],
  footer: ['Un proxecto educativo de WAIRUA. Burela, Galicia.', 'Un proyecto educativo de WAIRUA. Burela, Galicia.'],
};

const params = new URLSearchParams(location.search);
export const state = {
  lang: params.get('lang') === 'es' ? 'es' : 'gl',
  theme: params.get('tema') === 'dia' ? 'day' : 'night',
};
export const isEs = () => state.lang === 'es';
export const t = pair => (Array.isArray(pair) ? pair[Number(isEs())] : pair);
export const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

const listeners = new Set();
export const onChange = fn => { listeners.add(fn); return fn; };

let dictionary = { ...common };
let base = '';

const sun = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2v2.5M12 19.5V22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M2 12h2.5M19.5 12H22M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/></svg>';
const moon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7Z"/></svg>';

function header(current) {
  const el = document.createElement('header');
  el.className = 'header';
  const items = [['aula', 'aula.html', 'navAula'], ['apps', 'aula.html#apps', 'navApps'], ['anim', 'aula.html#animacions', 'navAnim'], ['videos', 'aula.html#videos', 'navVideos'], ['tasks', 'aula.html#tarefas', 'navTasks']];
  el.innerHTML = `<a class="brand" href="${base}index.html"><img src="${base}assets/marca/wairua-w.webp" width="38" height="15" alt="WAIRUA"><span>WAIRUA <span class="x">×</span> PERDOURO</span></a>
  <nav class="nav" aria-label="Principal">${items.map(([key, href, label]) => `<a href="${base}${href}" data-t="${label}"${key === current ? ' aria-current="page"' : ''}></a>`).join('')}</nav>
  <div class="prefs"><div class="switch" role="group" data-t-aria="langGroup"><button type="button" data-lang="gl" lang="gl">GL</button><button type="button" data-lang="es" lang="es">ES</button></div>
  <button type="button" class="theme-toggle" data-theme-toggle></button></div>`;
  return el;
}

function footer() {
  const el = document.createElement('footer');
  el.className = 'footer';
  el.innerHTML = `<img class="logo-night" src="${base}assets/marca/wairua-noite.webp" alt="wairua" width="48" height="34"><img class="logo-day" src="${base}assets/marca/wairua.webp" alt="wairua" width="48" height="34">
  <p data-t="footer" style="margin:0"></p><nav><a href="${base}legal.html" data-t="legal"></a><a href="${base}legal.html#privacidade" data-t="privacy"></a></nav>`;
  return el;
}

const internal = href => href && !/^(https?:|mailto:|#|data:)/.test(href) && !/\.(pdf|png|webp|jpe?g)(#|$)/i.test(href);

function decorateLinks() {
  document.querySelectorAll('a[href]').forEach(a => {
    const raw = a.dataset.href || a.getAttribute('href');
    if (!internal(raw)) return;
    a.dataset.href = raw;
    const [path, hash] = raw.split('#');
    const url = new URL(path || location.pathname, location.href);
    url.searchParams.delete('lang'); url.searchParams.delete('tema');
    if (state.lang === 'es') url.searchParams.set('lang', 'es');
    if (state.theme === 'day') url.searchParams.set('tema', 'dia');
    a.setAttribute('href', (path ? path.split('?')[0] : '') + url.search + (hash ? '#' + hash : ''));
  });
}

function syncUrl() {
  const url = new URL(location.href);
  url.searchParams.delete('lang'); url.searchParams.delete('tema');
  if (state.lang === 'es') url.searchParams.set('lang', 'es');
  if (state.theme === 'day') url.searchParams.set('tema', 'dia');
  history.replaceState(null, '', url);
}

export function translate(root = document) {
  root.querySelectorAll('[data-t]').forEach(node => { const v = dictionary[node.dataset.t]; if (v) node.textContent = t(v); });
  root.querySelectorAll('[data-t-html]').forEach(node => { const v = dictionary[node.dataset.tHtml]; if (v) node.innerHTML = t(v); });
  root.querySelectorAll('[data-t-aria]').forEach(node => { const v = dictionary[node.dataset.tAria]; if (v) node.setAttribute('aria-label', t(v)); });
  root.querySelectorAll('[data-t-alt]').forEach(node => { const v = dictionary[node.dataset.tAlt]; if (v) node.setAttribute('alt', t(v)); });
}

export function render() {
  const html = document.documentElement;
  html.lang = state.lang;
  html.dataset.theme = state.theme;
  translate();
  document.querySelectorAll('[data-lang]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === state.lang)));
  const toggle = document.querySelector('[data-theme-toggle]');
  if (toggle) { toggle.innerHTML = state.theme === 'day' ? moon : sun; toggle.setAttribute('aria-label', t(state.theme === 'day' ? common.toNight : common.toDay)); }
  if (dictionary.pageTitle) document.title = t(dictionary.pageTitle) + ' · WAIRUA × PERDOURO';
  listeners.forEach(fn => fn(state));
  translate();
  decorateLinks();
  syncUrl();
}

/** Inicia unha páxina. options: { copy, base: '../', current: 'aula' } */
export function setupPage({ copy = {}, base: root = '', current = '' } = {}) {
  base = root;
  dictionary = { ...common, ...copy };
  document.documentElement.dataset.theme = state.theme;
  const skip = document.createElement('a');
  skip.className = 'skip'; skip.href = '#contido'; skip.dataset.t = 'skip';
  if (!document.querySelector('.header')) document.body.prepend(skip, header(current));
  if (!document.querySelector('.footer') && !document.body.hasAttribute('data-no-footer')) document.body.append(footer());
  document.querySelectorAll('[data-lang]').forEach(b => b.addEventListener('click', () => { state.lang = b.dataset.lang; render(); }));
  document.querySelector('[data-theme-toggle]')?.addEventListener('click', () => { state.theme = state.theme === 'day' ? 'night' : 'day'; render(); });
  revealOnce();
  return { t, render, state };
}

/** Engade textos despois de iniciar (módulos dunha páxina). */
export function addCopy(copy) { Object.assign(dictionary, copy); }

function revealOnce() {
  const nodes = document.querySelectorAll('.reveal');
  if (reducedMotion.matches || !('IntersectionObserver' in window)) { nodes.forEach(n => n.classList.add('in')); return; }
  const io = new IntersectionObserver(entries => entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  nodes.forEach(n => io.observe(n));
}

export function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === false || v == null) continue;
    if (k === 'class') node.className = v;
    else if (k === 'text') node.textContent = v;
    else if (k === 'html') node.innerHTML = v;
    else if (k.startsWith('on')) node.addEventListener(k.slice(2), v);
    else node.setAttribute(k, v === true ? '' : v);
  }
  node.append(...children.flat().filter(c => c != null && c !== false));
  return node;
}

const NS = 'http://www.w3.org/2000/svg';
export function svgEl(tag, attrs = {}, text) {
  const node = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) if (v != null) node.setAttribute(k, String(v));
  if (text != null) node.textContent = text;
  return node;
}
