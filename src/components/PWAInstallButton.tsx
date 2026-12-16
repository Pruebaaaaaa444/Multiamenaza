import React, { useState } from 'react';
import { Download, Laptop, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
  label?: string;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  compact = false,
  label = 'Instalar App Local',
}) => {
  const { isInstallable, isInstalled, isIOS, osFamily, install } = usePWAInstall();
  const [showOsGuide, setShowOsGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (accepted) return;
    }
    setShowOsGuide(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={`inline-flex items-center gap-1.5 rounded-lg border border-cyan-400/70 bg-cyan-500/15 font-semibold text-cyan-200 transition-colors hover:bg-cyan-500/25 whitespace-nowrap shrink-0 ${
          compact ? 'px-2.5 py-1 text-[11px]' : 'px-3 py-1.5 text-xs'
        }`}
      >
        <Download className="h-3.5 w-3.5" />
        <span>{label}</span>
      </button>

      {showOsGuide && (
        <div className="fixed inset-0 z-[2000] flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-lg rounded-xl border border-slate-700 bg-[#0F141E] p-5 text-slate-100 shadow-2xl">
            <div className="mb-3 flex items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
              <div className="flex items-center gap-2">
                {isIOS ? (
                  <Smartphone className="h-4 w-4 text-cyan-400" />
                ) : (
                  <Laptop className="h-4 w-4 text-cyan-400" />
                )}
                <h3 className="text-sm font-bold text-slate-100">
                  Instalación Local Offline — Todos los Sistemas Operativos ({osFamily})
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowOsGuide(false)}
                aria-label="Cerrar guía de instalación"
                className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-2.5 text-xs leading-relaxed text-slate-300">
              {isInstallable && (
                <div className="rounded-lg border border-emerald-500/50 bg-emerald-500/10 p-3">
                  <div className="font-semibold text-emerald-300">
                    Instalación Directa Lista en este Dispositivo
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      const ok = await install();
                      if (ok) setShowOsGuide(false);
                    }}
                    className="mt-2 rounded-md bg-emerald-400 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-emerald-300"
                  >
                    Ejecutar Instalador PWA Ahora
                  </button>
                </div>
              )}

              <div className="rounded-lg border border-slate-800 bg-[#05080f] p-3">
                <div className="font-semibold text-cyan-300">
                  Windows / macOS / Linux (Chrome, Edge, Brave)
                </div>
                <p className="mt-1 text-slate-300">
                  En la barra de direcciones pulsa el ícono <strong>Instalar Observatorio Hydron 5D</strong> o ve a <strong>Menú (⋮) → Guardar y compartir → Instalar página como aplicación</strong>. Se creará acceso directo nativo y caché offline Service Worker.
                </p>
              </div>

              <div className="rounded-lg border border-slate-800 bg-[#05080f] p-3">
                <div className="font-semibold text-amber-300">iOS / iPadOS (Safari)</div>
                <p className="mt-1 text-slate-300">
                  1. Toca el botón <strong>Compartir</strong> en la barra inferior/superior de Safari.{' '}
                  2. Desplázate y elige <strong>Añadir a pantalla de inicio</strong> para ejecutar en modo independiente offline.
                </p>
              </div>

              <div className="rounded-lg border border-slate-800 bg-[#05080f] p-3">
                <div className="font-semibold text-emerald-300">Android (Chrome / Samsung / Edge)</div>
                <p className="mt-1 text-slate-300">
                  Toca <strong>Menú (⋮) → Instalar aplicación</strong> o <strong>Añadir a pantalla de inicio</strong>. El módulo offline y los mapas en caché quedan almacenados localmente.
                </p>
              </div>
            </div>

            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={() => setShowOsGuide(false)}
                className="rounded-lg border border-slate-700 bg-slate-900 px-4 py-1.5 text-xs font-semibold text-slate-200 hover:border-cyan-500/60"
              >
                Entendido
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
