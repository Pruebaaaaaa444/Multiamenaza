import React, { useRef } from 'react';
import {
  CheckCircle2,
  Download,
  FileSearch,
  Mail,
  Phone,
  Radio,
  RefreshCw,
  ShieldCheck,
  Trash2,
  Upload,
  UserPlus,
} from 'lucide-react';
import type {
  BinaryHydronState,
  CountryProfile,
  DiscoveredContactRecord,
  NesmonitorConfig,
  NesmonitorIntervalSec,
  NesmonitorSyncState,
  SarMedium,
} from '../types/hydron';

interface NesmonitorRfPanelProps {
  config: NesmonitorConfig;
  onConfigChange: (next: NesmonitorConfig) => void;
  syncState: NesmonitorSyncState | null;
  onSyncNow: (reason?: 'manual' | 'intervalo_30s' | 'evento_critico') => void;
  isSyncingNes: boolean;
  profile: CountryProfile;
  sarMedium: SarMedium;
  sarHz: number;
  resonanceHz: number;
  binary: BinaryHydronState;
  discoveredContacts: DiscoveredContactRecord[];
  scanFeedback: string | null;
  onPickDeviceContacts: () => void;
  onImportLocalContactFile: (file: File) => void;
  onScanInternalBuffers: () => void;
  onClearDiscoveredContacts: () => void;
  onAssignPhoneToSos: (phone: string, target: 'sos' | 'family') => void;
  onDownloadNesmonitorRfJson: () => void;
  onDownloadNesmonitorRfTxt: () => void;
}

const INTERVAL_OPTIONS: NesmonitorIntervalSec[] = [30, 60, 120];

