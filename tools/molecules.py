"""Xera js/chem-data.js: xeometría 3D (RDKit ETKDG + MMFF), coordenadas 2D e electróns de Lewis
con orixe de cada electrón. Uso: python3 tools/molecules.py  (require rdkit)."""
import json, math
from rdkit import Chem
from rdkit.Chem import AllChem, rdDepictor

VAL = {'H': 1, 'Li': 1, 'Na': 1, 'K': 1, 'Ca': 2, 'Al': 3, 'Fe': 3, 'C': 4, 'N': 5, 'O': 6, 'S': 6, 'Cl': 7, 'Br': 7}
METALS = {'Li', 'Na', 'K', 'Ca', 'Al', 'Fe'}

# (fórmula, smiles) agrupados como no atlas
COMPOUNDS = {
 'Na₂O': '[Na+].[Na+].[O-2]', 'CaO': '[Ca+2].[O-2]', 'Fe₂O₃': '[Fe+3].[Fe+3].[O-2].[O-2].[O-2]',
 'CO₂': 'O=C=O', 'SO₂': 'O=S=O', 'SO₃': 'O=S(=O)=O',
 'NaH': '[Na+].[H-]', 'CaH₂': '[Ca+2].[H-].[H-]', 'LiH': '[Li+].[H-]',
 'NaOH': '[Na+].[OH-]', 'Ca(OH)₂': '[Ca+2].[OH-].[OH-]', 'Al(OH)₃': '[Al+3].[OH-].[OH-].[OH-]',
 'HCl(aq)': 'Cl', 'HBr(aq)': 'Br', 'H₂S(aq)': 'S',
 'HNO₃': 'O=[N+]([O-])O', 'H₂SO₄': 'O=S(=O)(O)O', 'H₂CO₃': 'OC(=O)O',
 'NaCl': '[Na+].[Cl-]', 'CaCl₂': '[Ca+2].[Cl-].[Cl-]', 'FeCl₃': '[Fe+3].[Cl-].[Cl-].[Cl-]',
 'Na₂SO₄': '[Na+].[Na+].[O-]S(=O)(=O)[O-]', 'CaCO₃': '[Ca+2].[O-]C(=O)[O-]', 'KNO₃': '[K+].[O-][N+](=O)[O-]',
 'CH₄': 'C', 'CH₃–CH₃': 'CC', 'CH₃–CH₂–CH₃': 'CCC',
 'CH₂=CH₂': 'C=C', 'CH₂=CH–CH₃': 'C=CC', 'CH₂=CH–CH₂–CH₃': 'C=CCC',
 'HC≡CH': 'C#C', 'HC≡C–CH₃': 'C#CC', 'HC≡C–CH₂–CH₃': 'C#CCC',
 'CH₃OH': 'CO', 'CH₃–CH₂–OH': 'CCO', 'CH₃–CH₂–CH₂–OH': 'CCCO',
 'H–CHO': 'C=O', 'CH₃–CHO': 'CC=O', 'CH₃–CH₂–CHO': 'CCC=O',
 'CH₃–CO–CH₃': 'CC(C)=O', 'CH₃–CO–CH₂–CH₃': 'CCC(C)=O', 'CH₃–CO–CH₂–CH₂–CH₃': 'CCCC(C)=O',
 'H–COOH': 'OC=O', 'CH₃–COOH': 'CC(=O)O', 'CH₃–CH₂–COOH': 'CCC(=O)O',
 'CH₃–COO–CH₃': 'CC(=O)OC', 'CH₃–COO–CH₂–CH₃': 'CC(=O)OCC', 'CH₃–CH₂–COO–CH₃': 'CCC(=O)OC',
 'CH₃–NH₂': 'CN', 'CH₃–CH₂–NH₂': 'CCN', 'CH₃–CH₂–CH₂–NH₂': 'CCCN',
}

def frag_coords(m):
    """3D e 2D dun fragmento (con H explícitos)."""
    if m.GetNumAtoms() == 1:
        return [(0.0, 0.0, 0.0)], [(0.0, 0.0)]
    mh = m
    AllChem.EmbedMolecule(mh, randomSeed=7)
    try: AllChem.MMFFOptimizeMolecule(mh)
    except Exception: pass
    conf = mh.GetConformer()
    p3 = [tuple(conf.GetAtomPosition(i)) for i in range(mh.GetNumAtoms())]
    m2 = Chem.Mol(mh); rdDepictor.SetPreferCoordGen(True); rdDepictor.Compute2DCoords(m2)
    c2 = m2.GetConformer()
    p2 = [(c2.GetAtomPosition(i).x, c2.GetAtomPosition(i).y) for i in range(m2.GetNumAtoms())]
    # centrar
    cx = sum(p[0] for p in p3) / len(p3); cy = sum(p[1] for p in p3) / len(p3); cz = sum(p[2] for p in p3) / len(p3)
    p3 = [(x - cx, y - cy, z - cz) for x, y, z in p3]
    cx = sum(p[0] for p in p2) / len(p2); cy = sum(p[1] for p in p2) / len(p2)
    p2 = [(x - cx, y - cy) for x, y in p2]
    return p3, p2

