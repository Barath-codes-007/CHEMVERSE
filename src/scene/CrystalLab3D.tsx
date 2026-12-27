import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CRYSTAL_STRUCTURES } from '../data/crystals';

const _up = new THREE.Vector3(0, 1, 0);

export function CrystalLab3D({
  crystalId,
  millerH,
  millerK,
  millerL,
  showSupercell,
  paused,
}: {
  crystalId: string;
  millerH: number;
  millerK: number;
  millerL: number;
  showSupercell: boolean;
  paused: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const structure = CRYSTAL_STRUCTURES.find((c) => c.id === crystalId) ?? CRYSTAL_STRUCTURES[4];
  const cellSize = 2.6;

  // Build deduplicated atom positions (1x1x1 or 2x2x2 supercell)
  const { atoms, bonds } = useMemo(() => {
    const reps = showSupercell ? 2 : 1;
    const seen = new Set<string>();
    const list: Array<{ pos: [number, number, number]; color: string; radius: number }> = [];
    for (let ix = 0; ix < reps; ix++) {
      for (let iy = 0; iy < reps; iy++) {
        for (let iz = 0; iz < reps; iz++) {
          for (const s of structure.sites) {
            const fx = (s.pos[0] + ix) / reps;
            const fy = (s.pos[1] + iy) / reps;
            const fz = (s.pos[2] + iz) / reps;
            const key = `${Math.round(fx * 100)}_${Math.round(fy * 100)}_${Math.round(fz * 100)}`;
            if (seen.has(key)) continue;
            seen.add(key);
            list.push({
              pos: [(fx - 0.5) * cellSize * (showSupercell ? 1.35 : 1), (fy - 0.5) * cellSize * (showSupercell ? 1.35 : 1), (fz - 0.5) * cellSize * (showSupercell ? 1.35 : 1)],
              color: s.color,
              radius: s.radius * (showSupercell ? 0.65 : 1),
            });
          }
        }
      }
    }

    const cutoffWorld = structure.bondsCutoff * cellSize * (showSupercell ? 0.68 : 1);
    const bList: Array<{ mid: [number, number, number]; quat: THREE.Quaternion; len: number }> = [];
    for (let i = 0; i < list.length; i++) {
      for (let j = i + 1; j < list.length; j++) {
        const p1 = new THREE.Vector3(...list[i].pos);
        const p2 = new THREE.Vector3(...list[j].pos);
        const d = p1.distanceTo(p2);
        if (d > 0.1 && d <= cutoffWorld) {
          const dir = p2.clone().sub(p1);
          bList.push({
            mid: [(p1.x + p2.x) * 0.5, (p1.y + p2.y) * 0.5, (p1.z + p2.z) * 0.5],
            quat: new THREE.Quaternion().setFromUnitVectors(_up, dir.normalize()),
            len: d,
          });
        }
      }
    }
    return { atoms: list, bonds: bList.slice(0, 180) };
  }, [structure, showSupercell]);

  // Miller plane orientation quaternion
  const planeQuat = useMemo(() => {
    const n = new THREE.Vector3(millerH, millerK, millerL);
    if (n.lengthSq() < 1e-6) return null;
    n.normalize();
    return new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), n);
  }, [millerH, millerK, millerL]);

  useFrame((_, delta) => {
    if (groupRef.current && !paused) {
      groupRef.current.rotation.y += Math.min(delta, 0.05) * 0.18;
    }
  });

  const frameSize = cellSize * (showSupercell ? 1.35 : 1);

  const cellEdgesGeo = useMemo(() => {
    const tmp = new THREE.BoxGeometry(frameSize, frameSize, frameSize);
    const e = new THREE.EdgesGeometry(tmp);
    tmp.dispose();
    return e;
  }, [frameSize]);

  useEffect(() => () => cellEdgesGeo.dispose(), [cellEdgesGeo]);

  return (
    <group ref={groupRef} position={[0, 0.15, 0]}>
      {/* Unit cell wireframe */}
      <lineSegments geometry={cellEdgesGeo}>
        <lineBasicMaterial color="#38bdf8" transparent opacity={0.48} />
      </lineSegments>

      {/* Miller (hkl) slicing plane */}
      {planeQuat && (
        <mesh quaternion={planeQuat}>
          <planeGeometry args={[frameSize * 1.15, frameSize * 1.15]} />
          <meshBasicMaterial color="#e5a94c" transparent opacity={0.22} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      )}

      {/* Lattice bonds */}
      {bonds.map((b, i) => (
        <mesh key={i} position={b.mid} quaternion={b.quat}>
          <cylinderGeometry args={[0.025, 0.025, b.len, 8]} />
          <meshStandardMaterial color="#475569" roughness={0.5} metalness={0.3} />
        </mesh>
      ))}

      {/* Lattice atoms */}
      {atoms.map((a, i) => (
        <mesh key={i} position={a.pos} castShadow>
          <sphereGeometry args={[a.radius, 22, 22]} />
          <meshStandardMaterial color={a.color} roughness={0.25} metalness={0.28} />
        </mesh>
      ))}
    </group>
  );
}
