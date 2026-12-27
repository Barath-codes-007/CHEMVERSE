import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { HALF_CELLS } from '../data/electrochemistry';
import { evaluateElectrochemicalCell } from '../engine/physics/electrochem';
import type { QualityTier } from '../engine/types';
import { LabBenchSurface, useGlassMaterial } from './shared/LabPrimitives';

export function ElectrochemCell3D({
  leftHalfCellId,
  rightHalfCellId,
  leftConcM,
  rightConcM,
  temperatureK,
  quality,
  paused,
}: {
  leftHalfCellId: string;
  rightHalfCellId: string;
  leftConcM: number;
  rightConcM: number;
  temperatureK: number;
  quality: QualityTier;
  paused: boolean;
}) {
  const glassMat = useGlassMaterial(quality, 0.22);
  const left = HALF_CELLS.find((c) => c.id === leftHalfCellId) ?? HALF_CELLS[2];
  const right = HALF_CELLS.find((c) => c.id === rightHalfCellId) ?? HALF_CELLS[5];
  const cell = evaluateElectrochemicalCell(left, right, leftConcM, rightConcM, temperatureK);

  const wireCurve = useMemo(() => {
    return new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.55, 1.9, 0),
      new THREE.Vector3(-1.55, 2.75, 0),
      new THREE.Vector3(0, 2.95, 0),
      new THREE.Vector3(1.55, 2.75, 0),
      new THREE.Vector3(1.55, 1.9, 0),
    ]);
  }, []);

  const bridgeCurve = useMemo(() => {
    return new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.98, 0.9, 0),
      new THREE.Vector3(-0.88, 1.95, 0),
      new THREE.Vector3(0, 2.08, 0),
      new THREE.Vector3(0.88, 1.95, 0),
      new THREE.Vector3(0.98, 0.9, 0),
    ]);
  }, []);

  const electronRefs = useRef<Array<THREE.Mesh | null>>([]);
  const phaseRef = useRef(0);

  useFrame((_, delta) => {
    if (!paused) {
      const speed = Math.max(0.08, Math.min(0.85, Math.abs(cell.eCellV) * 0.25));
      phaseRef.current = (phaseRef.current + Math.min(delta, 0.05) * speed) % 1;
    }
    const dir = cell.electronFlowDirection === 'left-to-right' ? 1 : -1;
    for (let i = 0; i < 6; i++) {
      const mesh = electronRefs.current[i];
      if (!mesh) continue;
      let t = (phaseRef.current + i / 6) % 1;
      if (dir === -1) t = 1 - t;
      const p = wireCurve.getPointAt(t);
      mesh.position.copy(p);
    }
  });

  return (
    <group>
      <LabBenchSurface width={9} depth={4.4} y={0} />

      {/* Left Beaker & Half-Cell */}
      <group position={[-1.4, 0, 0]}>
        <mesh position={[0, 0.85, 0]} material={glassMat}>
          <cylinderGeometry args={[0.88, 0.88, 1.7, 36, 1, true]} />
        </mesh>
        <mesh position={[0, 0.56, 0]}>
          <cylinderGeometry args={[0.83, 0.83, 1.08, 32]} />
          <meshPhysicalMaterial color={left.ionColor} transparent opacity={0.46} roughness={0.14} />
        </mesh>
        <mesh position={[-0.18, 1.05, 0]} castShadow>
          <boxGeometry args={[0.28, 1.7, 0.1]} />
          <meshStandardMaterial color={left.metalColor} metalness={0.86} roughness={0.28} />
        </mesh>
        <Html position={[0, 0.08, 0.96]} center style={{ pointerEvents: 'none' }}>
          <span className="font-mono-sci text-[10px] px-1.5 py-0.5 rounded bg-[#0c111b]/90 border border-[#243044] text-[#eef0f4] whitespace-nowrap">
            {left.label} ({leftConcM.toFixed(2)} M)
          </span>
        </Html>
      </group>

      {/* Right Beaker & Half-Cell */}
      <group position={[1.4, 0, 0]}>
        <mesh position={[0, 0.85, 0]} material={glassMat}>
          <cylinderGeometry args={[0.88, 0.88, 1.7, 36, 1, true]} />
        </mesh>
        <mesh position={[0, 0.56, 0]}>
          <cylinderGeometry args={[0.83, 0.83, 1.08, 32]} />
          <meshPhysicalMaterial color={right.ionColor} transparent opacity={0.58} roughness={0.14} />
        </mesh>
        <mesh position={[0.18, 1.05, 0]} castShadow>
          <boxGeometry args={[0.28, 1.7, 0.1]} />
          <meshStandardMaterial color={right.metalColor} metalness={0.86} roughness={0.28} />
        </mesh>
        <Html position={[0, 0.08, 0.96]} center style={{ pointerEvents: 'none' }}>
          <span className="font-mono-sci text-[10px] px-1.5 py-0.5 rounded bg-[#0c111b]/90 border border-[#243044] text-[#eef0f4] whitespace-nowrap">
            {right.label} ({rightConcM.toFixed(2)} M)
          </span>
        </Html>
      </group>

      {/* KCl Salt Bridge */}
      <mesh>
        <tubeGeometry args={[bridgeCurve, 40, 0.11, 16, false]} />
        <meshPhysicalMaterial color="#e2e8f0" transparent opacity={0.34} roughness={0.12} />
      </mesh>

      {/* External Conductive Wire */}
      <mesh>
        <tubeGeometry args={[wireCurve, 48, 0.025, 10, false]} />
        <meshStandardMaterial color="#475569" metalness={0.8} roughness={0.3} />
      </mesh>

      {/* Animated Electron Flow */}
      {Array.from({ length: 6 }).map((_, i) => (
        <mesh
          key={i}
          ref={(el) => {
            electronRefs.current[i] = el;
          }}
        >
          <sphereGeometry args={[0.055, 12, 12]} />
          <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={2.0} />
        </mesh>
      ))}

      {/* Digital Voltmeter Housing */}
      <group position={[0, 2.95, 0]}>
        <mesh castShadow>
          <boxGeometry args={[1.38, 0.56, 0.28]} />
          <meshStandardMaterial color="#141c28" metalness={0.45} roughness={0.35} />
        </mesh>
        <Html position={[0, 0, 0.16]} center style={{ pointerEvents: 'none' }}>
          <div className="px-2 py-0.5 font-mono-sci text-[13px] font-semibold text-[#7dd3fc] tracking-tight whitespace-nowrap">
            {cell.eCellV >= 0 ? '+' : ''}
            {cell.eCellV.toFixed(3)} V
          </div>
        </Html>
      </group>
    </group>
  );
}