def build(formula, smiles):
    mol = Chem.AddHs(Chem.MolFromSmiles(smiles))
    frags = Chem.GetMolFrags(mol, asMols=False, sanitizeFrags=False)
    atoms, bonds = [], []
    # coordenadas por fragmento
    fragmols = Chem.GetMolFrags(mol, asMols=True, sanitizeFrags=True)
    placed3, placed2 = {}, {}
    kinds = [Chem.MolToSmiles(fm) for fm in fragmols]
    counts = {k: kinds.count(k) for k in kinds}
    center = next((i for i, k in enumerate(kinds) if counts[k] == 1 and len(fragmols) > 1), None)
    n = len(fragmols)
    sizes = [max(1.0, max((math.dist(a, (0, 0, 0)) for a in frag_coords(Chem.Mol(fm))[0]), default=0)) for fm in fragmols]
    others = [i for i in range(n) if i != center]
    for idx, (fm, atom_ids) in enumerate(zip(fragmols, frags)):
        p3, p2 = frag_coords(fm)
        if n == 1: off3, off2 = (0, 0, 0), (0, 0)
        elif center is not None and idx == center: off3, off2 = (0, 0, 0), (0, 0)
        elif center is not None:
            k = others.index(idx); m = len(others)
            ang = math.pi + 2 * math.pi * k / m if m > 1 else 0
            r = sizes[center] + sizes[idx] + 1.6
            off3 = (r * math.cos(ang), r * math.sin(ang) * .9, 0.0)
            r2 = (sizes[center] + sizes[idx]) * 1.0 + 2.4
            off2 = (r2 * math.cos(ang), r2 * math.sin(ang))
        else:  # liña alternada
            step = 3.0
            off3 = ((idx - (n - 1) / 2) * step, (0.9 if idx % 2 else -0.9), 0.0)
            off2 = ((idx - (n - 1) / 2) * 2.9, (0.9 if idx % 2 else -0.9))
        for local, gi in enumerate(atom_ids):
            placed3[gi] = tuple(round(a + b, 3) for a, b in zip(p3[local], off3))
            placed2[gi] = tuple(round(a + b, 3) for a, b in zip(p2[local], off2))
    for a in mol.GetAtoms():
        i = a.GetIdx()
        atoms.append({'el': a.GetSymbol(), 'q': a.GetFormalCharge(), 'p': placed3[i], 'f': placed2[i],
                      'frag': next(k for k, ids in enumerate(frags) if i in ids)})
    for b in mol.GetBonds():
        bonds.append({'a': b.GetBeginAtomIdx(), 'b': b.GetEndAtomIdx(), 'o': int(b.GetBondTypeAsDouble())})
    lewis(atoms, bonds, formula)
    return {'atoms': atoms, 'bonds': bonds}

def lewis(atoms, bonds, formula):
    """Electróns libres e pares de enlace con orixe. Orixe = índice do átomo que achegou o electrón."""
    n = len(atoms)
    bo = [0] * n
    for b in bonds: bo[b['a']] += b['o']; bo[b['b']] += b['o']
    for i, a in enumerate(atoms):
        if a['el'] in METALS and a['q'] > 0:
            a['lone'] = 0
        else:
            a['lone'] = VAL[a['el']] - a['q'] - bo[i]
        assert a['lone'] >= 0, (formula, a)
    # orixe por defecto: libres -> propio; cada par de enlace -> un de cada átomo
    lone_origin = [[i] * a['lone'] for i, a in enumerate(atoms)]
    pairs = []
    for b in bonds:
        b['pairs'] = [[b['a'], b['b']] for _ in range(b['o'])]
    def used(i):
        u = sum(1 for o in sum(lone_origin, []) if o == i)
        for b in bonds:
            for p in b['pairs']: u += p.count(i)
        return u
    budget = [a['q'] if (a['el'] in METALS and a['q'] > 0) else VAL[a['el']] for a in atoms]
    # metais: o seu "orzamento" son os electróns que ceden (q), que deben aparecer noutro átomo
    excess = [0] * n
    for i, a in enumerate(atoms):
        excess[i] = (budget[i] if not (a['el'] in METALS and a['q'] > 0) else budget[i]) - used(i)
    # 1) dentro dun fragmento: un átomo con electróns de sobra cede o seu electrón do enlace ao veciño con déficit
    changed = True
    while changed:
        changed = False
        for b in bonds:
            for (x, y) in ((b['a'], b['b']), (b['b'], b['a'])):
                if excess[x] > 0 and excess[y] < 0 and not (atoms[x]['el'] in METALS):
                    for p in b['pairs']:
                        if y in p:
                            p[p.index(y)] = x; excess[x] -= 1; excess[y] += 1; changed = True; break
    # 2) déficit restante: electróns libres do átomo con déficit proveñen dun doador (metal ou átomo con sobra)
    donors = [i for i in range(n) if excess[i] > 0]
    for i in range(n):
        while excess[i] < 0:
            d = next((d for d in donors if excess[d] > 0), None)
            assert d is not None, (formula, 'sen doador', i)
            k = lone_origin[i].index(i)
            lone_origin[i][k] = d; excess[d] -= 1; excess[i] += 1
    assert all(e == 0 for e in excess), (formula, excess)
    for i, a in enumerate(atoms): a['lo'] = lone_origin[i]

out = {}
for f, s in COMPOUNDS.items():
    out[f] = build(f, s)
    # compactar
    for a in out[f]['atoms']:
        a['p'] = [round(v, 2) for v in a['p']]; a['f'] = [round(v, 2) for v in a['f']]
with open('js/chem-data.js', 'w') as fh:
    fh.write('// Xerado por tools/molecules.py (RDKit). Non editar a man.\n')
    fh.write('// atoms: el, q (carga formal), p (3D, Å), f (2D), lone (nº electróns libres), lo (orixe de cada electrón libre)\n')
    fh.write('// bonds: a, b, o (orde), pairs (orixe dos dous electróns de cada par)\n')
    fh.write('export const structures = ' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n')
# comprobacións impresas
for f in ['HNO₃', 'KNO₃', 'Na₂SO₄', 'CaO', 'NaOH', 'SO₂', 'CaH₂', 'CO₂']:
    d = out[f]
    print(f, [(a['el'], a['q'], a['lone'], a['lo']) for a in d['atoms']], [(b['a'], b['b'], b['pairs']) for b in d['bonds']])
