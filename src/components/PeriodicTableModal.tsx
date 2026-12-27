import { X } from 'lucide-react';
import { CATEGORY_META, ELEMENTS } from '../data/elements';
import { useChemStore } from '../store/useChemStore';

export function PeriodicTableModal() {
  const s = useChemStore();
  if (s.modal !== 'periodic') return null;

  const mainElements = ELEMENTS.filter((e) => e.group !== null);
  const lanthanides = ELEMENTS.filter((e) => e.z >= 57 && e.z <= 71);
  const actinides = ELEMENTS.filter((e) => e.z >= 89 && e.z <= 103);

  const pick = (z: number) => {
    s.setSelectedZ(z);
    s.setActiveLab('atomic');
    s.setModal('none');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#05070b]/82 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Periodic Table of Elements"
      onClick={() => s.setModal('none')}
    >
      <div
        className="w-full max-w-6xl max-h-[90vh] overflow-auto rounded-lg bg-[#0c1017] border border-[#324059] p-5 anim-settle"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#eef0f4]">Periodic Table of Elements</h2>
            <p className="text-xs text-[#a8b4c7]">
              All 118 IUPAC-recognized elements — select any element to inspect quantum orbitals, isotopes & verified properties.
            </p>
          </div>
          <button
            type="button"
            onClick={() => s.setModal('none')}
            aria-label="Close periodic table"
            className="p-2 rounded border border-[#20293a] hover:border-[#38bdf8] text-[#a8b4c7] hover:text-[#eef0f4]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Main 18-column grid */}
        <div className="overflow-x-auto pb-2">
          <div className="grid gap-1 min-w-[920px]" style={{ gridTemplateColumns: 'repeat(18, minmax(0, 1fr))' }}>
            {mainElements.map((el) => {
              const cat = CATEGORY_META[el.category];
              const selected = el.z === s.selectedZ;
              return (
                <button
                  key={el.z}
                  type="button"
                  onClick={() => pick(el.z)}
                  style={{
                    gridColumn: el.group!,
                    gridRow: el.period,
                    borderColor: selected ? '#38bdf8' : `${cat.color}44`,
                    backgroundColor: selected ? 'rgba(56,189,248,0.18)' : `${cat.color}12`,
                  }}
                  className="p-1.5 rounded border text-left hover:scale-105 transition-transform"
                >
                  <div className="text-[8.5px] font-mono-sci text-[#a8b4c7]">{el.z}</div>
                  <div className="font-mono-sci text-sm font-semibold leading-tight text-[#eef0f4]">{el.symbol}</div>
                  <div className="text-[7.5px] truncate text-[#a8b4c7]">{el.name}</div>
                </button>
              );
            })}
          </div>

          {/* Lanthanides & Actinides */}
          <div className="mt-3 space-y-1 min-w-[920px]">
            <div className="grid gap-1" style={{ gridTemplateColumns: 'repeat(18, minmax(0, 1fr))' }}>
              <div className="col-span-3 flex items-center text-[10px] font-mono-sci text-[#f472b6] pr-2 justify-end">57–71 La–Lu</div>
              {lanthanides.map((el) => (
                <button
                  key={el.z}
                  type="button"
                  onClick={() => pick(el.z)}
                  className="p-1.5 rounded border border-[#f472b6]/35 bg-[#f472b6]/10 text-left hover:scale-105 transition-transform"
                >
                  <div className="text-[8.5px] font-mono-sci text-[#a8b4c7]">{el.z}</div>
                  <div className="font-mono-sci text-xs font-semibold text-[#eef0f4]">{el.symbol}</div>
                </button>
              ))}
            </div>
            <div className="grid gap-1" style={{ gridTemplateColumns: 'repeat(18, minmax(0, 1fr))' }}>
              <div className="col-span-3 flex items-center text-[10px] font-mono-sci text-[#fb7185] pr-2 justify-end">89–103 Ac–Lr</div>
              {actinides.map((el) => (
                <button
                  key={el.z}
                  type="button"
                  onClick={() => pick(el.z)}
                  className="p-1.5 rounded border border-[#fb7185]/35 bg-[#fb7185]/10 text-left hover:scale-105 transition-transform"
                >
                  <div className="text-[8.5px] font-mono-sci text-[#a8b4c7]">{el.z}</div>
                  <div className="font-mono-sci text-xs font-semibold text-[#eef0f4]">{el.symbol}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
