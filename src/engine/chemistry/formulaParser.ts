export interface ParsedSpecies {
  raw: string;
  cleanFormula: string;
  counts: Record<string, number>;
  charge: number;
}

const VALID_ELEMENTS = new Set([
  'H','He','Li','Be','B','C','N','O','F','Ne',
  'Na','Mg','Al','Si','P','S','Cl','Ar','K','Ca',
  'Sc','Ti','V','Cr','Mn','Fe','Co','Ni','Cu','Zn',
  'Ga','Ge','As','Se','Br','Kr','Rb','Sr','Y','Zr',
  'Nb','Mo','Tc','Ru','Rh','Pd','Ag','Cd','In','Sn',
  'Sb','Te','I','Xe','Cs','Ba','La','Ce','Pr','Nd',
  'Pm','Sm','Eu','Gd','Tb','Dy','Ho','Er','Tm','Yb',
  'Lu','Hf','Ta','W','Re','Os','Ir','Pt','Au','Hg',
  'Tl','Pb','Bi','Po','At','Rn','Fr','Ra','Ac','Th',
  'Pa','U','Np','Pu','Am','Cm','Bk','Cf','Es','Fm',
  'Md','No','Lr','Rf','Db','Sg','Bh','Hs','Mt','Ds',
  'Rg','Cn','Nh','Fl','Mc','Lv','Ts','Og',
]);

function addCounts(target: Record<string, number>, src: Record<string, number>, mult = 1): void {
  for (const [el, n] of Object.entries(src)) {
    target[el] = (target[el] ?? 0) + n * mult;
  }
}

/**
 * Extracts optional trailing ionic charge such as:
 *   SO4^2-, NH4+, Fe3+, O2-, e-
 */
function extractCharge(input: string): { formula: string; charge: number } {
  const s = input.trim();
  if (s === 'e-' || s === 'e^-') {
    return { formula: '', charge: -1 };
  }

  // Explicit caret notation: ^2-, ^+, ^3+, ^-2
  const caretMatch = s.match(/\^(\d*)([+-])$/);
  if (caretMatch) {
    const mag = caretMatch[1] ? parseInt(caretMatch[1], 10) : 1;
    const sign = caretMatch[2] === '+' ? 1 : -1;
    return { formula: s.slice(0, caretMatch.index), charge: sign * mag };
  }

  const caretMatchAlt = s.match(/\^([+-])(\d*)$/);
  if (caretMatchAlt) {
    const mag = caretMatchAlt[2] ? parseInt(caretMatchAlt[2], 10) : 1;
    const sign = caretMatchAlt[1] === '+' ? 1 : -1;
    return { formula: s.slice(0, caretMatchAlt.index), charge: sign * mag };
  }

  // Trailing + or - without caret (e.g., Na+, Cl-, Fe3+, Cu2+, NH4+, OH-, H3O+)
  const trailMatch = s.match(/^(.*[A-Za-z)\]])(\d*)([+-])$/);
  if (trailMatch && /[+-]$/.test(s)) {
    const rawDigits = trailMatch[2];
    if (rawDigits.length === 0) {
      return { formula: trailMatch[1], charge: trailMatch[3] === '+' ? 1 : -1 };
    }
    const mag = parseInt(rawDigits, 10);
    // Monoatomic ions like Fe3+, Cu2+, O2-, Al3+ have a single element symbol before the charge digit.
    // Polyatomic ions like NH4+, NO3-, H3O+ treat trailing digits as subscripts unless caret ^ is used.
    const isMonoatomic = /^[A-Z][a-z]?$/.test(trailMatch[1]);
    if (isMonoatomic && mag >= 1 && mag <= 7) {
      return { formula: trailMatch[1], charge: (trailMatch[3] === '+' ? 1 : -1) * mag };
    }
    return { formula: s.slice(0, -1), charge: trailMatch[3] === '+' ? 1 : -1 };
  }

  return { formula: s, charge: 0 };
}

function parseGroup(expr: string): Record<string, number> {
  const stack: Array<Record<string, number>> = [{}];
  let i = 0;

  const readNumber = (): number => {
    const start = i;
    while (i < expr.length && /\d/.test(expr[i])) i++;
    return start === i ? 1 : parseInt(expr.slice(start, i), 10);
  };

  while (i < expr.length) {
    const ch = expr[i];
    if (ch === '(' || ch === '[') {
      stack.push({});
      i++;
    } else if (ch === ')' || ch === ']') {
      if (stack.length < 2) {
        throw new Error(`Unmatched closing bracket '${ch}' in formula "${expr}"`);
      }
      i++;
      const mult = readNumber();
      const group = stack.pop()!;
      addCounts(stack[stack.length - 1], group, mult);
    } else if (/[A-Z]/.test(ch)) {
      let symbol = ch;
      i++;
      if (i < expr.length && /[a-z]/.test(expr[i])) {
        symbol += expr[i];
        i++;
      }
      if (!VALID_ELEMENTS.has(symbol)) {
        throw new Error(`Unknown element symbol "${symbol}" in formula "${expr}"`);
      }
      const mult = readNumber();
      stack[stack.length - 1][symbol] = (stack[stack.length - 1][symbol] ?? 0) + mult;
    } else if (/\s/.test(ch)) {
      i++;
    } else {
      throw new Error(`Unexpected character '${ch}' in formula "${expr}"`);
    }
  }

  if (stack.length !== 1) {
    throw new Error(`Unclosed bracket in formula "${expr}"`);
  }

  return stack[0];
}

/**
 * Parses a chemical formula into element counts and net ionic charge.
 * Supports parentheses (), brackets [], hydrates (· or .), and ionic charges.
 */
export function parseChemicalFormula(raw: string): ParsedSpecies {
  const trimmed = raw.trim();
  if (!trimmed) {
    throw new Error('Formula cannot be empty.');
  }

  const { formula, charge } = extractCharge(trimmed);
  const counts: Record<string, number> = {};

  if (formula.length > 0) {
    // Split hydrates like CuSO4·5H2O or CuSO4.5H2O
    const parts = formula.split(/[·•.*]/);
    for (const part of parts) {
      const p = part.trim();
      if (!p) continue;
      const leadMatch = p.match(/^(\d+)(.+)$/);
      const mult = leadMatch ? parseInt(leadMatch[1], 10) : 1;
      const body = leadMatch ? leadMatch[2] : p;
      addCounts(counts, parseGroup(body), mult);
    }
  }

  return {
    raw: trimmed,
    cleanFormula: formula || 'e-',
    counts,
    charge,
  };
}

export function formatFormulaFromCounts(counts: Record<string, number>): string {
  const keys = Object.keys(counts).filter((k) => counts[k] > 0);
  // Hill system: C first, then H, then alphabetical
  keys.sort((a, b) => {
    if (a === 'C' && b !== 'C') return -1;
    if (b === 'C' && a !== 'C') return 1;
    if (a === 'H' && b !== 'H' && 'C' in counts) return -1;
    if (b === 'H' && a !== 'H' && 'C' in counts) return 1;
    return a.localeCompare(b);
  });
  return keys.map((el) => (counts[el] === 1 ? el : `${el}${counts[el]}`)).join('');
}

export function computeMolarMass(
  counts: Record<string, number>,
  massLookup: (symbol: string) => number | undefined
): number {
  let total = 0;
  for (const [el, n] of Object.entries(counts)) {
    const m = massLookup(el);
    if (m === undefined) {
      throw new Error(`No atomic mass available for element "${el}"`);
    }
    total += m * n;
  }
  return total;
}
