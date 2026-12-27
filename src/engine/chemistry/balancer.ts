import { parseChemicalFormula, type ParsedSpecies } from './formulaParser';

/**
 * Exact BigInt rational arithmetic for zero-error Gaussian elimination.
 */
interface Frac {
  n: bigint;
  d: bigint; // always > 0
}

function gcdBig(a: bigint, b: bigint): bigint {
  let x = a < 0n ? -a : a;
  let y = b < 0n ? -b : b;
  while (y !== 0n) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x === 0n ? 1n : x;
}

function lcmBig(a: bigint, b: bigint): bigint {
  return (a / gcdBig(a, b)) * b;
}

function frac(n: bigint, d = 1n): Frac {
  if (d === 0n) throw new Error('Division by zero in rational solver');
  if (n === 0n) return { n: 0n, d: 1n };
  const sign = d < 0n ? -1n : 1n;
  const nn = n * sign;
  const dd = d * sign;
  const g = gcdBig(nn, dd);
  return { n: nn / g, d: dd / g };
}

const fAdd = (a: Frac, b: Frac): Frac => frac(a.n * b.d + b.n * a.d, a.d * b.d);
const fSub = (a: Frac, b: Frac): Frac => frac(a.n * b.d - b.n * a.d, a.d * b.d);
const fMul = (a: Frac, b: Frac): Frac => frac(a.n * b.n, a.d * b.d);
const fDiv = (a: Frac, b: Frac): Frac => frac(a.n * b.d, a.d * b.n);

export interface BalancedSpecies {
  species: ParsedSpecies;
  coefficient: number;
}

export interface BalanceResult {
  ok: boolean;
  error?: string;
  reactants: BalancedSpecies[];
  products: BalancedSpecies[];
  formattedEquation: string;
  elementChecks: Array<{ element: string; lhs: number; rhs: number; conserved: boolean }>;
  chargeCheck: { lhs: number; rhs: number; conserved: boolean };
  hasMultipleNullspace: boolean;
}

function stripLeadingCoefficient(s: string): string {
  return s.trim().replace(/^\d+\s+/, '').trim();
}

/**
 * Splits a reaction string such as "Fe + O2 -> Fe2O3" or "A + B = C + D"
 */
