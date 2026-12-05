import { setupPage, render, reducedMotion } from './ui.js';

setupPage({
  current: '',
  copy: {
    pageTitle: ['Inicio', 'Inicio'],
    place: ['Burela, A Mariña', 'Burela, A Mariña'],
    headline: ['A curiosidade lévanos máis lonxe.', 'La curiosidad nos lleva más lejos.'],
    intro: ['Química, xenética e matemáticas para tocar, xirar e entender. Aberta e gratuíta para alumnado, docentes e familias.', 'Química, genética y matemáticas para tocar, girar y entender. Abierta y gratuita para alumnado, docentes y familias.'],
    enter: ['Comezar', 'Empezar'],
    tasks: ['Ver as tarefas', 'Ver las tareas'],
    skipIntro: ['Saltar introdución', 'Saltar introducción'],
  },
});
render();

// Intro de ~4 s: luz e partículas arredor da W, despois entran as mascotas. Saltable e só unha vez por visita á portada.
const stage = document.querySelector('.landing');
const skip = document.querySelector('.landing-skip');
const canvas = document.querySelector('.sparks');
const ctx = canvas.getContext('2d');
let raf = 0, timer = 0, start = 0;
const dots = Array.from({ length: 70 }, () => ({ a: Math.random() * Math.PI * 2, r: .25 + Math.random() * .55, s: .15 + Math.random() * .5, z: Math.random() }));

function size() { const r = canvas.getBoundingClientRect(); canvas.width = r.width * devicePixelRatio; canvas.height = r.height * devicePixelRatio; }
function frame(now) {
  if (!start) start = now;
  const t = (now - start) / 1000, w = canvas.width, h = canvas.height;
  ctx.clearRect(0, 0, w, h);
  const fade = Math.min(1, t / 1.2) * (t > 3.2 ? Math.max(0, 1 - (t - 3.2) / 1.2) : 1);
  for (const d of dots) {
    const ang = d.a + t * d.s * .6, rad = d.r * Math.min(w, h) * (.55 + .45 * Math.min(1, t / 2));
    const x = w / 2 + Math.cos(ang) * rad, y = h * .38 + Math.sin(ang) * rad * .42;
    ctx.beginPath(); ctx.fillStyle = `rgba(${d.z > .5 ? '31,168,235' : '170,220,255'},${(.25 + d.z * .6) * fade})`;
    ctx.arc(x, y, (1 + d.z * 2.2) * devicePixelRatio, 0, Math.PI * 2); ctx.fill();
  }
  if (t < 4.4) raf = requestAnimationFrame(frame); else finish();
}
function finish() { cancelAnimationFrame(raf); clearTimeout(timer); stage.classList.remove('intro'); ctx.clearRect(0, 0, canvas.width, canvas.height); skip.hidden = true; }
if (!reducedMotion.matches) {
  stage.classList.add('intro'); skip.hidden = false; size();
  raf = requestAnimationFrame(frame); timer = setTimeout(finish, 4600);
}
skip.addEventListener('click', finish);
