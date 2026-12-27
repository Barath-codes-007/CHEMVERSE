import type { BalanceResult } from './balancer';
import { computeMolarMass } from './formulaParser';

export interface StoichiometrySpeciesResult {
  raw: string;
  coefficient: number;
  molarMass: number;
  initialMoles: number;
  initialMassG: number;
  consumedOrProducedMoles: number;
  finalMoles: number;
  finalMassG: number;
  isLimiting?: boolean;
}

export interface StoichiometryReport {
  ok: boolean;
  error?: string;
  reactionExtentMoles: number; // ξ (mol rxn)
  limitingReagent?: string;
  reactants: StoichiometrySpeciesResult[];
  products: StoichiometrySpeciesResult[];
  massConservedDeltaG: number;
}

/**
 * Computes limiting reagent, theoretical yield, and excess reagent mass
 * from a balanced equation and given reactant masses (in grams).
 */
export function calculateStoichiometry(
  balanced: BalanceResult,
  reactantMassesG: Record<string, number>,
  massLookup: (symbol: string) => number | undefined
): StoichiometryReport {
  if (!balanced.ok) {
    return {
      ok: false,
      error: balanced.error ?? 'Equation is not balanced.',
      reactionExtentMoles: 0,
      reactants: [],
      products: [],
      massConservedDeltaG: 0,
    };
  }

  let xi = Infinity;
  let limitingRaw: string | undefined;

  const reactantInfos = balanced.reactants.map((r) => {
    const mm = computeMolarMass(r.species.counts, massLookup);
    const massG = Math.max(0, reactantMassesG[r.species.raw] ?? 0);
    const moles = mm > 0 ? massG / mm : 0;
    const maxExtent = moles / r.coefficient;
    if (maxExtent < xi) {
      xi = maxExtent;
      limitingRaw = r.species.raw;
    }
    return { r, mm, massG, moles };
  });

  if (!Number.isFinite(xi)) xi = 0;

  const reactants: StoichiometrySpeciesResult[] = reactantInfos.map(({ r, mm, massG, moles }) => {
    const consumed = r.coefficient * xi;
    const remaining = Math.max(0, moles - consumed);
    return {
      raw: r.species.raw,
      coefficient: r.coefficient,
      molarMass: mm,
      initialMoles: moles,
      initialMassG: massG,
      consumedOrProducedMoles: -consumed,
      finalMoles: remaining,
      finalMassG: remaining * mm,
      isLimiting: r.species.raw === limitingRaw && xi > 0,
    };
  });

  const products: StoichiometrySpeciesResult[] = balanced.products.map((p) => {
    const mm = computeMolarMass(p.species.counts, massLookup);
    const produced = p.coefficient * xi;
    return {
      raw: p.species.raw,
      coefficient: p.coefficient,
      molarMass: mm,
      initialMoles: 0,
      initialMassG: 0,
      consumedOrProducedMoles: produced,
      finalMoles: produced,
      finalMassG: produced * mm,
    };
  });

  const totalInitial = reactants.reduce((a, r) => a + r.initialMassG, 0);
  const totalFinal =
    reactants.reduce((a, r) => a + r.finalMassG, 0) + products.reduce((a, p) => a + p.finalMassG, 0);

  return {
    ok: true,
    reactionExtentMoles: xi,
    limitingReagent: xi > 0 ? limitingRaw : undefined,
    reactants,
    products,
    massConservedDeltaG: totalFinal - totalInitial,
  };
}
