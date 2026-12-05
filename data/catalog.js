// Catálogo local do aula. Todo o texto en [galego, castelán].
export const courses = {
  eso1: ['1.º ESO', '1.º ESO'], eso2: ['2.º ESO', '2.º ESO'], eso3: ['3.º ESO', '3.º ESO'], eso4: ['4.º ESO', '4.º ESO'],
  bach1: ['1.º Bacharelato', '1.º Bachillerato'], bach2: ['2.º Bacharelato', '2.º Bachillerato'], fp: ['FP', 'FP'],
};

export const apps = [
  {
    id: 'chem', course: 'bach1', href: 'alumnado/formulacion.html',
    subject: ['Física e Química', 'Física y Química'],
    title: ['Atlas de formulación', 'Atlas de formulación'],
    text: ['51 compostos en 17 familias. Xira cada molécula en 3D, mira de onde vén cada electrón e compara os átomos un a un.', '51 compuestos en 17 familias. Gira cada molécula en 3D, mira de dónde viene cada electrón y compara los átomos uno a uno.'],
  },
  {
    id: 'gen', course: 'bach1', href: 'alumnado/xenetica.html',
    subject: ['Bioloxía', 'Biología'],
    title: ['Do ADN á proteína', 'Del ADN a la proteína'],
    text: ['Nucleótidos que encaixan como pezas, unha cadea longa lida por tripletes, transcrición e tradución animadas.', 'Nucleótidos que encajan como piezas, una cadena larga leída por tripletes, transcripción y traducción animadas.'],
  },
  {
    id: 'math', course: 'bach1', href: 'alumnado/trigonometria.html',
    subject: ['Matemáticas', 'Matemáticas'],
    title: ['Trigonometría que se move', 'Trigonometría que se mueve'],
    text: ['Seno, coseno e tanxente nacen dun punto que xira. Entende de onde saen as fórmulas e para que serven.', 'Seno, coseno y tangente nacen de un punto que gira. Entiende de dónde salen las fórmulas y para qué sirven.'],
  },
];

export const animations = [
  { app: 'chem', course: 'bach1', href: 'alumnado/formulacion.html#laboratorio', icon: 'bond', title: ['Como se forma un enlace', 'Cómo se forma un enlace'], text: ['Os electróns de cada átomo achéganse e compártense.', 'Los electrones de cada átomo se acercan y se comparten.'] },
  { app: 'chem', course: 'bach1', href: 'alumnado/formulacion.html#laboratorio', icon: 'orbit', title: ['Molécula en 3D', 'Molécula en 3D'], text: ['Xira en tres eixos e observa a forma real.', 'Gira en tres ejes y observa la forma real.'] },
  { app: 'gen', course: 'bach1', href: 'alumnado/xenetica.html#transcricion', icon: 'helix', title: ['A transcrición', 'La transcripción'], text: ['A ARN polimerase abre o ADN e copia o xene.', 'La ARN polimerasa abre el ADN y copia el gen.'] },
  { app: 'gen', course: 'bach1', href: 'alumnado/xenetica.html#traducion', icon: 'ribo', title: ['O ribosoma traballando', 'El ribosoma trabajando'], text: ['Le codóns e encadea aminoácidos.', 'Lee codones y encadena aminoácidos.'] },
  { app: 'math', course: 'bach1', href: 'alumnado/trigonometria.html#onda', icon: 'wave', title: ['Do círculo á onda', 'Del círculo a la onda'], text: ['Un punto que xira debuxa a curva do seno.', 'Un punto que gira dibuja la curva del seno.'] },
  { app: 'math', course: 'bach1', href: 'alumnado/trigonometria.html#semellanza', icon: 'tri', title: ['Por que funciona a tanxente', 'Por qué funciona la tangente'], text: ['Triángulos que medran sen cambiar a súa forma.', 'Triángulos que crecen sin cambiar su forma.'] },
];

export const videos = [
  { app: 'chem', title: ['Electróns que se comparten', 'Electrones que se comparten'] },
  { app: 'gen', title: ['Unha receita escrita en tripletes', 'Una receta escrita en tripletes'] },
  { app: 'math', title: ['Medir o que non se alcanza', 'Medir lo que no se alcanza'] },
];

// student: PDF sen solucións. key: PDF de solucións protexido con clave (docentes e familias).
export const tasks = [
  { app: 'chem', course: 'bach1', title: ['Formulación: electróns, enlaces e familias', 'Formulación: electrones, enlaces y familias'], time: ['40 min', '40 min'], student: 'descargas/formulacion-tarefa', key: 'descargas/formulacion-solucions', page: 'tarefas/formulacion.html' },
  { app: 'chem', course: 'bach1', title: ['Chuleta de formulación', 'Chuleta de formulación'], time: ['Consulta', 'Consulta'], student: 'descargas/formulacion-chuleta', page: 'tarefas/formulacion-chuleta.html', sheet: true },
  { app: 'gen', course: 'bach1', title: ['Do ADN á proteína', 'Del ADN a la proteína'], time: ['35 min', '35 min'], student: 'descargas/xenetica-tarefa', key: 'descargas/xenetica-solucions', page: 'tarefas/xenetica.html' },
  { app: 'math', course: 'bach1', title: ['Trigonometría: medir sen tocar', 'Trigonometría: medir sin tocar'], time: ['40 min', '40 min'], student: 'descargas/trigonometria-tarefa', key: 'descargas/trigonometria-solucions', page: 'tarefas/trigonometria.html' },
  { app: 'math', course: 'bach1', title: ['Chuleta de trigonometría', 'Chuleta de trigonometría'], time: ['Consulta', 'Consulta'], student: 'descargas/trigonometria-chuleta', page: 'tarefas/trigonometria-chuleta.html', sheet: true },
  { app: 'science', course: 'all', title: ['As pegadas da marea', 'Las huellas de la marea'], time: ['25 min', '25 min'], student: 'descargas/marea-tarefa', page: 'tarefas/marea.html' },
];
