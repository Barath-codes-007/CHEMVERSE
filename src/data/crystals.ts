export interface CrystalSite {
  pos: [number, number, number]; // Fractional coordinates [0..1]
  element: string;
  color: string;
  radius: number; // display scale
}

export interface CrystalStructure {
  id: string;
  name: string;
  system: string;
  spaceGroup: string;
  example: string;
  molarMass: number;
  z: number; // atoms / formula units per cell
  coordination: string;
  apf: number; // atomic packing factor (0..1)
  defaultA: number; // Å
  sites: CrystalSite[];
  bondsCutoff: number; // fractional distance cutoff
  notes: string;
}

function corners(el: string, color: string, r: number): CrystalSite[] {
  const out: CrystalSite[] = [];
  for (const x of [0, 1]) {
    for (const y of [0, 1]) {
      for (const z of [0, 1]) {
        out.push({ pos: [x, y, z], element: el, color, radius: r });
      }
    }
  }
  return out;
}

function faces(el: string, color: string, r: number): CrystalSite[] {
  return [
    { pos: [0.5, 0.5, 0], element: el, color, radius: r },
    { pos: [0.5, 0.5, 1], element: el, color, radius: r },
    { pos: [0.5, 0, 0.5], element: el, color, radius: r },
    { pos: [0.5, 1, 0.5], element: el, color, radius: r },
    { pos: [0, 0.5, 0.5], element: el, color, radius: r },
    { pos: [1, 0.5, 0.5], element: el, color, radius: r },
  ];
}

function edges(el: string, color: string, r: number): CrystalSite[] {
  return [
    { pos: [0.5, 0, 0], element: el, color, radius: r },
    { pos: [0.5, 1, 0], element: el, color, radius: r },
    { pos: [0.5, 0, 1], element: el, color, radius: r },
    { pos: [0.5, 1, 1], element: el, color, radius: r },
    { pos: [0, 0.5, 0], element: el, color, radius: r },
    { pos: [1, 0.5, 0], element: el, color, radius: r },
    { pos: [0, 0.5, 1], element: el, color, radius: r },
    { pos: [1, 0.5, 1], element: el, color, radius: r },
    { pos: [0, 0, 0.5], element: el, color, radius: r },
    { pos: [1, 0, 0.5], element: el, color, radius: r },
    { pos: [0, 1, 0.5], element: el, color, radius: r },
    { pos: [1, 1, 0.5], element: el, color, radius: r },
  ];
}

