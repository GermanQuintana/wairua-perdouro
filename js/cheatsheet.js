import { families, summary } from './chem-families.js';
import { elements } from './chem-elements.js';

const es = new URLSearchParams(location.search).get('lang') === 'es';
const L = pair => pair[Number(es)];
const order = ['H', 'Li', 'Na', 'K', 'Ca', 'Al', 'C', 'N', 'O', 'S', 'Cl', 'Br', 'Fe'];
document.querySelectorAll('[data-vals]').forEach(box => {
  box.innerHTML = order.filter(e => e !== 'Fe').map(e => `<div><span class="dot" style="background:${elements[e].color};outline:.5pt solid #0003"></span><b>${e}</b><small>${elements[e].valence} e⁻ · ${L(['gr.', 'gr.'])} ${elements[e].group}</small></div>`).join('');
});
const head = `<thead><tr><th>${L(['Familia', 'Familia'])}</th><th>${L(['Como recoñecela', 'Cómo reconocerla'])}</th><th>${L(['Regra do nome', 'Regla del nombre'])}</th><th>${L(['Exemplos', 'Ejemplos'])}</th></tr></thead>`;
document.querySelectorAll('[data-fam]').forEach(table => {
  const key = table.dataset.fam;
  table.innerHTML = head + '<tbody>' + families[key].map((f, i) => `<tr><th>${L(f.name)}</th><td>${L(summary[key][i])}</td><td>${L(f.rule).split('. ')[0].replace(/\.$/, '')}.</td><td class="f">${f.examples.slice(0, 2).map(x => `${x.f} <span style="color:var(--soft)">${L(x.n)}</span>`).join('<br>')}</td></tr>`).join('') + '</tbody>';
});
