// Código xenético estándar (ARNm 5′→3′) e aminoácidos.
const bases = 'UCAG';
const table = 'FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG';
export const code = {};
let i = 0;
for (const a of bases) for (const b of bases) for (const c of bases) code[a + b + c] = table[i++];
export const amino = {
  A: ['Ala', 'Alanina', 'Alanina', 'np'], R: ['Arg', 'Arxinina', 'Arginina', 'pos'], N: ['Asn', 'Asparaxina', 'Asparagina', 'pol'], D: ['Asp', 'Aspartato', 'Aspartato', 'neg'],
  C: ['Cys', 'Cisteína', 'Cisteína', 'pol'], Q: ['Gln', 'Glutamina', 'Glutamina', 'pol'], E: ['Glu', 'Glutamato', 'Glutamato', 'neg'], G: ['Gly', 'Glicina', 'Glicina', 'np'],
  H: ['His', 'Histidina', 'Histidina', 'pos'], I: ['Ile', 'Isoleucina', 'Isoleucina', 'np'], L: ['Leu', 'Leucina', 'Leucina', 'np'], K: ['Lys', 'Lisina', 'Lisina', 'pos'],
  M: ['Met', 'Metionina', 'Metionina', 'np'], F: ['Phe', 'Fenilalanina', 'Fenilalanina', 'np'], P: ['Pro', 'Prolina', 'Prolina', 'np'], S: ['Ser', 'Serina', 'Serina', 'pol'],
  T: ['Thr', 'Treonina', 'Treonina', 'pol'], W: ['Trp', 'Triptófano', 'Triptófano', 'np'], Y: ['Tyr', 'Tirosina', 'Tirosina', 'pol'], V: ['Val', 'Valina', 'Valina', 'np'],
};
export const kindColor = { np: '#f2b33d', pol: '#4fd1c5', pos: '#5b8cff', neg: '#ff6b8a' };
