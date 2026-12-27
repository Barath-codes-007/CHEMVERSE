import { create } from 'zustand';
import type {
  BondOrder,
  LabId,
  MolecularRepresentation,
  MoleculeData,
  QualityTier,
} from '../engine/types';
import { MOLECULE_TEMPLATES, cloneMolecule } from '../data/moleculeTemplates';
import { findBondBetween, idealBondLength } from '../engine/chemistry/geometry';
import type { IndicatorId, TitrationType } from '../engine/physics/acidBase';
import type { ReactionOrder } from '../engine/physics/kinetics';

export type EditorTool = 'select' | 'add-atom' | 'bond' | 'delete';
export type AtomRenderMode = 'quantum' | 'bohr';

interface ChemStore {
  // Navigation
  activeLab: LabId;
  setActiveLab: (lab: LabId) => void;

  // Global environment
  temperatureK: number;
  setTemperatureK: (t: number) => void;
  pressureBar: number;
  setPressureBar: (p: number) => void;
  simPaused: boolean;
  toggleSimPaused: () => void;

  // Atomic Lab
  selectedZ: number;
  setSelectedZ: (z: number) => void;
  atomRenderMode: AtomRenderMode;
  setAtomRenderMode: (m: AtomRenderMode) => void;
  orbitalN: number;
  orbitalL: number;
  orbitalM: number;
  setOrbital: (n: number, l: number, m: number) => void;
  ionCharge: number;
  setIonCharge: (q: number) => void;
  selectedIsotopeIdx: number;
  setSelectedIsotopeIdx: (i: number) => void;

  // Molecular Studio
  molecule: MoleculeData;
  molHistory: MoleculeData[];
  molFuture: MoleculeData[];
  representation: MolecularRepresentation;
  setRepresentation: (r: MolecularRepresentation) => void;
  editorTool: EditorTool;
  setEditorTool: (t: EditorTool) => void;
  activeElementBrush: string;
  setActiveElementBrush: (el: string) => void;
  activeBondOrder: BondOrder;
  setActiveBondOrder: (o: BondOrder) => void;
  selectedAtomIds: string[];
  selectAtom: (id: string, multi?: boolean) => void;
  clearSelection: () => void;
  loadMoleculeTemplate: (templateId: string) => void;
  setMolecule: (mol: MoleculeData, pushHistory?: boolean) => void;
  addAtomNear: (parentId: string | null) => void;
  removeAtom: (id: string) => void;
  connectOrCycleBond: (idA: string, idB: string) => void;
  undoMolecule: () => void;
  redoMolecule: () => void;

  // Organic mechanism lab
  mechanismType: 'sn2' | 'sn1';
  setMechanismType: (m: 'sn2' | 'sn1') => void;
  mechanismProgress: number; // 0..1
  setMechanismProgress: (p: number) => void;
  mechanismPlaying: boolean;
  setMechanismPlaying: (v: boolean) => void;

  // Inorganic VSEPR / CFT
  vseprId: string;
  setVseprId: (id: string) => void;
  ligandIdx: number;
  setLigandIdx: (idx: number) => void;
  dElectronCount: number;
  setDElectronCount: (n: number) => void;

  // Physical chemistry
  kineticsOrder: ReactionOrder;
  setKineticsOrder: (o: ReactionOrder) => void;
  activationEnergyKJ: number;
  setActivationEnergyKJ: (ea: number) => void;
  initialConcM: number;
  setInitialConcM: (c: number) => void;
  deltaHKJ: number;
  setDeltaHKJ: (dh: number) => void;
  deltaSJ: number;
  setDeltaSJ: (ds: number) => void;

  // Analytical chemistry
  titrationType: TitrationType;
  setTitrationType: (t: TitrationType) => void;
  titrantVolML: number;
  setTitrantVolML: (v: number) => void;
  indicatorId: IndicatorId;
  setIndicatorId: (id: IndicatorId) => void;
  selectedSpectrumId: string;
  setSelectedSpectrumId: (id: string) => void;
  cuvetteConcM: number;
  setCuvetteConcM: (c: number) => void;
  cuvetteWavelengthNm: number;
  setCuvetteWavelengthNm: (wl: number) => void;

