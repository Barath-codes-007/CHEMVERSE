import { describe, expect, it } from 'vitest';
import { ELEMENTS, getAtomicMass } from '../src/data/elements';
import { MOLECULE_TEMPLATES } from '../src/data/moleculeTemplates';
import { computeMolarMass, parseChemicalFormula } from '../src/engine/chemistry/formulaParser';
import { balanceEquation } from '../src/engine/chemistry/balancer';
import { calculateStoichiometry } from '../src/engine/chemistry/stoichiometry';
import { validateMolecule } from '../src/engine/chemistry/valence';
import { detectFunctionalGroups, generateHeuristicSMILES } from '../src/engine/chemistry/smiles';
import { exportToMolV2000, exportToXYZ, importFromMolV2000, importFromXYZ } from '../src/engine/chemistry/moleculeIO';

describe('Periodic Table Database', () => {
  it('contains all 118 unique IUPAC elements ordered Z=1..118', () => {
    expect(ELEMENTS.length).toBe(118);
    const zs = ELEMENTS.map((e) => e.z);
    expect(zs[0]).toBe(1);
    expect(zs[117]).toBe(118);
    expect(new Set(ELEMENTS.map((e) => e.symbol)).size).toBe(118);
  });

  it('has accurate reference atomic masses and shells', () => {
    expect(getAtomicMass('C')).toBeCloseTo(12.011, 3);
    expect(getAtomicMass('O')).toBeCloseTo(15.999, 3);
    expect(getAtomicMass('Au')).toBeCloseTo(196.97, 2);
    expect(ELEMENTS[5].shells.reduce((a, b) => a + b, 0)).toBe(6);
    expect(ELEMENTS[25].shells.reduce((a, b) => a + b, 0)).toBe(26);
  });
});

describe('Chemical Formula Parser', () => {
  it('parses parentheses, nested brackets, hydrates, and ionic charges', () => {
    expect(parseChemicalFormula('Ca(OH)2').counts).toEqual({ Ca: 1, O: 2, H: 2 });
    expect(parseChemicalFormula('K3[Fe(CN)6]').counts).toEqual({ K: 3, Fe: 1, C: 6, N: 6 });
    expect(parseChemicalFormula('CuSO4·5H2O').counts).toEqual({ Cu: 1, S: 1, O: 9, H: 10 });
    expect(parseChemicalFormula('SO4^2-').charge).toBe(-2);
    expect(parseChemicalFormula('NH4+').charge).toBe(1);
    expect(parseChemicalFormula('Fe3+').charge).toBe(3);
  });

  it('computes accurate molar masses', () => {
    const h2o = computeMolarMass(parseChemicalFormula('H2O').counts, getAtomicMass);
    expect(h2o).toBeCloseTo(18.015, 3);
    const nacl = computeMolarMass(parseChemicalFormula('NaCl').counts, getAtomicMass);
    expect(nacl).toBeCloseTo(58.44, 2);
  });

  it('rejects malformed formulas and unknown elements', () => {
    expect(() => parseChemicalFormula('Qx2')).toThrow();
    expect(() => parseChemicalFormula('Ca(OH2')).toThrow();
    expect(() => parseChemicalFormula('')).toThrow();
  });
});

