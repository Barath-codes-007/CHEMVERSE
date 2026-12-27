/**
 * Analytic hydrogenic wavefunctions ψ_{n,l,m}(r, θ, φ) for quantum orbital visualization.
 * Computes exact real spherical harmonics Y_{l,m} and generalized Laguerre radial functions R_{n,l}(r)
 * (atomic units, Bohr radius a0 = 1). Sampled deterministically with Mulberry32 PRNG.
 */

export interface OrbitalSpec {
  n: number; // principal quantum number 1..4
  l: number; // azimuthal quantum number 0..n-1 (s=0, p=1, d=2, f=3)
  m: number; // magnetic quantum number -l..+l
  label: string;
}

export const ORBITAL_PRESETS: OrbitalSpec[] = [
  { n: 1, l: 0, m: 0, label: '1s' },
  { n: 2, l: 0, m: 0, label: '2s' },
  { n: 2, l: 1, m: 0, label: '2p_z' },
  { n: 2, l: 1, m: 1, label: '2p_x' },
  { n: 2, l: 1, m: -1, label: '2p_y' },
  { n: 3, l: 0, m: 0, label: '3s' },
  { n: 3, l: 1, m: 0, label: '3p_z' },
  { n: 3, l: 2, m: 0, label: '3d_z²' },
  { n: 3, l: 2, m: 1, label: '3d_xz' },
  { n: 3, l: 2, m: -1, label: '3d_yz' },
  { n: 3, l: 2, m: 2, label: '3d_x²-y²' },
  { n: 3, l: 2, m: -2, label: '3d_xy' },
  { n: 4, l: 3, m: 0, label: '4f_z³' },
  { n: 4, l: 3, m: 1, label: '4f_xz²' },
  { n: 4, l: 3, m: 2, label: '4f_z(x²-y²)' },
  { n: 4, l: 3, m: -3, label: '4f_y(3x²-y²)' },
];

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function factorial(k: number): number {
  let out = 1;
  for (let i = 2; i <= k; i++) out *= i;
  return out;
}

/** Generalized Laguerre polynomial L_p^k(x) via recurrence */
function laguerre(p: number, k: number, x: number): number {
  if (p === 0) return 1;
  if (p === 1) return 1 + k - x;
  let L0 = 1;
  let L1 = 1 + k - x;
  for (let i = 2; i <= p; i++) {
    const Li = ((2 * i - 1 + k - x) * L1 - (i - 1 + k) * L0) / i;
    L0 = L1;
    L1 = Li;
  }
  return L1;
}

/** Normalized radial wavefunction R_{n,l}(r) in atomic units (a0 = 1) */
export function radialWavefunction(n: number, l: number, r: number): number {
  const rho = (2 * r) / n;
  const p = n - l - 1;
  const k = 2 * l + 1;
  const norm = Math.sqrt(
    Math.pow(2 / n, 3) * (factorial(p) / (2 * n * factorial(n + l)))
  );
  return norm * Math.exp(-rho / 2) * Math.pow(rho, l) * laguerre(p, k, rho);
}

/** Real spherical harmonics Y_{l,m}(θ, φ) (unnormalized constants handled cleanly) */
export function realSphericalHarmonic(l: number, m: number, theta: number, phi: number): number {
  const c = Math.cos(theta);
  const s = Math.sin(theta);

  if (l === 0) return 0.282095; // 1 / sqrt(4pi)
  if (l === 1) {
    if (m === 0) return 0.488603 * c; // pz
    if (m === 1) return 0.488603 * s * Math.cos(phi); // px
    return 0.488603 * s * Math.sin(phi); // py
  }
  if (l === 2) {
    if (m === 0) return 0.315392 * (3 * c * c - 1); // dz2
    if (m === 1) return 1.092548 * s * c * Math.cos(phi); // dxz
    if (m === -1) return 1.092548 * s * c * Math.sin(phi); // dyz
    if (m === 2) return 0.546274 * s * s * Math.cos(2 * phi); // dx2-y2
    return 0.546274 * s * s * Math.sin(2 * phi); // dxy
  }
  if (l === 3) {
    if (m === 0) return 0.373176 * c * (5 * c * c - 3);
    if (m === 1) return 0.457046 * s * (5 * c * c - 1) * Math.cos(phi);
    if (m === -1) return 0.457046 * s * (5 * c * c - 1) * Math.sin(phi);
    if (m === 2) return 1.445306 * s * s * c * Math.cos(2 * phi);
    if (m === -2) return 1.445306 * s * s * c * Math.sin(2 * phi);
    if (m === 3) return 0.590044 * s * s * s * Math.cos(3 * phi);
    return 0.590044 * s * s * s * Math.sin(3 * phi);
  }
  return 0.282095;
}

