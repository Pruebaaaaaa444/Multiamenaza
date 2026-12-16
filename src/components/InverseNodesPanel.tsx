import React from 'react';
import { RotateCcw } from 'lucide-react';
import type { UnifiedNode5D } from '../types/hydron';

interface InverseNodesPanelProps {
  allNodes: UnifiedNode5D[];
  selectedIndex: number;
  onSelectNode: (index: number) => void;
  globalAttenuation: number;
  onGlobalAttenuationChange: (val: number) => void;
  onNodeAttenuationChange: (index: number, val: number) => void;
  onResetAttenuation: () => void;
}

export const InverseNodesPanel: React.FC<InverseNodesPanelProps> = ({
  allNodes,
  selectedIndex,
  onSelectNode,
  globalAttenuation,
  onGlobalAttenuationChange,
  onNodeAttenuationChange,
  onResetAttenuation,
}) => {
  const selected = allNodes.find((n) => n.index === selectedIndex) || allNodes[0] || null;
  const activeInverseCount = allNodes.filter((n) => n.attenuation < 80).length;

  return (
    <div className="space-y-4">
      {/* Inspector Individual de Evento, Clima Inverso & Nodo 5D */}
      <section className="rounded-xl border border-slate-800 bg-[#0F141E] p-4">
        <div className="mb-2.5 flex items-center justify-between gap-2 border-b border-slate-800 pb-2">
          <h3 className="text-sm font-semibold text-slate-100">
            Inspector Individual: Evento 4D y Nodo Inverso 5D
          </h3>
          <span className="font-mono text-xs text-cyan-300 tabular-nums">
            {selected ? `NODO #${selected.index + 1} · ${selected.label}` : 'Sin selección'}
          </span>
        </div>

        {selected ? (
          <div className="space-y-2 text-xs">
            <div>
              <span className="font-semibold text-slate-100">{selected.title}</span>
              <span className="ml-2 text-slate-400">
                {new Date(selected.time).toLocaleString('es-ES')}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-2.5 font-mono text-[11px] tabular-nums">
                <div className="text-slate-400">Coordenada Real (4D)</div>
                <div className="mt-0.5 text-cyan-300">
                  [{selected.lat.toFixed(4)}, {selected.lon.toFixed(4)}] · Prof {selected.depth.toFixed(1)} km
                </div>
              </div>

              <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-2.5 font-mono text-[11px] tabular-nums">
                <div className="text-slate-400">Nodo Inverso Simétrico (5D)</div>
                <div className="mt-0.5 text-emerald-300">
                  [{selected.invLat.toFixed(4)}, {selected.invLon.toFixed(4)}] · Φ {selected.phasePhi}°
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between rounded-lg border border-slate-800/80 bg-slate-950/40 px-3 py-1.5 font-mono text-[11px] tabular-nums">
              <span className="text-slate-400">Atenuación aplicada a este nodo:</span>
              <span className="font-semibold text-amber-300">{selected.attenuation}%</span>
            </div>
          </div>
        ) : (
          <p className="text-xs text-slate-400">
            Haz clic sobre cualquier sismo, ciclón, volcán o deslizamiento en la malla 4D/5D o en la lista derecha.
          </p>
        )}
      </section>

      {/* Control de Atenuación Global e Individual (5D) */}
      <section className="rounded-xl border border-slate-800 bg-[#0F141E] p-4">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2">
          <div>
            <h3 className="text-sm font-semibold text-slate-100">
              Atenuación Individual de Nodos Inversos (5D)
            </h3>
            <p className="text-xs text-slate-400">
              Activos (&lt;80% atenuación):{' '}
              <span className="font-mono text-emerald-400 tabular-nums">
                {activeInverseCount} / {allNodes.length}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={onResetAttenuation}
            className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs font-medium text-slate-200 transition-colors hover:border-cyan-500/60 whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Restaurar 0%</span>
          </button>
        </div>

        <div className="mb-3 rounded-lg border border-slate-800 bg-slate-950/60 p-2.5">
          <div className="mb-1 flex items-center justify-between text-xs">
            <label htmlFor="globalAttSlider" className="font-medium text-slate-200">
              Atenuación Global Rápida
            </label>
            <span className="font-mono text-cyan-300 tabular-nums">{globalAttenuation}%</span>
          </div>
          <input
            id="globalAttSlider"
            type="range"
            min={0}
            max={100}
            value={globalAttenuation}
            onChange={(e) => onGlobalAttenuationChange(Number(e.target.value))}
            className="h-1.5 w-full cursor-pointer accent-cyan-400"
          />
        </div>

        <div className="telemetry-scroll max-h-64 space-y-2 overflow-y-auto pr-1">
          {allNodes.length === 0 ? (
            <p className="py-3 text-xs text-slate-400">
              No hay nodos inversos disponibles en esta ventana.
            </p>
          ) : (
            allNodes.slice(0, 45).map((node) => {
              const isSelected = node.index === selectedIndex;
              return (
                <div
                  key={node.id}
                  onClick={() => onSelectNode(node.index)}
                  className={`cursor-pointer rounded-lg border p-2.5 transition-colors ${
                    isSelected
                      ? 'border-cyan-500/60 bg-cyan-500/10'
                      : 'border-slate-800 bg-slate-950/60 hover:border-slate-700'
                  }`}
                >
                  <div className="mb-1 flex items-center justify-between gap-2 text-xs font-mono tabular-nums">
                    <span className="font-semibold text-slate-100 truncate">
                      INV-#{node.index + 1} {node.label} · Φ {node.phasePhi}°
                    </span>
                    <span className="text-cyan-300 shrink-0">{node.attenuation}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={node.attenuation}
                    aria-label={`Atenuación nodo ${node.index + 1}`}
                    onClick={(e) => e.stopPropagation()}
                    onChange={(e) =>
                      onNodeAttenuationChange(node.index, Number(e.target.value))
                    }
                    className="h-1.5 w-full cursor-pointer accent-emerald-400"
                  />
                </div>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
};
