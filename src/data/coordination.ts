export interface VseprGeometry {
  id: string;
  stericNumber: number;
  lonePairs: number;
  shapeName: string;
  idealAngle: string;
  hybridization: string;
  example: string;
  ligands: Array<[number, number, number]>;
  lonePairDirs: Array<[number, number, number]>;
}

export const VSEPR_GEOMETRIES: VseprGeometry[] = [
  {
    id: 'linear',
    stericNumber: 2,
    lonePairs: 0,
    shapeName: 'Linear',
    idealAngle: '180°',
    hybridization: 'sp',
    example: 'CO₂, BeCl₂',
    ligands: [[-1.55, 0, 0], [1.55, 0, 0]],
    lonePairDirs: [],
  },
  {
    id: 'trigonal-planar',
    stericNumber: 3,
    lonePairs: 0,
    shapeName: 'Trigonal Planar',
    idealAngle: '120°',
    hybridization: 'sp²',
    example: 'BF₃, CO₃²⁻',
    ligands: [[0, 1.55, 0], [-1.34, -0.77, 0], [1.34, -0.77, 0]],
    lonePairDirs: [],
  },
  {
    id: 'bent-3',
    stericNumber: 3,
    lonePairs: 1,
    shapeName: 'Bent (Angular)',
    idealAngle: '< 120° (119°)',
    hybridization: 'sp²',
    example: 'SO₂, O₃',
    ligands: [[-1.34, -0.77, 0], [1.34, -0.77, 0]],
    lonePairDirs: [[0, 1.25, 0]],
  },
  {
    id: 'tetrahedral',
    stericNumber: 4,
    lonePairs: 0,
    shapeName: 'Tetrahedral',
    idealAngle: '109.5°',
    hybridization: 'sp³',
    example: 'CH₄, NH₄⁺',
    ligands: [
      [0.9, 0.9, 0.9],
      [-0.9, -0.9, 0.9],
      [-0.9, 0.9, -0.9],
      [0.9, -0.9, -0.9],
    ],
    lonePairDirs: [],
  },
  {
    id: 'trigonal-pyramidal',
    stericNumber: 4,
    lonePairs: 1,
    shapeName: 'Trigonal Pyramidal',
    idealAngle: '107.0°',
    hybridization: 'sp³',
    example: 'NH₃, PCl₃',
    ligands: [
      [1.45, -0.45, 0],
      [-0.72, -0.45, 1.25],
      [-0.72, -0.45, -1.25],
    ],
    lonePairDirs: [[0, 1.25, 0]],
  },
  {
    id: 'bent-4',
    stericNumber: 4,
    lonePairs: 2,
    shapeName: 'Bent (H₂O type)',
    idealAngle: '104.5°',
    hybridization: 'sp³',
    example: 'H₂O, H₂S',
    ligands: [[-1.22, -0.82, 0], [1.22, -0.82, 0]],
    lonePairDirs: [[0, 0.72, 0.95], [0, 0.72, -0.95]],
  },
  {
    id: 'trigonal-bipyramidal',
    stericNumber: 5,
    lonePairs: 0,
    shapeName: 'Trigonal Bipyramidal',
    idealAngle: '90° / 120°',
    hybridization: 'sp³d',
    example: 'PCl₅',
    ligands: [
      [0, 1.65, 0],
      [0, -1.65, 0],
      [1.5, 0, 0],
      [-0.75, 0, 1.3],
      [-0.75, 0, -1.3],
    ],
    lonePairDirs: [],
  },
  {
    id: 'octahedral',
    stericNumber: 6,
    lonePairs: 0,
    shapeName: 'Octahedral',
    idealAngle: '90°',
    hybridization: 'sp³d²',
    example: 'SF₆, [Fe(CN)₆]³⁻',
    ligands: [
      [1.55, 0, 0],
      [-1.55, 0, 0],
      [0, 1.55, 0],
      [0, -1.55, 0],
      [0, 0, 1.55],
      [0, 0, -1.55],
    ],
    lonePairDirs: [],
  },
  {
    id: 'square-planar',
    stericNumber: 6,
    lonePairs: 2,
    shapeName: 'Square Planar',
    idealAngle: '90°',
    hybridization: 'sp³d²',
    example: 'XeF₄, Cisplatin',
    ligands: [
      [1.55, 0, 0],
      [-1.55, 0, 0],
      [0, 0, 1.55],
      [0, 0, -1.55],
    ],
    lonePairDirs: [[0, 1.25, 0], [0, -1.25, 0]],
  },
];

export interface LigandField {
  formula: string;
  name: string;
  strength: 'weak' | 'intermediate' | 'strong';
  deltaOKJ: number; // Illustrative Δo splitting scale in kJ/mol for typical M²⁺/M³⁺ hexacomplex
}

export const SPECTROCHEMICAL_LIGANDS: LigandField[] = [
  { formula: 'I⁻', name: 'Iodide', strength: 'weak', deltaOKJ: 90 },
  { formula: 'Br⁻', name: 'Bromide', strength: 'weak', deltaOKJ: 105 },
  { formula: 'Cl⁻', name: 'Chloride', strength: 'weak', deltaOKJ: 120 },
  { formula: 'F⁻', name: 'Fluoride', strength: 'weak', deltaOKJ: 145 },
  { formula: 'H₂O', name: 'Aqua', strength: 'intermediate', deltaOKJ: 190 },
  { formula: 'NH₃', name: 'Ammine', strength: 'intermediate', deltaOKJ: 245 },
  { formula: 'en', name: 'Ethylenediamine', strength: 'strong', deltaOKJ: 285 },
  { formula: 'CN⁻', name: 'Cyanide', strength: 'strong', deltaOKJ: 390 },
  { formula: 'CO', name: 'Carbonyl', strength: 'strong', deltaOKJ: 430 },
];
