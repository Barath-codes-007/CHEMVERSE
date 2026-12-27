# CHEMVERSE — Phase 0 Environment, Skill & Integration Audit Report

> Audit conducted: `2026-12-27` on Windows host (`D:\Documents\projects\CHEMVERSE`).
> All tool versions and package statuses below were directly probed rather than assumed.

## 1. Runtime & CLI Environment

| Tool | Status | Version / Path |
| :--- | :---: | :--- |
| Node.js | Installed | `v22.23.5` |
| npm | Installed | `10.9.9` |
| pnpm | Missing | Not installed (using `npm`) |
| Python | Installed | `3.12.10` |
| pip | Installed | `26.3` |
| uv | Installed | Available via WinGet |
| Git | Installed | `2.55.0.windows.1` |
| pytest | Installed | Available in Python 3.12 Scripts |
| Blender | Installed | `5.3.1` (`C:\Program Files\Blender Foundation\Blender 5.3\blender.exe`) |
| VS Code | Installed | Available (`code.cmd`) |

## 2. Python Scientific Package Audit

| Package | Status | Usage in CHEMVERSE |
| :--- | :---: | :--- |
| `numpy` | Installed | Optional FastAPI backend numerical verification & linear algebra |
| `sympy` | Installed | Exact symbolic stoichiometry & matrix nullspace verification |
| `pandas` | Installed | Optional tabular data export / validation scripts |
| `fastapi` | Installed | Optional scientific calculation API (`backend/main.py`) |
| `uvicorn` | Installed | ASGI runner for optional FastAPI backend |
| `pydantic` | Installed | Strict schema validation for backend endpoints |
| `pytest` | Installed | Python backend verification suite |
| `rdkit` | **Missing** | Integration boundary provided; not installed locally |
| `scipy` | **Missing** | Pure TS / NumPy numerical solvers used instead |
| `openmm` | **Missing** | Outside browser scope; clearly labeled force-field model boundary |
| `ase` | **Missing** | Outside local environment; optional adapter boundary documented |
| `pyscf` | **Missing** | Quantum orbital visuals use analytic hydrogenic wavefunctions (`ψ_{n,l,m}`) |
| `pubchempy` | **Missing** | Browser integrates directly with PubChem PUG REST + IndexedDB cache |
| `playwright` (Python) | **Missing** | Using Node `@playwright/test` for browser E2E & visual audits |

## 3. MCP Servers & Live Integrations

| Server | Status | Capabilities Used |
| :--- | :---: | :--- |
| **sculta** | **LIVE (`0.00ms`)** | Watertight pure-Rust parametric CAD → `.glb` lab apparatus (burette stand, hotplate/stirrer, analytical balance, clamps, spectrophotometer body, electrochemical cell housing) |
| **blender** | Installed (CLI only) | Live MCP socket (`localhost:9876`) is offline and addon on disk is outdated (expected protocol 23). CLI `blender --background` available if needed. |
| **playwright** | Available (Lazy MCP) | Visual verification and browser QA |
| **rea** | Available (Lazy MCP) | Not required for greenfield source build (per REA guidance: skip for ordinary source engineering) |

## 4. Installed AGY Skills Leveraged

- **UX & Visual Identity**: `ux-methodology-process`, `ux-methodology-design`, `visual-identity`, `no-ai-design-slop`, `audit-ai-design-slop`, `frontend-design`
- **3D & WebGL**: `web-3d-react-three-fiber`, `3d-web-experience`, `threejs`, `blender-core`, `sculta`, `light-photorealistic-threejs-sets`, `control-camera-lenses`
- **Engineering & Quality**: `vercel-react-best-practices`, `vercel-composition-patterns`, `web-accessibility-web-accessibility`, `web-performance-web-performance`, `optimize-web-animations`, `web-testing-playwright-e2e`

## 5. Missing Capabilities & Honest Limitations

1. **RDKit / OpenMM / PySCF not installed locally**: CHEMVERSE provides real pure-TypeScript scientific engines (exact rational Gaussian equation balancer, real hydrogenic quantum orbitals `ψ_{n,l,m}`, VSEPR + heuristic spring/repulsion geometry minimizer, Arrhenius kinetics solver, Henderson-Hasselbalch + multiprotic titration solver, Nernst electrochemistry, Bravais lattice & Miller indices, Beer-Lambert spectroscopy, ideal gas + Lennard-Jones MD particle chamber, Van't Hoff + phase diagram thermodynamics) and explicitly labels each visualization's model assumptions and limitations.
2. **No hardware GPU assumptions**: WebGL2 renderer with `dpr={[1, 2]}`, `InstancedMesh` batching, adaptive quality modes (`Low` / `Balanced` / `High`), and automatic offscreen loop pausing ensures smooth performance on integrated graphics. WebGPU availability is probed honestly in Diagnostics.
3. **No live Blender MCP socket**: Watertight CAD apparatus `.glb` assets are generated directly via the live **Sculta MCP** engine and paired with real-time refractive borosilicate Three.js glassware (`MeshPhysicalMaterial` with `transmission`, `ior: 1.474`).

## 6. Reference Inspection — SANDSHIFT

Inspected `D:\Documents\projects\Sand shift` (`design-system.md`, `ARCHITECTURE.md`, `SIMULATION.md`, `PERFORMANCE.md`, `src/index.css`, `package.json`, `index.html`).

Key principles adopted & evolved for CHEMVERSE:
- **Zero-slop dark instrument framing**: Obsidian void background (`#07090d`), crisp `1px` structural hairlines, tabular monospace telemetry (`JetBrains Mono`), subtle fractal noise UI texture (`2.6%`), and luminance reserved for the active 3D scientific specimens.
- **Engine isolation**: Pure scientific simulation modules (`src/engine/`) run completely independently from React; `useFrame` mutates Three.js refs/typed arrays directly with zero per-frame React re-renders.
- **Offline-first honesty**: Local curated datasets work immediately with zero network; PubChem PUG REST and optional FastAPI backend expose transparent live/offline provenance badges.
- **Evolved identity**: Transitions from Sandshift's pixel-retro amber sandbox to a **Swiss Cryo-Optical Observatory** palette (Cherenkov cyan `#38bdf8` + spectral amber `#e5a94c` + `Archivo` / `IBM Plex Sans` / `JetBrains Mono`).

## 7. Technical Risks & Mitigations

| Risk | Mitigation |
| :--- | :--- |
| Transmission glassware slowing integrated GPUs | Adaptive quality toggle: `High` uses `MeshPhysicalMaterial` transmission; `Balanced`/`Low` switches cleanly to crisp physically-based alpha Fresnel glass shader with specular reflections. |
| Large molecular/orbital point clouds hurting frame rate | Single `InstancedMesh` for atoms/bonds and single typed `BufferGeometry` `Points` for quantum orbitals (`ψ_{n,l,m}`), capped by quality tier. |
| Floating-point errors in equation balancing | Custom exact `BigInt` rational arithmetic (`Fraction`) Gaussian elimination solver guaranteeing exact integer stoichiometric coefficients. |
| Unverified or hazardous reactions | Curated reaction knowledge base strictly separates `known`, `predicted`, `hypothetical`, and `unsupported`, and gates hazardous reactions behind safe abstracted educational displays with zero actionable synthesis instructions. |
| Sandbox/network blocking PubChem live requests | IndexedDB caching + clean timeout + clear fallback notice showing verified local dataset status. |
