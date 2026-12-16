import React from 'react';
import { Download } from 'lucide-react';
import { buildInverseCsv, downloadTextFile } from '../services/telemetry';
import type { AstroCycleData, InverseAnalysisResult } from '../types/hydron';

interface InverseAnalysisPanelProps {
  inverse: InverseAnalysisResult;
  astro: AstroCycleData;
  seed5D: string;
}

export const InverseAnalysisPanel: React.FC<InverseAnalysisPanelProps> = ({
  inverse,
  astro,
  seed5D,
}) => {
  const energyFormatted =
    inverse.totalEnergyMJ > 1000
      ? `${(inverse.totalEnergyMJ / 1000).toFixed(1)} GJ`
      : `${inverse.totalEnergyMJ.toFixed(1)} MJ`;

  const chartSeries = [...inverse.dailySeries].slice(0, 14).reverse();
  const maxDailyCount = Math.max(1, ...chartSeries.map((d) => d.count));

  return (
    <section className="rounded-xl border border-slate-800 bg-[#0F141E] p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
        <div>
          <h2 className="text-sm font-semibold text-slate-100">
            Inversa Día a Día y Correlación Gravitacional (+24h)
          </h2>
          <p className="text-xs text-slate-400">
            Serie sobre {inverse.activeDaysCount} días · Marea lunar {astro.tidalForce}% · Ritmo reciente{' '}
            {inverse.recentAvgPerDay.toFixed(1)} ev/día
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            downloadTextFile(
              `serie_inversa_${seed5D.toLowerCase()}.csv`,
              buildInverseCsv(inverse, seed5D),
              'text/csv;charset=utf-8',
            )
          }
          disabled={inverse.dailySeries.length === 0}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-cyan-500/60 disabled:opacity-50 whitespace-nowrap shrink-0"
        >
          <Download className="h-3.5 w-3.5" />
          <span>Exportar CSV</span>
        </button>
      </div>

      <div className="mb-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3">
          <div className="text-[11px] text-slate-400">Eventos en Ventana</div>
          <div className="mt-1 font-mono text-lg font-semibold text-slate-100 tabular-nums">
            {inverse.totalCount}
          </div>
          <div className="font-mono text-[11px] text-slate-400 tabular-nums">
            {inverse.activeDaysCount} días activos
          </div>
        </div>

        <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3">
          <div className="text-[11px] text-slate-400">Energía Sísmica Est.</div>
          <div className="mt-1 font-mono text-lg font-semibold text-cyan-300 tabular-nums">
            {energyFormatted}
          </div>
          <div className="font-mono text-[11px] text-slate-400 tabular-nums">
            Prom. M {inverse.avgMag.toFixed(1)}
          </div>
        </div>

        <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3">
          <div className="text-[11px] text-slate-400">Tendencia +24h</div>
          <div className="mt-1 font-mono text-sm font-semibold text-emerald-400 tabular-nums">
            {inverse.forecastLabel}
          </div>
          <div className="font-mono text-[11px] text-slate-400 tabular-nums">
            Marea Luna-Sol: {astro.tidalForce}%
          </div>
        </div>
      </div>

      {/* Mini Correlation Bar Chart: Quakes vs Multi-Hazard per Day */}
      {chartSeries.length > 0 && (
        <div className="mb-3 rounded-lg border border-slate-800 bg-[#05080f] p-2.5">
          <div className="mb-1.5 flex items-center justify-between text-[11px] text-slate-400">
            <span>Frecuencia diaria (cronológica)</span>
            <span className="font-mono">Cian: Sismos · Ámbar/Púrpura: Volc/Ciclón/Roca</span>
          </div>
          <div className="flex h-14 items-end gap-1">
            {chartSeries.map((d) => {
              const qPct = Math.round((d.quakesCount / maxDailyCount) * 100);
              const hPct = Math.round((d.hazardsCount / maxDailyCount) * 100);
              return (
                <div
                  key={d.day}
                  className="flex flex-1 flex-col justify-end h-full gap-0.5"
                  title={`${d.day}: ${d.quakesCount} sismos, ${d.hazardsCount} volc/ciclón/roca`}
                >
                  {hPct > 0 && (
                    <div
                      style={{ height: `${Math.max(8, hPct)}%` }}
                      className="w-full rounded-t-sm bg-purple-400/80"
                    />
                  )}
                  {qPct > 0 && (
                    <div
                      style={{ height: `${Math.max(8, qPct)}%` }}
                      className="w-full rounded-t-sm bg-cyan-400/85"
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="telemetry-scroll max-h-48 divide-y divide-slate-800/80 overflow-y-auto pr-1">
        {inverse.dailySeries.length === 0 ? (
          <p className="py-4 text-xs text-slate-400">
            Sin eventos en el rango seleccionado para construir la serie inversa.
          </p>
        ) : (
          inverse.dailySeries.slice(0, 14).map((item) => {
            const deltaStr = item.delta > 0 ? `+${item.delta}` : `${item.delta}`;
            const deltaColor =
              item.delta > 0
                ? 'text-amber-400'
                : item.delta < 0
                  ? 'text-emerald-400'
                  : 'text-slate-400';
            return (
              <div
                key={item.day}
                className="flex flex-wrap items-center justify-between gap-2 py-2 font-mono text-xs tabular-nums"
              >
                <div className="flex items-center gap-2.5">
                  <span className="font-semibold text-cyan-400">D-{item.dayIndex}</span>
                  <span className="text-slate-200">{item.day}</span>
                </div>
                <div className="flex items-center gap-3 text-[11px]">
                  <span className="text-slate-300">{item.quakesCount} sismos</span>
                  <span className="text-purple-300">{item.hazardsCount} volc/ciclón</span>
                  <span className={deltaColor}>Δ {deltaStr}</span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
};
