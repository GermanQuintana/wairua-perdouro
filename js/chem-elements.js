// Datos dos elementos que aparecen no atlas. Cores inspiradas no convenio CPK/Jmol, axustadas para fondo negro e claro.
// shells: electróns por capa (K, L, M, N). valence: electróns de valencia (grupo principal).
export const elements = {
  H:  { Z: 1,  name: ['Hidróxeno', 'Hidrógeno'], shells: [1], config: '1s¹', valence: 1, group: 1, period: 1, color: '#f4f4f4', r: .31 },
  Li: { Z: 3,  name: ['Litio', 'Litio'], shells: [2, 1], config: '1s² 2s¹', valence: 1, group: 1, period: 2, color: '#d08cff', r: .6, metal: true },
  C:  { Z: 6,  name: ['Carbono', 'Carbono'], shells: [2, 4], config: '1s² 2s² 2p²', valence: 4, group: 14, period: 2, color: '#97a6b4', r: .42 },
  N:  { Z: 7,  name: ['Nitróxeno', 'Nitrógeno'], shells: [2, 5], config: '1s² 2s² 2p³', valence: 5, group: 15, period: 2, color: '#5b86ff', r: .4 },
  O:  { Z: 8,  name: ['Osíxeno', 'Oxígeno'], shells: [2, 6], config: '1s² 2s² 2p⁴', valence: 6, group: 16, period: 2, color: '#ff4f4f', r: .4 },
  Na: { Z: 11, name: ['Sodio', 'Sodio'], shells: [2, 8, 1], config: '[Ne] 3s¹', full: '1s² 2s² 2p⁶ 3s¹', valence: 1, group: 1, period: 3, color: '#b06cff', r: .62, metal: true },
  Al: { Z: 13, name: ['Aluminio', 'Aluminio'], shells: [2, 8, 3], config: '[Ne] 3s² 3p¹', full: '1s² 2s² 2p⁶ 3s² 3p¹', valence: 3, group: 13, period: 3, color: '#d9a6a6', r: .55, metal: true },
  S:  { Z: 16, name: ['Xofre', 'Azufre'], shells: [2, 8, 6], config: '[Ne] 3s² 3p⁴', full: '1s² 2s² 2p⁶ 3s² 3p⁴', valence: 6, group: 16, period: 3, color: '#ffd43b', r: .55 },
  Cl: { Z: 17, name: ['Cloro', 'Cloro'], shells: [2, 8, 7], config: '[Ne] 3s² 3p⁵', full: '1s² 2s² 2p⁶ 3s² 3p⁵', valence: 7, group: 17, period: 3, color: '#2fe06f', r: .52 },
  K:  { Z: 19, name: ['Potasio', 'Potasio'], shells: [2, 8, 8, 1], config: '[Ar] 4s¹', full: '1s² 2s² 2p⁶ 3s² 3p⁶ 4s¹', valence: 1, group: 1, period: 4, color: '#a35be6', r: .7, metal: true },
  Ca: { Z: 20, name: ['Calcio', 'Calcio'], shells: [2, 8, 8, 2], config: '[Ar] 4s²', full: '1s² 2s² 2p⁶ 3s² 3p⁶ 4s²', valence: 2, group: 2, period: 4, color: '#3fd1c4', r: .66, metal: true },
  Fe: { Z: 26, name: ['Ferro', 'Hierro'], shells: [2, 8, 14, 2], config: '[Ar] 3d⁶ 4s²', full: '1s² 2s² 2p⁶ 3s² 3p⁶ 3d⁶ 4s²', valence: 2, group: 8, period: 4, color: '#f07a3c', r: .6, metal: true,
        valenceNote: ['Metal de transición: os 2 electróns 4s son os máis externos, pero tamén pode perder electróns 3d. Como Fe³⁺ perde 2 de 4s e 1 de 3d.', 'Metal de transición: los 2 electrones 4s son los más externos, pero también puede perder electrones 3d. Como Fe³⁺ pierde 2 de 4s y 1 de 3d.'] },
  Br: { Z: 35, name: ['Bromo', 'Bromo'], shells: [2, 8, 18, 7], config: '[Ar] 3d¹⁰ 4s² 4p⁵', full: '1s² 2s² 2p⁶ 3s² 3p⁶ 3d¹⁰ 4s² 4p⁵', valence: 7, group: 17, period: 4, color: '#d9733f', r: .58 },
};

export const superscript = n => String(n).replace(/[0-9+-]/g, c => ({ '+': '⁺', '-': '⁻' }[c] ?? '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(c)]));
export const chargeLabel = q => (q === 0 ? '' : (Math.abs(q) === 1 ? '' : superscript(Math.abs(q))) + (q > 0 ? '⁺' : '⁻'));