export const CRYSTAL_STRUCTURES: CrystalStructure[] = [
  {
    id: 'sc',
    name: 'Simple Cubic (SC)',
    system: 'Cubic',
    spaceGroup: 'Pm3̄m',
    example: 'α-Polonium (Po)',
    molarMass: 208.98,
    z: 1,
    coordination: '6',
    apf: 0.524,
    defaultA: 3.35,
    sites: corners('Po', '#8ab4f8', 0.24),
    bondsCutoff: 1.05,
    notes: 'Only element adopting simple cubic packing at atmospheric pressure is α-Po.',
  },
  {
    id: 'bcc',
    name: 'Body-Centered Cubic (BCC)',
    system: 'Cubic',
    spaceGroup: 'Im3̄m',
    example: 'α-Iron (Fe)',
    molarMass: 55.845,
    z: 2,
    coordination: '8',
    apf: 0.68,
    defaultA: 2.87,
    sites: [...corners('Fe', '#e07a5f', 0.21), { pos: [0.5, 0.5, 0.5], element: 'Fe', color: '#e07a5f', radius: 0.21 }],
    bondsCutoff: 0.92,
    notes: 'Characteristic of Fe, Cr, W, Mo, and alkali metals.',
  },
  {
    id: 'fcc',
    name: 'Face-Centered Cubic (FCC)',
    system: 'Cubic',
    spaceGroup: 'Fm3̄m',
    example: 'Copper (Cu)',
    molarMass: 63.546,
    z: 4,
    coordination: '12',
    apf: 0.74,
    defaultA: 3.61,
    sites: [...corners('Cu', '#d97736', 0.2), ...faces('Cu', '#d97736', 0.2)],
    bondsCutoff: 0.74,
    notes: 'Close-packed ABCABC stacking shared by Cu, Ag, Au, Al, Ni, and Pt.',
  },
  {
    id: 'diamond',
    name: 'Diamond Cubic',
    system: 'Cubic',
    spaceGroup: 'Fd3̄m',
    example: 'Diamond (C)',
    molarMass: 12.011,
    z: 8,
    coordination: '4 (tetrahedral)',
    apf: 0.34,
    defaultA: 3.567,
    sites: [
      ...corners('C', '#9aa6b8', 0.16),
      ...faces('C', '#9aa6b8', 0.16),
      { pos: [0.25, 0.25, 0.25], element: 'C', color: '#38bdf8', radius: 0.16 },
      { pos: [0.75, 0.75, 0.25], element: 'C', color: '#38bdf8', radius: 0.16 },
      { pos: [0.75, 0.25, 0.75], element: 'C', color: '#38bdf8', radius: 0.16 },
      { pos: [0.25, 0.75, 0.75], element: 'C', color: '#38bdf8', radius: 0.16 },
    ],
    bondsCutoff: 0.48,
    notes: 'Open directional sp³ covalent network; also adopted by Si and Ge semiconductors.',
  },
  {
    id: 'nacl',
    name: 'Rock Salt (NaCl)',
    system: 'Cubic',
    spaceGroup: 'Fm3̄m',
    example: 'Sodium Chloride (NaCl)',
    molarMass: 58.44,
    z: 4,
    coordination: '6 : 6 (octahedral)',
    apf: 0.67,
    defaultA: 5.64,
    sites: [
      ...corners('Cl⁻', '#34d399', 0.21),
      ...faces('Cl⁻', '#34d399', 0.21),
      ...edges('Na⁺', '#a78bfa', 0.14),
      { pos: [0.5, 0.5, 0.5], element: 'Na⁺', color: '#a78bfa', radius: 0.14 },
    ],
    bondsCutoff: 0.54,
    notes: 'Two interpenetrating FCC sublattices shifted by (½, 0, 0).',
  },
  {
    id: 'cscl',
    name: 'Cesium Chloride (CsCl)',
    system: 'Cubic',
    spaceGroup: 'Pm3̄m',
    example: 'CsCl',
    molarMass: 168.36,
    z: 1,
    coordination: '8 : 8',
    apf: 0.68,
    defaultA: 4.12,
    sites: [
      ...corners('Cl⁻', '#34d399', 0.22),
      { pos: [0.5, 0.5, 0.5], element: 'Cs⁺', color: '#e5a94c', radius: 0.24 },
    ],
    bondsCutoff: 0.9,
    notes: 'Simple cubic lattice with a two-atom ionic basis.',
  },
  {
    id: 'zincblende',
    name: 'Zinc Blende (ZnS)',
    system: 'Cubic',
    spaceGroup: 'F4̄3m',
    example: 'Sphalerite (ZnS)',
    molarMass: 97.47,
    z: 4,
    coordination: '4 : 4 (tetrahedral)',
    apf: 0.61,
    defaultA: 5.41,
    sites: [
      ...corners('S²⁻', '#facc15', 0.19),
      ...faces('S²⁻', '#facc15', 0.19),
      { pos: [0.25, 0.25, 0.25], element: 'Zn²⁺', color: '#94a3b8', radius: 0.14 },
      { pos: [0.75, 0.75, 0.25], element: 'Zn²⁺', color: '#94a3b8', radius: 0.14 },
      { pos: [0.75, 0.25, 0.75], element: 'Zn²⁺', color: '#94a3b8', radius: 0.14 },
      { pos: [0.25, 0.75, 0.75], element: 'Zn²⁺', color: '#94a3b8', radius: 0.14 },
    ],
    bondsCutoff: 0.48,
    notes: 'Non-centrosymmetric analog of diamond cubic; basis of GaAs and CdTe optoelectronics.',
  },
  {
    id: 'perovskite',
    name: 'Cubic Perovskite (ABO₃)',
    system: 'Cubic',
    spaceGroup: 'Pm3̄m',
    example: 'SrTiO₃',
    molarMass: 183.49,
    z: 1,
    coordination: 'Ti: 6, Sr: 12',
    apf: 0.72,
    defaultA: 3.905,
    sites: [
      ...corners('Sr²⁺', '#34d399', 0.18),
      { pos: [0.5, 0.5, 0.5], element: 'Ti⁴⁺', color: '#38bdf8', radius: 0.15 },
      ...faces('O²⁻', '#f43f5e', 0.13),
    ],
    bondsCutoff: 0.53,
    notes: 'Corner-sharing BO₆ octahedra framework central to photovoltaics & ferroelectrics.',
  },
];
