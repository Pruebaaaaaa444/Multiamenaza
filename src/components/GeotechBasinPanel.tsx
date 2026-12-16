import React from 'react';
import { Compass, Download, Layers, MapPin, ShieldCheck } from 'lucide-react';
import { GLOBAL_BASINS } from '../data/basins';
import type { BasinKey, GeotechBasin, GeotechSoilStatus } from '../types/hydron';

interface GeotechBasinPanelProps {
  activeBasin: GeotechBasin;
  soilStatus: GeotechSoilStatus;
  showLiquefaction: boolean;
  showSafeRoutes: boolean;
  onSelectBasin: (key: BasinKey) => void;
  onOpenGeotechMap2D: () => void;
  onOpenGlobalBasins2D: () => void;
  onDownloadRescueDossierJson: () => void;
  onDownloadRescueDossierTxt: () => void;
}

export const GeotechBasinPanel: React.FC<GeotechBasinPanelProps> = ({
  activeBasin,
  soilStatus,
  showLiquefaction,
  showSafeRoutes,
  onSelectBasin,
  onOpenGeotechMap2D,
  onOpenGlobalBasins2D,
  onDownloadRescueDossierJson,
  onDownloadRescueDossierTxt,
}) => {
  const basinsList = Object.values(GLOBAL_BASINS);
  const liqRiskTone =
    soilStatus.dynamicLiqIndex >= 85
      ? 'text-rose-400'
      : soilStatus.dynamicLiqIndex >= 70
        ? 'text-amber-300'
        : 'text-emerald-400';

  return (
    <section className="rounded-xl border border-slate-800 bg-[#0F141E] p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
        <div>
          <h2 className="text-sm font-semibold text-slate-100">
            Licuación Histórica (1950 vs 2026) · Paleocauces, Evacuación y Rutas Firmes
          </h2>
          <p className="text-xs text-slate-400">
            Comparativa geotécnica conceptual entre cartografía histórica (1950) y microzonificación sísmica actual (Vs30)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={activeBasin.key}
            onChange={(e) => onSelectBasin(e.target.value as BasinKey)}
            aria-label="Seleccionar cuenca histórica"
            className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs font-medium text-slate-100 focus:border-cyan-500 focus:outline-none"
          >
            {basinsList.map((b) => (
              <option key={b.key} value={b.key}>
                {b.name} (Vs30: {b.vs30} m/s)
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={onOpenGeotechMap2D}
            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/60 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-300 transition-colors hover:bg-emerald-500/25 whitespace-nowrap shrink-0"
          >
            <MapPin className="h-3.5 w-3.5" />
            <span>Ver Mapa 1950 vs 2026 (2D)</span>
          </button>

          <button
            type="button"
            onClick={onOpenGlobalBasins2D}
            className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/50 bg-cyan-500/10 px-3 py-1.5 text-xs font-semibold text-cyan-300 transition-colors hover:bg-cyan-500/20 whitespace-nowrap shrink-0"
          >
            <Compass className="h-3.5 w-3.5" />
            <span>8 Cuencas (2D)</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        {/* Left: 1950 vs 2026 + Soil Moisture + Route Correction & Evacuation Guidance */}
        <div className="space-y-3 xl:col-span-7">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <div className="rounded-lg border border-slate-800 bg-[#05080f] p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-semibold text-rose-400">
                  HISTÓRICO 1950 (PALEOCAUCES)
                </span>
                <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                  Capas: {showLiquefaction ? 'VISIBLES' : 'OCULTAS'}
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                {activeBasin.hist1950}
              </p>
            </div>

            <div className="rounded-lg border border-slate-800 bg-[#05080f] p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-semibold text-cyan-300">
                  ACTUAL 2026 (MICROZONIFICACIÓN)
                </span>
                <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                  Vs30 {activeBasin.vs30} m/s
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                {activeBasin.modern2026}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {/* Live Soil Moisture & Dynamic Liquefaction Index */}
            <div className="rounded-lg border border-slate-800 bg-[#05080f] p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-200">
                  <Layers className="h-3.5 w-3.5 text-amber-400" />
                  <span>Saturación Freática y Licuación</span>
                </span>
                <span className="font-mono text-[11px] text-slate-400">
                  {soilStatus.source === 'live' ? 'Open-Meteo' : 'Local'}
                </span>
              </div>
              <div className="mt-2 grid grid-cols-3 gap-2 font-mono text-xs tabular-nums">
                <div>
                  <div className="text-[10px] text-slate-400">Índice Dinámico</div>
                  <div className={`text-base font-bold ${liqRiskTone}`}>
                    {soilStatus.dynamicLiqIndex}%
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400">Humedad (0-7cm)</div>
                  <div className="text-sm font-semibold text-cyan-300">
                    {(soilStatus.soilMoisture * 100).toFixed(1)}%
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400">Lluvia / Base</div>
                  <div className="text-sm font-semibold text-slate-200">
                    {soilStatus.rainMm.toFixed(1)} mm · {activeBasin.baseLiqScore}
                  </div>
                </div>
              </div>
            </div>

            {/* Firm-Soil Evacuation Guidance & Dossier Exports */}
            <div className="rounded-lg border border-slate-800 bg-[#05080f] p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>Guía de Evacuación Terreno Firme</span>
                </span>
                <span className="font-mono text-[11px] text-slate-400">
                  Rutas: {showSafeRoutes ? 'ACTIVAS' : 'OCULTAS'}
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-200">
                {activeBasin.guidance}
              </p>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[11px] text-cyan-300 tabular-nums">
                  Espera firme: [{activeBasin.stagingPoint[0].toFixed(4)}°, {activeBasin.stagingPoint[1].toFixed(4)}°]
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={onDownloadRescueDossierJson}
                    className="inline-flex items-center gap-1 rounded border border-amber-500/50 bg-amber-500/10 px-2 py-1 text-[11px] font-semibold text-amber-300 hover:bg-amber-500/20 whitespace-nowrap shrink-0"
                  >
                    <Download className="h-3 w-3" />
                    <span>Expediente (.json)</span>
                  </button>
                  <button
                    type="button"
                    onClick={onDownloadRescueDossierTxt}
                    className="inline-flex items-center gap-1 rounded border border-cyan-500/50 bg-cyan-500/10 px-2 py-1 text-[11px] font-semibold text-cyan-300 hover:bg-cyan-500/20 whitespace-nowrap shrink-0"
                  >
                    <Download className="h-3 w-3" />
                    <span>Ficha (.txt)</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Clickable 8-Basin Comparison List */}
        <div className="rounded-lg border border-slate-800 bg-[#05080f] p-3 xl:col-span-5">
          <div className="mb-2 flex items-center justify-between gap-2 border-b border-slate-800 pb-2">
            <span className="text-xs font-semibold text-slate-200">
              Comparativa Global de Terrenos ({basinsList.length} Cuencas)
            </span>
            <span className="font-mono text-[11px] text-cyan-300">
              Clic para centrar
            </span>
          </div>

          <div className="telemetry-scroll max-h-[245px] divide-y divide-slate-800/80 overflow-y-auto pr-1">
            {basinsList.map((b) => {
              const isAct = b.key === activeBasin.key;
              const scoreCls =
                b.baseLiqScore >= 85
                  ? 'text-rose-400'
                  : b.baseLiqScore >= 75
                    ? 'text-amber-300'
                    : 'text-emerald-400';
              return (
                <button
                  key={b.key}
                  type="button"
                  onClick={() => onSelectBasin(b.key)}
                  className={`flex w-full items-center justify-between gap-2 px-2.5 py-2 text-left text-xs transition-colors ${
                    isAct ? 'bg-emerald-500/15' : 'hover:bg-slate-900/70'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="font-medium text-slate-100 truncate">
                      {b.name}
                    </div>
                    <div className="font-mono text-[10px] text-slate-400 truncate">
                      {b.stagingNote}
                    </div>
                  </div>
                  <div className="text-right font-mono text-[11px] tabular-nums shrink-0">
                    <div className={`font-semibold ${scoreCls}`}>
                      Riesgo {b.baseLiqScore}%
                    </div>
                    <div className="text-[10px] text-cyan-300">
                      Vs30 {b.vs30}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

