# CHEMVERSE — Installation & Setup Guide

## Prerequisites

- **Node.js** `>= 20` (tested with `v22.23.5`) and **npm** `>= 10`
- **Git** `>= 2.40`
- **Modern browser** with WebGL2 support (Chrome, Edge, Firefox, or Safari)
- **Optional Python backend**: Python `3.10+` (tested with `3.12.10`) for the optional FastAPI + SymPy verification server

## 1. Clone the Repository

```bash
git clone https://github.com/Barath-codes-007/CHEMVERSE.git
cd CHEMVERSE
```

## 2. Frontend Setup (Standalone — Works 100% Offline)

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (default: `http://localhost:5173`).

All 118 elements, curated compounds, molecule templates, Sculta `.glb` laboratory apparatus (`public/models/`), quantum orbital sampler, exact BigInt equation balancer, kinetics/thermodynamics/equilibrium solvers, titration simulator, electrochemistry cell, and crystallography studio run locally in the browser with no backend required.

## 3. Optional FastAPI + SymPy Backend

To enable the local symbolic verification backend (`backend/main.py`):

```bash
python -m venv .venv
# Windows PowerShell:
.\.venv\Scripts\Activate.ps1
# macOS / Linux:
# source .venv/bin/activate

pip install -r backend/requirements.txt
uvicorn backend.main:app --port 8000
```

Once running, open the **Diagnostics** modal in CHEMVERSE to verify connectivity to `http://127.0.0.1:8000/api/health`.

> Heavy optional libraries (`rdkit`, `scipy`, `openmm`) are **not** required and are probed gracefully when present.

## 4. Verification Commands

| Command | Purpose |
| :--- | :--- |
| `npm run typecheck` | Strict TypeScript verification (`tsc --noEmit`) |
| `npm test` | Run Vitest scientific & physics validation suites |
| `npm run build` | Build production bundle into `dist/` |
| `npm run preview` | Serve the production `dist/` build locally |
| `python -m pytest backend/test_backend.py -q` | Verify optional FastAPI + SymPy endpoints |

## 5. Static Deployment

CHEMVERSE builds to a purely static bundle in `dist/` with relative asset paths (`./models/*.glb`, `./favicon.svg`), making it compatible with GitHub Pages, Vercel, Netlify, or Cloudflare Pages:

```bash
npm run build
# Deploy the contents of ./dist
```

If deploying to a GitHub Pages project subpath (`https://<user>.github.io/CHEMVERSE/`), set `base: './'` in `vite.config.ts` so built JS/CSS assets resolve cleanly under the repository path.

## 6. Troubleshooting

- **PubChem live search offline**: Live lookup queries `https://pubchem.ncbi.nlm.nih.gov/rest/pug/...` directly from the browser. When offline or rate-limited, CHEMVERSE falls back cleanly to the curated local dataset and IndexedDB cache.
- **Slow frame rate on integrated graphics**: Open **Settings / Diagnostics** in the top bar and switch quality from `Balanced` or `High` to `Low` (sets `dpr=1`, disables shadows, uses lightweight Fresnel glass).
- **WebGL context lost**: Use the built-in recovery button in the 3D viewport or reload the page.
