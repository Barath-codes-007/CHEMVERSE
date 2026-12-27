# CHEMVERSE — Known Limitations & Scientific Scope

CHEMVERSE prioritizes scientific honesty over visual spectacle. The boundaries below are intentional and explicitly labeled inside the application UI:

1. **No Local RDKit / OpenMM / PySCF**: Those heavy native Python/C++ chemistry engines are not installed on this host. CHEMVERSE uses exact pure-TypeScript mathematical models where analytic solutions exist (exact rational Gaussian equation balancing, hydrogenic wavefunctions, Arrhenius kinetics, Henderson-Hasselbalch buffers, Nernst equation, Bragg diffraction, crystal density) and labels heuristic approximations clearly.
2. **Quantum Orbitals**: 3D clouds represent exact **hydrogenic** single-electron wavefunctions `ψ_{n,l,m}(r,θ,φ)`. Multi-electron screening, relativistic contraction (e.g., gold color / liquid mercury), and molecular orbitals (LCAO/DFT) are not computed numerically in-browser.
3. **Molecular Geometry Optimization**: The 3D relax button runs a heuristic bond-spring + nonbonded steric repulsion minimizer, **not** MMFF94, UFF, AMBER, or DFT. Bond lengths and angles are intended for clean interactive layout rather than quantum-chemical precision.
4. **Molecular Dynamics Gas Chamber**: The Physical Chemistry 3D chamber runs an idealized classical soft-sphere/thermostat model (≤ 84 particles) to illustrate Maxwell-Boltzmann speed scaling and Le Chatelier shifts — it is not a parameterized OpenMM/GROMACS trajectory.
5. **SMILES Generation**: Graph-traversal SMILES output is heuristic for custom-drawn graphs and does not implement full Morgan/RDKit canonicalization or CIP R/S stereochemistry descriptors.
6. **Reaction Safety Restrictions**: Potentially hazardous, explosive, high-pressure industrial, or toxic reaction systems (e.g., Haber–Bosch high-pressure synthesis, H₂/O₂ explosive mixtures) are strictly abstracted to stoichiometric and thermodynamic displays with zero actionable synthesis or ignition procedures.
7. **PubChem PUG REST**: Live external lookups require internet access and NCBI availability; offline environments gracefully fall back to the verified local dataset and IndexedDB cache.
8. **Blender Live MCP**: Blender `5.3.1` is installed, but its live MCP addon socket was offline during authoring; precision hardware `.glb` assets were instead generated via the live **Sculta MCP** pure-Rust CAD engine.
