# CHEMVERSE

**The Complete 3D Virtual Chemistry Universe** — an interactive, scientifically grounded 3D virtual chemistry laboratory and simulation platform built for real-time exploration of elements, quantum orbitals, molecular structures, chemical reactions, analytical instruments, electrochemistry, and crystallography.

**Live Demo:** [https://barath-codes-007.github.io/CHEMVERSE/](https://barath-codes-007.github.io/CHEMVERSE/) *(auto-deployed via GitHub Pages)*  
**Repository:** [https://github.com/Barath-codes-007/CHEMVERSE](https://github.com/Barath-codes-007/CHEMVERSE)  
**Author:** Barath  
**License:** [MIT](LICENSE)

---

## Project Vision

CHEMVERSE is designed as a serious scientific software environment rather than a static periodic table or decorative mockup. It separates verified chemical data, exact mathematical solvers, heuristic visual models, and real-time 3D rendering so learners and researchers can explore chemistry transparently:

- Every visualization labels the model or data source powering it (`Verified Template`, `Analytic ψₙ,ₗ,ₘ`, `Simplified Bohr`, `Heuristic Layout`, `Toy LJ Gas`, `PubChem Live`).
- All core calculations run locally in TypeScript with zero cloud lock-in and graceful offline fallback.
- Potentially hazardous, explosive, toxic, or high-pressure industrial reactions are abstracted strictly to thermodynamic and stoichiometric displays with zero actionable synthesis procedures.

---

## Key Features — 10 Interconnected 3D Laboratories

| Wing | Capabilities | Status |
| :--- | :--- | :---: |
| **1. Universe Hub** | Single-draw-call `InstancedMesh` 118-element orbital constellation, category coloring, and interactive 3D navigation beacons into all wings. | Implemented |
| **2. Atomic Exploration Lab** | Complete 118-element IUPAC/NIST dataset, analytic hydrogenic quantum orbitals (`ψₙ,ₗ,ₘ` with `+ψ` / `−ψ` phase lobes), explicit simplified Bohr-shell toggle, isotope selector, and ion charge slider (`−4` to `+6`). | Implemented |
| **3. Molecular Construction Studio** | Interactive 3D editor (add/remove/bond atoms, cycle bond orders `1x/2x/3x/Ar`), 6 representations (ball-and-stick, space-filling, stick, wireframe, electron density, ESP tint), undo/redo, valence & dative-bond checker, functional group detector, heuristic SMILES, heuristic VSEPR relaxation, XYZ & MOL V2000 import/export. | Implemented |
| **4. Organic Chemistry Lab** | Animated SN2 Walden-inversion vs. SN1 planar carbocation mechanisms synchronized with a reaction-coordinate energy profile. | Implemented |
| **5. Inorganic & Coordination Lab** | VSEPR 3D geometries, lone-pair orbital lobes, spectrochemical ligand series, and octahedral `t₂g`/`e_g` crystal field splitting. | Implemented |
| **6. Physical Chemistry Lab** | Live `InstancedMesh` gas/equilibrium chamber (`N₂O₄ ⇌ 2 NO₂`), Arrhenius kinetics (`0°/1°/2°`), `ΔG(T)` thermodynamics, Van't Hoff equilibrium shifts, and water phase diagram classification. | Implemented |
| **7. Analytical Chemistry Lab** | Sculta-modeled burette stand & hotplate stirrer, animated titration with Henderson–Hasselbalch pH curve and indicator color shifts, Beer–Lambert cuvette solver, and curated IR / UV-Vis / ¹H-NMR / MS spectra. | Implemented |
| **8. Electrochemistry Lab** | Dual-beaker galvanic/voltaic cell with salt bridge, animated electron flow, Nernst voltage equation (`E = E° − (RT/nF)ln Q`), and `ΔG = −nFE`. | Implemented |
| **9. Crystallography Lab** | 8 unit cells (`SC`, `BCC`, `FCC`, `Diamond`, `NaCl`, `CsCl`, `Zinc Blende`, `Perovskite`), `2×2×2` supercell toggle, Miller `(hkl)` slicing plane, theoretical density, and Bragg `2θ` diffraction angle. | Implemented |
| **10. Research Bench** | Wet-lab assembly using 4 watertight Sculta `.glb` instruments, exact **BigInt rational Gaussian equation balancer** (including ionic charge conservation), limiting-reagent stoichiometry, curated safe/restricted reactions, live **PubChem PUG REST** lookup with IndexedDB cache, and persistent experiment snapshots. | Implemented |

---

## Technology Stack

- **Frontend:** React 19, TypeScript 5.8, Vite 6, Tailwind CSS v4, Zustand v5, Lucide React
- **3D & Visualization:** Three.js (`0.174`), React Three Fiber v9, `@react-three/drei` v10, custom SVG scientific charts
- **CAD 3D Apparatus:** Watertight polyhedral `.glb` instruments authored via **Sculta** (`public/models/`)
- **Persistence & External Data:** Native IndexedDB wrapper (`experiments`, `molecules`, `pubchem_cache`), live PubChem PUG REST client with timeout & offline fallback
- **Optional Verification Backend:** Python 3.12, FastAPI, Uvicorn, SymPy, NumPy, Pydantic (`backend/main.py`)
- **Testing:** Vitest (`tests/`), pytest (`backend/test_backend.py`)

---

## Architecture Overview

```text
CHEMVERSE/
├── backend/                     # Optional FastAPI + SymPy verification server
├── docs/                        # Audit, architecture, installation, guide, performance & roadmap
├── public/models/               # 4 watertight Sculta .glb lab instruments (140.6 kB total)
├── src/
│   ├── data/                    # 118 elements, compounds, reactions, crystals, spectra, VSEPR, E°
│   ├── engine/
│   │   ├── chemistry/           # Formula parser, BigInt balancer, stoichiometry, valence, SMILES, IO, geometry
│   │   └── physics/             # Hydrogenic orbitals, kinetics, thermo, equilibrium, acid-base, electrochem, MD, crystal
│   ├── services/                # PubChem PUG REST client, optional FastAPI client, IndexedDB
│   ├── store/                   # Zustand state store
│   ├── scene/                   # R3F Canvas + 10 interconnected 3D laboratories
│   └── components/              # Observatory shell, inspectors, SVG charts, 118-element & diagnostics modals
└── tests/                       # Scientific & physics Vitest validation suites
```

See [docs/architecture.md](docs/architecture.md) for full details and [design-system.md](design-system.md) for the **Swiss Cryo-Optical Observatory** visual system.

---

## Installation

See the complete guide in [docs/installation.md](docs/installation.md). Quick start:

```bash
git clone https://github.com/Barath-codes-007/CHEMVERSE.git
cd CHEMVERSE
npm install
npm run dev
```

Open `http://localhost:5173`.

### Optional FastAPI + SymPy Backend

```bash
uvicorn backend.main:app --port 8000
```

CHEMVERSE works completely offline without this backend; when running locally, the **Diagnostics** modal detects it automatically.

---

## Development & Verification

```bash
npm run dev                                  # Start Vite dev server
npm run typecheck                            # Strict TypeScript check (tsc --noEmit)
npm test                                     # Run Vitest scientific & physics suites (20 tests)
npm run build                                # Production build into dist/
npm run preview                              # Preview production bundle locally
python -m pytest backend/test_backend.py -q  # Run optional FastAPI/SymPy backend tests (2 tests)
```

---

## Screenshots

No screenshots have been committed yet. After launching locally with `npm run dev`, capture and place images under `docs/screenshots/` to display previews of the Universe Hub, Atomic Orbital Lab, Molecular Studio, Titration Lab, and Research Bench.

---

## Feature Status

- **Complete (Pure TypeScript + WebGL2):** 118-element periodic table, analytic hydrogenic orbitals, 3D molecular editor with XYZ/MOL V2000 I/O, exact BigInt equation balancing (including ionic charge), stoichiometry/limiting reagent, SN2/SN1 animation, VSEPR/crystal field splitting, kinetics/thermo/equilibrium solvers, live titration + indicator shifts, galvanic cell + Nernst, crystallography + Miller planes, IndexedDB experiments, Sculta `.glb` lab bench.
- **Integrated with Graceful Offline Fallback:** PubChem PUG REST compound lookup, optional local FastAPI + SymPy verification server.
- **Not Yet Included:** RDKit.js/WASM canonicalization, PySCF/DFT molecular orbitals, OpenMM parameterized force fields.

---

## Scientific Limitations

- Quantum orbital clouds represent analytic **hydrogenic** single-electron wavefunctions (`ψₙ,ₗ,ₘ`), not multi-electron DFT/Hartree–Fock orbitals.
- 3D geometry optimization uses a heuristic bond-spring + steric repulsion minimizer rather than MMFF94, AMBER, or DFT.
- The gas chamber simulates an idealized classical soft-sphere/thermostat model (≤ 84 particles) for intuition, not a parameterized MD engine.
- Custom-drawn SMILES output is heuristic and does not encode canonical Morgan invariants or CIP R/S stereodescriptors.
- Hazardous, explosive, toxic, or high-pressure reaction systems are restricted to abstracted thermodynamic/stoichiometric views.

Full details: [docs/LIMITATIONS.md](docs/LIMITATIONS.md).

---

## Future Roadmap

- Lazy **RDKit.js / WASM** Web Worker integration for canonical SMILES, InChI/InChIKey, and MMFF94/ETKDG conformers.
- Optional **PySCF / ASE** backend adapters for HOMO/LUMO molecular orbital isosurfaces.
- Interactive multi-step glassware pouring with live volume/concentration mass balance.
- Automated CIF crystal structure importer and expanded NIST spectral datasets.
- Optional WebGPU compute particle path with WebGL2 fallback.

Full details: [docs/ROADMAP.md](docs/ROADMAP.md).

---

## Additional Documentation

- [Environment & Skill Audit](docs/AUDIT_REPORT.md)
- [Architecture](docs/architecture.md)
- [Installation Guide](docs/installation.md)
- [User Guide](docs/USER_GUIDE.md)
- [Design System](design-system.md)
- [Performance Report](docs/PERFORMANCE.md)
- [Known Limitations](docs/LIMITATIONS.md)
- [Roadmap](docs/ROADMAP.md)
- [Contributing](CONTRIBUTING.md)

---

## Author

**Barath** — [github.com/Barath-codes-007](https://github.com/Barath-codes-007)
