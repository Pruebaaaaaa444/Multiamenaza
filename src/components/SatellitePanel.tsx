import React from 'react';
import { Orbit } from 'lucide-react';
import { SATELLITE_GROUPS } from '../data/profiles';
import type { SatelliteGroup, UnifiedNode5D } from '../types/hydron';

interface SatellitePanelProps {
  satGroup: SatelliteGroup;
  onSatGroupChange: (group: SatelliteGroup) => void;
  satSource: 'live' | 'conceptual';
  satError?: string;
  allNodes: UnifiedNode5D[];
  selectedIndex: number;
  onSelectNode: (idx: number) => void;
}

export const SatellitePanel: React.FC<SatellitePanelProps> = ({
  satGroup,
  onSatGroupChange,
  satSource,
  satError,
  allNodes,
  selectedIndex,
  onSelectNode,
}) => {
  const satNodes = allNodes.filter((n) => n.type === 'SAT');

  return (
    <section className="rounded-xl border border-slate-800 bg-[#0F141E] p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
        <div className="flex items-center gap-2">
          <Orbit className="h-4 w-4 text-emerald-400" />
          <h3 className="text-sm font-semibold text-slate-100">
            Constelación Satélites Abiertos
          </h3>
        </div>
        <span className="font-mono text-xs font-semibold text-emerald-400 tabular-nums">
          {satNodes.length} SAT · {satSource === 'live' ? 'CelesTrak' : 'Órbita Local'}
        </span>
      </div>

      <div className="mb-3 space-y-1.5">
        <label
          htmlFor="sat-group-select"
          className="block text-[11px] font-medium text-slate-400"
        >
          Grupo Orbital (GP JSON)
        </label>
        <select
          id="sat-group-select"
          value={satGroup}
          onChange={(e) => onSatGroupChange(e.target.value as SatelliteGroup)}
          className="w-full rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-2 text-xs text-slate-100 focus:border-emerald-500 focus:outline-none"
        >
          {SATELLITE_GROUPS.map((g) => (
            <option key={g.id} value={g.id}>
              {g.label}
            </option>
          ))}
        </select>
        {satError && (
          <p className="text-[11px] text-amber-400">
            Referencia orbital conceptual activa ({satError}).
          </p>
        )}
      </div>

      <div className="telemetry-scroll max-h-56 divide-y divide-slate-800/70 overflow-y-auto pr-1">
        {satNodes.length === 0 ? (
          <p className="py-4 text-xs text-slate-400">
            Sin satélites sincronizados en este grupo.
          </p>
        ) : (
          satNodes.map((sat) => {
            const isSelected = sat.index === selectedIndex;
            return (
              <button
                key={sat.id}
                type="button"
                onClick={() => onSelectNode(sat.index)}
                className={`w-full px-2.5 py-2 text-left text-xs transition-colors ${
                  isSelected ? 'bg-emerald-500/15' : 'hover:bg-slate-900/60'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-emerald-300 truncate">
                    {sat.label}
                  </span>
                  <span className="font-mono text-[11px] text-slate-400 tabular-nums shrink-0">
                    [{sat.lat.toFixed(1)}°, {sat.lon.toFixed(1)}°]
                  </span>
                </div>
                <div className="mt-0.5 flex items-center justify-between gap-2 font-mono text-[10px] text-slate-400 tabular-nums">
                  <span className="truncate">{sat.title}</span>
                  <span className="shrink-0">Alt: {sat.depth.toFixed(0)} km</span>
                </div>
              </button>
            );
          })
        )}
      </div>
    </section>
  );
};
