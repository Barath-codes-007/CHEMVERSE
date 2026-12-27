import type { AtomNode, BondEdge, BondOrder, MoleculeData } from '../types';

/**
 * Exports a molecule to standard XYZ coordinate format.
 */
export function exportToXYZ(molecule: MoleculeData): string {
  const lines: string[] = [
    String(molecule.atoms.length),
    `${molecule.name} (${molecule.formula}) — exported by CHEMVERSE`,
  ];
  for (const a of molecule.atoms) {
    lines.push(
      `${a.element.padEnd(3)} ${a.position[0].toFixed(5).padStart(10)} ${a.position[1].toFixed(5).padStart(10)} ${a.position[2].toFixed(5).padStart(10)}`
    );
  }
  return lines.join('\n');
}

/**
 * Imports a molecule from XYZ text and infers single bonds via covalent distance heuristic.
 */
export function importFromXYZ(text: string, name = 'Imported XYZ'): MoleculeData {
  const lines = text.trim().split(/\r?\n/);
  if (lines.length < 3) throw new Error('Invalid XYZ format: fewer than 3 lines.');
  const count = parseInt(lines[0].trim(), 10);
  if (!Number.isFinite(count) || count <= 0) throw new Error('Invalid atom count on line 1.');

  const atoms: AtomNode[] = [];
  for (let i = 0; i < count; i++) {
    const parts = (lines[i + 2] ?? '').trim().split(/\s+/);
    if (parts.length < 4) throw new Error(`Invalid coordinate line ${i + 3}`);
    const x = Number(parts[1]);
    const y = Number(parts[2]);
    const z = Number(parts[3]);
    if (![x, y, z].every(Number.isFinite)) throw new Error(`Non-numeric coordinates on line ${i + 3}`);
    atoms.push({
      id: `a${i + 1}`,
      element: parts[0],
      position: [x, y, z],
    });
  }

  const bonds: BondEdge[] = [];
  let bIdx = 1;
  for (let i = 0; i < atoms.length; i++) {
    for (let j = i + 1; j < atoms.length; j++) {
      const dx = atoms[i].position[0] - atoms[j].position[0];
      const dy = atoms[i].position[1] - atoms[j].position[1];
      const dz = atoms[i].position[2] - atoms[j].position[2];
      const dist = Math.hypot(dx, dy, dz);
      const isH = atoms[i].element === 'H' || atoms[j].element === 'H';
      const maxBond = isH ? 1.28 : 1.92;
      if (dist > 0.35 && dist <= maxBond) {
        bonds.push({ id: `b${bIdx++}`, from: atoms[i].id, to: atoms[j].id, order: 1 });
      }
    }
  }

  const counts: Record<string, number> = {};
  for (const a of atoms) counts[a.element] = (counts[a.element] ?? 0) + 1;
  const formula = Object.entries(counts)
    .map(([el, n]) => (n === 1 ? el : `${el}${n}`))
    .join('');

  return {
    id: `xyz-${Date.now()}`,
    name,
    formula,
    atoms,
    bonds,
    charge: 0,
    source: 'heuristic_model',
    description: 'Imported from XYZ coordinates (bonds inferred by distance cutoff).',
  };
}

/**
 * Exports a molecule to MDL MOL V2000 format.
 */
export function exportToMolV2000(molecule: MoleculeData): string {
  const indexMap = new Map(molecule.atoms.map((a, i) => [a.id, i + 1]));
  const lines: string[] = [
    molecule.name.slice(0, 78),
    '  CHEMVERSE          3D',
    molecule.formula,
    `${String(molecule.atoms.length).padStart(3)}${String(molecule.bonds.length).padStart(3)}  0  0  0  0  0  0  0  0999 V2000`,
  ];

  for (const a of molecule.atoms) {
    const chg = a.formalCharge ?? 0;
    const chgCode = chg === 3 ? 1 : chg === 2 ? 2 : chg === 1 ? 3 : chg === -1 ? 5 : chg === -2 ? 6 : chg === -3 ? 7 : 0;
    lines.push(
      `${a.position[0].toFixed(4).padStart(10)}${a.position[1].toFixed(4).padStart(10)}${a.position[2].toFixed(4).padStart(10)} ${a.element.padEnd(3)} 0${String(chgCode).padStart(3)}  0  0  0  0  0  0  0  0  0  0`
    );
  }

  for (const b of molecule.bonds) {
    const i1 = indexMap.get(b.from);
    const i2 = indexMap.get(b.to);
    if (!i1 || !i2) continue;
    const orderCode = b.order === 1.5 ? 4 : Math.round(b.order);
    lines.push(`${String(i1).padStart(3)}${String(i2).padStart(3)}${String(orderCode).padStart(3)}  0  0  0  0`);
  }

  lines.push('M  END');
  return lines.join('\n');
}

/**
 * Imports a molecule from MDL MOL V2000 format.
 */
export function importFromMolV2000(text: string): MoleculeData {
  const lines = text.split(/\r?\n/);
  if (lines.length < 4) throw new Error('Invalid MOL V2000 file.');
  const name = lines[0].trim() || 'Imported MOL';
  const countsLine = lines[3];
  const nAtoms = parseInt(countsLine.slice(0, 3).trim(), 10);
  const nBonds = parseInt(countsLine.slice(3, 6).trim(), 10);
  if (!Number.isFinite(nAtoms) || !Number.isFinite(nBonds)) {
    throw new Error('Could not parse atom/bond counts from MOL V2000 header.');
  }

  const atoms: AtomNode[] = [];
  for (let i = 0; i < nAtoms; i++) {
    const line = lines[4 + i];
    const x = parseFloat(line.slice(0, 10));
    const y = parseFloat(line.slice(10, 20));
    const z = parseFloat(line.slice(20, 30));
    const el = line.slice(31, 34).trim();
    atoms.push({ id: `m${i + 1}`, element: el, position: [x, y, z] });
  }

  const bonds: BondEdge[] = [];
  for (let j = 0; j < nBonds; j++) {
    const line = lines[4 + nAtoms + j];
    const a1 = parseInt(line.slice(0, 3).trim(), 10);
    const a2 = parseInt(line.slice(3, 6).trim(), 10);
    const type = parseInt(line.slice(6, 9).trim(), 10);
    const order: BondOrder = type === 4 ? 1.5 : type === 2 ? 2 : type === 3 ? 3 : 1;
    bonds.push({ id: `mb${j + 1}`, from: `m${a1}`, to: `m${a2}`, order });
  }

  const counts: Record<string, number> = {};
  for (const a of atoms) counts[a.element] = (counts[a.element] ?? 0) + 1;
  const formula = Object.entries(counts)
    .map(([el, n]) => (n === 1 ? el : `${el}${n}`))
    .join('');

  return {
    id: `mol-${Date.now()}`,
    name,
    formula,
    atoms,
    bonds,
    charge: 0,
    source: 'verified_local',
    description: 'Imported from MDL MOL V2000 file.',
  };
}
