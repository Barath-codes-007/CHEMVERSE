import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ELEMENT_BY_Z } from '../data/elements';
import { sampleOrbitalCloud } from '../engine/physics/quantum';
import type { AtomRenderMode } from '../store/useChemStore';
import type { QualityTier } from '../engine/types';

export function AtomicLab3D({
  selectedZ,
  renderMode,
  orbitalN,
  orbitalL,
  orbitalM,
  ionCharge,
  quality,
  paused,
}: {
  selectedZ: number;
  renderMode: AtomRenderMode;
  orbitalN: number;
  orbitalL: number;
  orbitalM: number;
  ionCharge: number;
  quality: QualityTier;
  paused: boolean;
}) {
  const el = ELEMENT_BY_Z.get(selectedZ) ?? ELEMENT_BY_Z.get(6)!;
  const cloudRef = useRef<THREE.Points>(null);
  const bohrRef = useRef<THREE.Group>(null);
  const nucleusRef = useRef<THREE.Group>(null);

  const cloudPoints = quality === 'low' ? 2200 : quality === 'balanced' ? 4200 : 6800;

  // Compute analytic hydrogenic ψ_{n,l,m} cloud
  const orbitalGeo = useMemo(() => {
    const cloud = sampleOrbitalCloud(orbitalN, orbitalL, orbitalM, cloudPoints, selectedZ * 17);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(cloud.positions, 3));
    const colors = new Float32Array(cloud.count * 3);
    const posCol = new THREE.Color('#38bdf8'); // +ψ Cherenkov cyan
    const negCol = new THREE.Color('#e5a94c'); // -ψ spectral amber (clear phase contrast!)
    for (let i = 0; i < cloud.count; i++) {
      const c = cloud.phases[i] >= 0 ? posCol : negCol;
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return geo;
  }, [orbitalN, orbitalL, orbitalM, cloudPoints, selectedZ]);

  useEffect(() => {
    return () => orbitalGeo.dispose();
  }, [orbitalGeo]);

  // Nucleus cluster (capped cleanly for heavy elements so rendering stays smooth)
  const nucleons = useMemo(() => {
    const totalShow = Math.min(36, Math.max(1, Math.round(el.mass)));
    const pRatio = el.z / Math.max(1, Math.round(el.mass));
    const out: Array<{ pos: [number, number, number]; isProton: boolean }> = [];
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < totalShow; i++) {
      const y = totalShow === 1 ? 0 : 1 - (i / (totalShow - 1)) * 2;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = golden * i;
      const shellR = totalShow === 1 ? 0 : 0.14 + Math.cbrt(totalShow) * 0.045 * ((i % 3) * 0.16 + 0.72);
      out.push({
        pos: [Math.cos(theta) * r * shellR, y * shellR, Math.sin(theta) * r * shellR],
        isProton: i / totalShow < pRatio,
      });
    }
    return out;
  }, [el]);

  // Adjusted shell occupancy for ionization state (explicitly simplified Bohr-schematic view)
  const bohrShells = useMemo(() => {
    const eCount = Math.max(0, el.z - ionCharge);
    const caps = [2, 8, 18, 32, 32, 18, 8];
    const shells: number[] = [];
    let rem = eCount;
    for (const c of caps) {
      if (rem <= 0) break;
      const take = Math.min(c, rem);
      shells.push(take);
      rem -= take;
    }
    return shells;
  }, [el.z, ionCharge]);

  useFrame((_, delta) => {
    const dt = paused ? 0 : Math.min(delta, 0.05);
    if (cloudRef.current) cloudRef.current.rotation.y += dt * 0.16;
    if (nucleusRef.current) nucleusRef.current.rotation.y -= dt * 0.25;
    if (bohrRef.current) bohrRef.current.rotation.y += dt * 0.42;
  });

  return (
    <group position={[0, 0.4, 0]}>
      {/* Coordinate measurement axes for scientific orientation */}
      <axesHelper args={[2.9]} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.15, 0]}>
        <ringGeometry args={[2.65, 2.68, 72]} />
        <meshBasicMaterial color="#202c40" transparent opacity={0.75} />
      </mesh>

      {/* Nucleus cluster */}
      <group ref={nucleusRef}>
        {nucleons.map((n, i) => (
          <mesh key={i} position={n.pos}>
            <sphereGeometry args={[0.09, 14, 14]} />
            <meshStandardMaterial
              color={n.isProton ? '#f43f5e' : '#94a3b8'}
              emissive={n.isProton ? '#be123c' : '#1e293b'}
              emissiveIntensity={n.isProton ? 0.4 : 0.1}
              roughness={0.32}
              metalness={0.35}
            />
          </mesh>
        ))}
      </group>

      {renderMode === 'quantum' ? (
        <points ref={cloudRef} geometry={orbitalGeo}>
          <pointsMaterial
            vertexColors
            size={quality === 'low' ? 0.06 : 0.048}
            transparent
            opacity={0.76}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            sizeAttenuation
          />
        </points>
      ) : (
        <group ref={bohrRef}>
          {bohrShells.map((count, sIdx) => {
            const radius = 0.72 + sIdx * 0.44;
            const tiltX = (sIdx % 2 === 0 ? 1 : -1) * (sIdx * 0.18 + 0.12);
            const tiltZ = sIdx * 0.24;
            return (
              <group key={sIdx} rotation={[tiltX, 0, tiltZ]}>
                <mesh rotation={[Math.PI / 2, 0, 0]}>
                  <torusGeometry args={[radius, 0.012, 10, 72]} />
                  <meshBasicMaterial color="#324663" transparent opacity={0.72} />
                </mesh>
                {Array.from({ length: count }).map((_, eIdx) => {
                  const a = (eIdx * Math.PI * 2) / count;
                  return (
                    <mesh key={eIdx} position={[Math.cos(a) * radius, 0, Math.sin(a) * radius]}>
                      <sphereGeometry args={[0.065, 14, 14]} />
                      <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={1.5} />
                    </mesh>
                  );
                })}
              </group>
            );
          })}
        </group>
      )}
    </group>
  );
}
