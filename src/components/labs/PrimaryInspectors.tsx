import { useMemo } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Play,
  Pause,
  Plus,
  Redo2,
  RefreshCw,
  Trash2,
  Undo2,
  Upload,
  Wand2,
} from 'lucide-react';
import { useChemStore } from '../../store/useChemStore';
import { CATEGORY_META, ELEMENT_BY_Z, getAtomicMass } from '../../data/elements';
import { MOLECULE_TEMPLATES } from '../../data/moleculeTemplates';
import { ORBITAL_PRESETS } from '../../engine/physics/quantum';
import { validateMolecule } from '../../engine/chemistry/valence';
import { detectFunctionalGroups, generateHeuristicSMILES } from '../../engine/chemistry/smiles';
import { measureMoleculeGeometry, relaxMoleculeGeometry } from '../../engine/chemistry/geometry';
import { exportToMolV2000, exportToXYZ, importFromMolV2000, importFromXYZ } from '../../engine/chemistry/moleculeIO';
import { computeMolarMass, parseChemicalFormula } from '../../engine/chemistry/formulaParser';
import { VSEPR_GEOMETRIES, SPECTROCHEMICAL_LIGANDS } from '../../data/coordination';
import { EnergyProfileChart } from '../charts/ScientificCharts';
import type { BondOrder, LabId, MolecularRepresentation } from '../../engine/types';

export function ProvenancePill({ label, tone = 'cyan' }: { label: string; tone?: 'cyan' | 'amber' | 'green' | 'violet' }) {
  const cls =
    tone === 'amber'
      ? 'border-[#e5a94c]/40 text-[#f4c36d] bg-[#e5a94c]/10'
      : tone === 'green'
        ? 'border-[#34d399]/40 text-[#6ee7b7] bg-[#34d399]/10'
        : tone === 'violet'
          ? 'border-[#a78bfa]/40 text-[#c4b5fd] bg-[#a78bfa]/10'
          : 'border-[#38bdf8]/40 text-[#7dd3fc] bg-[#38bdf8]/10';
  return (
    <span className={`inline-flex items-center px-1.5 py-0.5 rounded border font-mono-sci text-[9px] uppercase tracking-wider ${cls}`}>
      {label}
    </span>
  );
}

const WING_DIRECTORY: Array<{ id: LabId; name: string; desc: string }> = [
  { id: 'atomic', name: 'Atomic Exploration', desc: '118 elements, ψₙ,ₗ,ₘ orbitals & isotopes' },
  { id: 'molecular', name: 'Molecular Studio', desc: '3D builder, valence, SMILES & XYZ/MOL I/O' },
  { id: 'organic', name: 'Organic Chemistry', desc: 'SN2/SN1 inversion & reaction coordinate' },
  { id: 'inorganic', name: 'Inorganic & CFT', desc: 'VSEPR geometries & Δo crystal field splitting' },
  { id: 'physical', name: 'Physical Chemistry', desc: 'Arrhenius kinetics, ΔG(T), phase & MD gas' },
  { id: 'analytical', name: 'Analytical Lab', desc: '3D titration, Beer-Lambert & spectra' },
  { id: 'electrochemistry', name: 'Electrochemistry', desc: 'Galvanic cells, Nernst & electron flow' },
  { id: 'crystallography', name: 'Crystallography', desc: 'Unit cells, Miller (hkl) planes & Bragg law' },
  { id: 'research', name: 'Research Bench', desc: 'Equation balancer, stoichiometry & PubChem' },
];

