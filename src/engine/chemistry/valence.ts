import type { MoleculeData } from '../types';

/**
 * Typical neutral covalent valences (plus hypervalent expanded octets for period 3+ nonmetals).
 * Transition metals & ionic species use broader coordination rules and emit informational notes.
 */
const NEUTRAL_VALENCES: Record<string, number[]> = {
  H: [1],
  B: [3],
  C: [4],
  N: [3],
  O: [2],
  F: [1],
  Si: [4],
  P: [3, 5],
  S: [2, 4, 6],
  Cl: [1, 3, 5, 7],
  Br: [1, 3, 5],
  I: [1, 3, 5, 7],
  Se: [2, 4, 6],
  Xe: [0, 2, 4, 6],
  Na: [0, 1],
  K: [0, 1],
  Li: [0, 1],
  Mg: [0, 2],
  Ca: [0, 2],
  Al: [3],
};

const TRANSITION_OR_HEAVY = new Set([
  'Fe', 'Cu', 'Zn', 'Co', 'Ni', 'Pt', 'Pd', 'Ag', 'Au', 'Cr', 'Mn', 'Ti', 'V', 'Mo', 'W', 'Hg', 'Pb', 'Sn',
]);

export interface AtomValidation {
  atomId: string;
  element: string;
  bondOrderSum: number;
  formalCharge: number;
  expectedValences: number[] | null;
  status: 'valid' | 'radical_or_ion' | 'invalid';
  message: string;
}

export interface MoleculeValidationReport {
  isValid: boolean;
  atomReports: AtomValidation[];
  totalCharge: number;
  errors: string[];
  warnings: string[];
  formulaHill: string;
}

export function validateMolecule(molecule: MoleculeData): MoleculeValidationReport {
  const atomById = new Map(molecule.atoms.map((a) => [a.id, a]));
  const coordinatedToMetal = new Set<string>();
  const bondSums = new Map<string, number>();
  for (const a of molecule.atoms) {
    bondSums.set(a.id, 0);
  }
  for (const b of molecule.bonds) {
    bondSums.set(b.from, (bondSums.get(b.from) ?? 0) + b.order);
    bondSums.set(b.to, (bondSums.get(b.to) ?? 0) + b.order);
    const a1 = atomById.get(b.from);
    const a2 = atomById.get(b.to);
    if (a1 && TRANSITION_OR_HEAVY.has(a1.element)) coordinatedToMetal.add(b.to);
    if (a2 && TRANSITION_OR_HEAVY.has(a2.element)) coordinatedToMetal.add(b.from);
  }

  const counts: Record<string, number> = {};
  const atomReports: AtomValidation[] = [];
  const errors: string[] = [];
  const warnings: string[] = [];

  for (const atom of molecule.atoms) {
    counts[atom.element] = (counts[atom.element] ?? 0) + 1;
    const sum = bondSums.get(atom.id) ?? 0;
    const fc = atom.formalCharge ?? 0;

    if (TRANSITION_OR_HEAVY.has(atom.element)) {
      atomReports.push({
        atomId: atom.id,
        element: atom.element,
        bondOrderSum: sum,
        formalCharge: fc,
        expectedValences: null,
        status: 'valid',
        message: `${atom.element}: coordination/metal center (${sum} bond order sum)`,
      });
      continue;
    }

    const baseValences = NEUTRAL_VALENCES[atom.element];
    if (!baseValences) {
      atomReports.push({
        atomId: atom.id,
        element: atom.element,
        bondOrderSum: sum,
        formalCharge: fc,
        expectedValences: null,
        status: 'radical_or_ion',
        message: `${atom.element}: non-standard valence element — manual verification advised`,
      });
      warnings.push(`${atom.element} (${atom.id}) uses general valence check.`);
      continue;
    }

    // Approximate formal-charge-adjusted valence check
    const adjustedMatches = baseValences.some((v) => Math.abs(sum - v - (atom.element === 'N' || atom.element === 'P' || atom.element === 'O' || atom.element === 'S' || atom.element === 'C' ? fc * (atom.element === 'O' ? 1 : -1) : 0)) < 0.01);
    const exactNeutral = baseValences.some((v) => Math.abs(sum - v) < 0.01);

    // Dative/coordinate bond tolerance (e.g., NH3 or H2O ligand coordinated to Pt/Fe/Cu)
    const dativeBonus = coordinatedToMetal.has(atom.id) && (atom.element === 'N' || atom.element === 'O' || atom.element === 'P' || atom.element === 'S') ? 1 : 0;
    const maxAllowed = Math.max(...baseValences) + (fc !== 0 ? 1 : 0) + dativeBonus;

    if (sum > maxAllowed + 0.01) {
      const msg = `${atom.element} (${atom.id}) exceeds max normal valence (bond sum ${sum}, max ${Math.max(...baseValences)}).`;
      errors.push(msg);
      atomReports.push({
        atomId: atom.id,
        element: atom.element,
        bondOrderSum: sum,
        formalCharge: fc,
        expectedValences: baseValences,
        status: 'invalid',
        message: msg,
      });
    } else if (exactNeutral || (fc !== 0 && adjustedMatches)) {
      atomReports.push({
        atomId: atom.id,
        element: atom.element,
        bondOrderSum: sum,
        formalCharge: fc,
        expectedValences: baseValences,
        status: 'valid',
        message: `${atom.element}: satisfied valence (${sum})`,
      });
    } else if (sum === 0 && molecule.atoms.length === 1) {
      atomReports.push({
        atomId: atom.id,
        element: atom.element,
        bondOrderSum: sum,
        formalCharge: fc,
        expectedValences: baseValences,
        status: 'valid',
        message: `${atom.element}: isolated atom`,
      });
    } else {
      const msg = `${atom.element} (${atom.id}) has unsaturated/unusual valence (bond sum ${sum}; typical: ${baseValences.join(', ')}). May be a radical, ion, or incomplete structure.`;
      warnings.push(msg);
      atomReports.push({
        atomId: atom.id,
        element: atom.element,
        bondOrderSum: sum,
        formalCharge: fc,
        expectedValences: baseValences,
        status: 'radical_or_ion',
        message: msg,
      });
    }
  }

  // Hill formula
  const keys = Object.keys(counts);
  keys.sort((a, b) => {
    if (a === 'C' && b !== 'C') return -1;
    if (b === 'C' && a !== 'C') return 1;
    if (a === 'H' && b !== 'H' && 'C' in counts) return -1;
    if (b === 'H' && a !== 'H' && 'C' in counts) return 1;
    return a.localeCompare(b);
  });
  const formulaHill = keys.map((k) => (counts[k] === 1 ? k : `${k}${counts[k]}`)).join('');

  const totalCharge = molecule.atoms.reduce((acc, a) => acc + (a.formalCharge ?? 0), 0);

  return {
    isValid: errors.length === 0,
    atomReports,
    totalCharge,
    errors,
    warnings,
    formulaHill,
  };
}
