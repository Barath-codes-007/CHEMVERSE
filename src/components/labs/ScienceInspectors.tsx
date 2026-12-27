import { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Globe, ShieldAlert } from 'lucide-react';
import { useChemStore } from '../../store/useChemStore';
import { arrheniusRateConstant, simulateKinetics, type ReactionOrder } from '../../engine/physics/kinetics';
import { calculateThermodynamics, classifyWaterPhase } from '../../engine/physics/thermodynamics';
import { solveNO2Equilibrium } from '../../engine/physics/equilibrium';
import {
  computeTitrationPH,
  equivalenceVolumeML,
  generateTitrationCurve,
  indicatorColorHex,
  type IndicatorId,
  type TitrationType,
} from '../../engine/physics/acidBase';
import { HALF_CELLS } from '../../data/electrochemistry';
import { evaluateElectrochemicalCell } from '../../engine/physics/electrochem';
import { CRYSTAL_STRUCTURES } from '../../data/crystals';
import { braggTwoThetaDeg, crystalDensityGcm3, cubicInterplanarSpacing } from '../../engine/physics/crystalMath';
import { REFERENCE_SPECTRA } from '../../data/spectroscopy';
import { REACTIONS } from '../../data/reactions';
import { COMPOUNDS } from '../../data/compounds';
import { balanceEquation } from '../../engine/chemistry/balancer';
import { calculateStoichiometry } from '../../engine/chemistry/stoichiometry';
import { getAtomicMass } from '../../data/elements';
import { lookupPubChemCompound } from '../../services/pubchemService';
import type { CompoundRecord } from '../../engine/types';
import { KineticsChart, SpectrumChart, TitrationChart } from '../charts/ScientificCharts';
import { ProvenancePill } from './PrimaryInspectors';