  // Electrochemistry
  leftHalfCellId: string;
  rightHalfCellId: string;
  setHalfCells: (leftId: string, rightId: string) => void;
  leftConcM: number;
  rightConcM: number;
  setCellConcs: (left: number, right: number) => void;

  // Crystallography
  crystalId: string;
  setCrystalId: (id: string) => void;
  millerH: number;
  millerK: number;
  millerL: number;
  setMiller: (h: number, k: number, l: number) => void;
  latticeScale: number; // multiplier around default a
  setLatticeScale: (s: number) => void;
  showSupercell: boolean;
  setShowSupercell: (v: boolean) => void;

  // Research Lab / Bench
  selectedReactionId: string;
  setSelectedReactionId: (id: string) => void;
  benchEquation: string;
  setBenchEquation: (eq: string) => void;
  benchHotplateTempC: number;
  setBenchHotplateTempC: (t: number) => void;
  benchStirRpm: number;
  setBenchStirRpm: (r: number) => void;

  // UI & Preferences
  quality: QualityTier;
  setQuality: (q: QualityTier) => void;
  reducedMotion: boolean;
  setReducedMotion: (v: boolean) => void;
  inspectorOpen: boolean;
  setInspectorOpen: (v: boolean) => void;
  modal: 'none' | 'periodic' | 'diagnostics' | 'experiments';
  setModal: (m: 'none' | 'periodic' | 'diagnostics' | 'experiments') => void;
  fps: number;
  drawCalls: number;
  setTelemetry: (fps: number, drawCalls: number) => void;
}

const initialMolecule = cloneMolecule(
  MOLECULE_TEMPLATES.find((m) => m.id === 'benzene') ?? MOLECULE_TEMPLATES[0]
);