export function UniverseInspector() {
  const setActiveLab = useChemStore((s) => s.setActiveLab);
  const setModal = useChemStore((s) => s.setModal);
  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <div className="flex items-center gap-2">
          <ProvenancePill label="Observatory Hub" />
          <ProvenancePill label="118 Elements" tone="green" />
        </div>
        <h2 className="font-display text-lg font-semibold tracking-tight text-[#eef0f4]">
          Chemistry Universe
        </h2>
        <p className="text-xs text-[#a8b4c7] leading-relaxed">
          Orbit the 118-element constellation and click any glowing wing beacon — or jump directly below.
        </p>
      </div>

      <button
        type="button"
        onClick={() => setModal('periodic')}
        className="w-full py-2 px-3 rounded border border-[#38bdf8]/50 bg-[#38bdf8]/12 hover:bg-[#38bdf8]/20 text-[#7dd3fc] text-xs font-medium transition-colors"
      >
        Open Full 118-Element Periodic Table
      </button>

      <div className="space-y-1.5">
        <div className="text-[10px] font-mono-sci uppercase tracking-wider text-[#7b8aa1]">Laboratory Wings</div>
        <div className="space-y-1">
          {WING_DIRECTORY.map((w) => (
            <button
              key={w.id}
              type="button"
              onClick={() => setActiveLab(w.id)}
              className="w-full text-left px-2.5 py-2 rounded border border-[#20293a] bg-[#0c1017]/80 hover:border-[#38bdf8]/60 hover:bg-[#131b29] transition-colors"
            >
              <div className="text-xs font-medium text-[#eef0f4]">{w.name}</div>
              <div className="text-[10.5px] text-[#7b8aa1]">{w.desc}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export function AtomicInspector() {
  const s = useChemStore();
  const el = ELEMENT_BY_Z.get(s.selectedZ) ?? ELEMENT_BY_Z.get(6)!;
  const iso = el.isotopes[s.selectedIsotopeIdx] ?? el.isotopes[0];
  const neutrons = iso?.massNumber ? Math.max(0, iso.massNumber - el.z) : Math.max(0, Math.round(el.mass) - el.z);
  const electrons = Math.max(0, el.z - s.ionCharge);
  const cat = CATEGORY_META[el.category];

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-1.5 mb-1">
            <ProvenancePill label={s.atomRenderMode === 'quantum' ? 'Analytic ψₙ,ₗ,ₘ' : 'Simplified Bohr'} tone={s.atomRenderMode === 'quantum' ? 'violet' : 'amber'} />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-mono-sci text-2xl font-semibold text-[#eef0f4]">{el.symbol}</span>
            <span className="font-display text-base text-[#eef0f4]">{el.name}</span>
          </div>
          <div className="text-[11px] font-mono-sci" style={{ color: cat.color }}>
            Z = {el.z} · {cat.label} · Block {el.block}
          </div>
        </div>
        <button
          type="button"
          onClick={() => s.setModal('periodic')}
          className="px-2.5 py-1.5 rounded border border-[#324059] bg-[#161c28] hover:border-[#38bdf8] text-[10.5px] font-mono-sci text-[#eef0f4]"
        >
          118 Table
        </button>
      </div>

      {/* Mode toggle with explicit scientific honesty */}
      <div className="grid grid-cols-2 gap-1 p-0.5 rounded bg-[#0c1017] border border-[#20293a]">
        <button
          type="button"
          onClick={() => s.setAtomRenderMode('quantum')}
          className={`py-1.5 text-[11px] font-medium rounded transition-colors ${
            s.atomRenderMode === 'quantum' ? 'bg-[#38bdf8]/20 text-[#7dd3fc] border border-[#38bdf8]/40' : 'text-[#7b8aa1]'
          }`}
        >
          Quantum Orbitals
        </button>
        <button
          type="button"
          onClick={() => s.setAtomRenderMode('bohr')}
          className={`py-1.5 text-[11px] font-medium rounded transition-colors ${
            s.atomRenderMode === 'bohr' ? 'bg-[#e5a94c]/20 text-[#f4c36d] border border-[#e5a94c]/40' : 'text-[#7b8aa1]'
          }`}
        >
          Shell Schematic
        </button>
      </div>

      {s.atomRenderMode === 'bohr' && (
        <div className="p-2 rounded border border-[#e5a94c]/35 bg-[#e5a94c]/8 text-[10.5px] text-[#f4c36d] leading-snug">
          Simplified educational schematic only — real electrons occupy quantum probability distributions, not fixed circular orbits.
        </div>
      )}

      {s.atomRenderMode === 'quantum' && (
        <div className="space-y-1.5">
          <div className="text-[10px] font-mono-sci uppercase tracking-wider text-[#7b8aa1]">
            Hydrogenic Orbital ψₙ,ₗ,ₘ (+cyan / −amber phase)
          </div>
          <div className="grid grid-cols-4 gap-1">
            {ORBITAL_PRESETS.slice(0, 12).map((o) => {
              const active = o.n === s.orbitalN && o.l === s.orbitalL && o.m === s.orbitalM;
              return (
                <button
                  key={o.label}
                  type="button"
                  onClick={() => s.setOrbital(o.n, o.l, o.m)}
                  className={`py-1 rounded border text-[10.5px] font-mono-sci transition-colors ${
                    active
                      ? 'border-[#38bdf8] bg-[#38bdf8]/20 text-[#7dd3fc]'
                      : 'border-[#20293a] bg-[#0c1017] text-[#a8b4c7] hover:border-[#324059]'
                  }`}
                >
                  {o.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Isotope & Ion controls */}
      <div className="grid grid-cols-2 gap-2.5">
        <label className="space-y-1">
          <span className="text-[10px] font-mono-sci uppercase text-[#7b8aa1]">Isotope</span>
          <select
            value={s.selectedIsotopeIdx}
            onChange={(e) => s.setSelectedIsotopeIdx(Number(e.target.value))}
            className="w-full bg-[#0c1017] border border-[#20293a] rounded px-2 py-1 text-[11px] font-mono-sci text-[#eef0f4]"
          >
            {el.isotopes.map((is, i) => (
              <option key={i} value={i}>
                {is.label} {is.abundance ? `(${is.abundance}%)` : is.stable ? '' : '★'}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-1">
          <span className="text-[10px] font-mono-sci uppercase text-[#7b8aa1]">
            Ion Charge: {s.ionCharge > 0 ? `+${s.ionCharge}` : s.ionCharge}
          </span>
          <input
            type="range"
            min={-4}
            max={6}
            step={1}
            value={s.ionCharge}
            onChange={(e) => s.setIonCharge(Number(e.target.value))}
            className="chem-slider mt-2"
          />
        </label>
      </div>

      {/* Subatomic count strip */}
      <div className="grid grid-cols-3 gap-1.5 text-center">
        {[
          { k: 'Protons', v: el.z, c: 'text-[#fb7185]' },
          { k: 'Neutrons', v: neutrons, c: 'text-[#a8b4c7]' },
          { k: 'Electrons', v: electrons, c: 'text-[#7dd3fc]' },
        ].map((item) => (
          <div key={item.k} className="p-2 rounded bg-[#0c1017] border border-[#20293a]">
            <div className={`font-mono-sci text-sm font-semibold ${item.c}`}>{item.v}</div>
            <div className="text-[9.5px] text-[#7b8aa1]">{item.k}</div>
          </div>
        ))}
      </div>

      {/* Electron configuration */}
      <div className="p-2.5 rounded bg-[#0c1017] border border-[#20293a] space-y-1">
        <div className="text-[10px] font-mono-sci uppercase text-[#7b8aa1]">Configuration</div>
        <div className="font-mono-sci text-xs text-[#eef0f4]">{el.electronConfig}</div>
        <div className="text-[10.5px] font-mono-sci text-[#7b8aa1]">Shells: {el.shells.join(' · ')}</div>
      </div>

      {/* Verified physical data grid */}
      <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-[11px]">
        {[
          ['Atomic Mass', `${el.mass} u`],
          ['Electroneg.', el.electronegativity ?? '—'],
          ['Radius', el.atomicRadius ? `${el.atomicRadius} pm` : '—'],
          ['1st IE', el.ionizationEnergy ? `${el.ionizationEnergy} kJ/mol` : '—'],
          ['E. Affinity', el.electronAffinity !== null ? `${el.electronAffinity} kJ/mol` : '—'],
          ['Density', el.density !== null ? `${el.density} g/cm³` : '—'],
          ['Melting Pt', el.meltingPoint ? `${el.meltingPoint} K` : '—'],
          ['Boiling Pt', el.boilingPoint ? `${el.boilingPoint} K` : '—'],
          ['Phase (STP)', el.phase],
          ['Oxidation', el.oxidationStates.join(', ')],
        ].map(([k, v]) => (
          <div key={String(k)} className="flex justify-between border-b border-[#182030] pb-1">
            <span className="text-[#7b8aa1]">{k}</span>
            <span className="font-mono-sci text-[#eef0f4]">{v}</span>
          </div>
        ))}
      </div>

      <p className="text-[11px] text-[#a8b4c7] leading-relaxed">{el.summary}</p>
      <div className="text-[10px] text-[#7b8aa1]">
        <strong className="text-[#a8b4c7]">Key compounds:</strong> {el.compounds.join(', ')}
        <br />
        <strong className="text-[#a8b4c7]">Discovered:</strong> {el.discovered}
      </div>
    </div>
  );
}

const BRUSH_ELEMENTS = ['C', 'H', 'N', 'O', 'F', 'P', 'S', 'Cl', 'Br', 'I', 'Na', 'Fe', 'Cu', 'Pt'];
const REPS: Array<{ id: MolecularRepresentation; label: string }> = [
  { id: 'ball-and-stick', label: 'Ball & Stick' },
  { id: 'space-filling', label: 'Space-Fill' },
  { id: 'stick', label: 'Stick' },
  { id: 'wireframe', label: 'Wire' },
  { id: 'electron-density', label: 'e⁻ Density' },
  { id: 'esp', label: 'ESP Tint' },
];

export function MolecularInspector() {
  const s = useChemStore();
  const validation = useMemo(() => validateMolecule(s.molecule), [s.molecule]);
  const smiles = useMemo(() => generateHeuristicSMILES(s.molecule), [s.molecule]);
  const groups = useMemo(() => detectFunctionalGroups(s.molecule), [s.molecule]);
  const geom = useMemo(() => measureMoleculeGeometry(s.molecule), [s.molecule]);
  const molarMass = useMemo(() => {
    try {
      return computeMolarMass(parseChemicalFormula(validation.formulaHill).counts, getAtomicMass);
    } catch {
      return 0;
    }
  }, [validation.formulaHill]);

  const downloadFile = (content: string, filename: string) => {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    file.text().then((txt) => {
      try {
        const lower = file.name.toLowerCase();
        const mol = lower.endsWith('.mol')
          ? importFromMolV2000(txt)
          : lower.endsWith('.xyz')
            ? importFromXYZ(txt, file.name)
            : JSON.parse(txt);
        if (mol?.atoms && mol?.bonds) s.setMolecule(mol);
      } catch (err) {
        alert(err instanceof Error ? err.message : 'Failed to import molecular structure.');
      }
    });
    e.target.value = '';
  };

  return (
    <div className="space-y-3.5">
      <div className="flex items-start justify-between gap-2">
        <div>
          <ProvenancePill
            label={s.molecule.source === 'verified_local' ? 'Verified Template' : 'Heuristic Layout'}
            tone={s.molecule.source === 'verified_local' ? 'green' : 'amber'}
          />
          <h2 className="font-display text-base font-semibold text-[#eef0f4] mt-1">{s.molecule.name}</h2>
          <div className="font-mono-sci text-[11px] text-[#7dd3fc]">
            {validation.formulaHill || '—'} · {molarMass.toFixed(2)} g/mol
          </div>
        </div>
        <div className="flex gap-1">
          <button
            type="button"
            onClick={s.undoMolecule}
            disabled={s.molHistory.length === 0}
            aria-label="Undo"
            className="p-1.5 rounded border border-[#20293a] bg-[#0c1017] text-[#a8b4c7] disabled:opacity-35 hover:border-[#38bdf8]"
          >
            <Undo2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={s.redoMolecule}
            disabled={s.molFuture.length === 0}
            aria-label="Redo"
            className="p-1.5 rounded border border-[#20293a] bg-[#0c1017] text-[#a8b4c7] disabled:opacity-35 hover:border-[#38bdf8]"
          >
            <Redo2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Template Loader */}
      <label className="block space-y-1">
        <span className="text-[10px] font-mono-sci uppercase text-[#7b8aa1]">Load Structure</span>
        <select
          value={MOLECULE_TEMPLATES.some((t) => t.id === s.molecule.id) ? s.molecule.id : ''}
          onChange={(e) => e.target.value && s.loadMoleculeTemplate(e.target.value)}
          className="w-full bg-[#0c1017] border border-[#20293a] rounded px-2 py-1.5 text-xs text-[#eef0f4]"
        >
          <option value="" disabled>Custom edited structure</option>
          {MOLECULE_TEMPLATES.map((t) => (
            <option key={t.id} value={t.id}>{t.name} ({t.formula})</option>
          ))}
        </select>
      </label>

      {/* Edit Tools */}
      <div className="space-y-1.5">
        <div className="text-[10px] font-mono-sci uppercase text-[#7b8aa1]">Editor Tool (click atoms in 3D)</div>
        <div className="grid grid-cols-4 gap-1">
          {([
            ['select', 'Select'],
            ['add-atom', 'Add'],
            ['bond', 'Bond'],
            ['delete', 'Erase'],
          ] as const).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => s.setEditorTool(id)}
              className={`py-1.5 rounded border text-[10.5px] font-medium transition-colors ${
                s.editorTool === id
                  ? 'border-[#38bdf8] bg-[#38bdf8]/20 text-[#7dd3fc]'
                  : 'border-[#20293a] bg-[#0c1017] text-[#a8b4c7]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-1">
          {BRUSH_ELEMENTS.map((el) => (
            <button
              key={el}
              type="button"
              onClick={() => s.setActiveElementBrush(el)}
              className={`px-1.5 py-0.5 rounded border font-mono-sci text-[10px] ${
                s.activeElementBrush === el
                  ? 'border-[#38bdf8] bg-[#38bdf8]/20 text-[#eef0f4]'
                  : 'border-[#20293a] bg-[#0c1017] text-[#7b8aa1]'
              }`}
            >
              {el}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1">
          {([1, 2, 3, 1.5] as BondOrder[]).map((o) => (
            <button
              key={o}
              type="button"
              onClick={() => s.setActiveBondOrder(o)}
              className={`flex-1 py-1 rounded border font-mono-sci text-[10px] ${
                s.activeBondOrder === o
                  ? 'border-[#e5a94c] bg-[#e5a94c]/20 text-[#f4c36d]'
                  : 'border-[#20293a] bg-[#0c1017] text-[#7b8aa1]'
              }`}
            >
              {o === 1.5 ? 'Ar' : `${o}x`}
            </button>
          ))}
          <button
            type="button"
            onClick={() => s.addAtomNear(s.selectedAtomIds[0] ?? null)}
            className="px-2 py-1 rounded border border-[#34d399]/50 bg-[#34d399]/12 text-[#6ee7b7] text-[10px] inline-flex items-center gap-1"
          >
            <Plus className="w-3 h-3" /> Add
          </button>
          {s.selectedAtomIds.length > 0 && (
            <button
              type="button"
              onClick={() => s.removeAtom(s.selectedAtomIds[0])}
              aria-label="Delete selected atom"
              className="p-1 rounded border border-[#f43f5e]/50 bg-[#f43f5e]/12 text-[#fb7185]"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Representation & Relax */}
      <div className="space-y-1.5">
        <div className="text-[10px] font-mono-sci uppercase text-[#7b8aa1]">Representation</div>
        <div className="grid grid-cols-3 gap-1">
          {REPS.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => s.setRepresentation(r.id)}
              className={`py-1 px-1 rounded border text-[10px] ${
                s.representation === r.id
                  ? 'border-[#38bdf8] bg-[#38bdf8]/20 text-[#7dd3fc]'
                  : 'border-[#20293a] bg-[#0c1017] text-[#a8b4c7]'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => s.setMolecule(relaxMoleculeGeometry(s.molecule, 140))}
          className="w-full py-1.5 px-2.5 rounded border border-[#e5a94c]/45 bg-[#e5a94c]/12 hover:bg-[#e5a94c]/20 text-[#f4c36d] text-[11px] font-medium inline-flex items-center justify-center gap-1.5"
        >
          <Wand2 className="w-3.5 h-3.5" /> Optimize 3D Geometry (Heuristic VSEPR)
        </button>
      </div>

      {/* Chemical Validity Report */}
      <div className={`p-2 rounded border text-[10.5px] space-y-1 ${validation.isValid ? 'border-[#34d399]/35 bg-[#34d399]/8 text-[#a7f3d0]' : 'border-[#f43f5e]/45 bg-[#f43f5e]/10 text-[#fecdd3]'}`}>
        <div className="flex items-center gap-1.5 font-medium">
          {validation.isValid ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertTriangle className="w-3.5 h-3.5" />}
          {validation.isValid ? 'Valence check passed' : `${validation.errors.length} valence violation(s)`}
        </div>
        {validation.errors.slice(0, 2).map((er, i) => <div key={i} className="text-[10px]">{er}</div>)}
        {validation.warnings.slice(0, 2).map((wr, i) => <div key={i} className="text-[10px] text-[#f4c36d]">{wr}</div>)}
      </div>

      {/* SMILES & Functional Groups */}
      <div className="p-2 rounded bg-[#0c1017] border border-[#20293a] space-y-1">
        <div className="text-[9.5px] font-mono-sci uppercase text-[#7b8aa1]">SMILES (heuristic / template)</div>
        <div className="font-mono-sci text-[11px] text-[#eef0f4] break-all">{smiles || '—'}</div>
        {groups.length > 0 && (
          <div className="flex flex-wrap gap-1 pt-1">
            {groups.map((g) => (
              <span key={g} className="px-1.5 py-0.5 rounded bg-[#161c28] border border-[#243044] text-[9.5px] text-[#a8b4c7]">
                {g}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Geometry Metrics */}
      <div className="p-2 rounded bg-[#0c1017] border border-[#20293a] space-y-1">
        <div className="text-[9.5px] font-mono-sci uppercase text-[#7b8aa1]">
          Bond Lengths ({geom.bondLengths.length}) · Angles ({geom.bondAngles.length})
        </div>
        <div className="max-h-24 overflow-y-auto space-y-0.5 text-[10px] font-mono-sci">
          {geom.bondLengths.slice(0, 8).map((b) => (
            <div key={b.bondId} className="flex justify-between text-[#a8b4c7]">
              <span>{b.label}</span>
              <span className="text-[#eef0f4]">{b.lengthAngstrom.toFixed(2)} Å</span>
            </div>
          ))}
        </div>
      </div>

      {/* Import / Export */}
      <div className="grid grid-cols-3 gap-1">
        <button
          type="button"
          onClick={() => downloadFile(exportToXYZ(s.molecule), `${s.molecule.id}.xyz`)}
          className="py-1.5 rounded border border-[#20293a] bg-[#0c1017] hover:border-[#38bdf8] text-[10px] font-mono-sci text-[#eef0f4] inline-flex items-center justify-center gap-1"
        >
          <Download className="w-3 h-3" /> XYZ
        </button>
        <button
          type="button"
          onClick={() => downloadFile(exportToMolV2000(s.molecule), `${s.molecule.id}.mol`)}
          className="py-1.5 rounded border border-[#20293a] bg-[#0c1017] hover:border-[#38bdf8] text-[10px] font-mono-sci text-[#eef0f4] inline-flex items-center justify-center gap-1"
        >
          <Download className="w-3 h-3" /> MOL
        </button>
        <label className="py-1.5 rounded border border-[#20293a] bg-[#0c1017] hover:border-[#38bdf8] text-[10px] font-mono-sci text-[#eef0f4] inline-flex items-center justify-center gap-1 cursor-pointer">
          <Upload className="w-3 h-3" /> Import
          <input type="file" accept=".xyz,.mol,.json" onChange={handleImport} className="hidden" />
        </label>
      </div>
    </div>
  );
}

export function OrganicInspector() {
  const s = useChemStore();
  return (
    <div className="space-y-4">
      <div>
        <ProvenancePill label="Reaction Mechanism" tone="green" />
        <h2 className="font-display text-base font-semibold text-[#eef0f4] mt-1">
          Nucleophilic Substitution ({s.mechanismType.toUpperCase()})
        </h2>
        <p className="text-[11px] text-[#a8b4c7] mt-1">
          {s.mechanismType === 'sn2'
            ? 'Concerted single-step backside attack producing complete Walden stereochemical inversion.'
            : 'Two-step unimolecular ionization through a planar sp² trigonal carbocation intermediate.'}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-1 p-0.5 rounded bg-[#0c1017] border border-[#20293a]">
        {(['sn2', 'sn1'] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => s.setMechanismType(m)}
            className={`py-1.5 rounded text-xs font-mono-sci uppercase ${
              s.mechanismType === m ? 'bg-[#34d399]/20 text-[#6ee7b7] border border-[#34d399]/40' : 'text-[#7b8aa1]'
            }`}
          >
            {m} Mechanism
          </button>
        ))}
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-[10.5px] font-mono-sci text-[#a8b4c7]">
          <span>Reaction Coordinate</span>
          <span>{Math.round(s.mechanismProgress * 100)}%</span>
        </div>
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={s.mechanismProgress}
          onChange={(e) => s.setMechanismProgress(Number(e.target.value))}
          className="chem-slider"
        />
        <div className="flex gap-1.5 pt-1">
          <button
            type="button"
            onClick={() => s.setMechanismPlaying(!s.mechanismPlaying)}
            className="flex-1 py-1.5 rounded border border-[#38bdf8]/50 bg-[#38bdf8]/12 text-[#7dd3fc] text-xs inline-flex items-center justify-center gap-1.5"
          >
            {s.mechanismPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {s.mechanismPlaying ? 'Pause' : 'Animate'}
          </button>
          <button
            type="button"
            onClick={() => s.setMechanismProgress(0)}
            aria-label="Reset mechanism"
            className="px-2.5 rounded border border-[#20293a] bg-[#0c1017] text-[#a8b4c7]"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <EnergyProfileChart
        eaKJ={s.mechanismType === 'sn2' ? 84 : 112}
        deltaHKJ={-34}
        progress={s.mechanismProgress}
      />

      <div className="p-2.5 rounded bg-[#0c1017] border border-[#20293a] space-y-1 text-[11px] font-mono-sci">
        <div className="text-[#eef0f4]">
          Rate = {s.mechanismType === 'sn2' ? 'k [R–Br][HO⁻]' : 'k [R–Br]'}
        </div>
        <div className="text-[#a8b4c7] font-sans text-[10.5px]">
          {s.mechanismType === 'sn2'
            ? 'Favored by methyl/1° substrates, strong nucleophiles, and polar aprotic solvents (acetone, DMSO).'
            : 'Favored by 3° substrates, weak nucleophiles, and polar protic solvents (H₂O, ethanol); yields racemic mixture.'}
        </div>
      </div>
    </div>
  );
}

export function InorganicInspector() {
  const s = useChemStore();
  const geom = VSEPR_GEOMETRIES.find((g) => g.id === s.vseprId) ?? VSEPR_GEOMETRIES[7];
  const lig = SPECTROCHEMICAL_LIGANDS[s.ligandIdx] ?? SPECTROCHEMICAL_LIGANDS[4];

  // Crystal field splitting electron fill (t2g vs eg)
  const isLowSpin = lig.strength === 'strong';
  const fill = (() => {
    const n = s.dElectronCount;
    if (isLowSpin) {
      const t2g = Math.min(6, n);
      const eg = Math.max(0, n - 6);
      return { t2g, eg };
    }
    if (n <= 3) return { t2g: n, eg: 0 };
    if (n <= 5) return { t2g: 3, eg: n - 3 };
    if (n <= 8) return { t2g: n - 2, eg: 2 };
    return { t2g: 6, eg: n - 6 };
  })();

  return (
    <div className="space-y-4">
      <div>
        <ProvenancePill label="VSEPR + Crystal Field" />
        <h2 className="font-display text-base font-semibold text-[#eef0f4] mt-1">{geom.shapeName}</h2>
        <div className="text-[11px] font-mono-sci text-[#7dd3fc]">
          {geom.hybridization} · {geom.idealAngle} · {geom.example}
        </div>
      </div>

      <label className="block space-y-1">
        <span className="text-[10px] font-mono-sci uppercase text-[#7b8aa1]">Geometry Preset</span>
        <select
          value={s.vseprId}
          onChange={(e) => s.setVseprId(e.target.value)}
          className="w-full bg-[#0c1017] border border-[#20293a] rounded px-2 py-1.5 text-xs text-[#eef0f4]"
        >
          {VSEPR_GEOMETRIES.map((g) => (
            <option key={g.id} value={g.id}>{g.shapeName} (SN {g.stericNumber}, LP {g.lonePairs})</option>
          ))}
        </select>
      </label>

      <div className="space-y-2 p-2.5 rounded bg-[#0c1017] border border-[#20293a]">
        <div className="text-[10px] font-mono-sci uppercase text-[#7b8aa1]">Spectrochemical Ligand Field</div>
        <input
          type="range"
          min={0}
          max={SPECTROCHEMICAL_LIGANDS.length - 1}
          value={s.ligandIdx}
          onChange={(e) => s.setLigandIdx(Number(e.target.value))}
          className="chem-slider"
        />
        <div className="flex justify-between text-[11px] font-mono-sci">
          <span className="text-[#eef0f4]">{lig.formula} ({lig.name})</span>
          <span className="text-[#f4c36d]">Δo ≈ {lig.deltaOKJ} kJ/mol</span>
        </div>

        <div className="space-y-1 pt-1">
          <div className="flex justify-between text-[10px] font-mono-sci text-[#7b8aa1]">
            <span>d-electron count: d{s.dElectronCount}</span>
            <span className="text-[#7dd3fc]">{isLowSpin ? 'Low-Spin' : 'High-Spin'}</span>
          </div>
          <input
            type="range"
            min={1}
            max={10}
            value={s.dElectronCount}
            onChange={(e) => s.setDElectronCount(Number(e.target.value))}
            className="chem-slider"
          />
        </div>

        {/* Octahedral d-orbital splitting schematic */}
        <div className="pt-2 space-y-2 text-[10px] font-mono-sci">
          <div className="flex items-center justify-between">
            <span className="text-[#f4c36d]">e_g ({fill.eg}/4)</span>
            <div className="flex gap-2">
              {[0, 1].map((idx) => (
                <div key={idx} className="w-10 h-5 border-b-2 border-[#f4c36d] flex items-center justify-center text-[#eef0f4]">
                  {fill.eg > idx ? '↑' : ''}{fill.eg > idx + 2 ? '↓' : ''}
                </div>
              ))}
            </div>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[#7dd3fc]">t_2g ({fill.t2g}/6)</span>
            <div className="flex gap-1.5">
              {[0, 1, 2].map((idx) => (
                <div key={idx} className="w-8 h-5 border-b-2 border-[#38bdf8] flex items-center justify-center text-[#eef0f4]">
                  {fill.t2g > idx ? '↑' : ''}{fill.t2g > idx + 3 ? '↓' : ''}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
