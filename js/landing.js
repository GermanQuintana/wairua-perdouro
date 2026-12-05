const copy={skip:['Saltar ao contido','Saltar al contenido'],subtitle:['Unha aula aberta','Un aula abierta'],headline:['A curiosidade lévanos máis lonxe.','La curiosidad nos lleva más lejos.'],enter:['Entrar na aula →','Entrar al aula →'],skipIntro:['Saltar introdución','Saltar introducción'],legal:['Información legal','Información legal']};
let language=new URLSearchParams(location.search).get('lang')==='es'?'es':'gl';
function render(){document.documentElement.lang=language;document.querySelectorAll('[data-i18n]').forEach(node=>node.textContent=copy[node.dataset.i18n][Number(language==='es')]);document.querySelectorAll('[data-lang]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.lang===language)));document.querySelector('.landing-enter').href='aula.html?lang='+language+'&v=chem-atlas-3';document.querySelector('.brand').href='index.html?lang='+language;document.querySelector('.landing-footer a').href='legal.html?lang='+language}
document.querySelectorAll('[data-lang]').forEach(button=>button.addEventListener('click',()=>{language=button.dataset.lang;render()}));render();
const stage=document.querySelector('.landing'),skip=document.querySelector('.landing-skip');
let timer;
function finish(){clearTimeout(timer);stage.classList.remove('landing-animating');skip.hidden=true}
if(!matchMedia('(prefers-reduced-motion: reduce)').matches){stage.classList.add('landing-animating');timer=setTimeout(finish,4200)}else skip.hidden=true;
skip.addEventListener('click',finish);
