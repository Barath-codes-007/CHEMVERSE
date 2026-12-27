export const R_GAS_J = 8.314462618; // J/(mol·K)

export type ReactionOrder = 0 | 1 | 2;

export function arrheniusRateConstant(
  preExponentialA: number, // same units as k
  activationEnergyKJ: number,
  temperatureK: number
): number {
  const T = Math.max(1, temperatureK);
  const Ea = activationEnergyKJ * 1000;
  return preExponentialA * Math.exp(-Ea / (R_GAS_J * T));
}

export interface KineticsCurvePoint {
  t: number;
  reactantM: number;
  productM: number;
  rate: number;
}

/**
 * Analytical concentration-time solver for A -> P (0th, 1st, 2nd order kinetics).
 */
export function simulateKinetics(
  order: ReactionOrder,
  initialA: number,
  k: number,
  tMax: number,
  steps = 60
): { points: KineticsCurvePoint[]; halfLife: number } {
  const A0 = Math.max(0.001, initialA);
  const points: KineticsCurvePoint[] = [];

  for (let i = 0; i <= steps; i++) {
    const t = (tMax * i) / steps;
    let A = A0;
    if (order === 0) {
      A = Math.max(0, A0 - k * t);
    } else if (order === 1) {
      A = A0 * Math.exp(-k * t);
    } else {
      A = A0 / (1 + k * A0 * t);
    }
    const rate = k * Math.pow(Math.max(0, A), order);
    points.push({
      t,
      reactantM: A,
      productM: Math.max(0, A0 - A),
      rate,
    });
  }

  let halfLife = Infinity;
  if (k > 0) {
    if (order === 0) halfLife = A0 / (2 * k);
    else if (order === 1) halfLife = Math.LN2 / k;
    else halfLife = 1 / (k * A0);
  }

  return { points, halfLife };
}

/**
 * Normalized Maxwell-Boltzmann speed distribution f(v) for gas intuition.
 */
export function maxwellBoltzmannSpeed(
  speedMS: number,
  molarMassKgPerMol: number,
  temperatureK: number
): number {
  const T = Math.max(1, temperatureK);
  const factor = molarMassKgPerMol / (2 * Math.PI * R_GAS_J * T);
  return (
    4 *
    Math.PI *
    Math.pow(factor, 1.5) *
    speedMS *
    speedMS *
    Math.exp(-(molarMassKgPerMol * speedMS * speedMS) / (2 * R_GAS_J * T))
  );
}