describe('Exact BigInt Equation Balancer', () => {
  it('balances classic combustion, oxidation, and complex redox equations', () => {
    const r1 = balanceEquation('Fe + O2 -> Fe2O3');
    expect(r1.ok).toBe(true);
    expect(r1.reactants.map((x) => x.coefficient)).toEqual([4, 3]);
    expect(r1.products.map((x) => x.coefficient)).toEqual([2]);

    const r2 = balanceEquation('C6H12O6 + O2 -> CO2 + H2O');
    expect(r2.ok).toBe(true);
    expect(r2.reactants.map((x) => x.coefficient)).toEqual([1, 6]);
    expect(r2.products.map((x) => x.coefficient)).toEqual([6, 6]);

    const r3 = balanceEquation('KMnO4 + HCl -> KCl + MnCl2 + H2O + Cl2');
    expect(r3.ok).toBe(true);
    expect(r3.reactants.map((x) => x.coefficient)).toEqual([2, 16]);
    expect(r3.products.map((x) => x.coefficient)).toEqual([2, 2, 8, 5]);
    expect(r3.elementChecks.every((c) => c.conserved)).toBe(true);
  });

  it('balances ionic equations conserving net electric charge', () => {
    const r = balanceEquation('Fe3+ + Cu -> Fe2+ + Cu2+');
    expect(r.ok).toBe(true);
    expect(r.chargeCheck.conserved).toBe(true);
    expect(r.reactants.map((x) => x.coefficient)).toEqual([2, 1]);
    expect(r.products.map((x) => x.coefficient)).toEqual([2, 1]);
  });

  it('rejects impossible equations honestly', () => {
    expect(balanceEquation('H2 + O2 -> NaCl').ok).toBe(false);
    expect(balanceEquation('Fe + O2').ok).toBe(false);
  });
});

describe('Stoichiometry & Limiting Reagent', () => {
  it('identifies limiting reagent and conserves total mass', () => {
    const bal = balanceEquation('2 H2 + O2 -> 2 H2O');
    const rep = calculateStoichiometry(bal, { H2: 4.032, O2: 64 }, getAtomicMass);
    expect(rep.ok).toBe(true);
    expect(rep.limitingReagent).toBe('H2');
    expect(rep.products[0].finalMassG).toBeCloseTo(36.03, 1);
    expect(Math.abs(rep.massConservedDeltaG)).toBeLessThan(1e-6);
  });
});

describe('Valence, Functional Groups, SMILES & IO', () => {
  it('validates every bundled molecular template', () => {
    for (const mol of MOLECULE_TEMPLATES) {
      const rep = validateMolecule(mol);
      expect(rep.isValid, `${mol.name} failed valence check: ${rep.errors.join('; ')}`).toBe(true);
    }
  });

  it('flags impossible hypervalent carbon (5 bonds)', () => {
    const bad = {
      id: 'bad',
      name: 'Texas Carbon',
      formula: 'CH5',
      charge: 0,
      source: 'heuristic_model' as const,
      atoms: [
        { id: 'c1', element: 'C', position: [0, 0, 0] as [number, number, number] },
        { id: 'h1', element: 'H', position: [1, 0, 0] as [number, number, number] },
        { id: 'h2', element: 'H', position: [-1, 0, 0] as [number, number, number] },
        { id: 'h3', element: 'H', position: [0, 1, 0] as [number, number, number] },
        { id: 'h4', element: 'H', position: [0, -1, 0] as [number, number, number] },
        { id: 'h5', element: 'H', position: [0, 0, 1] as [number, number, number] },
      ],
      bonds: [1, 2, 3, 4, 5].map((n) => ({ id: `b${n}`, from: 'c1', to: `h${n}`, order: 1 as const })),
    };
    const rep = validateMolecule(bad);
    expect(rep.isValid).toBe(false);
    expect(rep.errors.length).toBe(1);
  });

  it('detects functional groups and round-trips XYZ/MOL V2000', () => {
    const acid = MOLECULE_TEMPLATES.find((m) => m.id === 'acetic-acid')!;
    expect(detectFunctionalGroups(acid)).toContain('Carboxylic acid (-COOH)');
    expect(generateHeuristicSMILES({ ...acid, smiles: undefined })).toContain('C');

    const xyz = exportToXYZ(acid);
    const parsedXyz = importFromXYZ(xyz);
    expect(parsedXyz.atoms.length).toBe(acid.atoms.length);

    const molTxt = exportToMolV2000(acid);
    const parsedMol = importFromMolV2000(molTxt);
    expect(parsedMol.atoms.length).toBe(acid.atoms.length);
    expect(parsedMol.bonds.length).toBe(acid.bonds.length);
  });
});
