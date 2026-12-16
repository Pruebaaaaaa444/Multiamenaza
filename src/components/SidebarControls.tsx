import React, { useRef, useState } from 'react';
import { ChevronDown, ChevronUp, MapPin, RefreshCw, Upload } from 'lucide-react';
import { COORDINATE_PRESETS, COUNTRY_PROFILES } from '../data/profiles';
import type {
  AuthorMetadata,
  BandMode,
  CountryCode,
  DepthFilter,
  SampleType,
  SarMedium,
  ScopeMode,
} from '../types/hydron';

interface SidebarControlsProps {
  scope: ScopeMode;
  onScopeChange: (s: ScopeMode) => void;
  lat: string;
  lon: string;
  onLatChange: (v: string) => void;
  onLonChange: (v: string) => void;
  country: CountryCode;
  countryAutoMode: boolean;
  onCountrySelectChange: (val: 'AUTO' | CountryCode) => void;
  bandMode: BandMode;
  onBandModeChange: (b: BandMode) => void;
  radiusKm: string;
  onRadiusKmChange: (r: string) => void;
  minMag: string;
  onMinMagChange: (m: string) => void;
  depthFilter: DepthFilter;
  onDepthFilterChange: (d: DepthFilter) => void;
  sarMedium: SarMedium;
  onSarChange: (medium: SarMedium, hz: number) => void;
  conceptualOnly: boolean;
  onToggleConceptualOnly: (v: boolean) => void;
  autoSync: boolean;
  onToggleAutoSync: () => void;
  isSyncing: boolean;
  onSyncEnvironmental: () => void;
  onUseDeviceGps: () => void;
  onSelectPreset: (presetId: string) => void;
  code: string;
  onCodeChange: (c: string) => void;
  onLoadSample: (sample: SampleType) => void;
  onAnalyzeAndRegister: () => void;
  metadata: AuthorMetadata;
  onMetadataChange: (next: AuthorMetadata) => void;
}

const SAR_OPTIONS: Array<{ medium: SarMedium; hz: number; label: string }> = [
  { medium: 'TIERRA', hz: 45, label: 'Tierra · 45 Hz' },
  { medium: 'AGUA', hz: 12000, label: 'Agua · 12 kHz' },
  { medium: 'AIRE', hz: 406000000, label: 'Aire · 406 MHz' },
];

