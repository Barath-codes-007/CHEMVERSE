import { Suspense, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  computeTitrationPH,
  indicatorColorHex,
  type IndicatorId,
  type TitrationType,
} from '../engine/physics/acidBase';
import type { QualityTier } from '../engine/types';
import { LabBenchSurface, ScultaModel, useGlassMaterial } from './shared/LabPrimitives';

export function TitrationLab3D({
  titrationType,
  titrantVolML,
  indicatorId,
  quality,
  paused,
}: {
  titrationType: TitrationType;
  titrantVolML: number;
  indicatorId: IndicatorId;
  quality: QualityTier;
  paused: boolean;
}) {
  const glassMat = useGlassMaterial(quality, 0.22);
  const dropRef = useRef<THREE.Mesh>(null);
  const stirRef = useRef<THREE.Mesh>(null);

  const ph = computeTitrationPH(
    {
      type: titrationType,
      analyteVolML: 25,
      analyteConcM: 0.1,
      titrantConcM: 0.1,
      pKa: titrationType === 'weak-base-strong-acid' ? 4.75 : 4.76,
    },
    titrantVolML
  );
  const liqColor = indicatorColorHex(indicatorId, ph);

  // Erlenmeyer flask Lathe profile
  const flaskGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.62, 0.0),
      new THREE.Vector2(0.66, 0.08),
      new THREE.Vector2(0.22, 1.02),
      new THREE.Vector2(0.22, 1.38),
      new THREE.Vector2(0.26, 1.42),
    ];
    return new THREE.LatheGeometry(pts, 40);
  }, []);

  const liquidLevel = 0.22 + (titrantVolML / 50) * 0.28;

  useFrame((state, delta) => {
    if (paused) return;
    if (stirRef.current) {
      stirRef.current.rotation.y += Math.min(delta, 0.05) * 9;
    }
    if (dropRef.current) {
      const cycle = (state.clock.elapsedTime * 1.4) % 1;
      dropRef.current.position.y = 1.68 - cycle * 1.25;
      dropRef.current.visible = titrantVolML > 0.2 && titrantVolML < 49.8;
    }
  });

  return (
    <group>
      <LabBenchSurface width={9} depth={4.6} y={0} />

      {/* Precision Sculta CAD Retort Stand */}
      <Suspense fallback={null}>
        <ScultaModel
          url="./models/lab_stand.glb"
          targetHeight={3.45}
          position={[0, 0, -0.18]}
          rotation={[0, 0, 0]}
        />
        <ScultaModel
          url="./models/hotplate_stirrer.glb"
          targetHeight={0.42}
          position={[0, 0.09, 0.2]}
          rotation={[0, 0, 0]}
        />
      </Suspense>

      {/* Erlenmeyer Flask seated on hotplate stirrer deck */}
      <group position={[0, 0.51, 0.2]}>
        <mesh geometry={flaskGeo} material={glassMat} />
        {/* Indicator solution inside flask */}
        <mesh position={[0, liquidLevel * 0.5 + 0.02, 0]}>
          <cylinderGeometry args={[0.61 - liquidLevel * 0.34, 0.61, liquidLevel, 36]} />
          <meshPhysicalMaterial
            color={liqColor}
            transparent
            opacity={0.78}
            roughness={0.14}
            metalness={0.05}
            emissive={liqColor}
            emissiveIntensity={0.18}
          />
        </mesh>
        {/* PTFE Magnetic stir bar */}
        <mesh ref={stirRef} position={[0, 0.05, 0]}>
          <capsuleGeometry args={[0.032, 0.26, 6, 12]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.35} />
        </mesh>
      </group>

      {/* Borosilicate Burette */}
      <group position={[0, 1.72, 0.2]}>
        <mesh material={glassMat}>
          <cylinderGeometry args={[0.075, 0.075, 1.85, 24]} />
        </mesh>
        {/* Titrant column */}
        <mesh position={[0, -0.92 + ((50 - titrantVolML) / 50) * 0.85, 0]}>
          <cylinderGeometry args={[0.064, 0.064, Math.max(0.06, ((50 - titrantVolML) / 50) * 1.7), 20]} />
          <meshStandardMaterial color="#bae6fd" transparent opacity={0.62} />
        </mesh>
        {/* Tip & stopcock */}
        <mesh position={[0, -1.04, 0]} material={glassMat}>
          <coneGeometry args={[0.072, 0.24, 20]} />
        </mesh>
        <mesh position={[0.1, -0.95, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.03, 0.03, 0.22, 12]} />
          <meshStandardMaterial color="#38bdf8" roughness={0.32} metalness={0.4} />
        </mesh>
      </group>

      {/* Animated falling titrant drop */}
      <mesh ref={dropRef} position={[0, 1.5, 0.2]}>
        <sphereGeometry args={[0.032, 12, 12]} />
        <meshStandardMaterial color="#e0f2fe" emissive="#7dd3fc" emissiveIntensity={0.4} />
      </mesh>
    </group>
  );
}
