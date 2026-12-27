/**
 * Chemical Equilibrium engine for N2O4(g) ⇌ 2 NO2(g) and general Q vs K analysis.
 */
export interface EquilibriumState {
  kp: number;
  q: number;
  direction: 'forward' | 'reverse' | 'equilibrium';
  nN2O4: number;
  nNO2: number;
  pN2O4: number;
  pNO2: number;
  brownIntensity: number; // 0..1 visual proxy for [NO2]
}

/**
 * Solves equilibrium extent ξ for N2O4(g) ⇌ 2 NO2(g) at temperature T (K) and total pressure P (bar).
 * Literature ΔH° = +57.2 kJ/mol, ΔS° = +175.8 J/(mol·K).
 */
export function solveNO2Equilibrium(
  temperatureK: number,
  totalPressureBar: number,
  initialN2O4Moles = 1.0
): EquilibriumState {
  const R = 8.314462618;
  const dH = 57200;
  const dS = 175.8;
  const dG = dH - temperatureK * dS;
  const kp = Math.exp(Math.max(-50, Math.min(50, -dG / (R * temperatureK))));

  // With n0 moles N2O4 initially:
  // n_N2O4 = n0 - x, n_NO2 = 2x, n_tot = n0 + x
  // Kp = (4 x² / (n0² - x²)) * P  =>  x² (4P + Kp) = Kp n0²  =>  x = n0 * sqrt(Kp / (4P + Kp))
  const alpha = Math.sqrt(kp / (4 * Math.max(0.05, totalPressureBar) + kp));
  const x = initialN2O4Moles * alpha;
  const nN2O4 = Math.max(0, initialN2O4Moles - x);
  const nNO2 = Math.max(0, 2 * x);
  const nTot = Math.max(1e-9, nN2O4 + nNO2);
  const pN2O4 = (nN2O4 / nTot) * totalPressureBar;
  const pNO2 = (nNO2 / nTot) * totalPressureBar;
  const q = pN2O4 > 1e-12 ? (pNO2 * pNO2) / pN2O4 : kp;

  return {
    kp,
    q,
    direction: Math.abs(Math.log((q + 1e-9) / (kp + 1e-9))) < 0.05 ? 'equilibrium' : q < kp ? 'forward' : 'reverse',
    nN2O4,
    nNO2,
    pN2O4,
    pNO2,
    brownIntensity: Math.min(1, nNO2 / (2 * initialN2O4Moles)),
  };
}