export const NesmonitorRfPanel: React.FC<NesmonitorRfPanelProps> = ({
  config,
  onConfigChange,
  syncState,
  onSyncNow,
  isSyncingNes,
  profile,
  sarMedium,
  sarHz,
  resonanceHz,
  binary,
  discoveredContacts,
  scanFeedback,
  onPickDeviceContacts,
  onImportLocalContactFile,
  onScanInternalBuffers,
  onClearDiscoveredContacts,
  onAssignPhoneToSos,
  onDownloadNesmonitorRfJson,
  onDownloadNesmonitorRfTxt,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const uniqueEmails = Array.from(
    new Set(discoveredContacts.flatMap((c) => c.emails)),
  );
  const uniquePhones = Array.from(
    new Set(discoveredContacts.flatMap((c) => c.phones)),
  );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImportLocalContactFile(file);
    }
    e.target.value = '';
  };

  return (
    <section
      id="nesmonitor-rf-panel"
      className="rounded-xl border border-slate-800 bg-[#0F141E] p-4"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
        <div className="flex items-center gap-2">
          <Radio className="h-4 w-4 text-cyan-400" />
          <div>
            <h2 className="text-sm font-semibold text-slate-100">
              Ecosistema NESMONITOR · Convertidor sin IP Pública, Radiofrecuencias SAR y Contactos con Permiso
            </h2>
            <p className="text-xs text-slate-400">
              Maqueta conceptual compatible con convertidores de comunicación (envíos desde 30s o evento crítico) sincronizados con RF y exportación de usuario
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onSyncNow('manual')}
            disabled={isSyncingNes}
            className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-400 px-3 py-1.5 text-xs font-semibold text-slate-950 transition-colors hover:bg-cyan-300 disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isSyncingNes ? 'animate-spin' : ''}`} />
            <span>Sincronizar NESMONITOR + RF</span>
          </button>
          <button
            type="button"
            onClick={onDownloadNesmonitorRfJson}
            className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/60 bg-emerald-500/15 px-2.5 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25 whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Paquete RF + NESMONITOR (.json)</span>
          </button>
          <button
            type="button"
            onClick={onDownloadNesmonitorRfTxt}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-slate-200 hover:border-cyan-500/60 whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Ficha RF (.txt)</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        {/* Left: NESMONITOR Communication Converter & RF Synchronization */}
        <div className="space-y-3 xl:col-span-6">
          <div className="rounded-lg border border-slate-800 bg-[#05080f] p-3">
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] font-semibold text-cyan-300">
                CONVERTIDOR DE COMUNICACIÓN (SIN IP PÚBLICA)
              </span>
              <span className="font-mono text-[11px] text-emerald-400 tabular-nums">
                {syncState
                  ? `Ciclo #${syncState.syncCount} · ${syncState.triggerReason}`
                  : 'Listo para sincronizar'}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[11px] text-slate-400">
                  ID Convertidor / Nodo NESMONITOR
                </label>
                <input
                  type="text"
                  value={config.deviceId}
                  onChange={(e) =>
                    onConfigChange({ ...config, deviceId: e.target.value })
                  }
                  placeholder="NES-CONV-HYDRON-01"
                  className="w-full rounded border border-slate-800 bg-slate-950 px-2.5 py-1.5 font-mono text-xs text-slate-100 focus:border-cyan-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] text-slate-400">
                  Estación / Equipo Supervisado
                </label>
                <input
                  type="text"
                  value={config.stationLabel}
                  onChange={(e) =>
                    onConfigChange({ ...config, stationLabel: e.target.value })
                  }
                  placeholder="Estación Sísmica & RF Local"
                  className="w-full rounded border border-slate-800 bg-slate-950 px-2.5 py-1.5 font-mono text-xs text-slate-100 focus:border-cyan-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1">
                <span className="mr-1 text-[11px] text-slate-400">Envío saliente:</span>
                {INTERVAL_OPTIONS.map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() =>
                      onConfigChange({ ...config, intervalSec: sec })
                    }
                    className={`rounded border px-2 py-1 font-mono text-[11px] font-semibold transition-colors ${
                      config.intervalSec === sec
                        ? 'border-cyan-400/70 bg-cyan-500/20 text-cyan-200'
                        : 'border-slate-800 bg-slate-950 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {sec}s
                  </button>
                ))}
              </div>

              <label className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] text-slate-300">
                <input
                  type="checkbox"
                  checked={config.criticalEventTrigger}
                  onChange={(e) =>
                    onConfigChange({
                      ...config,
                      criticalEventTrigger: e.target.checked,
                    })
                  }
                  className="h-3.5 w-3.5 accent-amber-400"
                />
                <span>Envío ante evento crítico (M≥5.0 / Licuación≥85%)</span>
              </label>
            </div>

            <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[11px] text-slate-400">
                  Puente Convertidor Local (Opcional localhost)
                </label>
                <input
                  type="text"
                  value={config.localConverterEndpoint}
                  onChange={(e) =>
                    onConfigChange({
                      ...config,
                      localConverterEndpoint: e.target.value,
                    })
                  }
                  placeholder="http://localhost:8085/nesmonitor"
                  className="w-full rounded border border-slate-800 bg-slate-950 px-2.5 py-1.5 font-mono text-xs text-slate-100 focus:border-cyan-500 focus:outline-none"
                />
              </div>

              <div className="flex flex-col justify-end gap-1.5 pb-1">
                <label className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] text-slate-300">
                  <input
                    type="checkbox"
                    checked={config.syncRfOnDownload}
                    onChange={(e) =>
                      onConfigChange({
                        ...config,
                        syncRfOnDownload: e.target.checked,
                      })
                    }
                    className="h-3.5 w-3.5 accent-emerald-400"
                  />
                  <span>Acoplar Radiofrecuencias SAR al descargar</span>
                </label>
                <label className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] text-slate-300">
                  <input
                    type="checkbox"
                    checked={config.noPublicIpMode}
                    onChange={(e) =>
                      onConfigChange({
                        ...config,
                        noPublicIpMode: e.target.checked,
                      })
                    }
                    className="h-3.5 w-3.5 accent-cyan-400"
                  />
                  <span>Modo saliente sin IP pública</span>
                </label>
              </div>
            </div>
          </div>

          {/* Synchronized Radiofrequencies SAR Summary */}
          <div className="rounded-lg border border-slate-800 bg-[#05080f] p-3 font-mono text-[11px] leading-relaxed text-slate-200">
            <div className="mb-1 flex items-center justify-between gap-2">
              <span className="font-semibold text-amber-300">
                RADIOFRECUENCIAS SAR ACOPLADAS ({profile.code})
              </span>
              <span className="text-cyan-300 tabular-nums">
                {sarMedium} · {sarHz} Hz · Portadora {resonanceHz.toFixed(1)} Hz
              </span>
            </div>
            <div className="text-slate-300">
              Canal activo:{' '}
              {sarMedium === 'AGUA'
                ? profile.sarAgua
                : sarMedium === 'AIRE'
                  ? profile.sarAire
                  : profile.sarTierra}
            </div>
            <div className="mt-0.5 text-slate-400">
              Banda corta: {profile.narrow} · Binario 16b: {binary.byteHigh} {binary.byteLow}
            </div>
            {syncState && (
              <pre className="telemetry-scroll mt-2 max-h-[120px] overflow-auto rounded border border-slate-800 bg-[#04070e] p-2 text-[10px] text-cyan-300">
                {syncState.payloadPreview}
              </pre>
            )}
          </div>
        </div>

        {/* Right: Permission-Gated Internal App / Contact & File Discovery */}
        <div className="space-y-3 xl:col-span-6">
          <div className="rounded-lg border border-slate-800 bg-[#05080f] p-3">
            <div className="mb-2 flex items-center justify-between gap-2 border-b border-slate-800 pb-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                <ShieldCheck className="h-4 w-4" />
                <span>Escaneo Interno Autorizado (Correos y Teléfonos)</span>
              </span>
              <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                {uniqueEmails.length} correos · {uniquePhones.length} teléfonos
              </span>
            </div>

            <label className="mb-2.5 flex cursor-pointer items-start gap-2 rounded border border-slate-800 bg-slate-950/70 p-2 text-xs text-slate-200">
              <input
                type="checkbox"
                checked={config.internalScanConsent}
                onChange={(e) =>
                  onConfigChange({
                    ...config,
                    internalScanConsent: e.target.checked,
                  })
                }
                className="mt-0.5 h-4 w-4 accent-emerald-400 shrink-0"
              />
              <span>
                Otorgo permiso explícito local para leer contactos seleccionados del dispositivo, archivos importados (.vcf/.csv/.txt) o registros internos de esta aplicación con fines de respaldo y descarga.
              </span>
            </label>

            <input
              ref={fileInputRef}
              type="file"
              accept=".vcf,.csv,.txt,.json"
              onChange={handleFileChange}
              className="hidden"
            />

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <button
                type="button"
                disabled={!config.internalScanConsent}
                onClick={onPickDeviceContacts}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-cyan-500/60 bg-cyan-500/15 px-2.5 py-2 text-[11px] font-semibold text-cyan-200 transition-colors hover:bg-cyan-500/25 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <UserPlus className="h-3.5 w-3.5 shrink-0" />
                <span>Contactos Dispositivo</span>
              </button>

              <button
                type="button"
                disabled={!config.internalScanConsent}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-[11px] font-semibold text-slate-200 transition-colors hover:border-cyan-500/60 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Upload className="h-3.5 w-3.5 shrink-0" />
                <span>Importar .VCF/.CSV</span>
              </button>

              <button
                type="button"
                disabled={!config.internalScanConsent}
                onClick={onScanInternalBuffers}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-emerald-500/60 bg-emerald-500/15 px-2.5 py-2 text-[11px] font-semibold text-emerald-200 transition-colors hover:bg-emerald-500/25 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <FileSearch className="h-3.5 w-3.5 shrink-0" />
                <span>Escanear App Interna</span>
              </button>
            </div>

            {scanFeedback && (
              <div className="mt-2 flex items-center gap-1.5 font-mono text-[11px] text-cyan-300">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                <span>{scanFeedback}</span>
              </div>
            )}
          </div>

          {/* Discovered Emails & Phones Table */}
          <div className="rounded-lg border border-slate-800 bg-[#05080f] p-3">
            <div className="mb-2 flex items-center justify-between gap-2 border-b border-slate-800 pb-1.5">
              <span className="text-xs font-semibold text-slate-200">
                Correos y Números Adicionales Detectados
              </span>
              {discoveredContacts.length > 0 && (
                <button
                  type="button"
                  onClick={onClearDiscoveredContacts}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400 hover:text-rose-300"
                >
                  <Trash2 className="h-3 w-3" />
                  <span>Limpiar</span>
                </button>
              )}
            </div>

            {discoveredContacts.length === 0 ? (
              <p className="py-5 text-center text-xs text-slate-400">
                Activa el permiso arriba y selecciona contactos, importa un archivo `.vcf`/`.csv` o escanea los registros internos de la app.
              </p>
            ) : (
              <div className="telemetry-scroll max-h-[210px] space-y-2 overflow-y-auto pr-1">
                {discoveredContacts.map((rec) => (
                  <div
                    key={rec.id}
                    className="rounded border border-slate-800/80 bg-slate-950/60 p-2.5 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-slate-100 truncate">
                        {rec.name}
                      </span>
                      <span className="font-mono text-[10px] text-slate-400">
                        {rec.source === 'contact_picker'
                          ? 'Dispositivo'
                          : rec.source === 'local_file'
                            ? 'Archivo Local'
                            : 'App Interna'}
                      </span>
                    </div>

                    {rec.emails.length > 0 && (
                      <div className="mt-1 flex flex-wrap items-center gap-1.5 font-mono text-[11px] text-cyan-300">
                        <Mail className="h-3 w-3 shrink-0" />
                        <span>{rec.emails.join(' · ')}</span>
                      </div>
                    )}

                    {rec.phones.length > 0 && (
                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                        {rec.phones.map((ph) => (
                          <div
                            key={ph}
                            className="inline-flex items-center gap-1 rounded border border-slate-800 bg-[#05080f] px-2 py-0.5 font-mono text-[11px] text-emerald-300 tabular-nums"
                          >
                            <Phone className="h-3 w-3" />
                            <span>{ph}</span>
                            <button
                              type="button"
                              onClick={() => onAssignPhoneToSos(ph, 'sos')}
                              className="ml-1 text-[10px] font-semibold text-amber-300 hover:underline"
                              title="Usar como Teléfono Socorro"
                            >
                              +SOS
                            </button>
                            <button
                              type="button"
                              onClick={() => onAssignPhoneToSos(ph, 'family')}
                              className="text-[10px] font-semibold text-cyan-300 hover:underline"
                              title="Usar como Contacto Familiar"
                            >
                              +Fam
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
