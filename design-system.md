# Design System: CHEMVERSE

> **The Complete 3D Virtual Chemistry Universe**
> Aesthetic Direction: **Swiss Cryo-Optical Observatory**

## 1. Brand Personality

| Keyword | Visual Translation |
| :--- | :--- |
| **Optical** | Clean refractive borosilicate glass, subtle dark-field depth, crisp `1px` instrument reticles and hairlines |
| **Rigorous** | Exact SI units, confidence/provenance tags (`Verified`, `Model`, `PubChem`, `Heuristic`), tabular monospace readouts everywhere |
| **Luminous** | 90% of visual luminance reserved for active atoms, orbital probability clouds, chemical solutions, and emission spectra |
| **Tactile** | Hardware-inspired sliders, beveled instrument controls, Sculta-crafted physical lab apparatus, micro-grain overlay (`2.6%`) |
| **Uncluttered** | Full-viewport 3D canvas; sleek collapsible side drawers & compact bottom/top observatory chrome |

## 2. Typography

- **Display / Laboratory Titles:** `Archivo` (weights 500, 600, 700, crisp Swiss precision grotesque; zero cliché default fonts)
- **UI Body / Descriptions:** `IBM Plex Sans` (weights 400, 500, 600)
- **Formulas / Telemetry / Units / Axes:** `JetBrains Mono` (`tabular-nums`, weights 400, 500, 600)

Google Fonts import:
`https://fonts.googleapis.com/css2?family=Archivo:wght@500;600;700&family=IBM+Plex+Sans:wght@400;500;600&family=JetBrains+Mono:wght@400;500;600&display=swap`

## 3. Color Tokens

```css
:root {
  /* Void & layered instrument surfaces */
  --bg-void: #07090d;
  --bg-obsidian: #0c1017;
  --bg-panel: #10151e;
  --bg-elevated: #161c28;
  --bg-hover: #1d2534;

  /* Structural hairlines */
  --border-subtle: #20293a;
  --border-strong: #324059;

  /* High-contrast accessible inks (WCAG AA >= 4.5:1) */
  --text-primary: #eef0f4;
  --text-secondary: #a8b4c7;
  --text-muted: #7b8aa1;

  /* Primary Scientific Accent: Cherenkov Cyan */
  --accent: #38bdf8;
  --accent-bright: #7dd3fc;
  --accent-muted: #0284c7;
  --accent-dim: rgba(56, 189, 248, 0.14);

  /* Secondary Thermal Accent: Spectral Amber */
  --amber: #e5a94c;
  --amber-bright: #f4c36d;
  --amber-dim: rgba(229, 169, 76, 0.14);

  /* Domain & Status Signals (always paired with icon/label) */
  --signal-ok: #34d399;
  --signal-warn: #f59e0b;
  --signal-danger: #f43f5e;
  --signal-quantum: #a78bfa;
}
```

## 4. Texture & Materiality

- Fixed `pointer-events-none` SVG fractal noise grain at `2.4%` opacity over the UI chrome (never blocking the 3D canvas).
- Subtle dark-field radial vignette inside the 3D viewport background (no loud purple gradients).
- Lab bench surfaces: honed dark slate/phenolic resin (`roughness: 0.62`, `metalness: 0.08`) with subtle brushed stainless hardware (`metalness: 0.88`, `roughness: 0.28`) and borosilicate glassware (`ior: 1.474`).

## 5. Motion Vocabulary

| Name | Curve & Timing | Used In |
| :--- | :--- | :--- |
| **FOCUS** | `cubic-bezier(0.22, 1, 0.36, 1)`, 650–900ms | Smooth camera transitions between the 10 laboratories |
| **SETTLE** | `y: 8px -> 0, opacity: 0 -> 1`, 240ms | Drawers, inspector panels, modals |
| **CALIBRATE** | `scale: 0.97 -> 1`, border highlight, 140ms | Tool, atom, lab, and representation toggles |
| **PULSE** | Gentle 2s opacity breath (pauses offscreen & idle) | Active running simulation indicator dot only |

All transitions collapse under `@media (prefers-reduced-motion: reduce)` and the in-app Reduced Motion toggle.
