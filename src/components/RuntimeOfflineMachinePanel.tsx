import React from 'react';
import { Cpu, Download, HardDrive, Radio, Wifi, WifiOff } from 'lucide-react';
import { PWAInstallButton } from './PWAInstallButton';
import type { MachineCoupledFrame, TransportMode } from '../types/hydron';

interface RuntimeOfflineMachinePanelProps {
  transportMode: TransportMode;
  onSelectTransportMode: (mode: TransportMode) => void;
  onCycleTransportMode: () => void;
  isOnline: boolean;
  swReady: boolean;
  machineFrame: MachineCoupledFrame;
  onCoupleMachineLanguage: () => void;
  onSaveOfflineSnapshot: () => void;
  onDownloadMachineBundle: () => void;
  offlineSnapshotSavedAt: string | null;
}

export const RuntimeOfflineMachinePanel: React.FC<RuntimeOfflineMachinePanelProps> = ({
  transportMode,
  onSelectTransportMode,
  onCycleTransportMode,
  isOnline,
  swReady,
  machineFrame,
  onCoupleMachineLanguage,
  onSaveOfflineSnapshot,
  onDownloadMachineBundle,
  offlineSnapshotSavedAt,
}) => {
  return (
    <section className="no-print rounded-xl border border-slate-800 bg-[#0F141E] p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-2.5">
        <div className="flex items-center gap-2">
          <Cpu className="h-4 w-4 text-cyan-400" />
          <div>
            <h2 className="text-sm font-semibold text-slate-100">
              Instalación Local Multi-OS, Modo Offline / Wi-Fi / Banda Corta y Lenguaje de Máquina
            </h2>
            <p className="text-xs text-slate-400">
              Instala la aplicación en Windows, macOS, Linux, Android o iOS; acopla el marco binario/ASM y alterna operación Offline, Banda Corta SAR o Wi-Fi
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <PWAInstallButton label="Instalar App Local (Todos los OS)" />

          <button
            type="button"
            onClick={onCycleTransportMode}
            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/60 bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-200 transition-colors hover:bg-amber-500/25 whitespace-nowrap shrink-0"
          >
            {transportMode === 'OFFLINE_LOCAL' ? (
              <WifiOff className="h-3.5 w-3.5" />
            ) : transportMode === 'SHORT_BAND_SAR' ? (
              <Radio className="h-3.5 w-3.5" />
            ) : (
              <Wifi className="h-3.5 w-3.5" />
            )}
            <span>
              Modo:{' '}
              {transportMode === 'OFFLINE_LOCAL'
                ? 'Offline Total'
                : transportMode === 'SHORT_BAND_SAR'
                  ? 'Banda Corta SAR'
                  : 'Red Wi-Fi'}
            </span>
          </button>

          <button
            type="button"
            onClick={onSaveOfflineSnapshot}
            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/60 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-200 transition-colors hover:bg-emerald-500/25 whitespace-nowrap shrink-0"
          >
            <HardDrive className="h-3.5 w-3.5" />
            <span>Guardar Caché Offline</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        {/* Left: Operational Network Modes & Offline Service Worker State */}
        <div className="space-y-3 xl:col-span-5">
          <div className="rounded-lg border border-slate-800 bg-[#05080f] p-3">
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] font-semibold text-cyan-300">
                SELECTOR DE CONECTIVIDAD Y TRANSPORTE
              </span>
              <span className="font-mono text-[11px] text-slate-400">
                Red: {isOnline ? 'En línea' : 'Sin señal'} · SW: {swReady ? 'Activo' : 'Local'}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <button
                type="button"
                onClick={() => onSelectTransportMode('OFFLINE_LOCAL')}
                className={`flex flex-col items-start rounded-lg border p-2.5 text-left transition-colors ${
                  transportMode === 'OFFLINE_LOCAL'
                    ? 'border-rose-400 bg-rose-500/15 text-rose-100'
                    : 'border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-600'
                }`}
              >
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold">
                  <WifiOff className="h-3.5 w-3.5 text-rose-400" />
                  <span>Offline Total</span>
                </span>
                <span className="mt-1 text-[11px] text-slate-400">
                  Caché local PWA, GPS y láminas sin red.
                </span>
              </button>

              <button
                type="button"
                onClick={() => onSelectTransportMode('SHORT_BAND_SAR')}
                className={`flex flex-col items-start rounded-lg border p-2.5 text-left transition-colors ${
                  transportMode === 'SHORT_BAND_SAR'
                    ? 'border-amber-400 bg-amber-500/15 text-amber-100'
                    : 'border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-600'
                }`}
              >
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold">
                  <Radio className="h-3.5 w-3.5 text-amber-400" />
                  <span>Banda Corta SAR</span>
                </span>
                <span className="mt-1 text-[11px] text-slate-400">
                  406 MHz / VHF 156.8 MHz / paquetes mínimos.
                </span>
              </button>

              <button
                type="button"
                onClick={() => onSelectTransportMode('WIFI_FULL')}
                className={`flex flex-col items-start rounded-lg border p-2.5 text-left transition-colors ${
                  transportMode === 'WIFI_FULL'
                    ? 'border-emerald-400 bg-emerald-500/15 text-emerald-100'
                    : 'border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-600'
                }`}
              >
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold">
                  <Wifi className="h-3.5 w-3.5 text-emerald-400" />
                  <span>Red Wi-Fi</span>
                </span>
                <span className="mt-1 text-[11px] text-slate-400">
                  CelesTrak, USGS, EONET, Open-Meteo e IPTV.
                </span>
              </button>
            </div>

            <div className="mt-2.5 rounded border border-slate-800 bg-slate-950/70 px-2.5 py-2 font-mono text-[11px] text-slate-300">
              <div>
                Snapshot Offline:{' '}
                <span className="text-emerald-300">
                  {offlineSnapshotSavedAt
                    ? `Guardado (${offlineSnapshotSavedAt.slice(11, 19)}Z)`
                    : 'Pendiente de guardar'}
                </span>
              </div>
              <div className="mt-0.5 text-slate-400">
                Compatible Windows / macOS / Linux / Android / iOS (PWA Standalone + Service Worker).
              </div>
            </div>
          </div>
        </div>

        {/* Right: Coupled Machine Language (ASM + HEX Bytecode + Binary 16-bit) */}
        <div className="space-y-3 xl:col-span-7">
          <div className="rounded-lg border border-slate-800 bg-[#05080f] p-3">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[11px] font-semibold text-emerald-400">
                ACOPLAMIENTO EN LENGUAJE DE MÁQUINA (ASM · HEX · BINARIO 16b)
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={onCoupleMachineLanguage}
                  className="inline-flex items-center gap-1 rounded bg-emerald-400 px-2.5 py-1 text-[11px] font-semibold text-slate-950 hover:bg-emerald-300 whitespace-nowrap shrink-0"
                >
                  <Cpu className="h-3 w-3" />
                  <span>Acoplar Lenguaje de Máquina</span>
                </button>
                <button
                  type="button"
                  onClick={onDownloadMachineBundle}
                  className="inline-flex items-center gap-1 rounded border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:border-cyan-500/60 whitespace-nowrap shrink-0"
                >
                  <Download className="h-3 w-3" />
                  <span>Exportar Núcleo Máquina (.json)</span>
                </button>
              </div>
            </div>

            <div className="mb-2 flex flex-wrap items-center gap-3 font-mono text-[11px] text-slate-300 tabular-nums">
              <span>
                Flag: <strong className="text-cyan-300">{machineFrame.transportFlagHex}</strong>
              </span>
              <span>
                SAR: <strong className="text-amber-300">{machineFrame.sarHzHex}</strong>
              </span>
              <span>
                Bin16: <strong className="text-emerald-300">{machineFrame.binary16}</strong>
              </span>
              <span>
                Checksum: <strong className="text-violet-300">{machineFrame.checksumHex}</strong>
              </span>
            </div>

            <div className="mb-2 rounded border border-slate-800 bg-[#04070e] px-2.5 py-1.5 font-mono text-[11px] text-amber-300 break-all">
              BYTECODE HEX: {machineFrame.hexBytes}
            </div>

            <pre className="telemetry-scroll max-h-[126px] overflow-auto rounded border border-slate-800 bg-[#04070e] p-2.5 font-mono text-[11px] leading-relaxed text-cyan-300">
              {machineFrame.asmCode}
            </pre>
          </div>
        </div>
      </div>
    </section>
  );
};
