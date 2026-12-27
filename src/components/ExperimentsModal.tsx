import { useEffect, useState } from 'react';
import { Download, Save, Trash2, X } from 'lucide-react';
import { useChemStore } from '../store/useChemStore';
import { deleteExperiment, listExperiments, saveExperiment } from '../services/experimentDb';
import type { SavedExperiment } from '../engine/types';

export function ExperimentsModal() {
  const s = useChemStore();
  const [items, setItems] = useState<SavedExperiment[]>([]);
  const [title, setTitle] = useState('');

  useEffect(() => {
    if (s.modal !== 'experiments') return;
    listExperiments().then(setItems);
  }, [s.modal]);

  if (s.modal !== 'experiments') return null;

  const handleSave = async () => {
    const exp: SavedExperiment = {
      id: `exp-${Date.now()}`,
      title: title.trim() || `${s.activeLab.toUpperCase()} Snapshot`,
      lab: s.activeLab,
      createdAt: new Date().toISOString(),
      notes: `T=${s.temperatureK.toFixed(1)}K, P=${s.pressureBar.toFixed(2)}bar`,
      parameters: {
        temperatureK: s.temperatureK,
        pressureBar: s.pressureBar,
        selectedZ: s.selectedZ,
        titrantVolML: s.titrantVolML,
        crystalId: s.crystalId,
      },
      moleculeSnapshot: s.activeLab === 'molecular' ? s.molecule : undefined,
      equation: s.activeLab === 'research' ? s.benchEquation : undefined,
    };
    await saveExperiment(exp);
    setTitle('');
    setItems(await listExperiments());
  };

  const handleLoad = (exp: SavedExperiment) => {
    s.setActiveLab(exp.lab);
    if (typeof exp.parameters.temperatureK === 'number') s.setTemperatureK(exp.parameters.temperatureK);
    if (typeof exp.parameters.pressureBar === 'number') s.setPressureBar(exp.parameters.pressureBar);
    if (typeof exp.parameters.selectedZ === 'number') s.setSelectedZ(exp.parameters.selectedZ);
    if (typeof exp.parameters.titrantVolML === 'number') s.setTitrantVolML(exp.parameters.titrantVolML);
    if (typeof exp.parameters.crystalId === 'string') s.setCrystalId(exp.parameters.crystalId);
    if (exp.moleculeSnapshot) s.setMolecule(exp.moleculeSnapshot);
    if (exp.equation) s.setBenchEquation(exp.equation);
    s.setModal('none');
  };

  const exportAllJson = () => {
    const blob = new Blob([JSON.stringify(items, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'chemverse-experiments.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#05070b]/82 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Saved Experiments"
      onClick={() => s.setModal('none')}
    >
      <div
        className="w-full max-w-lg rounded-lg bg-[#0c1017] border border-[#324059] p-5 space-y-4 anim-settle"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold text-[#eef0f4]">Experiments (IndexedDB)</h2>
          <button type="button" onClick={() => s.setModal('none')} aria-label="Close experiments" className="p-1.5 rounded border border-[#20293a] text-[#a8b4c7]">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Experiment title..."
            className="flex-1 bg-[#10151e] border border-[#20293a] rounded px-2.5 py-1.5 text-xs text-[#eef0f4]"
          />
          <button
            type="button"
            onClick={handleSave}
            className="px-3 py-1.5 rounded border border-[#38bdf8]/50 bg-[#38bdf8]/15 text-[#7dd3fc] text-xs inline-flex items-center gap-1.5"
          >
            <Save className="w-3.5 h-3.5" /> Save
          </button>
        </div>

        <div className="max-h-64 overflow-y-auto space-y-1.5">
          {items.length === 0 ? (
            <div className="p-4 text-center text-xs text-[#7b8aa1] border border-dashed border-[#20293a] rounded">
              No saved experiments yet. Snapshot any lab state above.
            </div>
          ) : (
            items.map((exp) => (
              <div key={exp.id} className="p-2.5 rounded bg-[#10151e] border border-[#20293a] flex items-center justify-between gap-2">
                <button type="button" onClick={() => handleLoad(exp)} className="text-left flex-1">
                  <div className="text-xs font-medium text-[#eef0f4]">{exp.title}</div>
                  <div className="text-[10px] font-mono-sci text-[#7b8aa1]">{exp.lab} · {exp.notes}</div>
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await deleteExperiment(exp.id);
                    setItems(await listExperiments());
                  }}
                  aria-label={`Delete ${exp.title}`}
                  className="p-1.5 text-[#7b8aa1] hover:text-[#fb7185]"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <button
            type="button"
            onClick={exportAllJson}
            className="w-full py-1.5 rounded border border-[#324059] bg-[#161c28] text-xs text-[#eef0f4] inline-flex items-center justify-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" /> Export All JSON
          </button>
        )}
      </div>
    </div>
  );
}
