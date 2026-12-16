import React, { useEffect, useState } from 'react';
import { Compass, Download, Image as ImageIcon, Printer, RefreshCw } from 'lucide-react';
import { ESCAPE_PRINT_COUNTRY_LIST, ESCAPE_PRINT_PRESETS } from '../data/escapeSheets';
import { COUNTRY_PROFILES } from '../data/profiles';
import {
  buildPrintableEscapeHtml,
  renderEscapeSheetImages,
} from '../services/escapeImageRenderer';
import { downloadTextFile } from '../services/telemetry';
import type {
  BasinKey,
  DiscoveredContactRecord,
  EscapePrintCountryId,
  GeotechSoilStatus,
  NesmonitorSyncState,
  SarMedium,
  SosContactsConfig,
  UnifiedNode5D,
  UserLocationState,
} from '../types/hydron';

interface PrintableEscapeSheetsPanelProps {
  activeBasinKey: BasinKey;
  soilStatus: GeotechSoilStatus;
  userLocation: UserLocationState;
  allNodes: UnifiedNode5D[];
  sarMedium: SarMedium;
  sarHz: number;
  resonanceHz: number;
  seed5D: string;
  contacts: SosContactsConfig;
  discoveredContacts: DiscoveredContactRecord[];
  nesmonitorSync: NesmonitorSyncState | null;
  onSelectBasin: (key: BasinKey) => void;
  onStatusMessage: (msg: string) => void;
}

const BASIN_TO_PRINT_ID: Record<BasinKey, EscapePrintCountryId> = {
  CALI: 'CO_CALI',
  CDMX: 'MX_CDMX',
  SF: 'US_SF',
  TOKYO: 'JP_TOKYO',
  CONCEPCION: 'CL_CONCEPCION',
  GUAYAQUIL: 'EC_GUAYAQUIL',
  LIMA: 'PE_LIMA',
  CHRISTCHURCH: 'NZ_CHRISTCHURCH',
};

