import type { SpectrumDataset } from '../../data/spectroscopy';
import type { KineticsCurvePoint } from '../../engine/physics/kinetics';

export function KineticsChart({ points }: { points: KineticsCurvePoint[] }) {
  const W = 280;
  const H = 132;
  const pad = { l: 30, r: 10, t: 10, b: 22 };
  const iw = W - pad.l - pad.r;
  const ih = H - pad.t - pad.b;

  const tMax = points[points.length - 1]?.t || 1;
  const cMax = Math.max(0.1, points[0]?.reactantM || 1);

  const pathA = points
    .map((p, i) => {
      const x = pad.l + (p.t / tMax) * iw;
      const y = pad.t + ih - (p.reactantM / cMax) * ih;
      return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
  const pathP = points
    .map((p, i) => {
      const x = pad.l + (p.t / tMax) * iw;
      const y = pad.t + ih - (p.productM / cMax) * ih;
      return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto bg-[#0a0f18] rounded border border-[#20293a]" role="img" aria-label="Concentration versus time kinetics curve">
      <line x1={pad.l} y1={pad.t} x2={pad.l} y2={H - pad.b} stroke="#324059" strokeWidth="1" />
      <line x1={pad.l} y1={H - pad.b} x2={W - pad.r} y2={H - pad.b} stroke="#324059" strokeWidth="1" />
      <path d={pathA} fill="none" stroke="#38bdf8" strokeWidth="2" />
      <path d={pathP} fill="none" stroke="#e5a94c" strokeWidth="1.8" strokeDasharray="4 2" />
      <text x={pad.l + 4} y={pad.t + 10} fill="#7dd3fc" fontSize="8.5" fontFamily="JetBrains Mono">[Reactant]</text>
      <text x={W - 60} y={pad.t + 10} fill="#f4c36d" fontSize="8.5" fontFamily="JetBrains Mono">[Product]</text>
      <text x={pad.l + iw / 2} y={H - 5} fill="#7b8aa1" fontSize="8.5" textAnchor="middle" fontFamily="JetBrains Mono">Time (s)</text>
      <text x={4} y={pad.t + 6} fill="#7b8aa1" fontSize="8" fontFamily="JetBrains Mono">{cMax.toFixed(1)}</text>
      <text x={4} y={H - pad.b} fill="#7b8aa1" fontSize="8" fontFamily="JetBrains Mono">0</text>
    </svg>
  );
}

export function TitrationChart({
  curve,
  currentVolML,
  currentPH,
  eqVolML,
}: {
  curve: Array<{ volumeML: number; pH: number }>;
  currentVolML: number;
  currentPH: number;
  eqVolML: number;
}) {
  const W = 280;
  const H = 140;
  const pad = { l: 26, r: 10, t: 10, b: 22 };
  const iw = W - pad.l - pad.r;
  const ih = H - pad.t - pad.b;
  const maxV = curve[curve.length - 1]?.volumeML || 50;

  const d = curve
    .map((pt, i) => {
      const x = pad.l + (pt.volumeML / maxV) * iw;
      const y = pad.t + ih - (pt.pH / 14) * ih;
      return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  const cx = pad.l + (Math.min(maxV, currentVolML) / maxV) * iw;
  const cy = pad.t + ih - (currentPH / 14) * ih;
  const eqX = pad.l + (Math.min(maxV, eqVolML) / maxV) * iw;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto bg-[#0a0f18] rounded border border-[#20293a]" role="img" aria-label="Acid-base titration pH curve">
      <line x1={pad.l} y1={pad.t + ih / 2} x2={W - pad.r} y2={pad.t + ih / 2} stroke="#1f2c40" strokeDasharray="3 3" />
      <line x1={eqX} y1={pad.t} x2={eqX} y2={H - pad.b} stroke="#e5a94c" strokeOpacity="0.45" strokeDasharray="2 3" />
      <line x1={pad.l} y1={pad.t} x2={pad.l} y2={H - pad.b} stroke="#324059" />
      <line x1={pad.l} y1={H - pad.b} x2={W - pad.r} y2={H - pad.b} stroke="#324059" />
      <path d={d} fill="none" stroke="#38bdf8" strokeWidth="2" />
      <circle cx={cx} cy={cy} r="4.5" fill="#f43f5e" stroke="#eef0f4" strokeWidth="1.2" />
      <text x={3} y={pad.t + 7} fill="#7b8aa1" fontSize="8" fontFamily="JetBrains Mono">14</text>
      <text x={6} y={pad.t + ih / 2 + 3} fill="#7b8aa1" fontSize="8" fontFamily="JetBrains Mono">7</text>
      <text x={6} y={H - pad.b} fill="#7b8aa1" fontSize="8" fontFamily="JetBrains Mono">0</text>
      <text x={pad.l + iw / 2} y={H - 5} fill="#7b8aa1" fontSize="8.5" textAnchor="middle" fontFamily="JetBrains Mono">Titrant Added (mL)</text>
    </svg>
  );
}

export function SpectrumChart({ dataset }: { dataset: SpectrumDataset }) {
  const W = 280;
  const H = 126;
  const pad = { l: 20, r: 10, t: 10, b: 22 };
  const iw = W - pad.l - pad.r;
  const ih = H - pad.t - pad.b;

  const mapX = (val: number) => {
    const t = (val - dataset.xMin) / (dataset.xMax - dataset.xMin);
    return pad.l + (dataset.reverseX ? 1 - t : t) * iw;
  };

  let path = '';
  if (dataset.technique === 'MS' || dataset.technique === '1H-NMR') {
    path = dataset.peaks
      .map((pk) => {
        const x = mapX(pk.position);
        const y = pad.t + ih - pk.intensity * ih;
        return `M${x.toFixed(1)},${(pad.t + ih).toFixed(1)} L${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  } else {
    const samples = 110;
    const pts: string[] = [];
    for (let i = 0; i <= samples; i++) {
      const xv = dataset.xMin + ((dataset.xMax - dataset.xMin) * i) / samples;
      let yVal = 0;
      for (const pk of dataset.peaks) {
        const w = pk.width ?? (dataset.xMax - dataset.xMin) * 0.04;
        yVal += pk.intensity * Math.exp(-Math.pow((xv - pk.position) / w, 2));
      }
      yVal = Math.min(1, yVal);
      const px = mapX(xv);
      const py = dataset.technique === 'IR' ? pad.t + yVal * ih * 0.92 : pad.t + ih - yVal * ih * 0.92;
      pts.push(`${i === 0 ? 'M' : 'L'}${px.toFixed(1)},${py.toFixed(1)}`);
    }
    path = pts.join(' ');
  }

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto bg-[#0a0f18] rounded border border-[#20293a]" role="img" aria-label={`${dataset.compound} ${dataset.technique} spectrum`}>
      <line x1={pad.l} y1={pad.t} x2={pad.l} y2={H - pad.b} stroke="#324059" />
      <line x1={pad.l} y1={H - pad.b} x2={W - pad.r} y2={H - pad.b} stroke="#324059" />
      <path d={path} fill="none" stroke={dataset.technique === 'IR' ? '#34d399' : dataset.technique === 'UV-Vis' ? '#a78bfa' : '#e5a94c'} strokeWidth="1.7" />
      <text x={pad.l} y={H - 5} fill="#7b8aa1" fontSize="8" fontFamily="JetBrains Mono">
        {dataset.reverseX ? dataset.xMax : dataset.xMin}
      </text>
      <text x={W - pad.r} y={H - 5} fill="#7b8aa1" fontSize="8" textAnchor="end" fontFamily="JetBrains Mono">
        {dataset.reverseX ? dataset.xMin : dataset.xMax}
      </text>
      <text x={pad.l + iw / 2} y={H - 5} fill="#a8b4c7" fontSize="8" textAnchor="middle" fontFamily="JetBrains Mono">
        {dataset.xUnit}
      </text>
    </svg>
  );
}

export function EnergyProfileChart({
  eaKJ,
  deltaHKJ,
  progress,
}: {
  eaKJ: number;
  deltaHKJ: number;
  progress: number;
}) {
  const W = 280;
  const H = 112;
  const pad = { l: 16, r: 16, t: 16, b: 18 };
  const iw = W - pad.l - pad.r;
  const ih = H - pad.t - pad.b;

  const rY = pad.t + ih * 0.56;
  const pY = Math.max(pad.t + 10, Math.min(pad.t + ih - 8, rY - deltaHKJ * 0.14));
  const tsY = Math.max(pad.t + 6, Math.min(rY, pY) - Math.min(48, eaKJ * 0.42));

  const x0 = pad.l;
  const xMid = pad.l + iw * 0.5;
  const x1 = pad.l + iw;

  // Approximate cubic point for progress dot
  const t = Math.max(0, Math.min(1, progress));
  const dotX = x0 + t * iw;
  const dotY =
    Math.pow(1 - t, 2) * rY + 2 * (1 - t) * t * (tsY - 12) + t * t * pY;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto bg-[#0a0f18] rounded border border-[#20293a]" role="img" aria-label="Reaction coordinate energy profile">
      <path
        d={`M${x0},${rY} Q${xMid},${tsY - 12} ${x1},${pY}`}
        fill="none"
        stroke="#e5a94c"
        strokeWidth="2"
      />
      <circle cx={dotX} cy={dotY} r="4" fill="#38bdf8" stroke="#eef0f4" strokeWidth="1" />
      <text x={x0 + 2} y={H - 4} fill="#7b8aa1" fontSize="8" fontFamily="JetBrains Mono">Reactants</text>
      <text x={xMid} y={pad.t - 2} fill="#f4c36d" fontSize="8" textAnchor="middle" fontFamily="JetBrains Mono">TS (Ea {eaKJ} kJ/mol)</text>
      <text x={x1 - 2} y={H - 4} fill="#7b8aa1" fontSize="8" textAnchor="end" fontFamily="JetBrains Mono">Products (ΔH {deltaHKJ})</text>
    </svg>
  );
}
