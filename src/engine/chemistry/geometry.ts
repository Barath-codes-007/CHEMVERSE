import type { AtomNode, BondEdge, MoleculeData } from '../types';

const TARGET_COVALENT_RADIUS: Record<string, number> = {
  H: 0.31,
  C: 0.76,
  N: 0.71,
  O: 0.66,
  F: 0.57,
  P: 1.07,
  S: 1.05,
  Cl: 1.02,
  Br: 1.2,
  I: 1.39,
  Si: 1.11,
  B: 0.84,
};

export function idealBondLength(elA: string, elB: string, order: number): number {
  const rA = TARGET_COVALENT_RADIUS[elA] ?? 0.9;
  const rB = TARGET_COVALENT_RADIUS[elB] ?? 0.9;
  let base = rA + rB;
  if (order === 1.5) base *= 0.91;
  else if (order === 2) base *= 0.86;
  else if (order === 3) base *= 0.79;
  return base;
}

export function distance3D(a: [number, number, number], b: [number, number, number]): number {
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
}

export function bondAngleDeg(
  a: [number, number, number],
  vertex: [number, number, number],
  b: [number, number, number]
): number {
  const v1 = [a[0] - vertex[0], a[1] - vertex[1], a[2] - vertex[2]];
  const v2 = [b[0] - vertex[0], b[1] - vertex[1], b[2] - vertex[2]];
  const m1 = Math.hypot(v1[0], v1[1], v1[2]);
  const m2 = Math.hypot(v2[0], v2[1], v2[2]);
  if (m1 < 1e-6 || m2 < 1e-6) return 0;
  const dot = (v1[0] * v2[0] + v1[1] * v2[1] + v1[2] * v2[2]) / (m1 * m2);
  const clamped = Math.max(-1, Math.min(1, dot));
  return (Math.acos(clamped) * 180) / Math.PI;
}

export interface GeometryMeasurements {
  bondLengths: Array<{ bondId: string; label: string; order: number; lengthAngstrom: number }>;
  bondAngles: Array<{ label: string; angleDeg: number }>;
  centerOfMass: [number, number, number];
}

