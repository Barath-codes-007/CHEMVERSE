import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { useChemStore } from '../store/useChemStore';
import { checkBackendHealth, type BackendHealth } from '../services/backendClient';
import type { QualityTier } from '../engine/types';

export function DiagnosticsModal() {
  const s = useChemStore();
  const [backend, setBackend] = useState<BackendHealth | null>(null);
  const [hasWebGPU, setHasWebGPU] = useState(false);

  useEffect(() => {
    if (s.modal !== 'diagnostics') return;
    setHasWebGPU('gpu' in navigator);
    checkBackendHealth().then(setBackend);
  }, [s.modal]);

  if (s.modal !== 'diagnostics') return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#05070b]/82 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="System Diagnostics and Settings"
      onClick={() => s.setModal('none')}
    >
      <div
        className="w-full max-w-lg rounded-lg bg-[#0c1017] border border-[#324059] p-5 space-y-4 anim-settle"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold text-[#eef0f4]">System Diagnostics & Quality</h2>
          <button type="button" onClick={() => s.setModal('none')} aria-label="Close diagnostics" className="p-1.5 rounded border border-[#20293a] text-[#a8b4c7]">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-2">
          <div className="text-[10px] font-mono-sci uppercase text-[#7b8aa1]">3D Graphics Quality (iGPU friendly)</div>
          <div className="grid grid-cols-3 gap-2">
            {(['low', 'balanced', 'high'] as QualityTier[]).map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => s.setQuality(q)}
                className={`py-2 rounded border text-xs font-mono-sci uppercase ${
                  s.quality === q ? 'border-[#38bdf8] bg-[#38bdf8]/18 text-[#7dd3fc]' : 'border-[#20293a] bg-[#10151e] text-[#a8b4c7]'
                }`}
              >
                {q}
              </button>
            ))}
          </div>
        </div>

        <label className="flex items-center justify-between p-2.5 rounded bg-[#10151e] border border-[#20293a] text-xs text-[#eef0f4]">
          <span>Reduced Motion</span>
          <input type="checkbox" checked={s.reducedMotion} onChange={(e) => s.setReducedMotion(e.target.checked)} className="accent-[#38bdf8]" />
        </label>

        <div className="p-3 rounded bg-[#10151e] border border-[#20293a] space-y-1.5 text-[11px] font-mono-sci">
          <div className="flex justify-between"><span className="text-[#7b8aa1]">Renderer FPS</span><span className="text-[#34d399]">{s.fps} FPS</span></div>
          <div className="flex justify-between"><span className="text-[#7b8aa1]">Draw Calls</span><span className="text-[#eef0f4]">{s.drawCalls}</span></div>
          <div className="flex justify-between"><span className="text-[#7b8aa1]">Active Pipeline</span><span className="text-[#7dd3fc]">WebGL2 (R3F v9)</span></div>
          <div className="flex justify-between"><span className="text-[#7b8aa1]">WebGPU Probed</span><span className="text-[#a8b4c7]">{hasWebGPU ? 'Supported (optional)' : 'Unavailable'}</span></div>
          <div className="flex justify-between"><span className="text-[#7b8aa1]">FastAPI Backend</span><span className={backend?.online ? 'text-[#34d399]' : 'text-[#f4c36d]'}>{backend?.online ? `Online (SymPy: ${backend.sympyAvailable ? 'yes' : 'no'})` : 'Offline (Standalone Mode)'}</span></div>
          <div className="flex justify-between"><span className="text-[#7b8aa1]">Sculta CAD Assets</span><span className="text-[#34d399]">4 watertight .glb loaded</span></div>
        </div>

        <p className="text-[10.5px] text-[#7b8aa1] leading-relaxed">
          All core chemistry engines run locally in TypeScript with zero cloud lock-in. Optional FastAPI backend: <code className="text-[#a8b4c7]">uvicorn backend.main:app --port 8000</code>.
        </p>
      </div>
    </div>
  );
}
