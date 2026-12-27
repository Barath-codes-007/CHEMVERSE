# CHEMVERSE — System Architecture

## 1. Layered Modular Design

CHEMVERSE enforces strict separation between pure scientific engines, chemical data, 3D rendering, persistence, optional backend integration, and UI chrome:

```text
CHEMVERSE/
├── backend/                     # Optional FastAPI + SymPy + NumPy verification server
│   ├── main.py                  # REST endpoints (/balance, /stoichiometry, /health)
│   └── requirements.txt
├── docs/                        # Audit, architecture, user guide, performance & limitations
├── public/
│   └── models/                  # Sculta-generated watertight .glb laboratory apparatus
├── src/
│   ├── data/
│   │   ├── elements.ts          # Complete verified IUPAC/NIST dataset for ALL 118 elements
│   │   ├── compounds.ts         # Curated organic, inorganic, biomolecule & complex library
│   │   ├── reactions.ts         # Curated safe reaction knowledge base with provenance
│   │   ├── crystals.ts          # 12 Bravais/ionic/covalent crystal structures & motifs
│   │   ├── electrochemistry.ts  # Standard reduction potentials (E°) & cell presets
│   │   ├── spectroscopy.ts      # Curated IR, UV-Vis, 1H-NMR & MS reference spectra
│   │   └── coordination.ts      # VSEPR geometries & crystal-field spectrochemical series
│   ├── engine/
│   │   ├── chemistry/
│   │   │   ├── formulaParser.ts # Recursive-descent parser (parentheses, hydrates, charges)
│   │   │   ├── balancer.ts      # Exact BigInt rational Gaussian elimination balancer
│   │   │   ├── stoichiometry.ts # Limiting reagent, theoretical yield, excess mass
│   │   │   ├── valence.ts       # Chemical validity, formal charge & radical checker
│   │   │   ├── smiles.ts        # Heuristic canonical SMILES & functional group detector
│   │   │   ├── moleculeIO.ts    # JSON, XYZ, and MOL V2000 import/export
│   │   │   └── geometry.ts      # Heuristic VSEPR + spring/repulsion 3D minimizer
│   │   ├── physics/
│   │   │   ├── quantum.ts       # Analytic hydrogenic ψ_{n,l,m}(r,θ,φ) orbital sampler
│   │   │   ├── kinetics.ts      # Arrhenius & 0th/1st/2nd order concentration solvers
│   │   │   ├── thermodynamics.ts# ΔG(T), Van't Hoff & phase diagram boundary models
│   │   │   ├── equilibrium.ts   # Q vs K, ICE solver, Le Chatelier shift engine
│   │   │   ├── acidBase.ts      # Exact titration curve, buffer & indicator color engine
│   │   │   ├── electrochem.ts   # Nernst equation, ΔG=-nFE, Faraday electrolysis
│   │   │   ├── mdChamber.ts     # Idealized 3D Lennard-Jones / Maxwell-Boltzmann Verlet MD
│   │   │   └── crystalMath.ts   # Theoretical density, APF, d-spacing (Bragg/Miller)
│   │   └── types.ts             # Shared strict scientific types & provenance tags
│   ├── services/
│   │   ├── pubchemService.ts    # Live PubChem PUG REST client + timeout & caching
│   │   ├── backendClient.ts     # Optional FastAPI client with graceful offline fallback
│   │   └── experimentDb.ts      # IndexedDB persistence (molecules, experiments, cache)
│   ├── store/
│   │   └── useChemStore.ts      # Zustand store (active lab, element, molecule, env, prefs)
│   ├── scene/
│   │   ├── ChemCanvas.tsx       # R3F Canvas, lighting rig, camera controller, adaptive DPR
│   │   ├── LabUniverse.tsx      # Hub scene with orbital ring & interactive wing portals
│   │   ├── AtomicLab3D.tsx      # Quantum orbital point cloud & Bohr-schematic toggle
│   │   ├── MoleculeScene3D.tsx  # Ball-stick, CPK, stick, wire, density & ESP renderer
│   │   ├── ReactionMechanism3D.tsx # Animated SN2 / SN1 organic mechanism + stereochemistry
│   │   ├── CrystalLab3D.tsx     # Unit cell lattice, bonds, Miller (hkl) slicing plane
│   │   ├── KineticsChamber3D.tsx# Live InstancedMesh Verlet gas/equilibrium chamber
│   │   ├── ElectrochemCell3D.tsx# Dual-beaker Daniell/galvanic cell, wire e- flow, bridge
│   │   ├── TitrationLab3D.tsx   # Sculta burette stand + flask + live indicator shift
│   │   └── BenchLab3D.tsx       # Interactive wet-lab bench with Sculta .glb apparatus
│   ├── components/
│   │   ├── charts/              # Lightweight SVG scientific charts (energy, kinetics, pH, spectra)
│   │   ├── labs/                # Focused domain sidebars/inspectors per laboratory wing
│   │   ├── PeriodicTableModal.tsx # Full interactive 118-element periodic matrix overlay
│   │   ├── DiagnosticsModal.tsx # WebGL/WebGPU probe, FPS, quality, backend & PubChem status
│   │   ├── ExperimentsModal.tsx # Save/Load/Export molecules & virtual experiment records
│   │   ├── SafetyBanner.tsx     # Clear model provenance & safety restriction notices
│   │   └── Shell.tsx            # Top instrument bar, wing rail, bottom status bar
│   └── App.tsx
└── tests/
    ├── scientific.test.ts       # Formula, balancing, stoichiometry, acid-base, Nernst, valence
    └── physics.test.ts          # Quantum normalization, kinetics, thermodynamics, crystal math
```

