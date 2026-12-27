/**
 * Acid-Base Titration, Henderson-Hasselbalch Buffer & Indicator Color Solver.
 * Supports: Strong Acid/Strong Base, Weak Acid/Strong Base, Weak Base/Strong Acid.
 */

export type TitrationType = 'strong-acid-strong-base' | 'weak-acid-strong-base' | 'weak-base-strong-acid';
export type IndicatorId = 'phenolphthalein' | 'bromothymol-blue' | 'methyl-orange' | 'universal';

export interface TitrationParams {
  type: TitrationType;
  analyteVolML: number;
  analyteConcM: number;
  titrantConcM: number;
  pKa?: number; // For weak acid (or pKb for weak base)
}

export function computeTitrationPH(params: TitrationParams, titrantVolML: number): number {
  const Va = Math.max(0.1, params.analyteVolML) / 1000;
  const Vt = Math.max(0, titrantVolML) / 1000;
  const Ca = Math.max(1e-6, params.analyteConcM);
  const Ct = Math.max(1e-6, params.titrantConcM);
  const Vtot = Va + Vt;
  const nA = Ca * Va;
  const nT = Ct * Vt;
  const Kw = 1e-14;

  if (params.type === 'strong-acid-strong-base') {
    if (Math.abs(nA - nT) < 1e-12) return 7.0;
    if (nA > nT) {
      return Math.max(0, -Math.log10((nA - nT) / Vtot));
    }
    const oh = (nT - nA) / Vtot;
    return Math.min(14, 14 + Math.log10(oh));
  }

  if (params.type === 'weak-acid-strong-base') {
    const pKa = params.pKa ?? 4.76; // Acetic acid default
    const Ka = Math.pow(10, -pKa);
    if (nT <= 1e-12) {
      const h = (-Ka + Math.sqrt(Ka * Ka + 4 * Ka * Ca)) / 2;
      return -Math.log10(Math.max(1e-14, h));
    }
    if (nT < nA * 0.999) {
      const ha = nA - nT;
      const aMinus = nT;
      // Henderson-Hasselbalch buffer equation
      return Math.min(14, Math.max(0, pKa + Math.log10(Math.max(1e-12, aMinus / ha))));
    }
    if (Math.abs(nT - nA) <= nA * 0.001) {
      const cb = nA / Vtot;
      const Kb = Kw / Ka;
      const oh = Math.sqrt(Kb * cb);
      return Math.min(14, 14 + Math.log10(Math.max(1e-14, oh)));
    }
    const excessOH = (nT - nA) / Vtot;
    return Math.min(14, 14 + Math.log10(Math.max(1e-14, excessOH)));
  }

  // weak-base-strong-acid
  const pKb = params.pKa ?? 4.75; // Ammonia default
  const Kb = Math.pow(10, -pKb);
  const pKaConj = 14 - pKb;
  if (nT <= 1e-12) {
    const oh = (-Kb + Math.sqrt(Kb * Kb + 4 * Kb * Ca)) / 2;
    return Math.min(14, 14 + Math.log10(Math.max(1e-14, oh)));
  }
  if (nT < nA * 0.999) {
    const b = nA - nT;
    const bh = nT;
    const pOH = pKb + Math.log10(Math.max(1e-12, bh / b));
    return Math.min(14, Math.max(0, 14 - pOH));
  }
  if (Math.abs(nT - nA) <= nA * 0.001) {
    const caConj = nA / Vtot;
    const KaConj = Math.pow(10, -pKaConj);
    const h = Math.sqrt(KaConj * caConj);
    return Math.max(0, -Math.log10(Math.max(1e-14, h)));
  }
  const excessH = (nT - nA) / Vtot;
  return Math.max(0, -Math.log10(Math.max(1e-14, excessH)));
}

export function generateTitrationCurve(
  params: TitrationParams,
  maxVolML: number,
  samples = 80
): Array<{ volumeML: number; pH: number }> {
  const out: Array<{ volumeML: number; pH: number }> = [];
  for (let i = 0; i <= samples; i++) {
    const v = (maxVolML * i) / samples;
    out.push({ volumeML: v, pH: computeTitrationPH(params, v) });
  }
  return out;
}

export function equivalenceVolumeML(params: TitrationParams): number {
  return (params.analyteConcM * params.analyteVolML) / Math.max(1e-6, params.titrantConcM);
}

function lerpHex(hexA: string, hexB: string, t: number): string {
  const c = Math.max(0, Math.min(1, t));
  const a = parseInt(hexA.slice(1), 16);
  const b = parseInt(hexB.slice(1), 16);
  const ar = (a >> 16) & 255, ag = (a >> 8) & 255, ab = a & 255;
  const br = (b >> 16) & 255, bg = (b >> 8) & 255, bb = b & 255;
  const r = Math.round(ar + (br - ar) * c);
  const g = Math.round(ag + (bg - ag) * c);
  const bl = Math.round(ab + (bb - ab) * c);
  return `#${((1 << 24) | (r << 16) | (g << 8) | bl).toString(16).slice(1)}`;
}

export function indicatorColorHex(indicator: IndicatorId, pH: number): string {
  if (indicator === 'phenolphthalein') {
    if (pH < 8.2) return '#d9eefc'; // nearly colorless aqueous tint
    if (pH > 10.0) return '#e03e93';
    return lerpHex('#d9eefc', '#e03e93', (pH - 8.2) / 1.8);
  }
  if (indicator === 'bromothymol-blue') {
    if (pH < 6.0) return '#eab308';
    if (pH > 7.6) return '#2563eb';
    return lerpHex('#eab308', '#2563eb', (pH - 6.0) / 1.6);
  }
  if (indicator === 'methyl-orange') {
    if (pH < 3.1) return '#ef4444';
    if (pH > 4.4) return '#f59e0b';
    return lerpHex('#ef4444', '#f59e0b', (pH - 3.1) / 1.3);
  }
  // universal indicator spectrum
  if (pH < 3) return '#e11d48';
  if (pH < 5) return lerpHex('#e11d48', '#f59e0b', (pH - 3) / 2);
  if (pH < 7) return lerpHex('#f59e0b', '#22c55e', (pH - 5) / 2);
  if (pH < 9) return lerpHex('#22c55e', '#06b6d4', (pH - 7) / 2);
  if (pH < 11) return lerpHex('#06b6d4', '#3b82f6', (pH - 9) / 2);
  return lerpHex('#3b82f6', '#7c3aed', (Math.min(14, pH) - 11) / 3);
}
