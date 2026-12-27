export interface SpectralPeak {
  position: number; // cm⁻¹ for IR, nm for UV-Vis, ppm for NMR, m/z for MS
  intensity: number; // 0..1
  width?: number;
  label: string;
}

export interface SpectrumDataset {
  id: string;
  compound: string;
  formula: string;
  technique: 'IR' | 'UV-Vis' | '1H-NMR' | 'MS';
  xUnit: string;
  xMin: number;
  xMax: number;
  reverseX?: boolean;
  yLabel: string;
  peaks: SpectralPeak[];
  notes: string;
}

export const REFERENCE_SPECTRA: SpectrumDataset[] = [
  {
    id: 'ethanol-ir',
    compound: 'Ethanol',
    formula: 'C₂H₅OH',
    technique: 'IR',
    xUnit: 'cm⁻¹',
    xMin: 500,
    xMax: 4000,
    reverseX: true,
    yLabel: 'Absorbance (rel.)',
    peaks: [
      { position: 3340, intensity: 0.92, width: 170, label: 'O–H stretch (broad H-bonded)' },
      { position: 2970, intensity: 0.72, width: 45, label: 'C–H sp³ stretch' },
      { position: 2880, intensity: 0.50, width: 40, label: 'CH₂ sym. stretch' },
      { position: 1455, intensity: 0.35, width: 35, label: 'CH₃ bend' },
      { position: 1380, intensity: 0.42, width: 30, label: 'O–H in-plane bend' },
      { position: 1050, intensity: 0.88, width: 38, label: 'C–O primary alcohol stretch' },
      { position: 880, intensity: 0.32, width: 28, label: 'C–C stretch' },
    ],
    notes: 'Schematic reference peaks based on NIST/SDBS IR band positions.',
  },
  {
    id: 'acetone-ir',
    compound: 'Acetone',
    formula: 'C₃H₆O',
    technique: 'IR',
    xUnit: 'cm⁻¹',
    xMin: 500,
    xMax: 4000,
    reverseX: true,
    yLabel: 'Absorbance (rel.)',
    peaks: [
      { position: 3005, intensity: 0.38, width: 42, label: 'C–H stretch' },
      { position: 1715, intensity: 0.98, width: 32, label: 'C=O ketone carbonyl (strong)' },
      { position: 1422, intensity: 0.45, width: 30, label: 'CH₃ asym. bend' },
      { position: 1362, intensity: 0.65, width: 26, label: 'CH₃ sym. umbrella' },
      { position: 1222, intensity: 0.75, width: 32, label: 'C–CO–C stretch' },
      { position: 530, intensity: 0.40, width: 24, label: 'C=O deformation' },
    ],
    notes: 'Sharp intense carbonyl peak at 1715 cm⁻¹ distinguishes ketones from alcohols.',
  },
  {
    id: 'ethanol-nmr',
    compound: 'Ethanol (CDCl₃)',
    formula: 'C₂H₅OH',
    technique: '1H-NMR',
    xUnit: 'ppm',
    xMin: 0,
    xMax: 10,
    reverseX: true,
    yLabel: 'Intensity (rel.)',
    peaks: [
      { position: 3.74, intensity: 0.25, width: 0.05, label: 'CH₂ q (1)' },
      { position: 3.67, intensity: 0.72, width: 0.05, label: 'CH₂ q (3)' },
      { position: 3.60, intensity: 0.72, width: 0.05, label: 'CH₂ q (3)' },
      { position: 3.53, intensity: 0.25, width: 0.05, label: 'CH₂ q (1) — 2H' },
      { position: 2.60, intensity: 0.45, width: 0.16, label: 'OH broad singlet (1H)' },
      { position: 1.29, intensity: 0.48, width: 0.05, label: 'CH₃ t (1)' },
      { position: 1.22, intensity: 0.96, width: 0.05, label: 'CH₃ t (2) — 3H' },
      { position: 1.15, intensity: 0.48, width: 0.05, label: 'CH₃ t (1)' },
    ],
    notes: 'Classic ethyl quartet (δ 3.64) + triplet (δ 1.22) splitting pattern (J ≈ 7 Hz).',
  },
  {
    id: 'cuso4-uvvis',
    compound: 'Copper(II) Sulfate (aq)',
    formula: 'CuSO₄·5H₂O',
    technique: 'UV-Vis',
    xUnit: 'nm',
    xMin: 350,
    xMax: 900,
    yLabel: 'Molar Absorbance (norm.)',
    peaks: [
      { position: 810, intensity: 0.96, width: 95, label: 'd–d transition (λmax ≈ 810 nm)' },
      { position: 660, intensity: 0.28, width: 70, label: 'Red edge absorption (cyan transmitted)' },
    ],
    notes: 'Absorbs red/near-IR light; transmits characteristic cyan-blue aqueous color.',
  },
  {
    id: 'ethanol-ms',
    compound: 'Ethanol (EI-MS)',
    formula: 'C₂H₅OH',
    technique: 'MS',
    xUnit: 'm/z',
    xMin: 10,
    xMax: 60,
    yLabel: 'Rel. Abundance',
    peaks: [
      { position: 27, intensity: 0.22, width: 0.4, label: 'C₂H₃⁺' },
      { position: 29, intensity: 0.25, width: 0.4, label: 'C₂H₅⁺' },
      { position: 31, intensity: 1.00, width: 0.4, label: 'CH₂OH⁺ (base peak)' },
      { position: 45, intensity: 0.42, width: 0.4, label: '[M–H]⁺' },
      { position: 46, intensity: 0.18, width: 0.4, label: 'M⁺• (molecular ion)' },
    ],
    notes: 'Alpha-cleavage loss of •CH₃ produces diagnostic m/z 31 base peak.',
  },
];
