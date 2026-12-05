import { filters, resources } from '../data/catalog.js';

const copy = {
  skip: ['Saltar ao contido', 'Saltar al contenido'],
  classroom: ['Aula', 'Aula'],
  community: ['Comunidade', 'Comunidad'],
  project: ['Proxecto', 'Proyecto'],
  navigation: ['Navegación principal', 'Navegación principal'],
  eyebrow: ['Aula aberta · Burela', 'Aula abierta · Burela'],
  hero: ['Da curiosidade\nao descubrimento.', 'De la curiosidad\nal descubrimiento.'],
  subtitle: ['Explora a ciencia, a tecnoloxía e a intelixencia artificial en ESO, Bacharelato e FP.', 'Explora la ciencia, la tecnología y la inteligencia artificial en ESO, Bachillerato y FP.'],
  start: ['Comezar ↓', 'Comenzar ↓'],
  dismiss: ['Saltar a introdución', 'Saltar la introducción'],
  search: ['Buscar recursos', 'Buscar recursos'],
  level: ['Nivel', 'Nivel'],
  subject: ['Materia', 'Materia'],
  difficulty: ['Dificultade', 'Dificultad'],
  duration: ['Duración', 'Duración'],
  mode: ['Modalidade', 'Modalidad'],
  teachers: ['Docentes', 'Docentes'],
  teacherCopy: ['Guías e materiais de aula en preparación.', 'Guías y materiales de aula en preparación.'],
  families: ['Familias', 'Familias'],
  familyCopy: ['Propostas para acompañar a aprendizaxe na casa en preparación.', 'Propuestas para acompañar el aprendizaje en casa en preparación.'],
  news: ['Novidades', 'Novedades'],
  newsCopy: ['As novidades do proxecto aparecerán aquí.', 'Las novedades del proyecto aparecerán aquí.'],
  projectCopy: ['WAIRUA × PERDOURO é unha aula dixital aberta e gratuíta, sen rexistro.', 'WAIRUA × PERDOURO es un aula digital abierta y gratuita, sin registro.'],
  spot: ['O explorador.', 'El explorador.'],
  neko: ['O investigador.', 'El investigador.'],
  sofia: ['Unha compañeira ficticia de aprendizaxe.', 'Una compañera ficticia de aprendizaje.'],
  privacy: ['Privacidade', 'Privacidad'],
  privacyCopy: ['Esta versión non usa contas, publicidade, analítica nin gardado de preferencias. Os recursos cárganse desde o mesmo sitio.', 'Esta versión no usa cuentas, publicidad, analítica ni guardado de preferencias. Los recursos se cargan desde el mismo sitio.'],
};

const form = document.querySelector('.filters');
const catalog = document.querySelector('#catalog');
const count = document.querySelector('#count');
const languageButtons = document.querySelectorAll('[data-lang]');
const normalize = value => value.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
let language = 'gl';

function renderCatalog() {
  const index = Number(language === 'es');
  const query = normalize(form.elements.query.value.trim());
  const shown = resources.filter(resource => {
    const matchesText = normalize([resource.title[index], resource.description?.[index]].join(' ')).includes(query);
    return matchesText && Object.keys(filters).every(key => {
      const selected = form.elements[key].value;
      return !selected || [resource[key]].flat().includes(selected);
    });
  });
  catalog.replaceChildren();
  const available = shown.filter(resource => resource.href).length;
  count.textContent = index ? `${available} disponibles · ${shown.length - available} en preparación` : `${available} dispoñibles · ${shown.length - available} en preparación`;
  for (const resource of shown) {
    const card = document.createElement('article');
    const title = document.createElement('h3');
    const description = document.createElement('p');
    card.className = 'card';
    title.textContent = resource.title[index];
    description.textContent = resource.description?.[index] ?? 'En preparación';
    card.append(title, description);
    if (resource.href) {
      const activity = document.createElement('a');
      const solutions = document.createElement('a');
      activity.href = `${resource.href}?lang=${language}`;
      activity.textContent = 'Abrir ficha';
      solutions.href = `${resource.solutions}?lang=${language}`;
      solutions.textContent = index ? 'Soluciones' : 'Solucións';
      card.append(activity, document.createTextNode(' · '), solutions);
    }
    catalog.append(card);
  }
}

function setLanguage(selected) {
  language = selected;
  document.documentElement.lang = selected;
  const index = Number(selected === 'es');
  document.querySelectorAll('[data-t]').forEach(node => {
    node.textContent = copy[node.dataset.t][index];
  });
  document.querySelectorAll('[data-label]').forEach(node => {
    node.setAttribute('aria-label', copy[node.dataset.label][index]);
  });
  languageButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.lang === language)));
  for (const [name, choices] of Object.entries(filters)) {
    const select = form.elements[name];
    const current = select.value;
    select.replaceChildren(new Option(index ? 'Cualquiera' : 'Calquera', ''));
    for (const [value, labels] of Object.entries(choices)) {
      select.add(new Option(labels[index], value));
    }
    select.value = current;
  }
  renderCatalog();
}

languageButtons.forEach(button => button.addEventListener('click', () => setLanguage(button.dataset.lang)));
form.addEventListener('input', renderCatalog);
form.addEventListener('submit', event => event.preventDefault());
setLanguage(new URLSearchParams(location.search).get('lang') === 'es' ? 'es' : 'gl');

const intro = document.querySelector('.intro');
const dismiss = document.querySelector('.dismiss');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let introTimer;

function closeIntro() {
  clearTimeout(introTimer);
  intro.hidden = true;
  if (document.activeElement === dismiss) document.querySelector('.primary').focus();
  dismiss.hidden = true;
}

if (!motion.matches && !location.hash) {
  intro.hidden = false;
  dismiss.hidden = false;
  introTimer = setTimeout(closeIntro, 4000);
}
dismiss.addEventListener('click', closeIntro);
window.addEventListener('hashchange', closeIntro);
motion.addEventListener('change', closeIntro);