export function PhysicalInspector() {
  const s = useChemStore();
  const k = arrheniusRateConstant(1.2e7, s.activationEnergyKJ, s.temperatureK);
  const effectiveK = Math.max(0.01, Math.min(2.5, k));
  const kin = simulateKinetics(s.kineticsOrder, s.initialConcM, effectiveK, 10, 48);
  const thermo = calculateThermodynamics(s.deltaHKJ, s.deltaSJ, s.temperatureK);
  const waterPhase = classifyWaterPhase(s.temperatureK, s.pressureBar);
  const eq = solveNO2Equilibrium(s.temperatureK, s.pressureBar, 1.0);

  return (
    <div className="space-y-3.5">
      <div>
        <div className="flex gap-1.5 mb-1">
          <ProvenancePill label="Analytic Solvers" />
          <ProvenancePill label="Toy LJ Gas" tone="amber" />
        </div>
        <h2 className="font-display text-base font-semibold text-[#eef0f4]">Physical Chemistry</h2>
      </div>

      {/* Live T / P controls */}
      <div className="p-2.5 rounded bg-[#0c1017] border border-[#20293a] space-y-2">
        <label className="block space-y-1">
          <div className="flex justify-between text-[10.5px] font-mono-sci">
            <span className="text-[#a8b4c7]">Temperature</span>
            <span className="text-[#f4c36d]">{s.temperatureK.toFixed(1)} K ({(s.temperatureK - 273.15).toFixed(0)} °C)</span>
          </div>
          <input type="range" min={180} max={700} step={2} value={s.temperatureK} onChange={(e) => s.setTemperatureK(Number(e.target.value))} className="chem-slider" />
        </label>
        <label className="block space-y-1">
          <div className="flex justify-between text-[10.5px] font-mono-sci">
            <span className="text-[#a8b4c7]">Pressure</span>
            <span className="text-[#7dd3fc]">{s.pressureBar.toFixed(2)} bar</span>
          </div>
          <input type="range" min={0.05} max={240} step={0.5} value={s.pressureBar} onChange={(e) => s.setPressureBar(Number(e.target.value))} className="chem-slider" />
        </label>
        <div className="flex justify-between text-[10.5px] font-mono-sci pt-1 border-t border-[#182030]">
          <span className="text-[#7b8aa1]">H₂O Phase:</span>
          <span className="text-[#eef0f4]">{waterPhase.phase}</span>
        </div>
      </div>

      {/* Equilibrium N2O4 ⇌ 2 NO2 */}
      <div className="p-2.5 rounded bg-[#0c1017] border border-[#20293a] space-y-1 text-[10.5px] font-mono-sci">
        <div className="text-[9.5px] uppercase text-[#7b8aa1]">N₂O₄(g) ⇌ 2 NO₂(g) Equilibrium</div>
        <div className="flex justify-between"><span>Kp</span><span className="text-[#f4c36d]">{eq.kp.toExponential(2)}</span></div>
        <div className="flex justify-between"><span>NO₂ fraction</span><span className="text-[#f4c36d]">{(eq.brownIntensity * 100).toFixed(1)}%</span></div>
        <div className="text-[10px] text-[#7b8aa1] font-sans">Higher T favors endothermic NO₂ (amber); higher P shifts toward N₂O₄ (cyan).</div>
      </div>

      {/* Kinetics */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-mono-sci uppercase text-[#7b8aa1]">Kinetics Order</span>
          <div className="flex gap-1">
            {([0, 1, 2] as ReactionOrder[]).map((o) => (
              <button
                key={o}
                type="button"
                onClick={() => s.setKineticsOrder(o)}
                className={`px-2 py-0.5 rounded border text-[10px] font-mono-sci ${
                  s.kineticsOrder === o ? 'border-[#38bdf8] bg-[#38bdf8]/20 text-[#7dd3fc]' : 'border-[#20293a] text-[#7b8aa1]'
                }`}
              >
                {o}°
              </button>
            ))}
          </div>
        </div>
        <label className="block space-y-0.5">
          <div className="flex justify-between text-[10px] font-mono-sci text-[#a8b4c7]">
            <span>Ea (kJ/mol)</span><span>{s.activationEnergyKJ}</span>
          </div>
          <input type="range" min={25} max={90} value={s.activationEnergyKJ} onChange={(e) => s.setActivationEnergyKJ(Number(e.target.value))} className="chem-slider" />
        </label>
        <KineticsChart points={kin.points} />
        <div className="flex justify-between text-[10px] font-mono-sci text-[#a8b4c7]">
          <span>k(T) = {k.toExponential(2)}</span>
          <span>t½ = {Number.isFinite(kin.halfLife) ? `${kin.halfLife.toFixed(2)} s` : '∞'}</span>
        </div>
      </div>

      {/* Thermodynamics */}
      <div className="p-2.5 rounded bg-[#0c1017] border border-[#20293a] space-y-1 text-[10.5px] font-mono-sci">
        <div className="text-[9.5px] uppercase text-[#7b8aa1]">ΔG(T) = ΔH° − TΔS°</div>
        <div className="flex justify-between">
          <span>ΔG</span>
          <span className={thermo.spontaneous ? 'text-[#34d399]' : 'text-[#fb7185]'}>
            {thermo.deltaGKJ.toFixed(2)} kJ/mol ({thermo.spontaneous ? 'Spontaneous' : 'Non-spont.'})
          </span>
        </div>
        <div className="flex justify-between">
          <span>K_eq</span>
          <span className="text-[#eef0f4]">{thermo.equilibriumConstantK > 1e6 ? thermo.equilibriumConstantK.toExponential(1) : thermo.equilibriumConstantK.toFixed(2)}</span>
        </div>
      </div>
    </div>
  );
}

export function AnalyticalInspector() {
  const s = useChemStore();
  const params = useMemo(
    () => ({
      type: s.titrationType as TitrationType,
      analyteVolML: 25,
      analyteConcM: 0.1,
      titrantConcM: 0.1,
      pKa: s.titrationType === 'weak-base-strong-acid' ? 4.75 : 4.76,
    }),
    [s.titrationType]
  );
  const curve = useMemo(() => generateTitrationCurve(params, 50, 75), [params]);
  const currentPH = computeTitrationPH(params, s.titrantVolML);
  const eqVol = equivalenceVolumeML(params);
  const color = indicatorColorHex(s.indicatorId, currentPH);
  const spec = REFERENCE_SPECTRA.find((x) => x.id === s.selectedSpectrumId) ?? REFERENCE_SPECTRA[0];

  // Beer-Lambert demo for CuSO4(aq) at ~810 nm ε ≈ 12 L·mol⁻¹·cm⁻¹
  const epsilon = 12.0 * Math.exp(-Math.pow((s.cuvetteWavelengthNm - 810) / 140, 2)) + 0.25;
  const absorbance = epsilon * 1.0 * s.cuvetteConcM;
  const transmittance = Math.pow(10, -absorbance) * 100;

  return (
    <div className="space-y-3.5">
      <div>
        <ProvenancePill label="Henderson–Hasselbalch + NIST" tone="green" />
        <h2 className="font-display text-base font-semibold text-[#eef0f4] mt-1">Analytical Lab</h2>
      </div>

      {/* Titration Controls */}
      <div className="space-y-2">
        <select
          value={s.titrationType}
          onChange={(e) => s.setTitrationType(e.target.value as TitrationType)}
          className="w-full bg-[#0c1017] border border-[#20293a] rounded px-2 py-1.5 text-xs text-[#eef0f4]"
        >
          <option value="weak-acid-strong-base">Acetic Acid vs NaOH (Buffer)</option>
          <option value="strong-acid-strong-base">HCl vs NaOH (Strong)</option>
          <option value="weak-base-strong-acid">NH₃ vs HCl (Weak Base)</option>
        </select>

        <div className="flex gap-1">
          {([
            ['phenolphthalein', 'Phenol.'],
            ['bromothymol-blue', 'BTB'],
            ['methyl-orange', 'Methyl O.'],
            ['universal', 'Universal'],
          ] as Array<[IndicatorId, string]>).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => s.setIndicatorId(id)}
              className={`flex-1 py-1 rounded border text-[9.5px] ${
                s.indicatorId === id ? 'border-[#38bdf8] bg-[#38bdf8]/20 text-[#7dd3fc]' : 'border-[#20293a] text-[#7b8aa1]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <label className="block space-y-1">
          <div className="flex justify-between text-[10.5px] font-mono-sci">
            <span className="text-[#a8b4c7]">Titrant Volume</span>
            <span className="text-[#7dd3fc]">{s.titrantVolML.toFixed(1)} mL · Eq {eqVol.toFixed(1)} mL</span>
          </div>
          <input type="range" min={0} max={50} step={0.5} value={s.titrantVolML} onChange={(e) => s.setTitrantVolML(Number(e.target.value))} className="chem-slider" />
        </label>

        <div className="flex items-center justify-between p-2 rounded bg-[#0c1017] border border-[#20293a]">
          <div className="flex items-center gap-2">
            <span className="w-4 h-4 rounded-full border border-white/25" style={{ backgroundColor: color }} />
            <span className="font-mono-sci text-xs text-[#eef0f4]">pH {currentPH.toFixed(2)}</span>
          </div>
          <span className="text-[10px] text-[#7b8aa1] font-mono-sci">
            {Math.abs(s.titrantVolML - eqVol) < 0.8 ? 'Equivalence!' : currentPH < 6.8 ? 'Acidic' : currentPH > 7.2 ? 'Basic' : 'Neutral'}
          </span>
        </div>

        <TitrationChart curve={curve} currentVolML={s.titrantVolML} currentPH={currentPH} eqVolML={eqVol} />
      </div>

      {/* Spectroscopy & Beer-Lambert */}
      <div className="space-y-1.5 pt-1 border-t border-[#1c2435]">
        <div className="text-[10px] font-mono-sci uppercase text-[#7b8aa1]">Reference Spectra</div>
        <select
          value={s.selectedSpectrumId}
          onChange={(e) => s.setSelectedSpectrumId(e.target.value)}
          className="w-full bg-[#0c1017] border border-[#20293a] rounded px-2 py-1 text-xs text-[#eef0f4]"
        >
          {REFERENCE_SPECTRA.map((sp) => (
            <option key={sp.id} value={sp.id}>{sp.compound} — {sp.technique}</option>
          ))}
        </select>
        <SpectrumChart dataset={spec} />
        <p className="text-[10px] text-[#7b8aa1]">{spec.notes}</p>
      </div>

      <div className="p-2 rounded bg-[#0c1017] border border-[#20293a] space-y-1 text-[10px] font-mono-sci">
        <div className="text-[#a8b4c7]">Beer–Lambert Law (A = ε·b·c) · CuSO₄</div>
        <div className="flex justify-between"><span>c = {s.cuvetteConcM.toFixed(2)} M</span><span>λ = {s.cuvetteWavelengthNm} nm</span></div>
        <input type="range" min={0.01} max={0.4} step={0.01} value={s.cuvetteConcM} onChange={(e) => s.setCuvetteConcM(Number(e.target.value))} className="chem-slider" />
        <div className="flex justify-between text-[#7dd3fc]">
          <span>A = {absorbance.toFixed(3)}</span>
          <span>%T = {transmittance.toFixed(1)}%</span>
        </div>
      </div>
    </div>
  );
}

export function ElectrochemInspector() {
  const s = useChemStore();
  const left = HALF_CELLS.find((c) => c.id === s.leftHalfCellId) ?? HALF_CELLS[2];
  const right = HALF_CELLS.find((c) => c.id === s.rightHalfCellId) ?? HALF_CELLS[5];
  const cell = evaluateElectrochemicalCell(left, right, s.leftConcM, s.rightConcM, s.temperatureK);

  return (
    <div className="space-y-3.5">
      <div>
        <ProvenancePill label="Nernst Equation" />
        <h2 className="font-display text-base font-semibold text-[#eef0f4] mt-1">Galvanic Cell</h2>
        <div className="font-mono-sci text-[11px] text-[#7dd3fc] mt-0.5">{cell.overallEquation}</div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <label className="space-y-1">
          <span className="text-[10px] font-mono-sci text-[#7b8aa1]">Left Half-Cell</span>
          <select value={s.leftHalfCellId} onChange={(e) => s.setHalfCells(e.target.value, s.rightHalfCellId)} className="w-full bg-[#0c1017] border border-[#20293a] rounded px-1.5 py-1 text-[11px] font-mono-sci text-[#eef0f4]">
            {HALF_CELLS.map((h) => <option key={h.id} value={h.id}>{h.label} ({h.e0Volt}V)</option>)}
          </select>
        </label>
        <label className="space-y-1">
          <span className="text-[10px] font-mono-sci text-[#7b8aa1]">Right Half-Cell</span>
          <select value={s.rightHalfCellId} onChange={(e) => s.setHalfCells(s.leftHalfCellId, e.target.value)} className="w-full bg-[#0c1017] border border-[#20293a] rounded px-1.5 py-1 text-[11px] font-mono-sci text-[#eef0f4]">
            {HALF_CELLS.map((h) => <option key={h.id} value={h.id}>{h.label} ({h.e0Volt}V)</option>)}
          </select>
        </label>
      </div>

      <div className="space-y-2 p-2.5 rounded bg-[#0c1017] border border-[#20293a]">
        <label className="block space-y-1">
          <div className="flex justify-between text-[10px] font-mono-sci"><span>[{left.ionLabel}]</span><span>{s.leftConcM.toFixed(2)} M</span></div>
          <input type="range" min={0.01} max={3} step={0.05} value={s.leftConcM} onChange={(e) => s.setCellConcs(Number(e.target.value), s.rightConcM)} className="chem-slider" />
        </label>
        <label className="block space-y-1">
          <div className="flex justify-between text-[10px] font-mono-sci"><span>[{right.ionLabel}]</span><span>{s.rightConcM.toFixed(2)} M</span></div>
          <input type="range" min={0.01} max={3} step={0.05} value={s.rightConcM} onChange={(e) => s.setCellConcs(s.leftConcM, Number(e.target.value))} className="chem-slider" />
        </label>
      </div>

      <div className="grid grid-cols-2 gap-1.5 font-mono-sci text-xs">
        <div className="p-2 rounded bg-[#0c1017] border border-[#20293a]">
          <div className="text-[9.5px] text-[#7b8aa1]">E° cell</div>
          <div className="text-[#eef0f4] font-semibold">+{cell.e0CellV.toFixed(3)} V</div>
        </div>
        <div className="p-2 rounded bg-[#0c1017] border border-[#38bdf8]/40">
          <div className="text-[9.5px] text-[#7b8aa1]">E (Nernst)</div>
          <div className="text-[#7dd3fc] font-semibold">{cell.eCellV >= 0 ? '+' : ''}{cell.eCellV.toFixed(3)} V</div>
        </div>
        <div className="p-2 rounded bg-[#0c1017] border border-[#20293a]">
          <div className="text-[9.5px] text-[#7b8aa1]">ΔG = −nFE</div>
          <div className="text-[#34d399] font-semibold">{cell.deltaGKJ.toFixed(1)} kJ</div>
        </div>
        <div className="p-2 rounded bg-[#0c1017] border border-[#20293a]">
          <div className="text-[9.5px] text-[#7b8aa1]">n (electrons)</div>
          <div className="text-[#f4c36d] font-semibold">{cell.nElectrons} e⁻</div>
        </div>
      </div>

      <div className="text-[10.5px] text-[#a8b4c7] leading-relaxed">
        <strong className="text-[#eef0f4]">Anode (oxidation):</strong> {cell.anode.metalSymbol}
        <br />
        <strong className="text-[#eef0f4]">Cathode (reduction):</strong> {cell.cathode.metalSymbol}
      </div>
    </div>
  );
}

export function CrystalInspector() {
  const s = useChemStore();
  const c = CRYSTAL_STRUCTURES.find((x) => x.id === s.crystalId) ?? CRYSTAL_STRUCTURES[4];
  const aVal = c.defaultA * s.latticeScale;
  const density = crystalDensityGcm3(c.z, c.molarMass, aVal);
  const dSpace = cubicInterplanarSpacing(aVal, s.millerH, s.millerK, s.millerL);
  const twoTheta = dSpace ? braggTwoThetaDeg(dSpace) : null;

  return (
    <div className="space-y-3.5">
      <div>
        <ProvenancePill label="Bravais Lattice" tone="green" />
        <h2 className="font-display text-base font-semibold text-[#eef0f4] mt-1">{c.name}</h2>
        <div className="text-[11px] font-mono-sci text-[#7dd3fc]">{c.spaceGroup} · {c.example}</div>
      </div>

      <select value={s.crystalId} onChange={(e) => s.setCrystalId(e.target.value)} className="w-full bg-[#0c1017] border border-[#20293a] rounded px-2 py-1.5 text-xs text-[#eef0f4]">
        {CRYSTAL_STRUCTURES.map((st) => <option key={st.id} value={st.id}>{st.name} — {st.example}</option>)}
      </select>

      <label className="flex items-center gap-2 text-xs text-[#a8b4c7]">
        <input type="checkbox" checked={s.showSupercell} onChange={(e) => s.setShowSupercell(e.target.checked)} className="accent-[#38bdf8]" />
        Show 2×2×2 supercell
      </label>

      <div className="p-2.5 rounded bg-[#0c1017] border border-[#20293a] space-y-2">
        <div className="text-[10px] font-mono-sci uppercase text-[#f4c36d]">Miller Plane (h k l)</div>
        <div className="grid grid-cols-3 gap-2">
          {([
            ['h', s.millerH, (v: number) => s.setMiller(v, s.millerK, s.millerL)],
            ['k', s.millerK, (v: number) => s.setMiller(s.millerH, v, s.millerL)],
            ['l', s.millerL, (v: number) => s.setMiller(s.millerH, s.millerK, v)],
          ] as const).map(([label, val, fn]) => (
            <label key={label} className="space-y-0.5 text-center">
              <span className="text-[10px] font-mono-sci text-[#7b8aa1]">{label}: {val}</span>
              <input type="range" min={0} max={3} step={1} value={val} onChange={(e) => fn(Number(e.target.value))} className="chem-slider" />
            </label>
          ))}
        </div>
      </div>

      <label className="block space-y-1">
        <div className="flex justify-between text-[10.5px] font-mono-sci"><span>Lattice a</span><span className="text-[#7dd3fc]">{aVal.toFixed(3)} Å</span></div>
        <input type="range" min={0.85} max={1.25} step={0.01} value={s.latticeScale} onChange={(e) => s.setLatticeScale(Number(e.target.value))} className="chem-slider" />
      </label>

      <div className="grid grid-cols-2 gap-1.5 text-[10.5px] font-mono-sci">
        <div className="p-2 rounded bg-[#0c1017] border border-[#20293a]"><span className="text-[#7b8aa1] block">Z / APF</span>{c.z} · {(c.apf * 100).toFixed(0)}%</div>
        <div className="p-2 rounded bg-[#0c1017] border border-[#20293a]"><span className="text-[#7b8aa1] block">Coord.</span>{c.coordination}</div>
        <div className="p-2 rounded bg-[#0c1017] border border-[#20293a]"><span className="text-[#7b8aa1] block">Density ρ</span>{density.toFixed(2)} g/cm³</div>
        <div className="p-2 rounded bg-[#0c1017] border border-[#20293a]"><span className="text-[#7b8aa1] block">d_hkl / 2θ</span>{dSpace ? `${dSpace.toFixed(2)}Å / ${twoTheta ? `${twoTheta.toFixed(1)}°` : '—'}` : '—'}</div>
      </div>
      <p className="text-[11px] text-[#a8b4c7]">{c.notes}</p>
    </div>
  );
}

export function ResearchBenchInspector() {
  const s = useChemStore();
  const [massInputs, setMassInputs] = useState<Record<string, number>>({});
  const [searchQuery, setSearchQuery] = useState('');
  const [pubchemResult, setPubchemResult] = useState<CompoundRecord | null>(null);
  const [pubchemMsg, setPubchemMsg] = useState<string>('');
  const [pubchemLoading, setPubchemLoading] = useState(false);

  const rxn = REACTIONS.find((r) => r.id === s.selectedReactionId) ?? REACTIONS[0];
  const balanced = useMemo(() => balanceEquation(s.benchEquation), [s.benchEquation]);
  const stoich = useMemo(() => {
    if (!balanced.ok) return null;
    const masses: Record<string, number> = {};
    for (const r of balanced.reactants) {
      masses[r.species.raw] = massInputs[r.species.raw] ?? 10;
    }
    try {
      return calculateStoichiometry(balanced, masses, getAtomicMass);
    } catch {
      return null;
    }
  }, [balanced, massInputs]);

  const filteredCompounds = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return COMPOUNDS.slice(0, 6);
    return COMPOUNDS.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.formula.toLowerCase().includes(q) ||
        c.classLabel.toLowerCase().includes(q)
    ).slice(0, 8);
  }, [searchQuery]);

  const runPubChem = async () => {
    if (!searchQuery.trim()) return;
    setPubchemLoading(true);
    setPubchemMsg('');
    const res = await lookupPubChemCompound(searchQuery);
    setPubchemLoading(false);
    if (res.ok && res.record) {
      setPubchemResult(res.record);
      setPubchemMsg(res.cached ? 'Loaded from IndexedDB cache.' : 'Live PubChem PUG REST result cached.');
    } else {
      setPubchemResult(null);
      setPubchemMsg(res.error ?? 'Lookup unavailable.');
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <ProvenancePill label="Exact BigInt Balancer" tone="green" />
        <h2 className="font-display text-base font-semibold text-[#eef0f4] mt-1">Research Bench & Reactions</h2>
      </div>

      {/* Live Equation Balancer */}
      <div className="space-y-1.5">
        <div className="text-[10px] font-mono-sci uppercase text-[#7b8aa1]">Chemical Equation Balancer</div>
        <textarea
          rows={2}
          value={s.benchEquation}
          onChange={(e) => s.setBenchEquation(e.target.value)}
          className="w-full bg-[#0c1017] border border-[#20293a] focus:border-[#38bdf8] rounded p-2 text-[11px] font-mono-sci text-[#eef0f4] outline-none resize-none"
          placeholder="Fe + O2 -> Fe2O3"
        />
        <div className={`p-2 rounded border text-[11px] font-mono-sci ${balanced.ok ? 'border-[#34d399]/35 bg-[#34d399]/8 text-[#6ee7b7]' : 'border-[#f43f5e]/40 bg-[#f43f5e]/10 text-[#fecdd3]'}`}>
          {balanced.ok ? (
            <div className="space-y-1">
              <div className="flex items-start gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                <span className="break-words">{balanced.formattedEquation}</span>
              </div>
              <div className="text-[9.5px] text-[#a7f3d0]">
                Conserved: {balanced.elementChecks.map((c) => `${c.element}(${c.lhs})`).join(' ')} · Δq={balanced.chargeCheck.lhs - balanced.chargeCheck.rhs}
              </div>
            </div>
          ) : (
            <div className="flex items-start gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
              <span>{balanced.error}</span>
            </div>
          )}
        </div>
      </div>

      {/* Stoichiometry / Limiting Reagent */}
      {stoich?.ok && (
        <div className="p-2 rounded bg-[#0c1017] border border-[#20293a] space-y-1.5">
          <div className="flex justify-between text-[9.5px] font-mono-sci uppercase text-[#7b8aa1]">
            <span>Stoichiometry (g)</span>
            <span className="text-[#f4c36d]">Limiting: {stoich.limitingReagent ?? '—'}</span>
          </div>
          {stoich.reactants.map((r) => (
            <div key={r.raw} className="flex items-center justify-between gap-2 text-[10.5px] font-mono-sci">
              <span className={r.isLimiting ? 'text-[#f4c36d]' : 'text-[#eef0f4]'}>{r.raw}</span>
              <input
                type="number"
                min={0}
                step={1}
                value={massInputs[r.raw] ?? 10}
                onChange={(e) => setMassInputs((prev) => ({ ...prev, [r.raw]: Math.max(0, Number(e.target.value)) }))}
                className="w-16 bg-[#161c28] border border-[#20293a] rounded px-1.5 py-0.5 text-right text-[#eef0f4]"
              />
            </div>
          ))}
          <div className="pt-1 border-t border-[#182030] space-y-0.5 text-[10px] font-mono-sci text-[#6ee7b7]">
            {stoich.products.map((p) => (
              <div key={p.raw} className="flex justify-between">
                <span>Yield {p.raw}</span>
                <span>{p.finalMassG.toFixed(2)} g ({p.finalMoles.toFixed(3)} mol)</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Curated Bench Reaction Selector */}
      <div className="space-y-1.5">
        <div className="text-[10px] font-mono-sci uppercase text-[#7b8aa1]">Bench Reaction Demo</div>
        <select
          value={s.selectedReactionId}
          onChange={(e) => {
            const found = REACTIONS.find((x) => x.id === e.target.value);
            s.setSelectedReactionId(e.target.value);
            if (found) s.setBenchEquation(found.equation);
          }}
          className="w-full bg-[#0c1017] border border-[#20293a] rounded px-2 py-1.5 text-xs text-[#eef0f4]"
        >
          {REACTIONS.map((r) => (
            <option key={r.id} value={r.id}>
              {r.safety === 'restricted' ? '⚠ ' : ''}{r.name}
            </option>
          ))}
        </select>
        {rxn.safety === 'restricted' && (
          <div className="p-2 rounded border border-[#f59e0b]/40 bg-[#f59e0b]/10 text-[10px] text-[#fde68a] flex gap-1.5">
            <ShieldAlert className="w-3.5 h-3.5 shrink-0 mt-0.5" />
            <span>{rxn.safetyNote}</span>
          </div>
        )}
        <div className="grid grid-cols-2 gap-2">
          <label className="text-[10px] font-mono-sci text-[#a8b4c7]">
            Hotplate: {s.benchHotplateTempC}°C
            <input type="range" min={25} max={240} value={s.benchHotplateTempC} onChange={(e) => s.setBenchHotplateTempC(Number(e.target.value))} className="chem-slider mt-1" />
          </label>
          <label className="text-[10px] font-mono-sci text-[#a8b4c7]">
            Stir: {s.benchStirRpm} RPM
            <input type="range" min={0} max={1200} step={20} value={s.benchStirRpm} onChange={(e) => s.setBenchStirRpm(Number(e.target.value))} className="chem-slider mt-1" />
          </label>
        </div>
      </div>

      {/* Compound Search + Live PubChem */}
      <div className="space-y-1.5 pt-2 border-t border-[#1c2435]">
        <div className="text-[10px] font-mono-sci uppercase text-[#7b8aa1]">Compound DB + PubChem PUG REST</div>
        <div className="flex gap-1">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search aspirin, glucose, NaCl..."
            className="flex-1 bg-[#0c1017] border border-[#20293a] rounded px-2 py-1 text-xs text-[#eef0f4] outline-none focus:border-[#38bdf8]"
          />
          <button
            type="button"
            onClick={runPubChem}
            disabled={pubchemLoading}
            className="px-2 py-1 rounded border border-[#38bdf8]/50 bg-[#38bdf8]/12 text-[#7dd3fc] text-[10px] font-mono-sci inline-flex items-center gap-1"
          >
            <Globe className="w-3 h-3" /> {pubchemLoading ? '...' : 'Live'}
          </button>
        </div>
        {pubchemMsg && <div className="text-[10px] text-[#a8b4c7]">{pubchemMsg}</div>}
        {pubchemResult && (
          <div className="p-2 rounded border border-[#38bdf8]/40 bg-[#38bdf8]/10 text-[10.5px] font-mono-sci">
            <div className="text-[#eef0f4] font-semibold">{pubchemResult.name} ({pubchemResult.formula})</div>
            <div className="text-[#7dd3fc]">CID {pubchemResult.pubchemCid} · {pubchemResult.molarMass.toFixed(2)} g/mol</div>
            <div className="text-[9.5px] text-[#a8b4c7] break-all">{pubchemResult.smiles}</div>
          </div>
        )}
        <div className="max-h-32 overflow-y-auto space-y-1">
          {filteredCompounds.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                if (c.moleculeTemplateId) {
                  s.loadMoleculeTemplate(c.moleculeTemplateId);
                  s.setActiveLab('molecular');
                }
              }}
              className="w-full text-left px-2 py-1.5 rounded bg-[#0c1017] border border-[#20293a] hover:border-[#324059] text-[10.5px] flex justify-between items-center"
            >
              <span className="text-[#eef0f4] truncate">{c.name}</span>
              <span className="font-mono-sci text-[#7b8aa1] ml-2 shrink-0">{c.formula}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
