import { R_GAS_J } from './kinetics';

export interface ThermoResult {
  deltaGKJ: number;
  spontaneous: boolean;
  equilibriumConstantK: number;
  crossoverTempK: number | null;
}

/**
 * ΔG(T) = ΔH° - T·ΔS° (constant ΔH, ΔS approximation)
 */
export function calculateThermodynamics(
  deltaHKJ: number,
  deltaSJ: number,
  temperatureK: number
): ThermoResult {
  const T = Math.max(1, temperatureK);
  const deltaGKJ = deltaHKJ - (T * deltaSJ) / 1000;
  const lnK = -(deltaGKJ * 1000) / (R_GAS_J * T);
  const K = lnK > 700 ? Infinity : lnK < -700 ? 0 : Math.exp(lnK);

  let crossoverTempK: number | null = null;
  if (Math.abs(deltaSJ) > 1e-6) {
    const tc = (deltaHKJ * 1000) / deltaSJ;
    if (tc > 0 && Number.isFinite(tc)) crossoverTempK = tc;
  }

  return {
    deltaGKJ,
    spontaneous: deltaGKJ < 0,
    equilibriumConstantK: K,
    crossoverTempK,
  };
}

/**
 * Van't Hoff equation for equilibrium constant at T2 given K1 at T1.
 */
export function vantHoffK2(
  k1: number,
  deltaHKJ: number,
  t1K: number,
  t2K: number
): number {
  const exponent = (-(deltaHKJ * 1000) / R_GAS_J) * (1 / t2K - 1 / t1K);
  if (exponent > 700) return Infinity;
  if (exponent < -700) return 0;
  return k1 * Math.exp(exponent);
}

/**
 * Real phase classification for Water (H₂O) using Clausius-Clapeyron / triple-point boundaries
 * (Triple point: 273.16 K, 0.006117 bar; Critical point: 647.1 K, 220.64 bar).
 */
export function classifyWaterPhase(temperatureK: number, pressureBar: number): {
  phase: 'Solid (Ice)' | 'Liquid (Water)' | 'Gas (Vapor)' | 'Supercritical Fluid';
  vaporPressureBar: number;
} {
  const T = Math.max(150, temperatureK);
  const P = Math.max(0.0001, pressureBar);

  if (T >= 647.1 && P >= 220.64) {
    return { phase: 'Supercritical Fluid', vaporPressureBar: 220.64 };
  }

  // Approximate saturation vapor pressure (bar) using simplified Antoine / Clausius-Clapeyron
  const pSat =
    T < 273.16
      ? 0.006117 * Math.exp((-51059 / R_GAS_J) * (1 / T - 1 / 273.16))
      : 1.01325 * Math.exp((-40660 / R_GAS_J) * (1 / T - 1 / 373.15));

  // Negative slope melting line for water
  const tMelt = 273.16 - 0.0074 * (P - 0.006117);

  if (T < tMelt && P >= pSat) {
    return { phase: 'Solid (Ice)', vaporPressureBar: pSat };
  }
  if (P < pSat) {
    return { phase: 'Gas (Vapor)', vaporPressureBar: pSat };
  }
  return { phase: 'Liquid (Water)', vaporPressureBar: pSat };
}
