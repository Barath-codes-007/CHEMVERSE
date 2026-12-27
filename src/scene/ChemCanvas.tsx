import { useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, OrbitControls } from '@react-three/drei';
import { useChemStore } from '../store/useChemStore';
import { CameraRig } from './shared/LabPrimitives';
import { LabUniverse } from './LabUniverse';
import { AtomicLab3D } from './AtomicLab3D';
import { MoleculeScene3D } from './MoleculeScene3D';
import { ReactionMechanism3D } from './ReactionMechanism3D';
import { InorganicLab3D } from './InorganicLab3D';
import { KineticsChamber3D } from './KineticsChamber3D';
import { TitrationLab3D } from './TitrationLab3D';
import { ElectrochemCell3D } from './ElectrochemCell3D';
import { CrystalLab3D } from './CrystalLab3D';
import { BenchLab3D } from './BenchLab3D';

function TelemetryProbe() {
  const { gl } = useThree();
  const setTelemetry = useChemStore((s) => s.setTelemetry);
  const framesRef = useRef(0);
  const elapsedRef = useRef(0);

  useFrame((_, delta) => {
    framesRef.current += 1;
    elapsedRef.current += delta;
    if (elapsedRef.current >= 0.65) {
      const fps = Math.round(framesRef.current / elapsedRef.current);
      setTelemetry(Math.min(240, fps), gl.info.render.calls);
      framesRef.current = 0;
      elapsedRef.current = 0;
    }
  });

  return null;
}

function ActiveScene() {
  const s = useChemStore();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const controlsRef = useRef<any>(null);

  const handleAtomClick = (atomId: string) => {
    if (s.editorTool === 'delete') {
      s.removeAtom(atomId);
    } else if (s.editorTool === 'add-atom') {
      s.addAtomNear(atomId);
    } else if (s.editorTool === 'bond') {
      if (s.selectedAtomIds.length === 1 && s.selectedAtomIds[0] !== atomId) {
        s.connectOrCycleBond(s.selectedAtomIds[0], atomId);
        s.clearSelection();
      } else {
        s.selectAtom(atomId, false);
      }
    } else {
      s.selectAtom(atomId, false);
    }
  };

  return (
    <>
      <color attach="background" args={['#07090d']} />
      <fog attach="fog" args={['#07090d', 14, 34]} />

      {/* Studio Cryo-Optical Lighting Rig */}
      <ambientLight intensity={0.28} color="#d6e4f0" />
      <hemisphereLight args={['#bae6fd', '#0f172a', 0.48]} />
      <directionalLight
        position={[6, 9, 7]}
        intensity={1.6}
        color="#f8fafc"
        castShadow={s.quality !== 'low'}
        shadow-mapSize={[1024, 1024]}
      />
      <directionalLight position={[-6, 4, -5]} intensity={0.62} color="#38bdf8" />
      <pointLight position={[0, 4, 2]} intensity={0.4} color="#e5a94c" distance={14} decay={2} />

      {/* Procedural HDR reflections without external CDN download */}
      <Environment resolution={128} frames={1}>
        <Lightformer intensity={2.2} color="#dbeafe" position={[0, 6, 4]} scale={[10, 4, 1]} target={[0, 0, 0]} />
        <Lightformer intensity={1.4} color="#38bdf8" position={[-6, 2, -2]} rotation={[0, Math.PI / 2, 0]} scale={[8, 4, 1]} />
        <Lightformer intensity={1.1} color="#f4c36d" position={[6, 2, -1]} rotation={[0, -Math.PI / 2, 0]} scale={[8, 3, 1]} />
      </Environment>

      <CameraRig activeLab={s.activeLab} reducedMotion={s.reducedMotion} controlsRef={controlsRef} />
      <OrbitControls
        ref={controlsRef}
        makeDefault
        enableDamping
        dampingFactor={0.08}
        minDistance={2.2}
        maxDistance={20}
        maxPolarAngle={Math.PI * 0.495}
      />
      <TelemetryProbe />

      {s.activeLab === 'universe' && (
        <LabUniverse onEnterLab={s.setActiveLab} paused={s.simPaused} />
      )}
      {s.activeLab === 'atomic' && (
        <AtomicLab3D
          selectedZ={s.selectedZ}
          renderMode={s.atomRenderMode}
          orbitalN={s.orbitalN}
          orbitalL={s.orbitalL}
          orbitalM={s.orbitalM}
          ionCharge={s.ionCharge}
          quality={s.quality}
          paused={s.simPaused}
        />
      )}
      {s.activeLab === 'molecular' && (
        <MoleculeScene3D
          molecule={s.molecule}
          representation={s.representation}
          selectedAtomIds={s.selectedAtomIds}
          onAtomClick={handleAtomClick}
          onBondClick={s.connectOrCycleBond}
        />
      )}
      {s.activeLab === 'organic' && (
        <ReactionMechanism3D
          mechanismType={s.mechanismType}
          progress={s.mechanismProgress}
          playing={s.mechanismPlaying}
          onProgressTick={s.setMechanismProgress}
          paused={s.simPaused}
        />
      )}
      {s.activeLab === 'inorganic' && (
        <InorganicLab3D
          vseprId={s.vseprId}
          ligandIdx={s.ligandIdx}
          paused={s.simPaused}
        />
      )}
      {s.activeLab === 'physical' && (
        <KineticsChamber3D
          temperatureK={s.temperatureK}
          pressureBar={s.pressureBar}
          quality={s.quality}
          paused={s.simPaused}
        />
      )}
      {s.activeLab === 'analytical' && (
        <TitrationLab3D
          titrationType={s.titrationType}
          titrantVolML={s.titrantVolML}
          indicatorId={s.indicatorId}
          quality={s.quality}
          paused={s.simPaused}
        />
      )}
      {s.activeLab === 'electrochemistry' && (
        <ElectrochemCell3D
          leftHalfCellId={s.leftHalfCellId}
          rightHalfCellId={s.rightHalfCellId}
          leftConcM={s.leftConcM}
          rightConcM={s.rightConcM}
          temperatureK={s.temperatureK}
          quality={s.quality}
          paused={s.simPaused}
        />
      )}
      {s.activeLab === 'crystallography' && (
        <CrystalLab3D
          crystalId={s.crystalId}
          millerH={s.millerH}
          millerK={s.millerK}
          millerL={s.millerL}
          showSupercell={s.showSupercell}
          paused={s.simPaused}
        />
      )}
      {s.activeLab === 'research' && (
        <BenchLab3D
          selectedReactionId={s.selectedReactionId}
          hotplateTempC={s.benchHotplateTempC}
          stirRpm={s.benchStirRpm}
          quality={s.quality}
          paused={s.simPaused}
        />
      )}
    </>
  );
}

export function ChemCanvas() {
  const quality = useChemStore((s) => s.quality);
  const clearSelection = useChemStore((s) => s.clearSelection);
  const dpr: [number, number] =
    quality === 'low' ? [1, 1] : quality === 'balanced' ? [1, 1.5] : [1, 2];

  return (
    <div className="w-full h-full relative" data-testid="chemverse-canvas-wrap">
      <Canvas
        shadows={quality !== 'low'}
        dpr={dpr}
        camera={{ fov: 42, near: 0.1, far: 80, position: [0, 3.8, 10.5] }}
        gl={{ antialias: quality !== 'low', powerPreference: 'default' }}
        onPointerMissed={() => clearSelection()}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener('webglcontextlost', (e) => {
            e.preventDefault();
          });
        }}
      >
        <ActiveScene />
      </Canvas>
    </div>
  );
}