export function measureMoleculeGeometry(molecule: MoleculeData): GeometryMeasurements {
  const map = new Map(molecule.atoms.map((a) => [a.id, a]));
  const bondLengths = molecule.bonds
    .map((b) => {
      const a1 = map.get(b.from);
      const a2 = map.get(b.to);
      if (!a1 || !a2) return null;
      return {
        bondId: b.id,
        label: `${a1.element}(${a1.id})-${a2.element}(${a2.id})`,
        order: b.order,
        lengthAngstrom: distance3D(a1.position, a2.position),
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const adj = new Map<string, string[]>();
  for (const a of molecule.atoms) adj.set(a.id, []);
  for (const b of molecule.bonds) {
    adj.get(b.from)?.push(b.to);
    adj.get(b.to)?.push(b.from);
  }

  const bondAngles: Array<{ label: string; angleDeg: number }> = [];
  for (const v of molecule.atoms) {
    const nbrs = adj.get(v.id) ?? [];
    for (let i = 0; i < nbrs.length; i++) {
      for (let j = i + 1; j < nbrs.length; j++) {
        const a = map.get(nbrs[i]);
        const b = map.get(nbrs[j]);
        if (!a || !b) continue;
        bondAngles.push({
          label: `${a.element}-${v.element}(${v.id})-${b.element}`,
          angleDeg: bondAngleDeg(a.position, v.position, b.position),
        });
      }
    }
  }

  let cx = 0, cy = 0, cz = 0;
  for (const a of molecule.atoms) {
    cx += a.position[0];
    cy += a.position[1];
    cz += a.position[2];
  }
  const n = Math.max(1, molecule.atoms.length);
  return {
    bondLengths,
    bondAngles: bondAngles.slice(0, 24),
    centerOfMass: [cx / n, cy / n, cz / n],
  };
}

/**
 * Heuristic spring-bond + VSEPR-like 1-3 angular repulsion + nonbonded steric relaxation.
 * Explicitly NOT MMFF94, AMBER, or DFT — intended for interactive molecular layout cleaning.
 */
export function relaxMoleculeGeometry(molecule: MoleculeData, iterations = 120): MoleculeData {
  const atoms: AtomNode[] = molecule.atoms.map((a) => ({
    ...a,
    position: [...a.position] as [number, number, number],
  }));
  const n = atoms.length;
  if (n <= 1) return { ...molecule, atoms };

  const idxMap = new Map(atoms.map((a, i) => [a.id, i]));
  const adj: number[][] = Array.from({ length: n }, () => []);
  const bondPairs: Array<{ i: number; j: number; rest: number }> = [];
  const bondedSet = new Set<string>();

  for (const b of molecule.bonds) {
    const i = idxMap.get(b.from);
    const j = idxMap.get(b.to);
    if (i === undefined || j === undefined) continue;
    adj[i].push(j);
    adj[j].push(i);
    bondPairs.push({ i, j, rest: idealBondLength(atoms[i].element, atoms[j].element, b.order) });
    bondedSet.add(i < j ? `${i}-${j}` : `${j}-${i}`);
  }

  const forces: Array<[number, number, number]> = Array.from({ length: n }, () => [0, 0, 0]);
  const dt = 0.045;

  for (let step = 0; step < iterations; step++) {
    for (let i = 0; i < n; i++) {
      forces[i][0] = 0;
      forces[i][1] = 0;
      forces[i][2] = 0;
    }

    // 1. Bond springs
    for (const bp of bondPairs) {
      const a = atoms[bp.i].position;
      const b = atoms[bp.j].position;
      const dx = b[0] - a[0];
      const dy = b[1] - a[1];
      const dz = b[2] - a[2];
      const d = Math.hypot(dx, dy, dz) || 1e-4;
      const k = 14.0;
      const f = k * (d - bp.rest);
      const fx = (f * dx) / d;
      const fy = (f * dy) / d;
      const fz = (f * dz) / d;
      forces[bp.i][0] += fx;
      forces[bp.i][1] += fy;
      forces[bp.i][2] += fz;
      forces[bp.j][0] -= fx;
      forces[bp.j][1] -= fy;
      forces[bp.j][2] -= fz;
    }

    // 2. Non-bonded & 1-3 VSEPR repulsion
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const key = `${i}-${j}`;
        if (bondedSet.has(key)) continue;
        const a = atoms[i].position;
        const b = atoms[j].position;
        const dx = b[0] - a[0];
        const dy = b[1] - a[1];
        const dz = b[2] - a[2];
        const d2 = dx * dx + dy * dy + dz * dz + 0.04;
        const d = Math.sqrt(d2);
        const f = 2.8 / d2;
        const fx = (f * dx) / d;
        const fy = (f * dy) / d;
        const fz = (f * dz) / d;
        forces[i][0] -= fx;
        forces[i][1] -= fy;
        forces[i][2] -= fz;
        forces[j][0] += fx;
        forces[j][1] += fy;
        forces[j][2] += fz;
      }
    }

    // Apply clamped displacement
    for (let i = 0; i < n; i++) {
      const mx = Math.max(-0.25, Math.min(0.25, forces[i][0] * dt));
      const my = Math.max(-0.25, Math.min(0.25, forces[i][1] * dt));
      const mz = Math.max(-0.25, Math.min(0.25, forces[i][2] * dt));
      atoms[i].position[0] += mx;
      atoms[i].position[1] += my;
      atoms[i].position[2] += mz;
    }
  }

  // Re-center at origin
  let cx = 0, cy = 0, cz = 0;
  for (const a of atoms) {
    cx += a.position[0];
    cy += a.position[1];
    cz += a.position[2];
  }
  cx /= n;
  cy /= n;
  cz /= n;
  for (const a of atoms) {
    a.position[0] -= cx;
    a.position[1] -= cy;
    a.position[2] -= cz;
  }

  return { ...molecule, atoms };
}

export function findBondBetween(bonds: BondEdge[], idA: string, idB: string): BondEdge | undefined {
  return bonds.find(
    (b) => (b.from === idA && b.to === idB) || (b.from === idB && b.to === idA)
  );
}
