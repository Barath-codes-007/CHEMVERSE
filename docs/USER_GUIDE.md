# CHEMVERSE — User Guide

## Navigation
- **Left Lab Wing Rail**: Switch seamlessly among all 10 interconnected 3D laboratories with smooth camera transitions.
- **Universe Hub**: Drag to orbit, scroll to zoom, and click any glowing wing beacon to enter directly.
- **Top Instrument Bar**: Open the full **118 Elements** periodic table, manage saved **Experiments** (IndexedDB), pause/resume live physics, open **Diagnostics & Quality**, or collapse the right inspector drawer for maximum 3D workspace.

## Laboratory Workflows

### Atomic Exploration Lab
1. Click **118 Table** to choose any element `Z=1..118`.
2. Switch between **Quantum Orbitals** (`ψ_{n,l,m}` analytic hydrogenic cloud, cyan `+ψ` / amber `−ψ`) and **Shell Schematic** (clearly labeled educational Bohr-style view).
3. Inspect isotopes and slide **Ion Charge** (`−4` to `+6`) to see electron counts update in real time.

### Molecular Construction Studio
1. Load a verified template (e.g., Benzene, Ethanol, Acetic Acid, Cisplatin, SF₆) or import a `.xyz`, `.mol` (V2000), or `.json` file.
2. Select a tool (`Select`, `Add`, `Bond`, `Erase`), choose an element brush and bond order (`1x`, `2x`, `3x`, `Ar`), and click atoms in the 3D scene.
3. Click bonds directly to cycle bond orders.
4. Click **Optimize 3D Geometry** to run heuristic VSEPR spring/repulsion relaxation (non-DFT).
5. Export clean `.xyz` or `.mol` V2000 files at any time.

### Research Bench & Equation Balancer
1. Enter any chemical or ionic equation (e.g., `KMnO4 + HCl -> KCl + MnCl2 + H2O + Cl2` or `Fe3+ + Cu -> Fe2+ + Cu2+`).
2. Inspect exact conserved element and net charge counts computed by the BigInt rational Gaussian elimination solver.
3. Enter reactant gram masses to calculate the limiting reagent and theoretical product yields.
4. Search the curated compound library or click **Live** to query PubChem PUG REST (cached locally in IndexedDB).
