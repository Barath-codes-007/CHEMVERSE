# CHEMVERSE — Performance & Bundle Report

> Measured on Windows (`Node v22.23.5`, `Vite v6.4.6`, `Vitest v3.2.7`).

## Production Bundle Sizes

| Asset | Raw Size | Gzipped Size | Notes |
| :--- | ---: | ---: | :--- |
| `dist/index.html` | `1.43 kB` | `0.76 kB` | Entry HTML |
| `dist/assets/index.css` | `29.23 kB` | `6.64 kB` | Tailwind CSS v4 + design tokens |
| `dist/assets/index.js` | `228.78 kB` | `69.90 kB` | All 10 labs, 118 elements, all chem/physics engines & SVG charts |
| `dist/assets/vendor-three.js` | `1,251.84 kB` | `353.78 kB` | Three.js + R3F v9 + Drei v10 + React 19 |
| **Total Initial App Transfer** | **`1,511.28 kB`** | **`431.08 kB`** | Zero external HDRIs or texture CDNs required |

## Sculta Watertight CAD Apparatus (`public/models/`)

| Asset | Size | Parts | Watertight (`WT=ok NM=0`) |
| :--- | ---: | :---: | :---: |
| `lab_stand.glb` | `52.5 kB` | 8 | Yes |
| `hotplate_stirrer.glb` | `47.1 kB` | 8 | Yes |
| `analytical_balance.glb` | `24.1 kB` | 6 | Yes |
| `spectrophotometer.glb` | `16.9 kB` | 5 | Yes |
| **Total 3D Hardware** | **`140.6 kB`** | **27** | **100%** |

## Integrated-GPU & Runtime Optimizations

1. **Adaptive Quality Tiers (`Low` / `Balanced` / `High`)**:
   - `Low`: `dpr=1`, shadows off, antialiasing off, Fresnel alpha glass, `2,200` orbital points, `36` MD gas particles.
   - `Balanced` (default): `dpr=[1, 1.5]`, `1024px` shadow map, Fresnel alpha glass, `4,200` orbital points, `60` MD gas particles.
   - `High`: `dpr=[1, 2]`, real `MeshPhysicalMaterial` refractive borosilicate transmission (`ior: 1.474`), `6,800` orbital points, `84` MD gas particles.
2. **Instanced Rendering**: 118-element universe constellation and gas-phase Verlet particle chamber each render in **1 draw call** via `InstancedMesh`.
3. **Zero Per-Frame GC Allocations**: Pre-allocated `THREE.Vector3`, `THREE.Object3D`, and `THREE.Color` scratch objects inside `useFrame` loops; MD gas chamber uses flat `Float32Array` / `Uint8Array` SoA buffers.
4. **Throttled React Telemetry**: FPS and WebGL draw calls update React state every `650 ms` rather than per frame.
5. **Procedural HDR Lighting**: `<Environment>` uses 3 lightweight `<Lightformer>` panels instead of downloading multi-MB `.hdr` files.
6. **Clean GPU Disposal & Recovery**: `BufferGeometry` clouds dispose on unmount/change; `webglcontextlost` is intercepted cleanly; `<SceneErrorBoundary>` guards runtime crashes.
7. **Reduced Motion**: Both OS `prefers-reduced-motion: reduce` and the in-app Diagnostics toggle flatten animations and make camera transitions instant.

## Test Execution Timing

- `tests/physics.test.ts`: **8 / 8 passed** (`71 ms`)
- `tests/scientific.test.ts`: **12 / 12 passed** (`97 ms`)
- `backend/test_backend.py`: **2 / 2 passed** (`5.13 s`)

## Verification Caveat

Live browser GPU frame-time profiling across integrated Intel/AMD hardware was not executed inside this CLI environment; verify FPS in the **Diagnostics** modal on target machines.
