import {
  Atom,
  Beaker,
  Box,
  Compass,
  FlaskConical,
  Gauge,
  Hexagon,
  Orbit,
  PanelRightClose,
  PanelRightOpen,
  Pause,
  Play,
  Save,
  Settings,
  Table2,
  TestTube2,
  Zap,
} from 'lucide-react';
import { useChemStore } from '../store/useChemStore';
import type { LabId } from '../engine/types';
import {
  AtomicInspector,
  InorganicInspector,
  MolecularInspector,
  OrganicInspector,
  UniverseInspector,
} from './labs/PrimaryInspectors';
import {
  AnalyticalInspector,
  CrystalInspector,
  ElectrochemInspector,
  PhysicalInspector,
  ResearchBenchInspector,
} from './labs/ScienceInspectors';
import { PeriodicTableModal } from './PeriodicTableModal';
import { DiagnosticsModal } from './DiagnosticsModal';
import { ExperimentsModal } from './ExperimentsModal';

const NAV_LABS: Array<{ id: LabId; label: string; short: string; Icon: typeof Atom }> = [
  { id: 'universe', label: 'Universe Hub', short: 'Hub', Icon: Compass },
  { id: 'atomic', label: 'Atomic Lab', short: 'Atom', Icon: Atom },
  { id: 'molecular', label: 'Molecular Studio', short: 'Mol', Icon: Hexagon },
  { id: 'organic', label: 'Organic Lab', short: 'Org', Icon: Orbit },
  { id: 'inorganic', label: 'Inorganic & CFT', short: 'Inorg', Icon: Box },
  { id: 'physical', label: 'Physical Chem', short: 'Phys', Icon: Gauge },
  { id: 'analytical', label: 'Analytical Lab', short: 'Spec', Icon: TestTube2 },
  { id: 'electrochemistry', label: 'Electrochemistry', short: 'Volt', Icon: Zap },
  { id: 'crystallography', label: 'Crystallography', short: 'Crys', Icon: Box },
  { id: 'research', label: 'Research Bench', short: 'Bench', Icon: FlaskConical },
];

