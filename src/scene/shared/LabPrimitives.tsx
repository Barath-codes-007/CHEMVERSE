import { useEffect, useMemo, useRef } from 'react';
import { useGLTF } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { LabId, QualityTier } from '../../engine/types';

export const LAB_CAMERA_PRESETS: Record<LabId, { pos: [number, number, number]; target: [number, number, number] }> = {
  universe: { pos: [0, 3.8, 10.5], target: [0, 0.7, 0] },
  atomic: { pos: [0, 1.4, 6.2], target: [0, 0.4, 0] },
  molecular: { pos: [3.2, 2.4, 5.4], target: [0, 0.2, 0] },
  organic: { pos: [0.4, 1.6, 6.2], target: [0, 0.2, 0] },
  inorganic: { pos: [2.8, 2.2, 5.2], target: [0, 0.1, 0] },
  physical: { pos: [4.2, 2.4, 6.2], target: [0, 0.2, 0] },
  analytical: { pos: [1.8, 2.0, 5.8], target: [0, 1.1, 0] },
  electrochemistry: { pos: [0, 2.4, 6.8], target: [0, 0.85, 0] },
  crystallography: { pos: [4.2, 3.2, 4.8], target: [0, 0.2, 0] },
  research: { pos: [0.2, 2.5, 6.6], target: [0, 0.9, 0] },
};

const _goalPos = new THREE.Vector3();
const _goalTarget = new THREE.Vector3();

/**
 * Smooth camera glide controller when switching labs (hands control cleanly back to OrbitControls).
 */
export function CameraRig({
  activeLab,
  reducedMotion,
  controlsRef,
}: {
  activeLab: LabId;
  reducedMotion: boolean;
  controlsRef: React.RefObject<{ target: THREE.Vector3; update: () => void } | null>;
}) {
  const { camera } = useThree();
  const prevLabRef = useRef<LabId | null>(null);
  const animatingRef = useRef(false);

  useFrame((_, delta) => {
    if (prevLabRef.current !== activeLab) {
      prevLabRef.current = activeLab;
      const preset = LAB_CAMERA_PRESETS[activeLab];
      _goalPos.set(...preset.pos);
      _goalTarget.set(...preset.target);
      if (reducedMotion) {
        camera.position.copy(_goalPos);
        if (controlsRef.current) {
          controlsRef.current.target.copy(_goalTarget);
          controlsRef.current.update();
        }
        animatingRef.current = false;
      } else {
        animatingRef.current = true;
      }
    }

    if (!animatingRef.current) return;
    const t = 1 - Math.exp(-5.5 * Math.min(delta, 0.05));
    camera.position.lerp(_goalPos, t);
    if (controlsRef.current) {
      controlsRef.current.target.lerp(_goalTarget, t);
      controlsRef.current.update();
    }
    if (camera.position.distanceTo(_goalPos) < 0.03) {
      camera.position.copy(_goalPos);
      animatingRef.current = false;
    }
  });

  return null;
}

/**
 * Adaptive borosilicate glassware material (IOR 1.474).
 * Uses real transmission on High quality; fast physical Fresnel glass on Balanced/Low for iGPUs.
 */
export function useGlassMaterial(quality: QualityTier, opacity = 0.24) {
  const mat = useMemo(() => {
    if (quality === 'high') {
      return new THREE.MeshPhysicalMaterial({
        color: '#dbeafe',
        metalness: 0.02,
        roughness: 0.06,
        transmission: 0.88,
        thickness: 0.14,
        ior: 1.474,
        transparent: true,
        opacity: 1,
        depthWrite: false,
      });
    }
    return new THREE.MeshPhysicalMaterial({
      color: '#cbd5e1',
      metalness: 0.08,
      roughness: 0.08,
      transparent: true,
      opacity,
      clearcoat: 1,
      clearcoatRoughness: 0.06,
      reflectivity: 0.9,
      depthWrite: false,
    });
  }, [quality, opacity]);

  useEffect(() => () => mat.dispose(), [mat]);
  return mat;
}

/**
 * Honed phenolic dark laboratory bench surface with subtle measurement grid.
 */
export function LabBenchSurface({ width = 10, depth = 4.6, y = 0 }: { width?: number; depth?: number; y?: number }) {
  return (
    <group position={[0, y, 0]}>
      <mesh position={[0, -0.09, 0]} receiveShadow>
        <boxGeometry args={[width, 0.18, depth]} />
        <meshStandardMaterial color="#10151e" roughness={0.62} metalness={0.14} />
      </mesh>
      <mesh position={[0, -0.002, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[width, depth]} />
        <meshStandardMaterial color="#141b26" roughness={0.54} metalness={0.12} />
      </mesh>
      {/* Front anodized aluminum edge trim */}
      <mesh position={[0, -0.04, depth / 2 + 0.02]}>
        <boxGeometry args={[width, 0.08, 0.04]} />
        <meshStandardMaterial color="#2a3548" roughness={0.34} metalness={0.82} />
      </mesh>
      <gridHelper args={[Math.max(width, depth), 24, '#1f2b3d', '#161f2e']} position={[0, 0.002, 0]} />
    </group>
  );
}

/**
 * Loads a watertight Sculta-exported .glb laboratory instrument, normalizes scale,
 * and seats its bottom precisely at local y = 0.
 */
export function ScultaModel({
  url,
  targetHeight = 1.0,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
}: {
  url: string;
  targetHeight?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
}) {
  const gltf = useGLTF(url);
  const { clone, scale, offsetY } = useMemo(() => {
    const c = gltf.scene.clone(true);
    c.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });
    const box = new THREE.Box3().setFromObject(c);
    const size = new THREE.Vector3();
    box.getSize(size);
    const s = size.y > 1e-4 ? targetHeight / size.y : 1;
    const minY = box.min.y * s;
    return { clone: c, scale: s, offsetY: -minY };
  }, [gltf.scene, targetHeight]);

  return (
    <group position={position} rotation={rotation}>
      <primitive object={clone} scale={[scale, scale, scale]} position={[0, offsetY, 0]} />
    </group>
  );
}
