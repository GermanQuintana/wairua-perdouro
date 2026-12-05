const language = new URLSearchParams(location.search).get('lang') === 'es' ? 'es' : 'gl';
document.documentElement.lang = language;
document.querySelectorAll('main article').forEach(article => {
  article.hidden = article.lang !== language;
  if (!article.hidden) document.title = article.querySelector('h1').textContent + ' · WAIRUA × PERDOURO';
});
document.querySelector('nav a').href = `../aula.html?lang=${language}#explorar`;
document.querySelector('nav a').textContent = language === 'es' ? 'Volver al aula' : 'Volver á aula';
const print = document.querySelector('nav button');
print.textContent = language === 'es' ? 'Imprimir o guardar como PDF' : 'Imprimir ou gardar como PDF';
print.addEventListener('click', () => window.print());
