import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { CATEGORY_META, ELEMENTS } from '../data/elements';
import type { LabId } from '../engine/types';

const WING_NODES: Array<{ id: LabId; label: string; angle: number; color: string }> = [
  { id: 'atomic', label: 'Atomic', angle: 0, color: '#a78bfa' },
  { id: 'molecular', label: 'Molecular', angle: (Math.PI * 2 * 1) / 9, color: '#38bdf8' },
  { id: 'organic', label: 'Organic', angle: (Math.PI * 2 * 2) / 9, color: '#34d399' },
  { id: 'inorganic', label: 'Inorganic', angle: (Math.PI * 2 * 3) / 9, color: '#60a5fa' },
  { id: 'physical', label: 'Physical', angle: (Math.PI * 2 * 4) / 9, color: '#e5a94c' },
  { id: 'analytical', label: 'Analytical', angle: (Math.PI * 2 * 5) / 9, color: '#f472b6' },
  { id: 'electrochemistry', label: 'Electrochem', angle: (Math.PI * 2 * 6) / 9, color: '#facc15' },
  { id: 'crystallography', label: 'Crystals', angle: (Math.PI * 2 * 7) / 9, color: '#2dd4bf' },
  { id: 'research', label: 'Research Bench', angle: (Math.PI * 2 * 8) / 9, color: '#fb7185' },
];

const _dummy = new THREE.Object3D();
const _col = new THREE.Color();

export function LabUniverse({
  onEnterLab,
  paused,
}: {
  onEnterLab: (lab: LabId) => void;
  paused: boolean;
}) {
  const ringRef = useRef<THREE.Group>(null);
  const instRef = useRef<THREE.InstancedMesh>(null);
  const [hoveredWing, setHoveredWing] = useState<LabId | null>(null);

  // Precompute 118-element spiral constellation positions
  const elementLayout = useMemo(() => {
    return ELEMENTS.map((el, i) => {
      const t = i / 117;
      const angle = i * 0.42;
      const radius = 1.65 + t * 2.5;
      const y = 0.55 + Math.sin(t * Math.PI * 4) * 0.42;
      return {
        el,
        x: Math.cos(angle) * radius,
        y,
        z: Math.sin(angle) * radius,
        color: CATEGORY_META[el.category].color,
      };
    });
  }, []);

  useFrame((state, delta) => {
    const dt = paused ? 0 : Math.min(delta, 0.05);
    if (ringRef.current) {
      ringRef.current.rotation.y += dt * 0.14;
    }
    if (instRef.current) {
      const time = state.clock.elapsedTime;
      for (let i = 0; i < elementLayout.length; i++) {
        const item = elementLayout[i];
        const bob = paused ? 0 : Math.sin(time * 0.9 + i * 0.25) * 0.05;
        _dummy.position.set(item.x, item.y + bob, item.z);
        const s = 0.058 + (item.el.z / 118) * 0.045;
        _dummy.scale.setScalar(s);
        _dummy.updateMatrix();
        instRef.current.setMatrixAt(i, _dummy.matrix);
        _col.set(item.color);
        instRef.current.setColorAt(i, _col);
      }
      instRef.current.instanceMatrix.needsUpdate = true;
      if (instRef.current.instanceColor) instRef.current.instanceColor.needsUpdate = true;
    }
  });

  return (
    <group>
      {/* Observatory floor disk & concentric measurement rings */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.4, 0]} receiveShadow>
        <circleGeometry args={[12, 64]} />
        <meshStandardMaterial color="#0b1018" roughness={0.78} metalness={0.18} />
      </mesh>
      {[2.1, 3.6, 5.1, 6.8].map((r, i) => (
        <mesh key={r} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.39 + i * 0.002, 0]}>
          <ringGeometry args={[r - 0.015, r + 0.015, 72]} />
          <meshBasicMaterial color={i === 2 ? '#38bdf8' : '#243044'} transparent opacity={i === 2 ? 0.5 : 0.65} />
        </mesh>
      ))}

      {/* Central hexagonal molecular-lattice pedestal */}
      <group position={[0, 0.72, 0]} ref={ringRef}>
        <mesh castShadow>
          <cylinderGeometry args={[0.92, 1.08, 0.14, 6]} />
          <meshStandardMaterial color="#161f2e" metalness={0.78} roughness={0.28} />
        </mesh>
        {/* Glowing benzene core */}
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.65, 0]}>
          <torusGeometry args={[0.65, 0.03, 14, 6]} />
          <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={1.6} />
        </mesh>
        <mesh rotation={[0.65, 0.3, 0]} position={[0, 0.65, 0]}>
          <torusGeometry args={[0.95, 0.012, 10, 64]} />
          <meshStandardMaterial color="#e5a94c" emissive="#e5a94c" emissiveIntensity={0.85} />
        </mesh>
        <mesh rotation={[-0.65, 0.8, 0]} position={[0, 0.65, 0]}>
          <torusGeometry args={[1.18, 0.01, 10, 64]} />
          <meshStandardMaterial color="#7dd3fc" emissive="#7dd3fc" emissiveIntensity={0.5} />
        </mesh>
        <mesh position={[0, 0.65, 0]}>
          <icosahedronGeometry args={[0.26, 2]} />
          <meshStandardMaterial color="#eef0f4" emissive="#38bdf8" emissiveIntensity={0.45} metalness={0.4} roughness={0.2} />
        </mesh>
      </group>

      {/* All 118 elements constellation (single InstancedMesh draw call!) */}
      <instancedMesh ref={instRef} args={[undefined, undefined, ELEMENTS.length]}>
        <sphereGeometry args={[1, 14, 14]} />
        <meshStandardMaterial roughness={0.25} metalness={0.3} />
      </instancedMesh>

      {/* 9 Clickable Laboratory Wing Portals */}
      {WING_NODES.map((w) => {
        const radius = 5.1;
        const x = Math.cos(w.angle) * radius;
        const z = Math.sin(w.angle) * radius;
        const hovered = hoveredWing === w.id;
        return (
          <group key={w.id} position={[x, 0.25, z]}>
            <mesh
              onClick={(e) => {
                e.stopPropagation();
                onEnterLab(w.id);
              }}
              onPointerOver={(e) => {
                e.stopPropagation();
                setHoveredWing(w.id);
                document.body.style.cursor = 'pointer';
              }}
              onPointerOut={() => {
                setHoveredWing(null);
                document.body.style.cursor = 'auto';
              }}
              scale={hovered ? 1.18 : 1}
              castShadow
            >
              <octahedronGeometry args={[0.28, 0]} />
              <meshStandardMaterial
                color={w.color}
                emissive={w.color}
                emissiveIntensity={hovered ? 1.8 : 0.75}
                roughness={0.22}
                metalness={0.4}
              />
            </mesh>
            <mesh position={[0, -0.45, 0]}>
              <cylinderGeometry args={[0.38, 0.45, 0.36, 6]} />
              <meshStandardMaterial color="#151d2b" metalness={0.68} roughness={0.38} />
            </mesh>
            <Html position={[0, 0.62, 0]} center distanceFactor={11} style={{ pointerEvents: 'none' }}>
              <div
                className={`whitespace-nowrap px-2 py-0.5 rounded border font-mono-sci text-[10px] tracking-wider uppercase transition-colors ${
                  hovered
                    ? 'bg-[#0e1522]/95 border-[#38bdf8] text-[#eef0f4]'
                    : 'bg-[#0a0f18]/80 border-[#243044] text-[#a8b4c7]'
                }`}
              >
                {w.label}
              </div>
            </Html>
          </group>
        );
      })}
    </group>
  );
}
