export const FARADAY_C = 96485.33212; // C/mol e-
const R_GAS = 8.314462618;

export interface HalfCell {
  id: string;
  label: string;
  equation: string;
  metalSymbol: string;
  metalColor: string;
  ionLabel: string;
  ionColor: string;
  e0Volt: number; // Standard reduction potential E° (V vs SHE)
  electrons: number;
}

export interface CellComputation {
  anode: HalfCell;
  cathode: HalfCell;
  e0CellV: number;
  eCellV: number;
  nElectrons: number;
  reactionQuotientQ: number;
  deltaGKJ: number;
  spontaneous: boolean;
  electronFlowDirection: 'left-to-right' | 'right-to-left';
  overallEquation: string;
}

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x || 1;
}

/**
 * Evaluates a Galvanic/Voltaic cell using the Nernst equation:
 *   E = E° - (RT / nF) * ln(Q)
 */
export function evaluateElectrochemicalCell(
  left: HalfCell,
  right: HalfCell,
  concLeftM: number,
  concRightM: number,
  temperatureK: number
): CellComputation {
  // Cathode is the half-cell with higher reduction potential
  const leftIsCathode = left.e0Volt >= right.e0Volt;
  const cathode = leftIsCathode ? left : right;
  const anode = leftIsCathode ? right : left;
  const cCath = Math.max(1e-6, leftIsCathode ? concLeftM : concRightM);
  const cAn = Math.max(1e-6, leftIsCathode ? concRightM : concLeftM);

  const nElectrons = (anode.electrons * cathode.electrons) / gcd(anode.electrons, cathode.electrons);
  const multAn = nElectrons / anode.electrons;
  const multCath = nElectrons / cathode.electrons;

  // Reaction: multAn M_an(s) + multCath M_cath^{n+}(aq) -> multAn M_an^{m+}(aq) + multCath M_cath(s)
  const Q = Math.pow(cAn, multAn) / Math.pow(cCath, multCath);
  const e0CellV = cathode.e0Volt - anode.e0Volt;
  const T = Math.max(100, temperatureK);
  const eCellV = e0CellV - ((R_GAS * T) / (nElectrons * FARADAY_C)) * Math.log(Q);
  const deltaGKJ = (-nElectrons * FARADAY_C * eCellV) / 1000;

  const fmt = (c: number, label: string) => (c === 1 ? label : `${c} ${label}`);
  const overallEquation = `${fmt(multAn, anode.metalSymbol)}(s) + ${fmt(multCath, cathode.ionLabel)}(aq) → ${fmt(
    multAn,
    anode.ionLabel
  )}(aq) + ${fmt(multCath, cathode.metalSymbol)}(s)`;

  return {
    anode,
    cathode,
    e0CellV,
    eCellV,
    nElectrons,
    reactionQuotientQ: Q,
    deltaGKJ,
    spontaneous: eCellV > 0,
    electronFlowDirection: leftIsCathode ? 'right-to-left' : 'left-to-right',
    overallEquation,
  };
}

export function faradayElectrolysisMassG(
  currentAmp: number,
  timeSeconds: number,
  molarMassGPerMol: number,
  electronsPerIon: number
): number {
  return (currentAmp * timeSeconds * molarMassGPerMol) / (electronsPerIon * FARADAY_C);
}
