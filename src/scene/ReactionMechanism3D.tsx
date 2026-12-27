import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';

const _v1 = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _up = new THREE.Vector3(0, 1, 0);

function DynBond({
  a,
  b,
  opacity = 1,
  color = '#7b8aa1',
}: {
  a: [number, number, number];
  b: [number, number, number];
  opacity?: number;
  color?: string;
}) {
  _v1.set(...a);
  _v2.set(...b);
  const dir = _v2.clone().sub(_v1);
  const len = Math.max(0.01, dir.length());
  const mid: [number, number, number] = [(_v1.x + _v2.x) * 0.5, (_v1.y + _v2.y) * 0.5, (_v1.z + _v2.z) * 0.5];
  const quat = new THREE.Quaternion().setFromUnitVectors(_up, dir.normalize());
  return (
    <mesh position={mid} quaternion={quat}>
      <cylinderGeometry args={[0.048, 0.048, len, 12]} />
      <meshStandardMaterial color={color} transparent={opacity < 1} opacity={opacity} roughness={0.38} metalness={0.45} />
    </mesh>
  );
}

/**
 * Interactive SN2 Walden-inversion vs SN1 planar-carbocation 3D reaction mechanism visualization.
 */
export function ReactionMechanism3D({
  mechanismType,
  progress,
  playing,
  onProgressTick,
  paused,
}: {
  mechanismType: 'sn2' | 'sn1';
  progress: number;
  playing: boolean;
  onProgressTick: (next: number) => void;
  paused: boolean;
}) {
  const accumRef = useRef(0);

  useFrame((_, delta) => {
    if (!playing || paused) return;
    accumRef.current += Math.min(delta, 0.05);
    if (accumRef.current > 0.04) {
      const next = progress + accumRef.current * 0.16;
      accumRef.current = 0;
      onProgressTick(next > 1 ? 0 : next);
    }
  });

  // Geometry interpolation for Walden inversion
  const p = progress;
  const nuX = mechanismType === 'sn2' ? -3.2 + p * 1.85 : p < 0.5 ? -3.4 : -3.4 + (p - 0.5) * 4.1;
  const lgX = mechanismType === 'sn2' ? 1.55 + p * 2.1 : p < 0.5 ? 1.55 + p * 4.2 : 3.65;
  const umbrellaTilt = mechanismType === 'sn2' ? -0.58 + p * 1.16 : p < 0.5 ? -0.58 + p * 1.16 : (p - 0.5) * 1.16;

  const h1: [number, number, number] = [umbrellaTilt, 1.05, 0];
  const h2: [number, number, number] = [umbrellaTilt, -0.55, 0.92];
  const h3: [number, number, number] = [umbrellaTilt, -0.55, -0.92];
  const nuOpacity = mechanismType === 'sn2' ? Math.max(0.18, p) : p < 0.5 ? 0.15 : (p - 0.5) * 2;
  const lgOpacity = mechanismType === 'sn2' ? Math.max(0.18, 1 - p) : p < 0.5 ? 1 - p * 2 : 0.12;

  return (
    <group position={[0, 0.35, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.8, 0]}>
        <ringGeometry args={[2.8, 2.84, 64]} />
        <meshBasicMaterial color="#1f2c40" transparent opacity={0.6} />
      </mesh>

      {/* Central Carbon */}
      <mesh castShadow>
        <sphereGeometry args={[0.38, 28, 28]} />
        <meshStandardMaterial color="#4b5563" roughness={0.28} metalness={0.25} />
      </mesh>
      <Html position={[0, 0.62, 0]} center style={{ pointerEvents: 'none' }}>
        <span className="font-mono-sci text-[10px] text-[#eef0f4] bg-[#0a0f18]/80 px-1.5 rounded">
          {mechanismType === 'sn1' && p > 0.38 && p < 0.62 ? 'C⁺ planar (sp²)' : 'C (sp³→sp²)'}
        </span>
      </Html>

      {/* Three inverting substituents */}
      {[
        { pos: h1, color: '#e2e8f0', label: 'H' },
        { pos: h2, color: '#38bdf8', label: 'R₁' },
        { pos: h3, color: '#e5a94c', label: 'R₂' },
      ].map((sub, i) => (
        <group key={i}>
          <DynBond a={[0, 0, 0]} b={sub.pos} />
          <mesh position={sub.pos} castShadow>
            <sphereGeometry args={[i === 0 ? 0.24 : 0.31, 22, 22]} />
            <meshStandardMaterial color={sub.color} roughness={0.28} />
          </mesh>
        </group>
      ))}

      {/* Nucleophile OH- */}
      <mesh position={[nuX, 0, 0]} castShadow>
        <sphereGeometry args={[0.36, 26, 26]} />
        <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={0.25} roughness={0.26} />
      </mesh>
      <DynBond a={[nuX + 0.2, 0, 0]} b={[0, 0, 0]} opacity={nuOpacity} color="#38bdf8" />
      <Html position={[nuX, 0.62, 0]} center style={{ pointerEvents: 'none' }}>
        <span className="font-mono-sci text-[10px] text-[#7dd3fc] bg-[#0a0f18]/85 px-1.5 rounded border border-[#24344d]">
          HO⁻ (Nu)
        </span>
      </Html>

      {/* Leaving Group Br- */}
      <mesh position={[lgX, 0, 0]} castShadow>
        <sphereGeometry args={[0.42, 26, 26]} />
        <meshStandardMaterial color="#b45309" roughness={0.32} metalness={0.18} />
      </mesh>
      <DynBond a={[0, 0, 0]} b={[lgX - 0.2, 0, 0]} opacity={lgOpacity} color="#e5a94c" />
      <Html position={[lgX, 0.66, 0]} center style={{ pointerEvents: 'none' }}>
        <span className="font-mono-sci text-[10px] text-[#f4c36d] bg-[#0a0f18]/85 px-1.5 rounded border border-[#3d311f]">
          Br⁻ (LG)
        </span>
      </Html>
    </group>
  );
}