export function Shell({ children }: { children: React.ReactNode }) {
  const s = useChemStore();
  const activeMeta = NAV_LABS.find((l) => l.id === s.activeLab) ?? NAV_LABS[0];

  return (
    <div className={`relative w-full h-full flex flex-col bg-[#07090d] text-[#eef0f4] overflow-hidden ${s.reducedMotion ? 'reduced-motion' : ''}`}>
      {/* Non-blocking subtle film grain */}
      <div className="chem-grain fixed inset-0 pointer-events-none z-40" aria-hidden="true" />

      {/* Top Observatory Instrument Bar */}
      <header className="relative z-30 h-12 shrink-0 px-3 flex items-center justify-between border-b border-[#20293a] bg-[#0a0e15]/95 backdrop-blur-sm">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => s.setActiveLab('universe')}
            className="flex items-center gap-2 focus-visible:outline-2 rounded px-1"
            aria-label="Go to CHEMVERSE Universe Hub"
          >
            <Beaker className="w-4 h-4 text-[#38bdf8]" aria-hidden="true" />
            <span className="font-display font-bold tracking-[0.06em] text-sm text-[#eef0f4]">CHEMVERSE</span>
          </button>
          <span className="h-4 w-px bg-[#20293a] hidden sm:block" aria-hidden="true" />
          <span className="hidden sm:inline font-mono-sci text-[11px] text-[#7dd3fc] uppercase tracking-wider truncate">
            {activeMeta.label}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => s.setModal('periodic')}
            className="px-2.5 py-1.5 rounded border border-[#20293a] hover:border-[#38bdf8]/60 bg-[#10151e] text-[11px] font-mono-sci text-[#eef0f4] inline-flex items-center gap-1.5 transition-colors"
          >
            <Table2 className="w-3.5 h-3.5 text-[#38bdf8]" aria-hidden="true" />
            <span className="hidden md:inline">118 Elements</span>
          </button>
          <button
            type="button"
            onClick={() => s.setModal('experiments')}
            className="px-2.5 py-1.5 rounded border border-[#20293a] hover:border-[#38bdf8]/60 bg-[#10151e] text-[11px] font-mono-sci text-[#eef0f4] inline-flex items-center gap-1.5 transition-colors"
          >
            <Save className="w-3.5 h-3.5 text-[#e5a94c]" aria-hidden="true" />
            <span className="hidden md:inline">Experiments</span>
          </button>
          <button
            type="button"
            onClick={s.toggleSimPaused}
            aria-label={s.simPaused ? 'Resume simulation' : 'Pause simulation'}
            className="p-1.5 rounded border border-[#20293a] hover:border-[#38bdf8]/60 bg-[#10151e] text-[#a8b4c7] hover:text-[#eef0f4]"
          >
            {s.simPaused ? <Play className="w-3.5 h-3.5 text-[#34d399]" /> : <Pause className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={() => s.setModal('diagnostics')}
            aria-label="Open system diagnostics and settings"
            className="p-1.5 rounded border border-[#20293a] hover:border-[#38bdf8]/60 bg-[#10151e] text-[#a8b4c7] hover:text-[#eef0f4]"
          >
            <Settings className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => s.setInspectorOpen(!s.inspectorOpen)}
            aria-label={s.inspectorOpen ? 'Hide inspector panel' : 'Show inspector panel'}
            className="p-1.5 rounded border border-[#20293a] hover:border-[#38bdf8]/60 bg-[#10151e] text-[#a8b4c7] hover:text-[#eef0f4]"
          >
            {s.inspectorOpen ? <PanelRightClose className="w-3.5 h-3.5" /> : <PanelRightOpen className="w-3.5 h-3.5" />}
          </button>
        </div>
      </header>

      {/* Main Workspace */}
      <div className="flex-1 min-h-0 flex relative overflow-hidden">
        {/* Left Compact Lab Wing Rail */}
        <nav
          aria-label="Laboratory wings"
          className="relative z-20 w-14 sm:w-16 shrink-0 border-r border-[#20293a] bg-[#0a0e15]/95 flex flex-col items-center py-2 gap-1 overflow-y-auto"
        >
          {NAV_LABS.map(({ id, label, short, Icon }) => {
            const active = s.activeLab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => s.setActiveLab(id)}
                title={label}
                aria-label={label}
                aria-current={active ? 'page' : undefined}
                className={`w-11 sm:w-12 py-1.5 rounded border flex flex-col items-center justify-center gap-0.5 transition-colors ${
                  active
                    ? 'border-[#38bdf8]/65 bg-[#38bdf8]/14 text-[#7dd3fc]'
                    : 'border-transparent text-[#7b8aa1] hover:text-[#eef0f4] hover:bg-[#141c28]'
                }`}
              >
                <Icon className="w-4 h-4" aria-hidden="true" />
                <span className="text-[8.5px] font-mono-sci leading-none">{short}</span>
              </button>
            );
          })}
        </nav>

        {/* Full-Viewport 3D Stage */}
        <main id="main-content" className="flex-1 min-w-0 relative bg-[#07090d]">
          {children}

          {/* Subtle bottom-left live telemetry strip */}
          <div className="pointer-events-none absolute bottom-3 left-3 z-10 flex items-center gap-2 px-2.5 py-1 rounded border border-[#20293a] bg-[#0a0e15]/82 backdrop-blur-sm font-mono-sci text-[10px] text-[#a8b4c7]">
            <span className={`w-1.5 h-1.5 rounded-full ${s.simPaused ? 'bg-[#f59e0b]' : 'bg-[#34d399] anim-pulse'}`} aria-hidden="true" />
            <span>{s.simPaused ? 'PAUSED' : 'LIVE'}</span>
            <span className="text-[#324059]">|</span>
            <span>{s.fps} FPS</span>
            <span className="text-[#324059]">|</span>
            <span>{s.temperatureK.toFixed(0)} K</span>
            <span className="text-[#324059]">|</span>
            <span>{s.pressureBar.toFixed(2)} bar</span>
            <span className="hidden sm:inline text-[#324059]">|</span>
            <span className="hidden sm:inline uppercase">{s.quality}</span>
          </div>
        </main>

        {/* Right Scientific Inspector Drawer */}
        {s.inspectorOpen && (
          <aside
            aria-label="Scientific inspector"
            className="relative z-20 w-[308px] sm:w-[332px] shrink-0 border-l border-[#20293a] bg-[#0e131c]/96 backdrop-blur-sm p-4 overflow-y-auto anim-settle"
          >
            {s.activeLab === 'universe' && <UniverseInspector />}
            {s.activeLab === 'atomic' && <AtomicInspector />}
            {s.activeLab === 'molecular' && <MolecularInspector />}
            {s.activeLab === 'organic' && <OrganicInspector />}
            {s.activeLab === 'inorganic' && <InorganicInspector />}
            {s.activeLab === 'physical' && <PhysicalInspector />}
            {s.activeLab === 'analytical' && <AnalyticalInspector />}
            {s.activeLab === 'electrochemistry' && <ElectrochemInspector />}
            {s.activeLab === 'crystallography' && <CrystalInspector />}
            {s.activeLab === 'research' && <ResearchBenchInspector />}
          </aside>
        )}
      </div>

      {/* Overlays */}
      <PeriodicTableModal />
      <DiagnosticsModal />
      <ExperimentsModal />
    </div>
  );
}
