import React from 'react';
import { Moon, Thermometer } from 'lucide-react';
import type { AstroCycleData, ClimateComparison, UnifiedNode5D } from '../types/hydron';

interface AstroClimatePanelProps {
  astro: AstroCycleData;
  selectedNode: UnifiedNode5D | null;
  climateComparison: ClimateComparison;
}

export const AstroClimatePanel: React.FC<AstroClimatePanelProps> = ({
  astro,
  selectedNode,
  climateComparison,
}) => {
  const highTideAlignment = astro.tidalForce >= 85;
  // Simple SVG crescent/full moon projection based on illumination %
  const illumRatio = Math.max(0, Math.min(1, astro.illumination / 100));

  return (
    <div className="space-y-4">
      {/* Ciclos del Sol y la Luna */}
      <section className="rounded-xl border border-slate-800 bg-[#0F141E] p-4">
        <div className="mb-3 flex items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
          <div className="flex items-center gap-2">
            <Moon className="h-4 w-4 text-purple-300" />
            <h2 className="text-sm font-semibold text-slate-100">
              Ciclos del Sol y la Luna
            </h2>
          </div>
          <span className="font-mono text-xs text-purple-300 tabular-nums">
            {astro.illumination}% ilum.
          </span>
        </div>

        <div className="flex items-center gap-3.5">
          {/* Clean SVG Moon Phase Indicator */}
          <svg
            viewBox="0 0 48 48"
            className="h-12 w-12 shrink-0"
            role="img"
            aria-label={`Fase lunar: ${astro.phaseName}`}
          >
            <circle cx="24" cy="24" r="20" fill="#0b1120" stroke="#334155" strokeWidth="1.5" />
            <circle
              cx="24"
              cy="24"
              r="18"
              fill="#e2e8f0"
              fillOpacity={0.12 + illumRatio * 0.8}
            />
            {illumRatio < 0.95 && (
              <ellipse
                cx={astro.cycleFraction <= 0.5 ? 24 - illumRatio * 12 : 24 + illumRatio * 12}
                cy="24"
                rx={Math.max(2, 18 * (1 - illumRatio))}
                ry="18"
                fill="#070a13"
              />
            )}
          </svg>

          <div className="min-w-0 flex-1 space-y-1 text-xs">
            <div className="font-semibold text-slate-100 truncate">{astro.phaseName}</div>
            <div className="font-mono text-[11px] text-slate-300 tabular-nums">
              Edad lunar: {astro.lunarAgeDays} / 29.5 días
            </div>
            <div className="font-mono text-[11px] text-slate-300 tabular-nums">
              Declinación Solar: {astro.solarDeclination}° · Marea Grav: {astro.tidalForce}%
            </div>
          </div>
        </div>

        <p className="mt-2.5 text-[11px] leading-relaxed text-slate-400">
          {highTideAlignment
            ? '▲ Alineación Sol-Tierra-Luna alta (sizigia / marea viva con mayor esfuerzo gravitacional).'
            : '● Cuadratura o transición moderada de marea gravitacional.'}
        </p>
      </section>

      {/* Comparación Climática: Lugar Real vs Lugar Inverso */}
      <section className="rounded-xl border border-slate-800 bg-[#0F141E] p-4">
        <div className="mb-3 flex items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
          <div className="flex items-center gap-2">
            <Thermometer className="h-4 w-4 text-cyan-300" />
            <h2 className="text-sm font-semibold text-slate-100">
              Clima Real vs. Antípoda Inversa
            </h2>
          </div>
          <span className="font-mono text-xs text-cyan-300 tabular-nums">
            {selectedNode ? `NODO #${selectedNode.index + 1}` : 'Sin nodo'}
          </span>
        </div>

        {!selectedNode ? (
          <p className="text-xs text-slate-400">
            Selecciona cualquier evento para comparar su clima local con su punto inverso.
          </p>
        ) : climateComparison.status === 'loading' ? (
          <p className="text-xs text-slate-400">
            Consultando temperatura, viento y presión en ambos hemisferios...
          </p>
        ) : (
          <div className="space-y-2.5">
            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-2.5 text-xs">
                <div className="font-mono text-[11px] font-semibold text-cyan-300 tabular-nums">
                  Real ({selectedNode.lat.toFixed(2)}°, {selectedNode.lon.toFixed(2)}°)
                </div>
                <div className="mt-1.5 space-y-0.5 font-mono text-[11px] text-slate-200 tabular-nums">
                  <div>
                    Temp: {climateComparison.real.temperatureC ?? '--'} °C
                  </div>
                  <div>
                    Viento: {climateComparison.real.windSpeedKmh ?? '--'} km/h (
                    {climateComparison.real.windDirDeg ?? '--'}°)
                  </div>
                  <div>
                    Presión: {climateComparison.real.pressureHpa ?? '--'} hPa
                  </div>
                </div>
              </div>

              <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-2.5 text-xs">
                <div className="font-mono text-[11px] font-semibold text-indigo-300 tabular-nums">
                  Inverso ({selectedNode.invLat.toFixed(2)}°, {selectedNode.invLon.toFixed(2)}°)
                </div>
                <div className="mt-1.5 space-y-0.5 font-mono text-[11px] text-slate-200 tabular-nums">
                  <div>
                    Temp: {climateComparison.inverse.temperatureC ?? '--'} °C
                  </div>
                  <div>
                    Viento: {climateComparison.inverse.windSpeedKmh ?? '--'} km/h (
                    {climateComparison.inverse.windDirDeg ?? '--'}°)
                  </div>
                  <div>
                    Presión: {climateComparison.inverse.pressureHpa ?? '--'} hPa
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-800 bg-slate-950/40 px-3 py-1.5 font-mono text-[11px] tabular-nums">
              <span className="text-slate-400">Gradiente Real − Inverso:</span>
              <span className="text-slate-100">
                Δ {climateComparison.tempGradientC} °C · Δ {climateComparison.windGradientKmh} km/h
              </span>
            </div>

            {climateComparison.message && (
              <p className="text-[11px] text-amber-400">{climateComparison.message}</p>
            )}
          </div>
        )}
      </section>
    </div>
  );
};
