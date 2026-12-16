import React, { useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import { downloadTextFile } from '../services/telemetry';
import type { AuditFinding, BinaryHydronState } from '../types/hydron';

interface LogicInspectorPanelProps {
  validOpcodes: string[];
  findings: AuditFinding[];
  patchedCode: string;
  seed5D: string;
  binary: BinaryHydronState;
}

export const LogicInspectorPanel: React.FC<LogicInspectorPanelProps> = ({
  validOpcodes,
  findings,
  patchedCode,
  seed5D,
  binary,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(patchedCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard fallback ignored cleanly
    }
  };

  return (
    <div className="space-y-4">
      <section className="rounded-xl border border-slate-800 bg-[#0F141E] p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
          <div>
            <h2 className="text-sm font-semibold text-slate-100">
              Bucle Positivo: Preservación de Lenguaje de Máquina y Filtro Local
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Analiza únicamente el texto pegado en el editor local. Preserva instrucciones legítimas de bajo nivel (MOV, XOR, ADD, NOP, RET, 0xC018, Uint16Array) y aísla patrones inseguros.
            </p>
          </div>
          <div className="font-mono text-xs text-cyan-400 tabular-nums">
            {seed5D} · {binary.byteHigh} {binary.byteLow}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {/* Opcodes & Findings */}
          <div className="space-y-4">
            <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3.5">
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-200">
                  Instrucciones y Estructuras Preservadas
                </span>
                <span className="font-mono text-emerald-400 tabular-nums">
                  {validOpcodes.length} detectadas
                </span>
              </div>
              {validOpcodes.length === 0 ? (
                <p className="text-xs text-slate-400">
                  No se detectaron mnemónicos de máquina o arreglos binarios en este fragmento.
                </p>
              ) : (
                <div className="flex flex-wrap gap-x-3 gap-y-1 font-mono text-xs text-emerald-300">
                  {validOpcodes.map((op, i) => (
                    <span key={`${op}-${i}`}>{op}</span>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3.5">
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-200">
                  Patrones Inseguros Aislados
                </span>
                <span
                  className={`font-mono tabular-nums ${
                    findings.length > 0 ? 'text-amber-400' : 'text-emerald-400'
                  }`}
                >
                  {findings.length} hallazgos
                </span>
              </div>

              {findings.length === 0 ? (
                <p className="text-xs text-emerald-400">
                  ● Sin patrones destructivos detectados. El fragmento opera en bucle positivo limpio.
                </p>
              ) : (
                <div className="divide-y divide-slate-800">
                  {findings.map((f, idx) => (
                    <div key={`${f.id}-${idx}`} className="py-2.5 first:pt-0 last:pb-0">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-slate-100">{f.title}</span>
                        <span className="font-mono text-[11px] text-rose-400 shrink-0">
                          {f.id} · Línea {f.line}
                        </span>
                      </div>
                      <div className="mt-1 font-mono text-[11px] text-amber-300">
                        Coincidencia: {f.match}
                      </div>
                      <p className="mt-1 text-xs text-slate-400">Remediación: {f.fix}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Sanitized Output */}
          <div className="flex flex-col rounded-lg border border-slate-800 bg-slate-950/60 p-3.5">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-200">
                Salida Sanitizada Local (5D Safe)
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs font-medium text-slate-200 transition-colors hover:border-cyan-500/60 whitespace-nowrap shrink-0"
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copied ? 'Copiado' : 'Copiar'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => downloadTextFile('codigo_parcheado_hydron.txt', patchedCode)}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs font-medium text-slate-200 transition-colors hover:border-cyan-500/60 whitespace-nowrap shrink-0"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Descargar</span>
                </button>
              </div>
            </div>

            <pre className="telemetry-scroll flex-1 overflow-auto rounded-lg border border-slate-800 bg-[#05080f] p-3 font-mono text-xs leading-relaxed text-slate-200 whitespace-pre-wrap">
              {patchedCode || 'Sin contenido en el editor local.'}
            </pre>
          </div>
        </div>
      </section>
    </div>
  );
};
