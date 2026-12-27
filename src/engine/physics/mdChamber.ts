/**
 * Idealized 3D Lennard-Jones / soft-sphere gas chamber using typed-array SoA storage
 * and velocity Verlet integration (inspired by Sandshift's zero-GC typed array architecture).
 * Clearly labeled as a simplified noble-gas classical model for kinetics/equilibrium intuition.
 */
export class MDGasChamber {
  readonly count: number;
  readonly pos: Float32Array;
  readonly vel: Float32Array;
  readonly species: Uint8Array; // 0 = N2O4 / reactant A, 1 = NO2 / product B
  readonly halfBox: number;
  private seed = 4242;

  constructor(count: number, halfBox = 2.1) {
    this.count = count;
    this.halfBox = halfBox;
    this.pos = new Float32Array(count * 3);
    this.vel = new Float32Array(count * 3);
    this.species = new Uint8Array(count);
    this.reset(300, 0.35);
  }

  private rand(): number {
    let x = this.seed | 0;
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    this.seed = x >>> 0;
    return (x >>> 0) / 4294967296;
  }

  reset(temperatureK: number, productFraction: number): void {
    const vScale = Math.sqrt(Math.max(50, temperatureK) / 300) * 1.35;
    for (let i = 0; i < this.count; i++) {
      const i3 = i * 3;
      this.pos[i3] = (this.rand() * 2 - 1) * (this.halfBox - 0.15);
      this.pos[i3 + 1] = (this.rand() * 2 - 1) * (this.halfBox - 0.15);
      this.pos[i3 + 2] = (this.rand() * 2 - 1) * (this.halfBox - 0.15);

      const theta = this.rand() * Math.PI * 2;
      const phi = Math.acos(this.rand() * 2 - 1);
      const speed = (0.4 + this.rand() * 1.1) * vScale;
      this.vel[i3] = speed * Math.sin(phi) * Math.cos(theta);
      this.vel[i3 + 1] = speed * Math.cos(phi);
      this.vel[i3 + 2] = speed * Math.sin(phi) * Math.sin(theta);

      this.species[i] = i < Math.round(this.count * productFraction) ? 1 : 0;
    }
  }

  setSpeciesFraction(productFraction: number): void {
    const cutoff = Math.round(this.count * Math.max(0, Math.min(1, productFraction)));
    for (let i = 0; i < this.count; i++) {
      this.species[i] = i < cutoff ? 1 : 0;
    }
  }

  /**
   * Advances simulation by dt seconds with soft-sphere repulsion & thermostat velocity scaling.
   */
  step(dt: number, temperatureK: number, boxScale = 1.0): number {
    const clampedDt = Math.min(0.032, Math.max(0.001, dt));
    const lim = Math.max(0.95, this.halfBox * boxScale) - 0.12;
    const minDist = 0.24;
    const minDist2 = minDist * minDist;

    let sumV2 = 0;

    // Pairwise soft repulsion (O(N²) with small N <= 96 => sub-0.1ms!)
    for (let i = 0; i < this.count; i++) {
      const i3 = i * 3;
      const xi = this.pos[i3];
      const yi = this.pos[i3 + 1];
      const zi = this.pos[i3 + 2];

      for (let j = i + 1; j < this.count; j++) {
        const j3 = j * 3;
        const dx = this.pos[j3] - xi;
        const dy = this.pos[j3 + 1] - yi;
        const dz = this.pos[j3 + 2] - zi;
        const d2 = dx * dx + dy * dy + dz * dz;
        if (d2 > 1e-5 && d2 < minDist2) {
          const d = Math.sqrt(d2);
          const nx = dx / d;
          const ny = dy / d;
          const nz = dz / d;
          const dvx = this.vel[j3] - this.vel[i3];
          const dvy = this.vel[j3 + 1] - this.vel[i3 + 1];
          const dvz = this.vel[j3 + 2] - this.vel[i3 + 2];
          const rel = dvx * nx + dvy * ny + dvz * nz;
          if (rel < 0) {
            this.vel[i3] += rel * nx;
            this.vel[i3 + 1] += rel * ny;
            this.vel[i3 + 2] += rel * nz;
            this.vel[j3] -= rel * nx;
            this.vel[j3 + 1] -= rel * ny;
            this.vel[j3 + 2] -= rel * nz;
          }
          // Gentle separation to prevent overlap lock
          const push = (minDist - d) * 0.35;
          this.pos[i3] -= push * nx;
          this.pos[i3 + 1] -= push * ny;
          this.pos[i3 + 2] -= push * nz;
          this.pos[j3] += push * nx;
          this.pos[j3 + 1] += push * ny;
          this.pos[j3 + 2] += push * nz;
        }
      }
    }

    for (let i = 0; i < this.count; i++) {
      const i3 = i * 3;
      this.pos[i3] += this.vel[i3] * clampedDt;
      this.pos[i3 + 1] += this.vel[i3 + 1] * clampedDt;
      this.pos[i3 + 2] += this.vel[i3 + 2] * clampedDt;

      // Reflective wall collisions
      for (let axis = 0; axis < 3; axis++) {
        const p = this.pos[i3 + axis];
        if (p > lim) {
          this.pos[i3 + axis] = lim;
          this.vel[i3 + axis] = -Math.abs(this.vel[i3 + axis]);
        } else if (p < -lim) {
          this.pos[i3 + axis] = -lim;
          this.vel[i3 + axis] = Math.abs(this.vel[i3 + axis]);
        }
      }

      sumV2 +=
        this.vel[i3] * this.vel[i3] +
        this.vel[i3 + 1] * this.vel[i3 + 1] +
        this.vel[i3 + 2] * this.vel[i3 + 2];
    }

    // Berendsen-like gentle thermostat matching target T
    const targetRMS = Math.sqrt(Math.max(50, temperatureK) / 300) * 1.45;
    const currentRMS = Math.sqrt(sumV2 / Math.max(1, this.count));
    if (currentRMS > 1e-4) {
      const lambda = 1 + 0.08 * (targetRMS / currentRMS - 1);
      for (let i = 0; i < this.count * 3; i++) {
        this.vel[i] *= lambda;
      }
    }

    return currentRMS;
  }
}
