import React, { useEffect, useRef, useState } from 'react';
import Hls from 'hls.js';
import { Play, RefreshCw, Tv } from 'lucide-react';
import { fetchOpenIptvChannels } from '../services/telemetry';
import type { IptvChannel, IptvCountryCode } from '../types/hydron';

interface IptvTunerPanelProps {
  countryCode: IptvCountryCode;
  onCountryChange: (code: IptvCountryCode) => void;
  conceptualOnly: boolean;
}

const IPTV_COUNTRIES: Array<{ code: IptvCountryCode; label: string }> = [
  { code: 'co', label: 'Colombia (co.m3u · Señal Abierta)' },
  { code: 'cl', label: 'Chile (cl.m3u · Señal Abierta)' },
  { code: 'mx', label: 'México (mx.m3u · Señal Abierta)' },
  { code: 'jp', label: 'Japón (jp.m3u · Señal Abierta)' },
  { code: 'us', label: 'Estados Unidos (us.m3u · Señal Abierta)' },
  { code: 'ec', label: 'Ecuador (ec.m3u · Señal Abierta)' },
  { code: 'pe', label: 'Perú (pe.m3u · Señal Abierta)' },
  { code: 'nz', label: 'Nueva Zelanda (nz.m3u · Señal Abierta)' },
];

export const IptvTunerPanel: React.FC<IptvTunerPanelProps> = ({
  countryCode,
  onCountryChange,
  conceptualOnly,
}) => {
  const [channels, setChannels] = useState<IptvChannel[]>([]);
  const [selectedChannel, setSelectedChannel] = useState<IptvChannel | null>(null);
  const [statusMessage, setStatusMessage] = useState('Sincronizando señales abiertas...');
  const [isLoading, setIsLoading] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const hlsRef = useRef<Hls | null>(null);

  const loadChannels = async (code: IptvCountryCode) => {
    setIsLoading(true);
    setStatusMessage(`Consultando señales públicas (${code.toUpperCase()}.m3u)...`);
    const res = await fetchOpenIptvChannels(code, conceptualOnly);
    setChannels(res.channels);
    setIsLoading(false);

    if (res.channels.length > 0) {
      setSelectedChannel(res.channels[0]);
      setStatusMessage(`${res.channels.length} señales abiertas encontradas (${code.toUpperCase()}).`);
    } else {
      setSelectedChannel(null);
      setStatusMessage(res.error || 'Sin canales disponibles.');
    }
  };

  useEffect(() => {
    loadChannels(countryCode);
  }, [countryCode, conceptualOnly]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }

    if (!selectedChannel) {
      video.removeAttribute('src');
      video.load();
      return;
    }

    const url = selectedChannel.url;
    if (Hls.isSupported()) {
      const hls = new Hls({ enableWorker: true });
      hls.loadSource(url);
      hls.attachMedia(video);
      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        setStatusMessage(`Reproduciendo: ${selectedChannel.name}`);
        video.play().catch(() => {
          setStatusMessage(`Canal listo (pulsa Play): ${selectedChannel.name}`);
        });
      });
      hls.on(Hls.Events.ERROR, (_evt, data) => {
        if (data.fatal) {
          setStatusMessage(`Señal bloqueada por CORS o inactiva (${selectedChannel.name}). Prueba otro canal.`);
        }
      });
      hlsRef.current = hls;
    } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = url;
      video.play().catch(() => {
        setStatusMessage(`Canal listo: ${selectedChannel.name}`);
      });
    } else {
      setStatusMessage('El navegador no soporta reproducción HLS directa.');
    }

    return () => {
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
    };
  }, [selectedChannel]);

  return (
    <section className="rounded-xl border border-slate-800 bg-[#0F141E] p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
        <div className="flex items-center gap-2">
          <Tv className="h-4 w-4 text-cyan-400" />
          <div>
            <h2 className="text-sm font-semibold text-slate-100">
              Sintonizador IPTV Abierto (Noticias y Socorro por País)
            </h2>
            <p className="text-xs text-slate-400">
              Listas públicas abiertas (.m3u / HLS) sincronizadas con la cuenca activa
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={countryCode}
            onChange={(e) => onCountryChange(e.target.value as IptvCountryCode)}
            aria-label="País IPTV Abierto"
            className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs font-medium text-slate-100 focus:border-cyan-500 focus:outline-none"
          >
            {IPTV_COUNTRIES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => loadChannels(countryCode)}
            disabled={isLoading}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-cyan-500/60 disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Sintonizar</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <div className="overflow-hidden rounded-lg border border-slate-800 bg-black">
            <video
              ref={videoRef}
              controls
              playsInline
              muted
              className="aspect-video w-full bg-black object-contain"
            />
          </div>
          <div className="mt-2 font-mono text-[11px] text-cyan-300 truncate">
            {statusMessage}
          </div>
        </div>

        <div className="rounded-lg border border-slate-800 bg-[#05080f] p-2.5 lg:col-span-6">
          <div className="mb-1.5 flex items-center justify-between gap-2 border-b border-slate-800 pb-1.5">
            <span className="text-xs font-semibold text-slate-200">
              Canales Abiertos ({countryCode.toUpperCase()})
            </span>
            <span className="font-mono text-[11px] text-slate-400 tabular-nums">
              {channels.length} listados
            </span>
          </div>

          <div className="telemetry-scroll max-h-[195px] divide-y divide-slate-800/80 overflow-y-auto pr-1">
            {channels.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-400">
                {statusMessage}
              </p>
            ) : (
              channels.map((ch, idx) => {
                const isSel = selectedChannel?.id === ch.id;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => setSelectedChannel(ch)}
                    className={`flex w-full items-center justify-between gap-2 px-2.5 py-2 text-left text-xs transition-colors ${
                      isSel ? 'bg-cyan-500/15 text-cyan-200' : 'text-slate-200 hover:bg-slate-900/70'
                    }`}
                  >
                    <span className="truncate">
                      <span className="mr-1.5 font-mono text-slate-400">{idx + 1}.</span>
                      {ch.name}
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] text-cyan-300 shrink-0">
                      <Play className="h-3 w-3" />
                      <span>Ver</span>
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
