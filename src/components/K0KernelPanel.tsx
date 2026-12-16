import React, { useState } from 'react';
import { CheckCircle2, Copy, Cpu, RefreshCw, ShieldCheck } from 'lucide-react';
import type {
  DimensionMode,
  HypersphereMode,
  MirrorPulseState,
  SphereDensity,
} from '../types/hydron';

interface K0KernelPanelProps {
  hypersphereMode: HypersphereMode;
  onHypersphereModeChange: (mode: HypersphereMode) => void;
  sphereDensity: SphereDensity;
  onSelectSphereMode: (density: SphereDensity, dim: DimensionMode) => void;
  ownerLabel: string;
  onOwnerLabelChange: (val: string) => void;
  localEndpoint: string;
  onLocalEndpointChange: (val: string) => void;
  mirrorPulse: MirrorPulseState | null;
  onExecuteMirrorPulse: () => void;
  onVerifyHmac: () => Promise<void>;
  isPulsing: boolean;
}

const MODE_OPTIONS: Array<{ id: HypersphereMode; label: string }> = [
  { id: 'ESFERA_960', label: 'Esfera Fibonacci (480 / 960 / 3001)' },
  { id: 'TOROIDE_4D', label: 'Toroide Armónico 4D' },
  { id: 'ESPEJO_ANTIPODA', label: 'Espejo Antípoda Inverso' },
];

const SPHERE_OPTIONS: Array<{ density: SphereDensity; dim: DimensionMode; label: string }> = [
  { density: 480, dim: '3D', label: '3D · 480' },
  { density: 960, dim: '4D', label: '4D · 960' },
  { density: 3001, dim: '5D', label: '5D · 3001' },
];

