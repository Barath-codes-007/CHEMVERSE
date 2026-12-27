import type { BondEdge, MoleculeData } from '../types';

/**
 * Generates a simplified graph-traversal SMILES string for display & export.
 * Explicitly documented as heuristic (does not canonicalize with full Morgan/RDKit invariants
 * or encode CIP R/S stereodescriptors).
 */
export function generateHeuristicSMILES(molecule: MoleculeData): string {
  if (molecule.smiles) return molecule.smiles;
  if (molecule.atoms.length === 0) return '';

  // Exclude explicit hydrogens for clean skeletal SMILES unless molecule is only H / H2
  const nonH = molecule.atoms.filter((a) => a.element !== 'H');
  const activeAtoms = nonH.length > 0 ? nonH : molecule.atoms;
  const activeSet = new Set(activeAtoms.map((a) => a.id));
  const atomMap = new Map(activeAtoms.map((a) => [a.id, a]));

  const adj = new Map<string, Array<{ to: string; bond: BondEdge }>>();
  for (const a of activeAtoms) adj.set(a.id, []);
  for (const b of molecule.bonds) {
    if (activeSet.has(b.from) && activeSet.has(b.to)) {
      adj.get(b.from)!.push({ to: b.to, bond: b });
      adj.get(b.to)!.push({ to: b.from, bond: b });
    }
  }

  const visited = new Set<string>();
  const ringLabels = new Map<string, number[]>();
  const bondUsedAsRing = new Set<string>();
  let nextRing = 1;

  const bondSymbol = (order: number) => {
    if (order === 2) return '=';
    if (order === 3) return '#';
    return '';
  };

  // First pass: detect back-edges for ring closures
  const dfsRing = (id: string, parent: string | null) => {
    visited.add(id);
    for (const edge of adj.get(id) ?? []) {
      if (edge.to === parent) continue;
      if (visited.has(edge.to)) {
        if (!bondUsedAsRing.has(edge.bond.id)) {
          bondUsedAsRing.add(edge.bond.id);
          const rn = nextRing++;
          ringLabels.set(id, [...(ringLabels.get(id) ?? []), rn]);
          ringLabels.set(edge.to, [...(ringLabels.get(edge.to) ?? []), rn]);
        }
      } else {
        dfsRing(edge.to, id);
      }
    }
  };

  dfsRing(activeAtoms[0].id, null);

  // Second pass: emit SMILES
  const emitted = new Set<string>();
  const build = (id: string, incomingOrder: number | null): string => {
    emitted.add(id);
    const atom = atomMap.get(id)!;
    const isAromatic = (adj.get(id) ?? []).some((e) => e.bond.order === 1.5);
    const sym = isAromatic ? atom.element.toLowerCase() : atom.element;
    const fc = atom.formalCharge ?? 0;
    const formattedAtom =
      fc !== 0 ? `[${sym}${fc > 0 ? `+${fc > 1 ? fc : ''}` : `-${Math.abs(fc) > 1 ? Math.abs(fc) : ''}`}]` : sym;
    const rings = (ringLabels.get(id) ?? []).join('');
    const prefix = incomingOrder !== null && incomingOrder !== 1.5 ? bondSymbol(incomingOrder) : '';

    const children = (adj.get(id) ?? []).filter(
      (e) => !emitted.has(e.to) && !bondUsedAsRing.has(e.bond.id)
    );

    let out = `${prefix}${formattedAtom}${rings}`;
    for (let i = 0; i < children.length; i++) {
      const child = children[i];
      if (emitted.has(child.to)) continue;
      const sub = build(child.to, child.bond.order);
      if (i < children.length - 1) {
        out += `(${sub})`;
      } else {
        out += sub;
      }
    }
    return out;
  };

  const parts: string[] = [];
  for (const a of activeAtoms) {
    if (!emitted.has(a.id)) {
      parts.push(build(a.id, null));
    }
  }
  return parts.join('.');
}

/**
 * Detects common organic functional groups directly from molecular graph topology.
 */