## 2. Stack Decision Matrix

| Layer | Chosen | Alternative Considered | Rationale |
| :--- | :--- | :--- | :--- |
| Frontend | React 19 + TypeScript 5.8 + Vite 6 | Next.js / SvelteKit | Zero SSR friction for heavy WebGL2/R3F client app; fast HMR; matches `Sand shift` & `Mathverse` |
| 3D Engine | Three.js + R3F v9 + Drei v10 | Babylon.js / Raw WebGL | Declarative React scene graph, mature `InstancedMesh` & PBR/transmission support |
| State | Zustand v5 | Redux / React Context | Minimal boilerplate, fine-grained selectors prevent R3F canvas re-renders |
| CAD Apparatus | Sculta MCP (`.glb`) | Hand-coded box primitives | Instant pure-Rust watertight polyhedral lab hardware with real bevels & collars |
| Scientific Charts | Custom crisp SVG | Heavy chart lib | Tiny bundle, exact scientific ticks/axes, instant theme integration, print/export clean |
| Persistence | IndexedDB (native wrapper) | localStorage | Structured async storage for molecule JSON, saved experiments & PubChem cache |
| Backend | Optional FastAPI + SymPy + NumPy | Mandatory server | Zero-install frontend works immediately offline; backend extends verification when running |

## 3. Interconnected 10-Laboratory Navigation

1. `universe` — Main Chemistry Universe (observatory hub & element constellations)
2. `atomic` — Atomic Exploration Laboratory (all 118 elements, `ψ_{n,l,m}` orbitals, Bohr schematic, isotopes, ions)
3. `molecular` — Molecular Construction Studio (3D editor, representations, valence, SMILES, XYZ/MOL I/O)
4. `organic` — Organic Chemistry Laboratory (functional groups, chirality, SN2/SN1 3D mechanisms)
5. `inorganic` — Inorganic Chemistry Laboratory (VSEPR, coordination complexes, crystal field splitting `Δo/Δt`)
6. `physical` — Physical Chemistry Laboratory (thermodynamics, phase diagrams, kinetics, equilibrium, 3D MD)
7. `analytical` — Analytical Chemistry Laboratory (live 3D titration, Beer-Lambert cuvette, IR/UV-Vis/NMR/MS spectra)
8. `electrochemistry` — Electrochemistry Laboratory (3D galvanic/electrolytic cell, Nernst, reduction table)
9. `crystallography` — Crystallography Laboratory (12 unit cells, Miller planes `(hkl)`, APF & density solver)
10. `research` — Advanced Research Laboratory (interactive wet-lab bench, equation balancer, stoichiometry, PubChem live search, reaction engine)

## 4. Scientific Integrity Contract

- **Model Labels**: Every visualization displays a provenance tag (`Verified Data`, `Analytic Quantum`, `Classical Heuristic`, `PubChem Live`, `Safety-Abstracted`).
- **No Fake MD/DFT**: Heuristic geometry relaxation and idealized Lennard-Jones MD are explicitly distinguished from ab initio quantum chemistry (DFT/HF) and full parameterized force fields (MMFF94/AMBER).
- **Exact Conservation**: Every balanced chemical equation is verified to conserve both atom counts per element and net formal charge.
- **Safety Gate**: Energetic, explosive, toxic, or controlled reactions are flagged `restricted` and shown only as abstracted educational energy/stoichiometry notes with zero actionable synthesis procedures.
