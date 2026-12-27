# Contributing to CHEMVERSE

Thank you for your interest in improving **CHEMVERSE**. Scientific accuracy, performance on consumer hardware, and honest model boundaries are core priorities of this project.

## Development Workflow

1. Fork or branch from the default branch (`main`).
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
4. Before submitting a pull request, verify all checks pass:
   ```bash
   npm run typecheck
   npm test
   npm run build
   python -m pytest backend/test_backend.py -q
   ```

## Scientific Integrity Standards

- **Traceable data**: Cite authoritative sources (IUPAC, NIST WebBook, CRC Handbook, JANAF, PubChem) for any new element, compound, spectrum, crystal, or reaction constant.
- **Explicit model labels**: Never present heuristic or idealized visualizations as ab initio quantum chemistry (DFT/HF) or parameterized molecular dynamics.
- **Conservation checks**: Every new stoichiometry or balancing feature must include tests verifying atom and charge conservation.
- **Safety boundaries**: Do not add actionable synthesis, ignition, or preparation procedures for hazardous, explosive, toxic, or controlled reactions.

## Code & 3D Performance Standards

- Keep pure chemistry/physics modules (`src/engine/`) independent from React and Three.js.
- Avoid allocating `THREE.Vector3`, `Matrix4`, or `Object3D` instances inside `useFrame` loops; dispose manually constructed geometries and materials cleanly.
- Maintain WCAG AA contrast and `prefers-reduced-motion` support across all UI controls.
- Never commit API keys, secrets, `node_modules/`, `dist/`, or Python caches.