export const SidebarControls: React.FC<SidebarControlsProps> = ({
  scope,
  onScopeChange,
  lat,
  lon,
  onLatChange,
  onLonChange,
  country,
  countryAutoMode,
  onCountrySelectChange,
  bandMode,
  onBandModeChange,
  radiusKm,
  onRadiusKmChange,
  minMag,
  onMinMagChange,
  depthFilter,
  onDepthFilterChange,
  sarMedium,
  onSarChange,
  conceptualOnly,
  onToggleConceptualOnly,
  autoSync,
  onToggleAutoSync,
  isSyncing,
  onSyncEnvironmental,
  onUseDeviceGps,
  onSelectPreset,
  code,
  onCodeChange,
  onLoadSample,
  onAnalyzeAndRegister,
  metadata,
  onMetadataChange,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [showMetadata, setShowMetadata] = useState(false);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const content = typeof ev.target?.result === 'string' ? ev.target.result : '';
      if (content) onCodeChange(content);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <aside className="space-y-4">
      {/* Alcance Geográfico y Captura */}
      <section className="rounded-xl border border-slate-800 bg-[#0F141E] p-4">
        <div className="mb-3 flex items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
          <h2 className="text-sm font-semibold text-slate-100">
            Alcance Geográfico y Captura
          </h2>
          <button
            type="button"
            onClick={onUseDeviceGps}
            className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs font-medium text-slate-200 transition-colors hover:border-cyan-500/60 hover:text-cyan-300 whitespace-nowrap shrink-0"
          >
            <MapPin className="h-3.5 w-3.5" />
            <span>Mi GPS</span>
          </button>
        </div>

        <div className="mb-2.5">
          <label htmlFor="scopeMode" className="mb-1 block text-xs font-medium text-slate-400">
            Cobertura de Recolección de Sismos
          </label>
          <select
            id="scopeMode"
            value={scope}
            onChange={(e) => onScopeChange(e.target.value as ScopeMode)}
            className="w-full rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-2 text-xs text-slate-100 focus:border-cyan-500 focus:outline-none"
          >
            <option value="GLOBAL">Global (Todo el Planeta · Malla Mundial 4D)</option>
            <option value="REGIONAL">Regional (Radio alrededor de coordenadas)</option>
          </select>
        </div>

        {/* Presets rápidos */}
        <div className="mb-3">
          <span className="mb-1.5 block text-xs font-medium text-slate-400">
            Nodos de referencia rápidos
          </span>
          <div className="flex flex-wrap gap-1.5">
            {COORDINATE_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => onSelectPreset(preset.id)}
                className="rounded-md border border-slate-800 bg-slate-950/70 px-2 py-1 text-[11px] font-medium text-slate-300 transition-colors hover:border-cyan-500/50 hover:text-cyan-300 whitespace-nowrap shrink-0"
                title={preset.note}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label htmlFor="latInput" className="mb-1 block text-xs font-medium text-slate-400">
              Latitud Base
            </label>
            <input
              id="latInput"
              type="text"
              value={lat}
              onChange={(e) => onLatChange(e.target.value)}
              className="w-full rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1.5 font-mono text-xs text-slate-100 tabular-nums focus:border-cyan-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="lonInput" className="mb-1 block text-xs font-medium text-slate-400">
              Longitud Base
            </label>
            <input
              id="lonInput"
              type="text"
              value={lon}
              onChange={(e) => onLonChange(e.target.value)}
              className="w-full rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1.5 font-mono text-xs text-slate-100 tabular-nums focus:border-cyan-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-2.5 grid grid-cols-2 gap-2.5">
          <div>
            <label htmlFor="radiusKm" className="mb-1 block text-xs font-medium text-slate-400">
              Radio Regional (km)
            </label>
            <input
              id="radiusKm"
              type="text"
              value={radiusKm}
              onChange={(e) => onRadiusKmChange(e.target.value)}
              disabled={scope === 'GLOBAL'}
              className="w-full rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1.5 font-mono text-xs text-slate-100 tabular-nums disabled:opacity-50 focus:border-cyan-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="minMagInput" className="mb-1 block text-xs font-medium text-slate-400">
              Magnitud Mínima
            </label>
            <select
              id="minMagInput"
              value={minMag}
              onChange={(e) => onMinMagChange(e.target.value)}
              className="w-full rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-100 focus:border-cyan-500 focus:outline-none"
            >
              <option value="2.5">M 2.5+</option>
              <option value="4.0">M 4.0+ (Global Óptimo)</option>
              <option value="5.0">M 5.0+ (Fuertes)</option>
            </select>
          </div>
        </div>

        <div className="mt-2.5">
          <label htmlFor="depthFilter" className="mb-1 block text-xs font-medium text-slate-400">
            Filtro de Profundidad Focal
          </label>
          <select
            id="depthFilter"
            value={depthFilter}
            onChange={(e) => onDepthFilterChange(e.target.value as DepthFilter)}
            className="w-full rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-100 focus:border-cyan-500 focus:outline-none"
          >
            <option value="ALL">Todas las profundidades</option>
            <option value="SHALLOW">Superficiales (&lt; 70 km)</option>
            <option value="INTERMEDIATE">Intermedios (70 – 300 km)</option>
            <option value="DEEP">Profundos (&gt; 300 km)</option>
          </select>
        </div>

        <div className="mt-2.5 grid grid-cols-2 gap-2.5">
          <div>
            <label htmlFor="countrySelect" className="mb-1 block text-xs font-medium text-slate-400">
              País / Plan SAR ({country})
            </label>
            <select
              id="countrySelect"
              value={countryAutoMode ? 'AUTO' : country}
              onChange={(e) => onCountrySelectChange(e.target.value as 'AUTO' | CountryCode)}
              className="w-full rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-100 focus:border-cyan-500 focus:outline-none"
            >
              <option value="AUTO">Auto-Detectar ({country})</option>
              {Object.values(COUNTRY_PROFILES).map((p) => (
                <option key={p.code} value={p.code}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="bandMode" className="mb-1 block text-xs font-medium text-slate-400">
              Modo de Banda
            </label>
            <select
              id="bandMode"
              value={bandMode}
              onChange={(e) => onBandModeChange(e.target.value as BandMode)}
              className="w-full rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-100 focus:border-cyan-500 focus:outline-none"
            >
              <option value="AUTO">Auto (Ancha + Corta)</option>
              <option value="WIDE">Banda Ancha</option>
              <option value="NARROW">Banda Corta (SAR)</option>
            </select>
          </div>
        </div>

        {/* Medio SAR */}
        <div className="mt-3">
          <span className="mb-1.5 block text-xs font-medium text-slate-400">
            Espectro SAR y Socorro (Agua · Aire · Tierra)
          </span>
          <div className="grid grid-cols-3 gap-1.5">
            {SAR_OPTIONS.map((opt) => {
              const active = sarMedium === opt.medium;
              const activeCls =
                opt.medium === 'AGUA'
                  ? 'border-sky-400/80 bg-sky-500/15 text-sky-300'
                  : opt.medium === 'AIRE'
                    ? 'border-emerald-400/80 bg-emerald-500/15 text-emerald-300'
                    : 'border-amber-400/80 bg-amber-500/15 text-amber-300';
              return (
                <button
                  key={opt.medium}
                  type="button"
                  onClick={() => onSarChange(opt.medium, opt.hz)}
                  className={`rounded-lg border px-2 py-1.5 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? activeCls
                      : 'border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-600'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
          <p className="mt-1.5 rounded border border-slate-800/80 bg-[#05080f] px-2.5 py-1.5 font-mono text-[10px] leading-relaxed text-slate-300">
            {sarMedium === 'AGUA'
              ? COUNTRY_PROFILES[country].sarAgua
              : sarMedium === 'AIRE'
                ? COUNTRY_PROFILES[country].sarAire
                : COUNTRY_PROFILES[country].sarTierra}
          </p>
        </div>

        {/* Modo de fuente de datos */}
        <div className="mt-3 flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950/70 px-3 py-2">
          <div>
            <span className="block text-xs font-medium text-slate-200">
              Simulación local sin red
            </span>
            <span className="block text-[11px] text-slate-400">
              Usa datos conceptuales internos en lugar de APIs públicas
            </span>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={conceptualOnly}
            onClick={() => onToggleConceptualOnly(!conceptualOnly)}
            className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border transition-colors ${
              conceptualOnly
                ? 'border-cyan-400 bg-cyan-500/30'
                : 'border-slate-700 bg-slate-800'
            }`}
          >
            <span
              className={`inline-block h-3.5 w-3.5 transform rounded-full bg-slate-100 transition-transform ${
                conceptualOnly ? 'translate-x-4' : 'translate-x-0.5'
              }`}
            />
          </button>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onSyncEnvironmental}
            disabled={isSyncing}
            className="flex items-center justify-center gap-1.5 rounded-lg bg-cyan-400 px-3 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-cyan-300 disabled:opacity-60 whitespace-nowrap"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>{isSyncing ? 'Cargando...' : 'Actualizar En Vivo'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleAutoSync}
            className={`rounded-lg border px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              autoSync
                ? 'border-emerald-400 bg-emerald-500/15 text-emerald-300'
                : 'border-slate-700 bg-slate-950 text-slate-300 hover:border-slate-500'
            }`}
          >
            {autoSync ? 'Auto-Sync: ON (60s)' : 'Auto-Sync: OFF'}
          </button>
        </div>
      </section>

      {/* Inspector de Código y Opcodes Local */}
      <section className="rounded-xl border border-slate-800 bg-[#0F141E] p-4">
        <div className="mb-3 flex items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
          <h2 className="text-sm font-semibold text-slate-100">
            Bucle Positivo y Semilla Hydron 5D
          </h2>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs font-medium text-slate-200 transition-colors hover:border-cyan-500/60 hover:text-cyan-300 whitespace-nowrap shrink-0"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>Subir Archivo</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".html,.htm,.js,.ts,.asm,.txt,.json"
            onChange={handleFileUpload}
            className="hidden"
          />
        </div>

        <div className="mb-2.5 grid grid-cols-3 gap-1.5">
          {(['HTML', 'JS', 'ASM'] as SampleType[]).map((sample) => (
            <button
              key={sample}
              type="button"
              onClick={() => onLoadSample(sample)}
              className="rounded-lg border border-slate-800 bg-slate-950 px-2 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-cyan-500/50 hover:text-cyan-300 whitespace-nowrap"
            >
              Ejemplo {sample}
            </button>
          ))}
        </div>

        <label htmlFor="codeEditor" className="mb-1 block text-xs font-medium text-slate-400">
          Fragmento local para cálculo de semilla e inspección
        </label>
        <textarea
          id="codeEditor"
          value={code}
          onChange={(e) => onCodeChange(e.target.value)}
          spellCheck={false}
          className="telemetry-scroll min-h-[120px] w-full resize-y rounded-lg border border-slate-800 bg-[#05080f] p-2.5 font-mono text-xs leading-relaxed text-slate-200 focus:border-cyan-500 focus:outline-none"
        />

        <button
          type="button"
          onClick={onAnalyzeAndRegister}
          className="mt-2.5 flex w-full items-center justify-center rounded-lg bg-emerald-400 px-4 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-emerald-300 whitespace-nowrap"
        >
          Validar Opcodes y Registrar Semilla 5D
        </button>
      </section>

      {/* Metadatos opcionales del reporte */}
      <section className="rounded-xl border border-slate-800 bg-[#0F141E] p-4">
        <button
          type="button"
          onClick={() => setShowMetadata((v) => !v)}
          className="flex w-full items-center justify-between text-left text-xs font-semibold text-slate-200"
        >
          <span>Metadatos del Boletín Local</span>
          {showMetadata ? (
            <ChevronUp className="h-4 w-4 text-slate-400" />
          ) : (
            <ChevronDown className="h-4 w-4 text-slate-400" />
          )}
        </button>

        {showMetadata && (
          <div className="mt-3 space-y-2.5 border-t border-slate-800 pt-3">
            <div>
              <label htmlFor="metaAuthor" className="mb-1 block text-xs text-slate-400">
                Autor / Operador
              </label>
              <input
                id="metaAuthor"
                type="text"
                placeholder="Nombre del investigador"
                value={metadata.author}
                onChange={(e) =>
                  onMetadataChange({ ...metadata, author: e.target.value })
                }
                className="w-full rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-100 focus:border-cyan-500 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="metaOrg" className="mb-1 block text-xs text-slate-400">
                Organización / Nodo Local
              </label>
              <input
                id="metaOrg"
                type="text"
                placeholder="Laboratorio o grupo educativo"
                value={metadata.organization}
                onChange={(e) =>
                  onMetadataChange({ ...metadata, organization: e.target.value })
                }
                className="w-full rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-100 focus:border-cyan-500 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="metaRef" className="mb-1 block text-xs text-slate-400">
                Referencia / Lote
              </label>
              <input
                id="metaRef"
                type="text"
                placeholder="HYDRON-LAB-01"
                value={metadata.referenceId}
                onChange={(e) =>
                  onMetadataChange({ ...metadata, referenceId: e.target.value })
                }
                className="w-full rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1.5 font-mono text-xs text-slate-100 focus:border-cyan-500 focus:outline-none"
              />
            </div>
          </div>
        )}
      </section>
    </aside>
  );
};
