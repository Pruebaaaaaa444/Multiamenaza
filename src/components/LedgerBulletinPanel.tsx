import React, { useState } from 'react';
import { Check, Copy, Download, Trash2 } from 'lucide-react';
import { downloadTextFile } from '../services/telemetry';
import type { LedgerEntry } from '../types/hydron';

interface LedgerBulletinPanelProps {
  bulletinText: string;
  ledger: LedgerEntry[];
  onClearLedger: () => void;
}

export const LedgerBulletinPanel: React.FC<LedgerBulletinPanelProps> = ({
  bulletinText,
  ledger,
  onClearLedger,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopyBulletin = async () => {
    try {
      await navigator.clipboard.writeText(bulletinText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard fallback ignored cleanly
    }
  };

  return (
    <div className="space-y-4">
      {/* Boletín Estructurado */}
      <section className="rounded-xl border border-slate-800 bg-[#0F141E] p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
          <div>
            <h2 className="text-sm font-semibold text-slate-100">
              Boletín Estructurado de Coordinación (CAP / SAR Conceptual)
            </h2>
            <p className="text-xs text-slate-400">
              Formato de intercambio educativo con semilla Hydron, estado binario y parámetros geológicos actuales.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyBulletin}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-cyan-500/60 whitespace-nowrap shrink-0"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? 'Copiado' : 'Copiar Boletín'}</span>
            </button>
            <button
              type="button"
              onClick={() => downloadTextFile('boletin_hydron_5d.txt', bulletinText)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-cyan-500/60 whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Descargar (.txt)</span>
            </button>
          </div>
        </div>

        <pre className="telemetry-scroll max-h-72 overflow-auto rounded-lg border border-slate-800 bg-[#05080f] p-3.5 font-mono text-xs leading-relaxed text-slate-200 whitespace-pre-wrap">
          {bulletinText}
        </pre>
      </section>

      {/* Bitácora Local */}
      <section className="rounded-xl border border-slate-800 bg-[#0F141E] p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
          <div>
            <h2 className="text-sm font-semibold text-slate-100">
              Bitácora Local de Semillas Hydron 5D
            </h2>
            <p className="text-xs text-slate-400">
              Registros guardados únicamente en el almacenamiento local de tu navegador ({ledger.length} entradas).
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                downloadTextFile(
                  'semillas_hydron_registro.json',
                  JSON.stringify(ledger, null, 2),
                  'application/json',
                )
              }
              disabled={ledger.length === 0}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-cyan-500/60 disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Exportar JSON</span>
            </button>
            <button
              type="button"
              onClick={onClearLedger}
              disabled={ledger.length === 0}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-rose-300 transition-colors hover:border-rose-500/60 disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Limpiar</span>
            </button>
          </div>
        </div>

        <div className="telemetry-scroll overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="px-3 py-2 font-medium">Fecha y Hora</th>
                <th className="px-3 py-2 font-medium">País y Banda</th>
                <th className="px-3 py-2 font-medium">Semilla Hydron</th>
                <th className="px-3 py-2 font-medium">Estado Binario</th>
                <th className="px-3 py-2 font-medium">Vector [X, Y, Z, Φ]</th>
                <th className="px-3 py-2 font-medium">Ladera</th>
                <th className="px-3 py-2 font-medium text-right">Opcodes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 font-mono tabular-nums">
              {ledger.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-3 py-6 text-center font-sans text-xs text-slate-400">
                    Sin registros en la bitácora local. Pulsa «Analizar Espectro y Registrar Semilla» para añadir una entrada.
                  </td>
                </tr>
              ) : (
                ledger.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-900/50">
                    <td className="px-3 py-2 text-slate-300 whitespace-nowrap">{row.time}</td>
                    <td className="px-3 py-2 text-slate-200 whitespace-nowrap">{row.countryBand}</td>
                    <td className="px-3 py-2 text-cyan-300 whitespace-nowrap">{row.seed}</td>
                    <td className="px-3 py-2 text-slate-300 whitespace-nowrap">{row.binaryBits}</td>
                    <td className="px-3 py-2 text-slate-300 whitespace-nowrap">{row.vec}</td>
                    <td
                      className={`px-3 py-2 whitespace-nowrap ${
                        row.slope === 'ALTO'
                          ? 'text-rose-400'
                          : row.slope === 'MODERADO'
                            ? 'text-amber-400'
                            : 'text-emerald-400'
                      }`}
                    >
                      {row.slope}
                    </td>
                    <td className="px-3 py-2 text-right text-slate-200 whitespace-nowrap">
                      {row.opcodes} instr.
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
