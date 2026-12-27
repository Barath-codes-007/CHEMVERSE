import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { VSEPR_GEOMETRIES, SPECTROCHEMICAL_LIGANDS } from '../data/coordination';

const _up = new THREE.Vector3(0, 1, 0);

export function InorganicLab3D({
  vseprId,
  ligandIdx,
  paused,
}: {
  vseprId: string;
  ligandIdx: number;
  paused: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const geom = VSEPR_GEOMETRIES.find((g) => g.id === vseprId) ?? VSEPR_GEOMETRIES[7];
  const ligand = SPECTROCHEMICAL_LIGANDS[ligandIdx] ?? SPECTROCHEMICAL_LIGANDS[4];

  const ligandColor = useMemo(() => {
    if (ligand.strength === 'strong') return '#38bdf8';
    if (ligand.strength === 'intermediate') return '#34d399';
    return '#e5a94c';
  }, [ligand.strength]);

  useFrame((_, delta) => {
    if (groupRef.current && !paused) {
      groupRef.current.rotation.y += Math.min(delta, 0.05) * 0.28;
    }
  });

  return (
    <group position={[0, 0.15, 0]} ref={groupRef}>
      {/* Central metal / central atom */}
      <mesh castShadow>
        <sphereGeometry args={[0.42, 32, 32]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.78} roughness={0.22} />
      </mesh>

      {/* Coordinating ligands */}
      {geom.ligands.map((pos, i) => {
        const vec = new THREE.Vector3(...pos);
        const len = vec.length();
        const mid = vec.clone().multiplyScalar(0.5);
        const quat = new THREE.Quaternion().setFromUnitVectors(_up, vec.clone().normalize());
        return (
          <group key={i}>
            <mesh position={[mid.x, mid.y, mid.z]} quaternion={quat}>
              <cylinderGeometry args={[0.05, 0.05, len, 12]} />
              <meshStandardMaterial color="#64748b" metalness={0.6} roughness={0.32} />
            </mesh>
            <mesh position={pos} castShadow>
              <sphereGeometry args={[0.28, 24, 24]} />
              <meshStandardMaterial
                color={ligandColor}
                emissive={ligandColor}
                emissiveIntensity={0.22}
                roughness={0.24}
                metalness={0.2}
              />
            </mesh>
          </group>
        );
      })}

      {/* Lone pair orbital lobes */}
      {geom.lonePairDirs.map((dir, i) => {
        const vec = new THREE.Vector3(...dir);
        const quat = new THREE.Quaternion().setFromUnitVectors(_up, vec.clone().normalize());
        return (
          <mesh key={`lp-${i}`} position={vec.clone().multiplyScalar(0.72).toArray()} quaternion={quat}>
            <capsuleGeometry args={[0.26, 0.42, 10, 18]} />
            <meshPhysicalMaterial
              color="#a78bfa"
              transparent
              opacity={0.28}
              roughness={0.2}
              depthWrite={false}
            />
          </mesh>
        );
      })}

      {/* Coordination polyhedron wireframe for octahedral / tetrahedral */}
      {(geom.id === 'octahedral' || geom.id === 'tetrahedral') && (
        <mesh>
          {geom.id === 'octahedral' ? (
            <octahedronGeometry args={[1.55, 0]} />
          ) : (
            <tetrahedronGeometry args={[1.56, 0]} />
          )}
          <meshBasicMaterial color="#38bdf8" wireframe transparent opacity={0.18} />
        </mesh>
      )}
    </group>
  );
}
