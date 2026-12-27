# CHEMVERSE — Future Development Roadmap

1. **RDKit.js / WASM Integration**: Bundle `@rdkit/rdkit` lazily inside a Web Worker for full canonical SMILES, InChI/InChIKey generation, 2D skeletal depictions, and MMFF94/ETKDG 3D conformer embedding.
2. **True Quantum Chemistry Bridge**: Extend `backend/main.py` with optional PySCF/ASE adapters for Hartree-Fock / DFT molecular orbital isosurfaces (HOMO/LUMO) and electrostatic potential cube grids rendered via Marching Cubes in Three.js.
3. **Interactive Glassware Transfer Workflow**: Drag-and-drop pouring between graduated cylinders, pipettes, volumetric flasks, and condensers with live volume/concentration mass-balance tracking across multi-step educational titrations and crystallizations.
4. **Expanded Verified Spectra & Crystal Library**: Add automated NIST WebBook / Crystallography Open Database (COD) CIF parser and importer with provenance verification.
5. **WebGPU Compute Particle Backend**: Optional WebGPU compute shader path for 50,000+ particle orbital/fluid simulations while preserving full WebGL2 fallback for consumer laptops.
6. **Multiplayer Lab Notebook & Cloud Sync**: Optional Supabase/PostgreSQL persistence matching the offline-first pattern used in `SANDSHIFT`.
