import { useMemo } from 'react';
import * as THREE from 'three';
import { ELEMENT_BY_SYMBOL, getCpkColor } from '../data/elements';
import type { AtomNode, BondEdge, MolecularRepresentation, MoleculeData } from '../engine/types';
import { validateMolecule } from '../engine/chemistry/valence';

const _up = new THREE.Vector3(0, 1, 0);

function BondCylinder({
  a,
  b,
  order,
  representation,
  onClick,
}: {
  a: AtomNode;
  b: AtomNode;
  order: BondEdge['order'];
  representation: MolecularRepresentation;
  onClick: () => void;
}) {
  const { mid, quat, len, offsetVec } = useMemo(() => {
    const p1 = new THREE.Vector3(...a.position);
    const p2 = new THREE.Vector3(...b.position);
    const dir = new THREE.Vector3().subVectors(p2, p1);
    const length = Math.max(0.01, dir.length());
    const midpoint = new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5);
    const q = new THREE.Quaternion().setFromUnitVectors(_up, dir.clone().normalize());
    const perp = new THREE.Vector3(0, 0, 1).applyQuaternion(q).normalize();
    if (Math.abs(perp.y) > 0.99) perp.set(1, 0, 0);
    return { mid: midpoint, quat: q, len: length, offsetVec: perp };
  }, [a.position, b.position]);

  if (representation === 'space-filling') return null;

  const radius = representation === 'wireframe' ? 0.025 : representation === 'stick' ? 0.08 : 0.055;
  const offsets =
    order === 2 ? [-0.08, 0.08] : order === 3 ? [-0.11, 0, 0.11] : order === 1.5 ? [-0.075, 0.075] : [0];

  return (
    <group
      position={mid}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
    >
      {offsets.map((off, idx) => (
        <mesh
          key={idx}
          position={[offsetVec.x * off, offsetVec.y * off, offsetVec.z * off]}
          quaternion={quat}
          castShadow
        >
          <cylinderGeometry args={[radius, radius, len, 14]} />
          <meshStandardMaterial
            color={order === 1.5 && idx === 1 ? '#38bdf8' : '#7b8aa1'}
            roughness={0.35}
            metalness={0.5}
          />
        </mesh>
      ))}
    </group>
  );
}

function espColor(symbol: string): string {
  const en = ELEMENT_BY_SYMBOL.get(symbol)?.electronegativity ?? 2.2;
  // Electronegative (red/negative δ-) vs electropositive (blue/positive δ+)
  const t = Math.max(0, Math.min(1, (en - 0.9) / 3.0));
  const c = new THREE.Color().lerpColors(new THREE.Color('#3b82f6'), new THREE.Color('#ef4444'), t);
  return `#${c.getHexString()}`;
}

export function MoleculeScene3D({
  molecule,
  representation,
  selectedAtomIds,
  onAtomClick,
  onBondClick,
}: {
  molecule: MoleculeData;
  representation: MolecularRepresentation;
  selectedAtomIds: string[];
  onAtomClick: (atomId: string) => void;
  onBondClick: (fromId: string, toId: string) => void;
}) {
  const atomMap = useMemo(() => new Map(molecule.atoms.map((a) => [a.id, a])), [molecule.atoms]);
  const validation = useMemo(() => validateMolecule(molecule), [molecule]);
  const statusMap = useMemo(
    () => new Map(validation.atomReports.map((r) => [r.atomId, r.status])),
    [validation]
  );

  return (
    <group position={[0, 0.25, 0]}>
      {/* Ground reticle */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.0, 0]}>
        <ringGeometry args={[2.5, 2.53, 64]} />
        <meshBasicMaterial color="#1f2c40" transparent opacity={0.65} />
      </mesh>

      {/* Bonds */}
      {molecule.bonds.map((b) => {
        const a1 = atomMap.get(b.from);
        const a2 = atomMap.get(b.to);
        if (!a1 || !a2) return null;
        return (
          <BondCylinder
            key={b.id}
            a={a1}
            b={a2}
            order={b.order}
            representation={representation}
            onClick={() => onBondClick(b.from, b.to)}
          />
        );
      })}

      {/* Atoms */}
      {molecule.atoms.map((atom) => {
        const isSelected = selectedAtomIds.includes(atom.id);
        const status = statusMap.get(atom.id);
        const elData = ELEMENT_BY_SYMBOL.get(atom.element);
        const baseR = atom.element === 'H' ? 0.23 : elData && elData.z > 20 ? 0.44 : 0.34;
        const radius =
          representation === 'space-filling'
            ? (atom.element === 'H' ? 0.92 : 1.32) * 0.85
            : representation === 'wireframe'
              ? 0.08
              : representation === 'stick'
                ? 0.1
                : baseR;
        const color = representation === 'esp' ? espColor(atom.element) : getCpkColor(atom.element);

        return (
          <group key={atom.id} position={atom.position}>
            <mesh
              onClick={(e) => {
                e.stopPropagation();
                onAtomClick(atom.id);
              }}
              onPointerOver={(e) => {
                e.stopPropagation();
                document.body.style.cursor = 'pointer';
              }}
              onPointerOut={() => {
                document.body.style.cursor = 'auto';
              }}
              castShadow
              receiveShadow
            >
              <sphereGeometry args={[radius, 28, 28]} />
              <meshStandardMaterial
                color={color}
                roughness={representation === 'esp' ? 0.45 : 0.26}
                metalness={0.18}
                emissive={status === 'invalid' ? '#f43f5e' : isSelected ? '#38bdf8' : '#000000'}
                emissiveIntensity={status === 'invalid' ? 0.65 : isSelected ? 0.45 : 0}
              />
            </mesh>

            {/* Translucent electron-density / ESP envelope */}
            {(representation === 'electron-density' || representation === 'esp') && (
              <mesh>
                <sphereGeometry args={[baseR * 2.75, 22, 22]} />
                <meshPhysicalMaterial
                  color={representation === 'esp' ? espColor(atom.element) : '#38bdf8'}
                  transparent
                  opacity={representation === 'esp' ? 0.22 : 0.16}
                  roughness={0.25}
                  depthWrite={false}
                />
              </mesh>
            )}

            {/* Selection reticle */}
            {isSelected && (
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <ringGeometry args={[radius + 0.1, radius + 0.15, 32]} />
                <meshBasicMaterial color="#7dd3fc" side={THREE.DoubleSide} />
              </mesh>
            )}
          </group>
        );
      })}
    </group>
  );
}