function downloadDataUrlPng(filename: string, dataUrl: string): void {
  if (!dataUrl) return;
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

export const PrintableEscapeSheetsPanel: React.FC<PrintableEscapeSheetsPanelProps> = ({
  activeBasinKey,
  soilStatus,
  userLocation,
  allNodes,
  sarMedium,
  sarHz,
  resonanceHz,
  seed5D,
  contacts,
  discoveredContacts,
  nesmonitorSync,
  onSelectBasin,
  onStatusMessage,
}) => {
  const [selectedId, setSelectedId] = useState<EscapePrintCountryId>('CO_CALI');
  const [followActiveBasin, setFollowActiveBasin] = useState(true);
  const [rendered, setRendered] = useState<{
    cityImageUrl: string;
    nationalImageUrl: string;
    renderedAtUtc: string;
  }>({
    cityImageUrl: '',
    nationalImageUrl: '',
    renderedAtUtc: '',
  });

  // Follow active basin when enabled (defaults to Cali / Colombia)
  useEffect(() => {
    if (!followActiveBasin) return;
    const mapped = BASIN_TO_PRINT_ID[activeBasinKey];
    if (mapped) {
      setSelectedId(mapped);
    }
  }, [activeBasinKey, followActiveBasin]);

  const preset = ESCAPE_PRINT_PRESETS[selectedId];
  const profile = COUNTRY_PROFILES[preset.countryCode];

  const regenerateSheets = () => {
    const out = renderEscapeSheetImages({
      preset,
      soilStatus,
      userLocation,
      allNodes,
      profile,
      sarMedium,
      sarHz,
      resonanceHz,
      seed5D,
      contacts,
      nesmonitorSync,
    });
    setRendered(out);
  };

  // Automatically re-render printable escape sheets whenever telemetry, sync, basin or country updates
  useEffect(() => {
    regenerateSheets();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    selectedId,
    soilStatus.dynamicLiqIndex,
    soilStatus.soilMoisture,
    userLocation.lat,
    userLocation.lon,
    allNodes.length,
    sarMedium,
    sarHz,
    resonanceHz,
    seed5D,
    contacts.sosPhone,
    contacts.familyPhone,
    nesmonitorSync?.syncCount,
  ]);

  const handleSelectCountry = (nextId: EscapePrintCountryId) => {
    setSelectedId(nextId);
  };

  const handleDownloadCityPng = () => {
    if (!rendered.cityImageUrl) return;
    downloadDataUrlPng(
      `Lamina_Escape_Ciudad_${preset.id}_${Date.now()}.png`,
      rendered.cityImageUrl,
    );
    onStatusMessage(`Imagen PNG descargada: ${preset.cityTitle}`);
  };

  const handleDownloadNationalPng = () => {
    if (!rendered.nationalImageUrl) return;
    downloadDataUrlPng(
      `Lamina_Escape_Pais_${preset.id}_${Date.now()}.png`,
      rendered.nationalImageUrl,
    );
    onStatusMessage(`Imagen PNG nacional descargada: ${preset.countryName}`);
  };

  const handleDownloadPrintableHtml = () => {
    const html = buildPrintableEscapeHtml({
      preset,
      cityImageUrl: rendered.cityImageUrl,
      nationalImageUrl: rendered.nationalImageUrl,
      renderedAtUtc: rendered.renderedAtUtc || new Date().toISOString(),
      soilStatus,
      profile,
      sarMedium,
      sarHz,
      resonanceHz,
      seed5D,
      contacts,
      discoveredContacts,
      nesmonitorSync,
    });
    downloadTextFile(
      `Pack_Imprimible_Vias_Escape_${preset.id}_${Date.now()}.html`,
      html,
      'text/html;charset=utf-8',
    );
    onStatusMessage(
      `Documento imprimible con imágenes (.html) descargado para ${preset.countryName}.`,
    );
  };

  const handlePrintNow = () => {
    window.print();
  };

  return (
    <>
      <section
        id="printable-escape-sheets"
        className="no-print rounded-xl border border-slate-800 bg-[#0F141E] p-4"
      >
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-2.5">
          <div className="flex items-center gap-2">
            <ImageIcon className="h-4 w-4 text-emerald-400" />
            <div>
              <h2 className="text-sm font-semibold text-slate-100">
                Láminas Imprimibles con Imágenes y Vías de Escape por País (Cali / Colombia + 7 Países)
              </h2>
              <p className="text-xs text-slate-400">
                Se actualizan automáticamente al sincronizar GPS, sismos, licuación 1950 vs 2026 y radiofrecuencias SAR para descargar o imprimir
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedId}
              onChange={(e) => handleSelectCountry(e.target.value as EscapePrintCountryId)}
              aria-label="Elegir país y ciudad para láminas de escape"
              className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs font-semibold text-slate-100 focus:border-emerald-500 focus:outline-none"
            >
              {ESCAPE_PRINT_COUNTRY_LIST.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.countryName} — {item.cityTitle}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => onSelectBasin(preset.basinKey)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:border-cyan-500/60 whitespace-nowrap shrink-0"
            >
              <Compass className="h-3.5 w-3.5 text-cyan-400" />
              <span>Centrar Simulador en {preset.countryName}</span>
            </button>

            <button
              type="button"
              onClick={regenerateSheets}
              className="inline-flex items-center gap-1 rounded-lg border border-cyan-500/60 bg-cyan-500/15 px-2.5 py-1.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/25 whitespace-nowrap shrink-0"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Actualizar Láminas</span>
            </button>
          </div>
        </div>

        {/* Quick Country Switcher Grid + Controls */}
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {ESCAPE_PRINT_COUNTRY_LIST.map((item) => {
              const active = item.id === selectedId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectCountry(item.id)}
                  className={`rounded-md border px-2.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                      : 'border-slate-800 bg-[#05080f] text-slate-400 hover:border-slate-600 hover:text-slate-200'
                  }`}
                >
                  {item.countryName}
                  {item.id === 'CO_CALI' ? ' (Cali)' : ''}
                </button>
              );
            })}
          </div>

          <label className="inline-flex cursor-pointer items-center gap-1.5 font-mono text-[11px] text-slate-300">
            <input
              type="checkbox"
              checked={followActiveBasin}
              onChange={(e) => setFollowActiveBasin(e.target.checked)}
              className="h-3.5 w-3.5 accent-emerald-400"
            />
            <span>Sincronizar automáticamente con cuenca activa</span>
          </label>
        </div>

        {/* Dual Synchronized Plate Previews */}
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          <div className="rounded-lg border border-slate-800 bg-[#05080f] p-3">
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] font-semibold text-emerald-400">
                LÁMINA 1 · VÍAS DE ESCAPE LOCALES ({preset.cityTitle})
              </span>
              <button
                type="button"
                onClick={handleDownloadCityPng}
                className="inline-flex items-center gap-1 rounded border border-emerald-500/60 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-200 hover:bg-emerald-500/25 whitespace-nowrap shrink-0"
              >
                <Download className="h-3 w-3" />
                <span>Imagen Ciudad (.png)</span>
              </button>
            </div>
            {rendered.cityImageUrl && (
              <img
                src={rendered.cityImageUrl}
                alt={`Lámina de escape ${preset.cityTitle}`}
                className="w-full rounded border border-slate-800 object-contain"
              />
            )}
          </div>

          <div className="rounded-lg border border-slate-800 bg-[#05080f] p-3">
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] font-semibold text-amber-300">
                LÁMINA 2 · CORREDORES NACIONALES ({preset.countryName.toUpperCase()})
              </span>
              <button
                type="button"
                onClick={handleDownloadNationalPng}
                className="inline-flex items-center gap-1 rounded border border-amber-500/60 bg-amber-500/15 px-2.5 py-1 text-[11px] font-semibold text-amber-200 hover:bg-amber-500/25 whitespace-nowrap shrink-0"
              >
                <Download className="h-3 w-3" />
                <span>Imagen País (.png)</span>
              </button>
            </div>
            {rendered.nationalImageUrl && (
              <img
                src={rendered.nationalImageUrl}
                alt={`Mapa nacional ${preset.countryName}`}
                className="w-full rounded border border-slate-800 object-contain"
              />
            )}
          </div>
        </div>

        {/* Print & Bundle Export Footer Bar */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-800 bg-[#05080f] p-3">
          <div className="text-xs text-slate-300">
            <span className="font-semibold text-slate-100">
              Guía Imprimible ({preset.countryName}):{' '}
            </span>
            <span>{preset.escapeSteps[0]}</span>
            <span className="ml-2 font-mono text-[11px] text-cyan-300">
              UTC {rendered.renderedAtUtc.slice(11, 19)}Z
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadPrintableHtml}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-400 px-3 py-1.5 text-xs font-semibold text-slate-950 transition-colors hover:bg-emerald-300 whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Descargar Pack Imprimible (.html + Imágenes)</span>
            </button>
            <button
              type="button"
              onClick={handlePrintNow}
              className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-400/70 bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-200 transition-colors hover:bg-cyan-500/25 whitespace-nowrap shrink-0"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Imprimir Láminas</span>
            </button>
          </div>
        </div>
      </section>

      {/* Dedicated Clean Print-Only Sheet rendered when user clicks Imprimir Láminas / Ctrl+P */}
      <div className="print-only-sheet hidden">
        <div className="mb-4 border-b-2 border-slate-900 pb-2">
          <h1 className="text-xl font-bold text-slate-950">
            Observatorio Hydron 5D + NESMONITOR — Vías de Escape Imprimibles ({preset.countryName})
          </h1>
          <p className="font-mono text-xs text-slate-700">
            {preset.cityTitle} · Sincronizado UTC {rendered.renderedAtUtc} · Emergencia:{' '}
            {preset.emergencyPhone} · SAR: {sarMedium} ({sarHz} Hz)
          </p>
        </div>
        {rendered.cityImageUrl && (
          <img
            src={rendered.cityImageUrl}
            alt={preset.cityTitle}
            className="mb-4 w-full border border-slate-400"
          />
        )}
        <div className="mb-4 rounded border border-slate-400 p-3 text-xs text-slate-900">
          <strong>Instrucciones de Evacuación:</strong>
          <ul className="mt-1 list-disc pl-5">
            {preset.escapeSteps.map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ul>
        </div>
        {rendered.nationalImageUrl && (
          <img
            src={rendered.nationalImageUrl}
            alt={preset.nationalTitle}
            className="w-full border border-slate-400"
          />
        )}
      </div>
    </>
  );
};