export const K0KernelPanel: React.FC<K0KernelPanelProps> = ({
  hypersphereMode,
  onHypersphereModeChange,
  sphereDensity,
  onSelectSphereMode,
  ownerLabel,
  onOwnerLabelChange,
  localEndpoint,
  onLocalEndpointChange,
  mirrorPulse,
  onExecuteMirrorPulse,
  onVerifyHmac,
  isPulsing,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopyJson = async () => {
    if (!mirrorPulse?.jsonPreview) return;
    try {
      await navigator.clipboard.writeText(mirrorPulse.jsonPreview);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  return (
    <section className="rounded-xl border border-slate-800 bg-[#0F141E] p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
        <div className="flex items-center gap-2">
          <Cpu className="h-4 w-4 text-violet-400" />
          <h3 className="text-sm font-semibold text-slate-100">
            Módulo Conceptual K0 · Pulso de Espejo
          </h3>
        </div>
        <span className="font-mono text-[11px] font-semibold text-violet-300">
          {mirrorPulse?.syncModeLabel || `ESFERA ${sphereDensity} · LOCAL`}
        </span>
      </div>

      {/* Sphere Vector Density Selector */}
      <div className="mb-3 grid grid-cols-3 gap-1.5">
        {SPHERE_OPTIONS.map((opt) => {
          const active = sphereDensity === opt.density;
          return (
            <button
              key={opt.density}
              type="button"
              onClick={() => onSelectSphereMode(opt.density, opt.dim)}
              className={`rounded-lg border px-2 py-1.5 font-mono text-xs font-semibold transition-colors ${
                active
                  ? 'border-violet-400 bg-violet-500/20 text-violet-200'
                  : 'border-slate-800 bg-[#05080f] text-slate-400 hover:border-slate-600 hover:text-slate-200'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      {/* Metrics Strip */}
      <div className="mb-3 grid grid-cols-3 gap-2">
        <div className="rounded-lg border border-slate-800 bg-[#05080f] p-2.5">
          <div className="text-[10px] font-medium text-slate-400">Vectores Activos</div>
          <div className="mt-0.5 font-mono text-sm font-semibold text-violet-300 tabular-nums">
            {sphereDensity}
          </div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#05080f] p-2.5">
          <div className="text-[10px] font-medium text-slate-400">Pulso Espejo</div>
          <div className="mt-0.5 font-mono text-sm font-semibold text-cyan-300 tabular-nums">
            #{mirrorPulse?.pulseCount ?? 0}
          </div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#05080f] p-2.5">
          <div className="text-[10px] font-medium text-slate-400">Simetría</div>
          <div className="mt-0.5 font-mono text-sm font-semibold text-emerald-400 tabular-nums">
            {mirrorPulse?.mirrorSymmetryPct ?? 100}%
          </div>
        </div>
      </div>

      {/* Inputs & Controls */}
      <div className="space-y-2.5">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <div>
            <label
              htmlFor="k0-owner-input"
              className="mb-1 block text-[11px] font-medium text-slate-400"
            >
              Propietario / Nodo Local
            </label>
            <input
              id="k0-owner-input"
              type="text"
              value={ownerLabel}
              onChange={(e) => onOwnerLabelChange(e.target.value)}
              placeholder="HYDRON-LOCAL-01"
              className="w-full rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1.5 font-mono text-xs text-slate-100 focus:border-violet-500 focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="k0-endpoint-input"
              className="mb-1 block text-[11px] font-medium text-slate-400"
            >
              Endpoint Localhost (Opcional)
            </label>
            <input
              id="k0-endpoint-input"
              type="text"
              value={localEndpoint}
              onChange={(e) => onLocalEndpointChange(e.target.value)}
              placeholder="http://localhost:3001/pulse"
              className="w-full rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1.5 font-mono text-xs text-slate-100 placeholder:text-slate-500 focus:border-violet-500 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="hypersphere-mode-select"
            className="mb-1 block text-[11px] font-medium text-slate-400"
          >
            Topología de Esfera ({sphereDensity} Vectores)
          </label>
          <select
            id="hypersphere-mode-select"
            value={hypersphereMode}
            onChange={(e) => onHypersphereModeChange(e.target.value as HypersphereMode)}
            className="w-full rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-2 text-xs text-slate-100 focus:border-violet-500 focus:outline-none"
          >
            {MODE_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onExecuteMirrorPulse}
            disabled={isPulsing}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-violet-600 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-violet-500 disabled:opacity-50 whitespace-nowrap"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isPulsing ? 'animate-spin' : ''}`} />
            <span>Ejecutar Pulso ({sphereDensity} Vectores)</span>
          </button>
          <button
            type="button"
            onClick={onVerifyHmac}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-violet-400/60 whitespace-nowrap"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
            <span>Verificar HMAC</span>
          </button>
        </div>

        {mirrorPulse && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-800 bg-[#05080f] px-3 py-2 font-mono text-[11px]">
            <span className="text-slate-400">
              HMAC-SHA256 ({mirrorPulse.hmacSha256.slice(0, 16)}):
            </span>
            {mirrorPulse.verified === true ? (
              <span className="inline-flex items-center gap-1 text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Integridad verificada localmente</span>
              </span>
            ) : mirrorPulse.verified === false ? (
              <span className="text-rose-400">Firma no coincide</span>
            ) : (
              <span className="text-slate-300">Pendiente</span>
            )}
          </div>
        )}

        <div>
          <div className="mb-1 flex items-center justify-between">
            <span className="text-[11px] font-medium text-slate-400">
              Consola Conceptual K0 (Trama JSON)
            </span>
            <button
              type="button"
              onClick={handleCopyJson}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-cyan-300 hover:text-cyan-200"
            >
              <Copy className="h-3 w-3" />
              <span>{copied ? 'Copiado' : 'Copiar JSON'}</span>
            </button>
          </div>
          <pre className="telemetry-scroll max-h-52 overflow-auto rounded-lg border border-slate-800 bg-[#04070e] p-2.5 font-mono text-[11px] leading-relaxed text-cyan-300">
            {mirrorPulse?.jsonPreview ||
              '{\n  "estado": "Haz clic en Ejecutar Pulso de Espejo para sincronizar los 960 vectores"\n}'}
          </pre>
        </div>
      </div>
    </section>
  );
};