export function detectFunctionalGroups(molecule: MoleculeData): string[] {
  const groups = new Set<string>();
  const atomMap = new Map(molecule.atoms.map((a) => [a.id, a]));
  const adj = new Map<string, Array<{ to: string; order: number }>>();
  for (const a of molecule.atoms) adj.set(a.id, []);
  for (const b of molecule.bonds) {
    adj.get(b.from)?.push({ to: b.to, order: b.order });
    adj.get(b.to)?.push({ to: b.from, order: b.order });
  }

  for (const atom of molecule.atoms) {
    const nbrs = (adj.get(atom.id) ?? []).map((e) => ({
      atom: atomMap.get(e.to)!,
      order: e.order,
    }));

    if (atom.element === 'C') {
      const doubleO = nbrs.some((n) => n.atom.element === 'O' && n.order === 2);
      const singleO = nbrs.filter((n) => n.atom.element === 'O' && n.order === 1);
      const singleN = nbrs.filter((n) => n.atom.element === 'N' && n.order === 1);
      const hasH = nbrs.some((n) => n.atom.element === 'H');
      const hasC = nbrs.filter((n) => n.atom.element === 'C').length;

      if (nbrs.some((n) => n.order === 1.5)) groups.add('Aromatic ring');
      if (nbrs.some((n) => n.atom.element === 'C' && n.order === 2)) groups.add('Alkene (C=C)');
      if (nbrs.some((n) => n.atom.element === 'C' && n.order === 3)) groups.add('Alkyne (C≡C)');
      if (nbrs.some((n) => n.atom.element === 'N' && n.order === 3)) groups.add('Nitrile (-C≡N)');
      if (nbrs.some((n) => ['F', 'Cl', 'Br', 'I'].includes(n.atom.element))) groups.add('Halide (-X)');

      if (doubleO) {
        if (singleO.some((o) => (adj.get(o.atom.id) ?? []).some((e) => atomMap.get(e.to)?.element === 'H'))) {
          groups.add('Carboxylic acid (-COOH)');
        } else if (singleO.some((o) => (adj.get(o.atom.id) ?? []).some((e) => atomMap.get(e.to)?.element === 'C' && e.to !== atom.id))) {
          groups.add('Ester (-COO-)');
        } else if (singleN.length > 0) {
          groups.add('Amide (-CON-)');
        } else if (hasH && hasC <= 1) {
          groups.add('Aldehyde (-CHO)');
        } else if (hasC >= 2) {
          groups.add('Ketone (>C=O)');
        } else {
          groups.add('Carbonyl (=O)');
        }
      }
    }

    if (atom.element === 'O') {
      const cNbrs = nbrs.filter((n) => n.atom.element === 'C' && n.order === 1);
      const hNbrs = nbrs.filter((n) => n.atom.element === 'H');
      if (cNbrs.length === 1 && hNbrs.length === 1) {
        const cHasDoubleO = (adj.get(cNbrs[0].atom.id) ?? []).some(
          (e) => atomMap.get(e.to)?.element === 'O' && e.order === 2
        );
        if (!cHasDoubleO) groups.add('Hydroxyl / Alcohol (-OH)');
      } else if (cNbrs.length === 2) {
        const cHasDoubleO = cNbrs.some((c) =>
          (adj.get(c.atom.id) ?? []).some((e) => atomMap.get(e.to)?.element === 'O' && e.order === 2)
        );
        if (!cHasDoubleO) groups.add('Ether (-O-)');
      }
    }

    if (atom.element === 'N') {
      const hasDoubleO = nbrs.filter((n) => n.atom.element === 'O' && n.order >= 1.5).length >= 1;
      if (hasDoubleO) groups.add('Nitro (-NO₂)');
      else if (nbrs.some((n) => n.atom.element === 'C' && n.order === 1)) {
        const attachedToCarbonyl = nbrs.some(
          (n) =>
            n.atom.element === 'C' &&
            (adj.get(n.atom.id) ?? []).some((e) => atomMap.get(e.to)?.element === 'O' && e.order === 2)
        );
        if (!attachedToCarbonyl) groups.add('Amine (-NH₂/-NR₂)');
      }
    }
  }

  return Array.from(groups);
}
