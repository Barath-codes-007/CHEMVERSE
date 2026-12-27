import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { MDGasChamber } from '../engine/physics/mdChamber';
import { solveNO2Equilibrium } from '../engine/physics/equilibrium';
import type { QualityTier } from '../engine/types';
import { LabBenchSurface, useGlassMaterial } from './shared/LabPrimitives';

const _dummy = new THREE.Object3D();
const _colN2O4 = new THREE.Color('#7dd3fc');
const _colNO2 = new THREE.Color('#d97706');

export function KineticsChamber3D({
  temperatureK,
  pressureBar,
  quality,
  paused,
}: {
  temperatureK: number;
  pressureBar: number;
  quality: QualityTier;
  paused: boolean;
}) {
  const particleCount = quality === 'low' ? 36 : quality === 'balanced' ? 60 : 84;
  const chamber = useMemo(() => new MDGasChamber(particleCount, 1.9), [particleCount]);
  const instRef = useRef<THREE.InstancedMesh>(null);
  const glassMat = useGlassMaterial(quality, 0.14);

  const eq = solveNO2Equilibrium(temperatureK, pressureBar, 1.0);
  const boxScale = Math.max(0.58, Math.min(1.08, 1.02 - Math.log10(Math.max(0.5, pressureBar)) * 0.22));
  const boxSize = 3.8 * boxScale;

  const edgesGeo = useMemo(() => {
    const tmp = new THREE.BoxGeometry(boxSize, boxSize, boxSize);
    const e = new THREE.EdgesGeometry(tmp);
    tmp.dispose();
    return e;
  }, [boxSize]);

  useEffect(() => () => edgesGeo.dispose(), [edgesGeo]);

  useFrame((_, delta) => {
    if (!paused) {
      chamber.setSpeciesFraction(eq.brownIntensity);
      chamber.step(Math.min(delta, 0.032), temperatureK, boxScale);
    }

    if (instRef.current) {
      for (let i = 0; i < chamber.count; i++) {
        const i3 = i * 3;
        _dummy.position.set(chamber.pos[i3], chamber.pos[i3 + 1] + 2.0, chamber.pos[i3 + 2]);
        const r = chamber.species[i] === 1 ? 0.085 : 0.115;
        _dummy.scale.setScalar(r);
        _dummy.updateMatrix();
        instRef.current.setMatrixAt(i, _dummy.matrix);
        instRef.current.setColorAt(i, chamber.species[i] === 1 ? _colNO2 : _colN2O4);
      }
      instRef.current.instanceMatrix.needsUpdate = true;
      if (instRef.current.instanceColor) instRef.current.instanceColor.needsUpdate = true;
    }
  });

  return (
    <group>
      <LabBenchSurface width={9} depth={4.8} y={0} />

      {/* Gas containment chamber with brown NO2 tint matching equilibrium */}
      <group position={[0, 2.0, 0]}>
        <mesh material={glassMat}>
          <boxGeometry args={[boxSize, boxSize, boxSize]} />
        </mesh>
        <mesh>
          <boxGeometry args={[boxSize - 0.03, boxSize - 0.03, boxSize - 0.03]} />
          <meshBasicMaterial
            color="#b45309"
            transparent
            opacity={0.04 + eq.brownIntensity * 0.28}
            depthWrite={false}
          />
        </mesh>
        {/* Crisp frame edges */}
        <lineSegments geometry={edgesGeo}>
          <lineBasicMaterial color="#38bdf8" transparent opacity={0.45} />
        </lineSegments>
      </group>

      {/* Thermal base indicator */}
      <mesh position={[0, 0.06, 0]}>
        <boxGeometry args={[4.2, 0.12, 4.2]} />
        <meshStandardMaterial
          color="#1a2232"
          emissive={temperatureK > 340 ? '#d97706' : '#0284c7'}
          emissiveIntensity={temperatureK > 340 ? Math.min(0.9, (temperatureK - 340) / 260) : 0.12}
          roughness={0.45}
          metalness={0.6}
        />
      </mesh>

      {/* Particle molecules (single InstancedMesh draw call) */}
      <instancedMesh ref={instRef} args={[undefined, undefined, chamber.count]} castShadow>
        <sphereGeometry args={[1, 14, 14]} />
        <meshStandardMaterial roughness={0.25} metalness={0.18} />
      </instancedMesh>
    </group>
  );
}
