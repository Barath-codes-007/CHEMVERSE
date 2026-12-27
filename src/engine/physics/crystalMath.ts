const AVOGADRO = 6.02214076e23;

/**
 * Computes theoretical crystal density ρ = (Z · M) / (N_A · a³)
 * @param z Formula units per unit cell
 * @param molarMassGPerMol Molar mass in g/mol
 * @param latticeConstantAngstrom Cubic lattice parameter a in Å
 * @returns Density in g/cm³
 */
export function crystalDensityGcm3(
  z: number,
  molarMassGPerMol: number,
  latticeConstantAngstrom: number
): number {
  const aCm = latticeConstantAngstrom * 1e-8;
  const volCm3 = aCm * aCm * aCm;
  return (z * molarMassGPerMol) / (AVOGADRO * volCm3);
}

/**
 * Interplanar spacing d_{hkl} = a / sqrt(h² + k² + l²) for cubic lattices
 */
export function cubicInterplanarSpacing(
  aAngstrom: number,
  h: number,
  k: number,
  l: number
): number | null {
  const norm = Math.sqrt(h * h + k * k + l * l);
  if (norm < 1e-6) return null;
  return aAngstrom / norm;
}

/**
 * Bragg's Law diffraction angle 2θ in degrees for X-ray wavelength λ (Cu Kα = 1.5406 Å default)
 */
export function braggTwoThetaDeg(dAngstrom: number, wavelengthAngstrom = 1.5406): number | null {
  const ratio = wavelengthAngstrom / (2 * dAngstrom);
  if (ratio > 1 || ratio <= 0) return null;
  return (2 * Math.asin(ratio) * 180) / Math.PI;
}
