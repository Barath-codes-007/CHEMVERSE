import { Suspense, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { REACTIONS } from '../data/reactions';
import type { QualityTier } from '../engine/types';
import { LabBenchSurface, ScultaModel, useGlassMaterial } from './shared/LabPrimitives';

export function BenchLab3D({
  selectedReactionId,
  hotplateTempC,
  stirRpm,
  quality,
  paused,
}: {
  selectedReactionId: string;
  hotplateTempC: number;
  stirRpm: number;
  quality: QualityTier;
  paused: boolean;
}) {
  const glassMat = useGlassMaterial(quality, 0.24);
  const rxn = REACTIONS.find((r) => r.id === selectedReactionId) ?? REACTIONS[0];
  const bubblesRef = useRef<THREE.Group>(null);
  const stirBarRef = useRef<THREE.Mesh>(null);

  const liquidColor =
    rxn.visualPreset === 'acid-base'
      ? '#38bdf8'
      : rxn.visualPreset === 'precipitation'
        ? '#e2e8f0'
        : rxn.visualPreset === 'redox'
          ? '#0284c7'
          : rxn.visualPreset === 'equilibrium'
            ? '#d97706'
            : '#34d399';

  useFrame((state, delta) => {
    if (paused) return;
    if (stirBarRef.current) {
      stirBarRef.current.rotation.y += Math.min(delta, 0.05) * (stirRpm / 45);
    }
    if (bubblesRef.current) {
      bubblesRef.current.children.forEach((child, i) => {
        const t = (state.clock.elapsedTime * (0.45 + (i % 3) * 0.22) + i * 0.37) % 1;
        child.position.y = 0.14 + t * 0.72;
        child.scale.setScalar(0.5 + (1 - t) * 0.6);
      });
    }
  });

  const heatFactor = Math.max(0, Math.min(1, (hotplateTempC - 25) / 200));

  return (
    <group>
      <LabBenchSurface width={10.8} depth={4.8} y={0} />

      {/* Left: Sculta Analytical Balance */}
      <Suspense fallback={null}>
        <ScultaModel url="./models/analytical_balance.glb" targetHeight={1.25} position={[-3.3, 0, -0.25]} />
      </Suspense>
      <Html position={[-3.3, 1.5, -0.25]} center style={{ pointerEvents: 'none' }}>
        <span className="font-mono-sci text-[9px] text-[#7b8aa1] bg-[#0a0f18]/80 px-1.5 py-0.5 rounded border border-[#20293a]">
          BALANCE · 0.0001 g
        </span>
      </Html>

      {/* Center-Left: Sculta Retort Stand + Round-Bottom Flask */}
      <Suspense fallback={null}>
        <ScultaModel url="./models/lab_stand.glb" targetHeight={2.8} position={[-1.15, 0, -0.55]} />
      </Suspense>

      {/* Center: Sculta Hotplate Magnetic Stirrer + Primary Reaction Beaker */}
      <Suspense fallback={null}>
        <ScultaModel url="./models/hotplate_stirrer.glb" targetHeight={0.46} position={[0, 0, 0.25]} />
      </Suspense>
      {/* Thermal glow ring matching live hotplate temperature */}
      {heatFactor > 0.02 && (
        <mesh position={[0, 0.468, 0.18]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.22, 0.36, 36]} />
          <meshBasicMaterial color="#f97316" transparent opacity={heatFactor * 0.55} />
        </mesh>
      )}
      <group position={[0, 0.47, 0.18]}>
        <mesh position={[0, 0.62, 0]} material={glassMat}>
          <cylinderGeometry args={[0.52, 0.52, 1.24, 36, 1, true]} />
        </mesh>
        <mesh position={[0, 0.42, 0]}>
          <cylinderGeometry args={[0.49, 0.49, 0.78, 32]} />
          <meshPhysicalMaterial
            color={liquidColor}
            transparent
            opacity={rxn.visualPreset === 'precipitation' ? 0.85 : 0.62}
            roughness={0.15}
            emissive={liquidColor}
            emissiveIntensity={rxn.safety === 'restricted' ? 0.28 : 0.12}
          />
        </mesh>
        {/* Spin bar */}
        <mesh ref={stirBarRef} position={[0, 0.06, 0]}>
          <capsuleGeometry args={[0.028, 0.24, 6, 10]} />
          <meshStandardMaterial color="#f8fafc" />
        </mesh>
        {/* Effervescence / rising gas bubbles */}
        {(rxn.visualPreset === 'gas' || heatFactor > 0.35) && (
          <group ref={bubblesRef}>
            {Array.from({ length: 10 }).map((_, i) => (
              <mesh key={i} position={[Math.cos(i * 1.9) * 0.26, 0.2, Math.sin(i * 1.9) * 0.26]}>
                <sphereGeometry args={[0.032, 10, 10]} />
                <meshStandardMaterial color="#eef2ff" transparent opacity={0.75} />
              </mesh>
            ))}
          </group>
        )}
      </group>

      {/* Right: Sculta UV-Vis Spectrophotometer */}
      <Suspense fallback={null}>
        <ScultaModel url="./models/spectrophotometer.glb" targetHeight={0.96} position={[2.85, 0, -0.15]} />
      </Suspense>
      <Html position={[2.85, 1.28, -0.15]} center style={{ pointerEvents: 'none' }}>
        <span className="font-mono-sci text-[9px] text-[#7b8aa1] bg-[#0a0f18]/80 px-1.5 py-0.5 rounded border border-[#20293a]">
          UV-VIS · 190–1100 nm
        </span>
      </Html>

      {/* Front-right test tube rack */}
      <group position={[1.4, 0, 1.1]}>
        <mesh position={[0, 0.05, 0]} castShadow>
          <boxGeometry args={[1.05, 0.1, 0.32]} />
          <meshStandardMaterial color="#1f2937" metalness={0.5} roughness={0.42} />
        </mesh>
        {[-0.34, -0.11, 0.11, 0.34].map((x, idx) => (
          <group key={idx} position={[x, 0.42, 0]}>
            <mesh material={glassMat}>
              <cylinderGeometry args={[0.075, 0.075, 0.72, 18]} />
            </mesh>
            <mesh position={[0, -0.14, 0]}>
              <cylinderGeometry args={[0.062, 0.062, 0.36, 14]} />
              <meshStandardMaterial
                color={['#38bdf8', '#e5a94c', '#34d399', '#a78bfa'][idx]}
                transparent
                opacity={0.72}
              />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}
