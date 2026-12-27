import { describe, expect, it } from 'vitest';
import { hydrogenicPsi, sampleOrbitalCloud } from '../src/engine/physics/quantum';
import { arrheniusRateConstant, simulateKinetics } from '../src/engine/physics/kinetics';
import { calculateThermodynamics, classifyWaterPhase, vantHoffK2 } from '../src/engine/physics/thermodynamics';
import { solveNO2Equilibrium } from '../src/engine/physics/equilibrium';
import { computeTitrationPH, equivalenceVolumeML } from '../src/engine/physics/acidBase';
import { evaluateElectrochemicalCell, faradayElectrolysisMassG } from '../src/engine/physics/electrochem';
import { HALF_CELLS } from '../src/data/electrochemistry';
import { braggTwoThetaDeg, crystalDensityGcm3, cubicInterplanarSpacing } from '../src/engine/physics/crystalMath';
import { MDGasChamber } from '../src/engine/physics/mdChamber';

describe('Quantum Orbital Wavefunctions', () => {
  it('samples non-empty 3D orbitals with nodal symmetry', () => {
    const pz = hydrogenicPsi(2, 1, 0, 0, 1.5, 0);
    const pzOpp = hydrogenicPsi(2, 1, 0, 0, -1.5, 0);
    expect(pz * pzOpp).toBeLessThan(0); // opposite phase lobes
    expect(Math.abs(hydrogenicPsi(2, 1, 0, 1.5, 0, 0))).toBeLessThan(1e-8); // equatorial nodal plane

    const cloud = sampleOrbitalCloud(2, 1, 0, 500, 42);
    expect(cloud.count).toBeGreaterThan(300);
  });
});

describe('Kinetics, Thermodynamics & Equilibrium', () => {
  it('follows Arrhenius increase with temperature and accurate first-order half-life', () => {
    const kLow = arrheniusRateConstant(1e8, 50, 290);
    const kHigh = arrheniusRateConstant(1e8, 50, 350);
    expect(kHigh).toBeGreaterThan(kLow);

    const sim = simulateKinetics(1, 1.0, 0.693147, 4, 40);
    expect(sim.halfLife).toBeCloseTo(1.0, 4);
    expect(sim.points[sim.points.length - 1].reactantM).toBeCloseTo(0.0625, 2);
  });

  it('computes ΔG(T), Van’t Hoff shifts, and water phase diagram', () => {
    const th = calculateThermodynamics(-92.4, -198.8, 298.15);
    expect(th.spontaneous).toBe(true);
    expect(th.deltaGKJ).toBeCloseTo(-33.13, 1);

    const k2 = vantHoffK2(1, -50, 298, 350);
    expect(k2).toBeLessThan(1); // exothermic shifts left on heating

    expect(classifyWaterPhase(250, 1.0).phase).toBe('Solid (Ice)');
    expect(classifyWaterPhase(300, 1.0).phase).toBe('Liquid (Water)');
    expect(classifyWaterPhase(400, 1.0).phase).toBe('Gas (Vapor)');
    expect(classifyWaterPhase(700, 240).phase).toBe('Supercritical Fluid');
  });

  it('shifts N2O4 ⇌ 2 NO2 toward NO2 with higher temperature and N2O4 with higher pressure', () => {
    const cold = solveNO2Equilibrium(260, 1.0);
    const hot = solveNO2Equilibrium(400, 1.0);
    expect(hot.brownIntensity).toBeGreaterThan(cold.brownIntensity);

    const lowP = solveNO2Equilibrium(320, 0.5);
    const highP = solveNO2Equilibrium(320, 10.0);
    expect(highP.brownIntensity).toBeLessThan(lowP.brownIntensity);
  });
});

describe('Acid–Base, Electrochemistry & Crystallography', () => {
  it('computes Henderson-Hasselbalch half-equivalence pH = pKa', () => {
    const params = {
      type: 'weak-acid-strong-base' as const,
      analyteVolML: 25,
      analyteConcM: 0.1,
      titrantConcM: 0.1,
      pKa: 4.76,
    };
    const eq = equivalenceVolumeML(params);
    expect(eq).toBeCloseTo(25, 4);
    expect(computeTitrationPH(params, eq / 2)).toBeCloseTo(4.76, 2);
  });

  it('computes Daniell cell E° = 1.10 V and Faraday mass accurately', () => {
    const zn = HALF_CELLS.find((c) => c.id === 'zn')!;
    const cu = HALF_CELLS.find((c) => c.id === 'cu')!;
    const cell = evaluateElectrochemicalCell(zn, cu, 1.0, 1.0, 298.15);
    expect(cell.e0CellV).toBeCloseTo(1.10, 2);
    expect(cell.eCellV).toBeCloseTo(1.10, 2);
    expect(cell.spontaneous).toBe(true);
    expect(cell.electronFlowDirection).toBe('left-to-right');

    const cuDeposited = faradayElectrolysisMassG(1.0, 964.853, 63.546, 2);
    expect(cuDeposited).toBeCloseTo(0.3177, 3);
  });

  it('computes NaCl crystal density and Bragg angle accurately', () => {
    const rho = crystalDensityGcm3(4, 58.44, 5.64);
    expect(rho).toBeCloseTo(2.163, 2);
    const d200 = cubicInterplanarSpacing(5.64, 2, 0, 0)!;
    expect(d200).toBeCloseTo(2.82, 2);
    const twoTheta = braggTwoThetaDeg(d200, 1.5406)!;
    expect(twoTheta).toBeCloseTo(31.7, 1);
  });

  it('steps the 3D gas chamber stably inside bounds', () => {
    const chamber = new MDGasChamber(24, 1.8);
    for (let i = 0; i < 60; i++) {
      const rms = chamber.step(0.016, 350, 0.9);
      expect(Number.isFinite(rms)).toBe(true);
    }
    for (let i = 0; i < chamber.pos.length; i++) {
      expect(Math.abs(chamber.pos[i])).toBeLessThanOrEqual(1.8);
    }
  });
});