export const useChemStore = create<ChemStore>((set, get) => ({
  activeLab: 'universe',
  setActiveLab: (lab) => set({ activeLab: lab }),

  temperatureK: 298.15,
  setTemperatureK: (t) => set({ temperatureK: Math.max(150, Math.min(800, t)) }),
  pressureBar: 1.0,
  setPressureBar: (p) => set({ pressureBar: Math.max(0.01, Math.min(260, p)) }),
  simPaused: false,
  toggleSimPaused: () => set((s) => ({ simPaused: !s.simPaused })),

  selectedZ: 6, // Carbon
  setSelectedZ: (z) => set({ selectedZ: Math.max(1, Math.min(118, z)), ionCharge: 0, selectedIsotopeIdx: 0 }),
  atomRenderMode: 'quantum',
  setAtomRenderMode: (atomRenderMode) => set({ atomRenderMode }),
  orbitalN: 3,
  orbitalL: 2,
  orbitalM: 0,
  setOrbital: (n, l, m) => set({ orbitalN: n, orbitalL: l, orbitalM: m }),
  ionCharge: 0,
  setIonCharge: (ionCharge) => set({ ionCharge: Math.max(-4, Math.min(6, ionCharge)) }),
  selectedIsotopeIdx: 0,
  setSelectedIsotopeIdx: (selectedIsotopeIdx) => set({ selectedIsotopeIdx }),

  molecule: initialMolecule,
  molHistory: [],
  molFuture: [],
  representation: 'ball-and-stick',
  setRepresentation: (representation) => set({ representation }),
  editorTool: 'select',
  setEditorTool: (editorTool) => set({ editorTool }),
  activeElementBrush: 'C',
  setActiveElementBrush: (activeElementBrush) => set({ activeElementBrush }),
  activeBondOrder: 1,
  setActiveBondOrder: (activeBondOrder) => set({ activeBondOrder }),
  selectedAtomIds: [],
  selectAtom: (id, multi = false) =>
    set((s) => {
      if (!multi) {
        return { selectedAtomIds: s.selectedAtomIds[0] === id && s.selectedAtomIds.length === 1 ? [] : [id] };
      }
      return {
        selectedAtomIds: s.selectedAtomIds.includes(id)
          ? s.selectedAtomIds.filter((x) => x !== id)
          : [...s.selectedAtomIds, id],
      };
    }),
  clearSelection: () => set({ selectedAtomIds: [] }),

  loadMoleculeTemplate: (templateId) => {
    const found = MOLECULE_TEMPLATES.find((m) => m.id === templateId);
    if (!found) return;
    set((s) => ({
      molHistory: [...s.molHistory.slice(-19), cloneMolecule(s.molecule)],
      molFuture: [],
      molecule: cloneMolecule(found),
      selectedAtomIds: [],
    }));
  },

  setMolecule: (mol, pushHistory = true) =>
    set((s) => ({
      molHistory: pushHistory ? [...s.molHistory.slice(-19), cloneMolecule(s.molecule)] : s.molHistory,
      molFuture: pushHistory ? [] : s.molFuture,
      molecule: cloneMolecule(mol),
      selectedAtomIds: [],
    })),

  addAtomNear: (parentId) => {
    const s = get();
    const next = cloneMolecule(s.molecule);
    const id = `u${Date.now().toString(36).slice(-4)}${next.atoms.length}`;
    const el = s.activeElementBrush;
    let pos: [number, number, number] = [0, 0, 0];

    if (parentId) {
      const parent = next.atoms.find((a) => a.id === parentId);
      if (parent) {
        const len = idealBondLength(parent.element, el, s.activeBondOrder);
        const angle = next.atoms.length * 1.15;
        const elev = ((next.atoms.length % 3) - 1) * 0.55;
        pos = [
          parent.position[0] + len * Math.cos(angle) * Math.cos(elev),
          parent.position[1] + len * Math.sin(elev),
          parent.position[2] + len * Math.sin(angle) * Math.cos(elev),
        ];
        next.bonds.push({
          id: `ub${Date.now().toString(36).slice(-4)}${next.bonds.length}`,
          from: parent.id,
          to: id,
          order: s.activeBondOrder,
        });
      }
    } else if (next.atoms.length > 0) {
      pos = [1.8 + (next.atoms.length % 3) * 0.6, (next.atoms.length % 2) * 0.6, 0];
    }

    next.atoms.push({ id, element: el, position: pos });
    next.smiles = undefined;
    next.source = 'heuristic_model';
    set({
      molHistory: [...s.molHistory.slice(-19), cloneMolecule(s.molecule)],
      molFuture: [],
      molecule: next,
      selectedAtomIds: [id],
    });
  },

  removeAtom: (id) => {
    const s = get();
    const next = cloneMolecule(s.molecule);
    next.atoms = next.atoms.filter((a) => a.id !== id);
    next.bonds = next.bonds.filter((b) => b.from !== id && b.to !== id);
    next.smiles = undefined;
    next.source = 'heuristic_model';
    set({
      molHistory: [...s.molHistory.slice(-19), cloneMolecule(s.molecule)],
      molFuture: [],
      molecule: next,
      selectedAtomIds: s.selectedAtomIds.filter((x) => x !== id),
    });
  },

  connectOrCycleBond: (idA, idB) => {
    if (idA === idB) return;
    const s = get();
    const next = cloneMolecule(s.molecule);
    const existing = findBondBetween(next.bonds, idA, idB);
    if (existing) {
      existing.order = existing.order === 1 ? 2 : existing.order === 2 ? 3 : existing.order === 3 ? 1.5 : 1;
    } else {
      next.bonds.push({
        id: `b${Date.now().toString(36).slice(-4)}${next.bonds.length}`,
        from: idA,
        to: idB,
        order: s.activeBondOrder,
      });
    }
    next.smiles = undefined;
    next.source = 'heuristic_model';
    set({
      molHistory: [...s.molHistory.slice(-19), cloneMolecule(s.molecule)],
      molFuture: [],
      molecule: next,
    });
  },

  undoMolecule: () =>
    set((s) => {
      if (s.molHistory.length === 0) return s;
      const prev = s.molHistory[s.molHistory.length - 1];
      return {
        molecule: prev,
        molHistory: s.molHistory.slice(0, -1),
        molFuture: [cloneMolecule(s.molecule), ...s.molFuture.slice(0, 19)],
        selectedAtomIds: [],
      };
    }),

  redoMolecule: () =>
    set((s) => {
      if (s.molFuture.length === 0) return s;
      const next = s.molFuture[0];
      return {
        molecule: next,
        molHistory: [...s.molHistory.slice(-19), cloneMolecule(s.molecule)],
        molFuture: s.molFuture.slice(1),
        selectedAtomIds: [],
      };
    }),

  mechanismType: 'sn2',
  setMechanismType: (mechanismType) => set({ mechanismType, mechanismProgress: 0 }),
  mechanismProgress: 0.35,
  setMechanismProgress: (p) => set({ mechanismProgress: Math.max(0, Math.min(1, p)) }),
  mechanismPlaying: true,
  setMechanismPlaying: (mechanismPlaying) => set({ mechanismPlaying }),

  vseprId: 'octahedral',
  setVseprId: (vseprId) => set({ vseprId }),
  ligandIdx: 4, // H2O default
  setLigandIdx: (ligandIdx) => set({ ligandIdx }),
  dElectronCount: 6,
  setDElectronCount: (dElectronCount) => set({ dElectronCount: Math.max(1, Math.min(10, dElectronCount)) }),

  kineticsOrder: 1,
  setKineticsOrder: (kineticsOrder) => set({ kineticsOrder }),
  activationEnergyKJ: 48,
  setActivationEnergyKJ: (activationEnergyKJ) => set({ activationEnergyKJ }),
  initialConcM: 1.0,
  setInitialConcM: (initialConcM) => set({ initialConcM }),
  deltaHKJ: -57.3,
  setDeltaHKJ: (deltaHKJ) => set({ deltaHKJ }),
  deltaSJ: 80.7,
  setDeltaSJ: (deltaSJ) => set({ deltaSJ }),

  titrationType: 'weak-acid-strong-base',
  setTitrationType: (titrationType) => set({ titrationType }),
  titrantVolML: 18,
  setTitrantVolML: (titrantVolML) => set({ titrantVolML: Math.max(0, Math.min(50, titrantVolML)) }),
  indicatorId: 'phenolphthalein',
  setIndicatorId: (indicatorId) => set({ indicatorId }),
  selectedSpectrumId: 'ethanol-ir',
  setSelectedSpectrumId: (selectedSpectrumId) => set({ selectedSpectrumId }),
  cuvetteConcM: 0.15,
  setCuvetteConcM: (cuvetteConcM) => set({ cuvetteConcM: Math.max(0.005, Math.min(0.6, cuvetteConcM)) }),
  cuvetteWavelengthNm: 660,
  setCuvetteWavelengthNm: (cuvetteWavelengthNm) => set({ cuvetteWavelengthNm }),

  leftHalfCellId: 'zn',
  rightHalfCellId: 'cu',
  setHalfCells: (leftHalfCellId, rightHalfCellId) => set({ leftHalfCellId, rightHalfCellId }),
  leftConcM: 1.0,
  rightConcM: 1.0,
  setCellConcs: (leftConcM, rightConcM) => set({ leftConcM, rightConcM }),

  crystalId: 'nacl',
  setCrystalId: (crystalId) => set({ crystalId }),
  millerH: 1,
  millerK: 1,
  millerL: 1,
  setMiller: (millerH, millerK, millerL) => set({ millerH, millerK, millerL }),
  latticeScale: 1.0,
  setLatticeScale: (latticeScale) => set({ latticeScale }),
  showSupercell: false,
  setShowSupercell: (showSupercell) => set({ showSupercell }),

  selectedReactionId: 'daniell-redox',
  setSelectedReactionId: (selectedReactionId) => set({ selectedReactionId }),
  benchEquation: 'KMnO4 + HCl -> KCl + MnCl2 + H2O + Cl2',
  setBenchEquation: (benchEquation) => set({ benchEquation }),
  benchHotplateTempC: 25,
  setBenchHotplateTempC: (benchHotplateTempC) => set({ benchHotplateTempC }),
  benchStirRpm: 320,
  setBenchStirRpm: (benchStirRpm) => set({ benchStirRpm }),

  quality: 'balanced',
  setQuality: (quality) => set({ quality }),
  reducedMotion: false,
  setReducedMotion: (reducedMotion) => set({ reducedMotion }),
  inspectorOpen: true,
  setInspectorOpen: (inspectorOpen) => set({ inspectorOpen }),
  modal: 'none',
  setModal: (modal) => set({ modal }),
  fps: 60,
  drawCalls: 0,
  setTelemetry: (fps, drawCalls) => set({ fps, drawCalls }),
}));
