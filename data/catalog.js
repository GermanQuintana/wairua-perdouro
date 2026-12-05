export const filters = {
  level: { eso: ['ESO', 'ESO'], bach: ['Bacharelato', 'Bachillerato'], fp: ['FP', 'FP'] },
  subject: { science: ['Ciencias', 'Ciencias'], tech: ['Tecnoloxía', 'Tecnología'], ia: ['IA responsable', 'IA responsable'] },
  difficulty: { intro: ['Inicial', 'Inicial'] },
  duration: { short: ['Ata 30 min', 'Hasta 30 min'] },
  mode: { offline: ['Sen pantalla', 'Sin pantalla'], online: ['Dixital', 'Digital'] },
};

export const resources = [
  {
    title: ['As pegadas da marea', 'Las huellas de la marea'],
    description: ['Formula unha hipótese, deseña unha mostraxe e analiza o efecto dos teus datos. Impresión: 2 min. Traballo sen pantalla: 25 min.', 'Formula una hipótesis, diseña un muestreo y analiza el efecto de tus datos. Impresión: 2 min. Trabajo sin pantalla: 25 min.'],
    level: ['eso', 'bach', 'fp'], subject: 'science', difficulty: 'intro', duration: 'short',
    mode: 'offline', href: 'descargas/marea.html', solutions: 'descargas/marea-solucions.html',
  },
  ...[
    ['Vídeos', 'Vídeos'],
    ['Apps', 'Apps'],
    ['Xogos', 'Juegos'],
    ['Retos', 'Retos'],
    ['Escape rooms', 'Escape rooms'],
    ['Hackathons', 'Hackathons'],
    ['IA responsable', 'IA responsable'],
  ].map(title => ({ title })),
];