export function hydrogenicPsi(n: number, l: number, m: number, x: number, y: number, z: number): number {
  const r = Math.hypot(x, y, z);
  if (r < 1e-8) return l === 0 ? radialWavefunction(n, 0, 0) * realSphericalHarmonic(0, 0, 0, 0) : 0;
  // Map Three.js Y-up as quantization z-axis so p_z / d_z² align vertically cleanly
  const theta = Math.acos(Math.max(-1, Math.min(1, y / r)));
  const phi = Math.atan2(z, x);
  return radialWavefunction(n, l, r) * realSphericalHarmonic(l, m, theta, phi);
}

export interface OrbitalCloud {
  positions: Float32Array;
  phases: Float32Array; // +1 or -1 wavefunction sign
  count: number;
  extent: number;
}

/**
 * Generates a Monte Carlo probability density cloud |ψ_{n,l,m}(r,θ,φ)|² via rejection sampling.
 */
export function sampleOrbitalCloud(
  n: number,
  l: number,
  m: number,
  targetCount = 4200,
  seed = 1337
): OrbitalCloud {
  const rng = mulberry32(seed + n * 100 + l * 10 + (m + 5));
  const rMax = n * n * 2.4 + 4;

  // Estimate peak probability density on a coarse grid
  let pMax = 1e-9;
  for (let i = 0; i < 600; i++) {
    const r = rng() * rMax;
    const u = rng() * 2 - 1;
    const theta = Math.acos(u);
    const phi = rng() * Math.PI * 2;
    const x = r * Math.sin(theta) * Math.cos(phi);
    const y = r * Math.cos(theta);
    const z = r * Math.sin(theta) * Math.sin(phi);
    const psi = hydrogenicPsi(n, l, m, x, y, z);
    const prob = psi * psi * r * r; // Jacobian weighted slightly for crisp visual lobes
    if (prob > pMax) pMax = prob;
  }
  pMax *= 1.15;

  const positions = new Float32Array(targetCount * 3);
  const phases = new Float32Array(targetCount);
  const scale = 2.5 / rMax;

  let accepted = 0;
  let attempts = 0;
  const maxAttempts = targetCount * 180;

  while (accepted < targetCount && attempts < maxAttempts) {
    attempts++;
    const x = (rng() * 2 - 1) * rMax;
    const y = (rng() * 2 - 1) * rMax;
    const z = (rng() * 2 - 1) * rMax;
    const r = Math.hypot(x, y, z);
    if (r > rMax) continue;

    const psi = hydrogenicPsi(n, l, m, x, y, z);
    const prob = psi * psi * (0.25 + r * r);
    if (rng() * pMax < prob) {
      positions[accepted * 3] = x * scale;
      positions[accepted * 3 + 1] = y * scale;
      positions[accepted * 3 + 2] = z * scale;
      phases[accepted] = psi >= 0 ? 1 : -1;
      accepted++;
    }
  }

  return {
    positions: accepted === targetCount ? positions : positions.subarray(0, accepted * 3),
    phases: accepted === targetCount ? phases : phases.subarray(0, accepted),
    count: accepted,
    extent: 2.5,
  };
}
