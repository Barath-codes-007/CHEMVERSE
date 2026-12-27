export type LabId =
  | 'universe'
  | 'atomic'
  | 'molecular'
  | 'organic'
  | 'inorganic'
  | 'physical'
  | 'analytical'
  | 'electrochemistry'
  | 'crystallography'
  | 'research';

export type ProvenanceTag =
  | 'verified_local'
  | 'pubchem_live'
  | 'analytic_model'
  | 'heuristic_model'
  | 'safety_abstracted';

export type ElementCategory =
  | 'alkali-metal'
  | 'alkaline-earth'
  | 'transition-metal'
  | 'post-transition'
  | 'metalloid'
  | 'reactive-nonmetal'
  | 'halogen'
  | 'noble-gas'
  | 'lanthanide'
  | 'actinide'
  | 'unknown';

export type MatterPhase = 'solid' | 'liquid' | 'gas' | 'unknown';

export interface ElementIsotope {
  massNumber: number;
  label: string;
  abundance?: number; // % natural abundance if stable
  stable: boolean;
  halfLife?: string;
}

export interface ElementData {
  z: number;
  symbol: string;
  name: string;
  mass: number; // Standard atomic weight (u)
  category: ElementCategory;
  period: number;
  group: number | null; // null for lanthanides/actinides display layout
  block: 's' | 'p' | 'd' | 'f';
  shells: number[];
  electronConfig: string;
  electronegativity: number | null; // Pauling scale
  atomicRadius: number | null; // pm (empirical / calculated)
  ionizationEnergy: number | null; // 1st IE in kJ/mol
  electronAffinity: number | null; // kJ/mol
  oxidationStates: number[];
  density: number | null; // g/cm³ (g/L for gases noted in metadata)
  meltingPoint: number | null; // K
  boilingPoint: number | null; // K
  phase: MatterPhase;
  discovered: string;
  cpkColor: string;
  isotopes: ElementIsotope[];
  compounds: string[];
  summary: string;
}

export interface AtomNode {
  id: string;
  element: string;
  position: [number, number, number];
  formalCharge?: number;
  label?: string;
}

export type BondOrder = 1 | 2 | 3 | 1.5; // 1.5 = aromatic

export interface BondEdge {
  id: string;
  from: string;
  to: string;
  order: BondOrder;
}

export interface MoleculeData {
  id: string;
  name: string;
  formula: string;
  description?: string;
  atoms: AtomNode[];
  bonds: BondEdge[];
  charge: number;
  source: ProvenanceTag;
  smiles?: string;
  inchi?: string;
}

export type MolecularRepresentation =
  | 'ball-and-stick'
  | 'space-filling'
  | 'stick'
  | 'wireframe'
  | 'electron-density'
  | 'esp';

export type CompoundDomain = 'organic' | 'inorganic' | 'biomolecule' | 'coordination';

export interface CompoundRecord {
  id: string;
  name: string;
  formula: string;
  molarMass: number;
  domain: CompoundDomain;
  classLabel: string;
  smiles: string;
  cas?: string;
  pubchemCid?: number;
  stateSTP: MatterPhase;
  density?: number;
  meltingPointK?: number;
  boilingPointK?: number;
  hazardLevel: 'low' | 'moderate' | 'high' | 'restricted';
  hazardNote: string;
  source: ProvenanceTag;
  moleculeTemplateId?: string;
  description: string;
}

export type ReactionConfidence = 'known' | 'predicted' | 'hypothetical' | 'unsupported';

export type ReactionSafety = 'safe' | 'educational' | 'restricted';

export interface ReactionRecord {
  id: string;
  name: string;
  equation: string;
  classification: string;
  conditions: string;
  deltaHKJ?: number; // Standard enthalpy change kJ/mol rxn
  deltaSJ?: number; // J/(mol·K)
  eaKJ?: number; // Activation energy kJ/mol
  confidence: ReactionConfidence;
  safety: ReactionSafety;
  safetyNote?: string;
  source: string;
  limitations: string;
  visualPreset?: 'precipitation' | 'gas' | 'acid-base' | 'redox' | 'combustion-abstract' | 'equilibrium';
}

export type QualityTier = 'low' | 'balanced' | 'high';

export interface SavedExperiment {
  id: string;
  title: string;
  lab: LabId;
  createdAt: string;
  notes: string;
  parameters: Record<string, number | string | boolean>;
  moleculeSnapshot?: MoleculeData;
  equation?: string;
}