export function splitReactionEquation(equation: string): { reactants: string[]; products: string[] } {
  const normalized = equation.replace(/⇌|⇄|↔|→|=>|-->|->|=/g, '->');
  const sides = normalized.split('->');
  if (sides.length !== 2) {
    throw new Error('Equation must contain exactly one reaction arrow (e.g., ->, =, or ⇌).');
  }

  const splitSide = (side: string) =>
    side
      .split(/\s+\+\s+|\+(?!\s*$|[\^+-]|\d*[+-]\s*$)/)
      .map(stripLeadingCoefficient)
      .filter(Boolean);

  // Careful split that preserves ionic charges like Na+ + Cl-
  const smartSplit = (side: string): string[] => {
    const tokens: string[] = [];
    let current = '';
    const trimmed = side.trim();
    for (let i = 0; i < trimmed.length; i++) {
      const ch = trimmed[i];
      if (ch === '+') {
        const prev = i > 0 ? trimmed[i - 1] : '';
        const next = i + 1 < trimmed.length ? trimmed[i + 1] : '';
        // Separator between species: spaces on both sides (" + "), or no spaces before uppercase/paren ("H2+O2")
        const spacedSeparator = prev === ' ' && next === ' ';
        const compactSeparator = prev !== ' ' && next !== ' ' && !/[+-]/.test(next) && /[A-Z(]/.test(next);
        if (spacedSeparator || compactSeparator) {
          if (current.trim()) tokens.push(stripLeadingCoefficient(current));
          current = '';
          continue;
        }
      }
      current += ch;
    }
    if (current.trim()) tokens.push(stripLeadingCoefficient(current));
    return tokens;
  };

  const r = smartSplit(sides[0]);
  const p = smartSplit(sides[1]);
  if (r.length === 0 || p.length === 0) {
    throw new Error('Both reactants and products must contain at least one chemical species.');
  }
  return { reactants: r, products: p };
  // Keep splitSide referenced only conceptually; smartSplit supersedes it cleanly
  void splitSide;
}

/**
 * Balances any stoichiometrically valid chemical equation (including ionic/redox equations)
 * using exact BigInt rational Gaussian elimination.
 */
export function balanceEquation(equation: string): BalanceResult {
  let rawReactants: string[];
  let rawProducts: string[];
  try {
    const split = splitReactionEquation(equation);
    rawReactants = split.reactants;
    rawProducts = split.products;
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Invalid equation syntax.',
      reactants: [],
      products: [],
      formattedEquation: '',
      elementChecks: [],
      chargeCheck: { lhs: 0, rhs: 0, conserved: false },
      hasMultipleNullspace: false,
    };
  }

  let reactants: ParsedSpecies[];
  let products: ParsedSpecies[];
  try {
    reactants = rawReactants.map(parseChemicalFormula);
    products = rawProducts.map(parseChemicalFormula);
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Failed to parse species.',
      reactants: [],
      products: [],
      formattedEquation: '',
      elementChecks: [],
      chargeCheck: { lhs: 0, rhs: 0, conserved: false },
      hasMultipleNullspace: false,
    };
  }

  const allSpecies = [...reactants, ...products];
  const nCols = allSpecies.length;
  const rCount = reactants.length;

  const elementSet = new Set<string>();
  for (const sp of allSpecies) {
    for (const el of Object.keys(sp.counts)) {
      elementSet.add(el);
    }
  }
  const elements = Array.from(elementSet).sort();

  // Check if any species has non-zero charge
  const hasCharge = allSpecies.some((sp) => sp.charge !== 0);

  // Build stoichiometric matrix: reactants positive, products negative
  const matrix: Frac[][] = elements.map((el) =>
    allSpecies.map((sp, j) => {
      const sign = j < rCount ? 1n : -1n;
      return frac(BigInt(sp.counts[el] ?? 0) * sign);
    })
  );

  if (hasCharge) {
    matrix.push(
      allSpecies.map((sp, j) => {
        const sign = j < rCount ? 1n : -1n;
        return frac(BigInt(sp.charge) * sign);
      })
    );
  }

  const nRows = matrix.length;
  const pivotCols: number[] = [];
  let row = 0;

  for (let col = 0; col < nCols && row < nRows; col++) {
    let pivotRow = -1;
    for (let r = row; r < nRows; r++) {
      if (matrix[r][col].n !== 0n) {
        pivotRow = r;
        break;
      }
    }
    if (pivotRow === -1) continue;

    if (pivotRow !== row) {
      const tmp = matrix[row];
      matrix[row] = matrix[pivotRow];
      matrix[pivotRow] = tmp;
    }

    const pivotVal = matrix[row][col];
    for (let c = col; c < nCols; c++) {
      matrix[row][c] = fDiv(matrix[row][c], pivotVal);
    }

    for (let r = 0; r < nRows; r++) {
      if (r === row || matrix[r][col].n === 0n) continue;
      const factor = matrix[r][col];
      for (let c = col; c < nCols; c++) {
        matrix[r][c] = fSub(matrix[r][c], fMul(factor, matrix[row][c]));
      }
    }

    pivotCols.push(col);
    row++;
  }

  const pivotSet = new Set(pivotCols);
  const freeCols: number[] = [];
  for (let c = 0; c < nCols; c++) {
    if (!pivotSet.has(c)) freeCols.push(c);
  }

  if (freeCols.length === 0) {
    return {
      ok: false,
      error:
        'Equation cannot be balanced (only the trivial zero solution exists — check element presence on both sides and ionic charges).',
      reactants: [],
      products: [],
      formattedEquation: '',
      elementChecks: [],
      chargeCheck: { lhs: 0, rhs: 0, conserved: false },
      hasMultipleNullspace: false,
    };
  }

  // Assign each free variable to 1 (works cleanly for rank-1 nullspace; notes if higher)
  const solution: Frac[] = Array.from({ length: nCols }, () => frac(0n));
  for (const fc of freeCols) {
    solution[fc] = frac(1n);
  }

  for (let i = pivotCols.length - 1; i >= 0; i--) {
    const pc = pivotCols[i];
    let sum = frac(0n);
    for (let c = pc + 1; c < nCols; c++) {
      if (matrix[i][c].n !== 0n && solution[c].n !== 0n) {
        sum = fAdd(sum, fMul(matrix[i][c], solution[c]));
      }
    }
    solution[pc] = frac(-sum.n, sum.d);
  }

  // Clear denominators using LCM
  let lcm = 1n;
  for (const s of solution) {
    lcm = lcmBig(lcm, s.d);
  }
  let ints = solution.map((s) => (s.n * lcm) / s.d);

  // If all negative, flip sign
  if (ints.every((v) => v <= 0n)) {
    ints = ints.map((v) => -v);
  }

  // Reduce by overall GCD
  let g = 0n;
  for (const v of ints) {
    g = g === 0n ? (v < 0n ? -v : v) : gcdBig(g, v);
  }
  if (g > 1n) {
    ints = ints.map((v) => v / g);
  }

  const invalidSign = ints.some((v) => v <= 0n);
  if (invalidSign) {
    return {
      ok: false,
      error:
        'Equation yields zero or negative stoichiometric coefficients — verify reactant vs. product side assignment and charges.',
      reactants: [],
      products: [],
      formattedEquation: '',
      elementChecks: [],
      chargeCheck: { lhs: 0, rhs: 0, conserved: false },
      hasMultipleNullspace: freeCols.length > 1,
    };
  }

  const coeffs = ints.map((v) => Number(v));
  const balancedReactants: BalancedSpecies[] = reactants.map((species, i) => ({
    species,
    coefficient: coeffs[i],
  }));
  const balancedProducts: BalancedSpecies[] = products.map((species, i) => ({
    species,
    coefficient: coeffs[rCount + i],
  }));

  // Verify conservation explicitly
  const elementChecks = elements.map((el) => {
    const lhs = balancedReactants.reduce((acc, s) => acc + s.coefficient * (s.species.counts[el] ?? 0), 0);
    const rhs = balancedProducts.reduce((acc, s) => acc + s.coefficient * (s.species.counts[el] ?? 0), 0);
    return { element: el, lhs, rhs, conserved: lhs === rhs };
  });

  const lhsCharge = balancedReactants.reduce((acc, s) => acc + s.coefficient * s.species.charge, 0);
  const rhsCharge = balancedProducts.reduce((acc, s) => acc + s.coefficient * s.species.charge, 0);

  const fmtTerm = (s: BalancedSpecies) => (s.coefficient === 1 ? s.species.raw : `${s.coefficient} ${s.species.raw}`);
  const formattedEquation = `${balancedReactants.map(fmtTerm).join(' + ')} → ${balancedProducts
    .map(fmtTerm)
    .join(' + ')}`;

  const allConserved = elementChecks.every((c) => c.conserved) && lhsCharge === rhsCharge;

  return {
    ok: allConserved,
    error: allConserved ? undefined : 'Conservation check failed unexpectedly.',
    reactants: balancedReactants,
    products: balancedProducts,
    formattedEquation,
    elementChecks,
    chargeCheck: { lhs: lhsCharge, rhs: rhsCharge, conserved: lhsCharge === rhsCharge },
    hasMultipleNullspace: freeCols.length > 1,
  };
}
