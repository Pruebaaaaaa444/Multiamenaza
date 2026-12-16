import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import type { BinaryHydronState, SarMedium, Vector5D } from '../types/hydron';

interface QuantumPrismCanvasProps {
  vector: Vector5D;
  binary: BinaryHydronState;
  sarMedium: SarMedium;
  sarHz: number;
  resonanceHz: number;
  onResonanceChange: (hz: number) => void;
  seed5D: string;
}

const KET_STATES = [
  { ket: '|000⟩', hz: 261.63, note: 'Do4', vec: '[-1.00, -1.00, -1.00]' },
  { ket: '|001⟩', hz: 349.23, note: 'Fa4', vec: '[-0.58, -0.58, 0.58]' },
  { ket: '|010⟩', hz: 293.66, note: 'Re4', vec: '[-0.58, 0.58, -0.58]' },
  { ket: '|011⟩', hz: 329.63, note: 'Mi4', vec: '[-0.58, 0.58, 0.58]' },
  { ket: '|100⟩', hz: 392.0, note: 'Sol4', vec: '[0.58, -0.58, -0.58]' },
  { ket: '|101⟩', hz: 440.0, note: 'La4', vec: '[0.58, -0.58, 0.58]' },
  { ket: '|110⟩', hz: 493.88, note: 'Si4', vec: '[0.58, 0.58, -0.58]' },
  { ket: '|111⟩', hz: 523.25, note: 'Do5', vec: '[1.00, 1.00, 1.00]' },
];

export const QuantumPrismCanvas: React.FC<QuantumPrismCanvasProps> = ({
  vector,
  binary,
  sarMedium,
  sarHz,
  resonanceHz,
  onResonanceChange,
  seed5D,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [phaseOffset, setPhaseOffset] = useState(0);
  const [activeKet, setActiveKet] = useState(KET_STATES[1]);
  const [probe, setProbe] = useState<{ x: number; y: number } | null>(null);
  const animAngleRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;

    const renderFrame = () => {
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      const width = Math.max(320, Math.round(rect.width));
      const height = 260;

      if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
        canvas.width = width * dpr;
        canvas.height = height * dpr;
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      // Deep observatory backdrop
      ctx.fillStyle = '#05080f';
      ctx.fillRect(0, 0, width, height);

      // Coordinate grid
      ctx.strokeStyle = 'rgba(30, 41, 59, 0.75)';
      ctx.lineWidth = 1;
      const step = 28;
      for (let gx = step; gx < width; gx += step) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, height);
        ctx.stroke();
      }
      for (let gy = step; gy < height; gy += step) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(width, gy);
        ctx.stroke();
      }

      const cx = width / 2;
      const cy = height / 2 - 10;

      // Crosshair axes
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.16)';
      ctx.beginPath();
      ctx.moveTo(cx, 12);
      ctx.lineTo(cx, height - 34);
      ctx.moveTo(16, cy);
      ctx.lineTo(width - 16, cy);
      ctx.stroke();

      const mediumColor =
        sarMedium === 'TIERRA'
          ? '#10b981'
          : sarMedium === 'AGUA'
            ? '#38bdf8'
            : '#f59e0b';

      // Harmonic wave circles driven by 440 Hz ±4 Hz resonance
      const harmonicSpread = Math.abs(resonanceHz - 440);
      const ringCount = 3;
      for (let r = 0; r < ringCount; r++) {
        const radius =
          44 +
          r * 24 +
          Math.sin(animAngleRef.current * 1.4 + r * 0.9) * (2 + harmonicSpread * 0.8);
        ctx.strokeStyle =
          r === 0 ? 'rgba(56, 189, 248, 0.25)' : 'rgba(129, 140, 248, 0.16)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(cx, cy, Math.max(12, radius), 0, Math.PI * 2);
        ctx.stroke();
      }

      // 5D Vector Prism
      const baseRad =
        ((vector.phi + phaseOffset) * Math.PI) / 180 + animAngleRef.current;
      const vx = Number(vector.x) || 0;
      const vy = Number(vector.y) || 0;
      const vz = Number(vector.z) || 0;

      const r1 = 54 + vx * 2.6;
      const r2 = 34 + vy * 2.0;
      const apexOffset = 58 + vz * 1.8;

      const basePts = [0, 2.0944, 4.1888].map((offset) => ({
        x: cx + Math.cos(baseRad + offset) * r1,
        y: cy + Math.sin(baseRad + offset) * r2,
      }));
      const apexTop = { x: cx + Math.sin(baseRad * 0.5) * 10, y: cy - apexOffset };
      const apexBottom = {
        x: cx - Math.sin(baseRad * 0.5) * 10,
        y: cy + apexOffset * 0.72,
      };

      // Prism base triangle
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(basePts[0].x, basePts[0].y);
      ctx.lineTo(basePts[1].x, basePts[1].y);
      ctx.lineTo(basePts[2].x, basePts[2].y);
      ctx.closePath();
      ctx.fillStyle = 'rgba(56, 189, 248, 0.08)';
      ctx.fill();
      ctx.stroke();

      // Upper and lower pyramid edges
      basePts.forEach((p, idx) => {
        ctx.strokeStyle = idx === 0 ? mediumColor : '#818cf8';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(apexTop.x, apexTop.y);
        ctx.lineTo(p.x, p.y);
        ctx.lineTo(apexBottom.x, apexBottom.y);
        ctx.stroke();

        // Vertex node
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2.8, 0, Math.PI * 2);
        ctx.fill();
      });

      // Apex nodes
      [apexTop, apexBottom].forEach((node) => {
        ctx.fillStyle = mediumColor;
        ctx.beginPath();
        ctx.arc(node.x, node.y, 3.2, 0, Math.PI * 2);
        ctx.fill();
      });

      // Top-left coordinate HUD
      ctx.fillStyle = '#94a3b8';
      ctx.font = '11px "IBM Plex Mono", monospace';
      ctx.fillText(
        `VECTOR [${vector.x}, ${vector.y}, ${vector.z}] · Φ ${(
          (vector.phi + phaseOffset) %
          360
        ).toFixed(0)}°`,
        12,
        20,
      );
      ctx.fillStyle = mediumColor;
      ctx.fillText(
        `${sarMedium} · ${sarHz.toLocaleString('es-ES')} Hz · Portadora ${resonanceHz.toFixed(1)} Hz · ${activeKet.ket}`,
        12,
        36,
      );

      // Binary 16-bit HYDRON strip along bottom
      const bitBoxW = 12;
      const bitGap = 3;
      const totalBitW = 16 * (bitBoxW + bitGap) - bitGap;
      const bitStartX = Math.max(12, cx - totalBitW / 2);
      const bitY = height - 24;

      ctx.fillStyle = '#64748b';
      ctx.font = '10px "IBM Plex Mono", monospace';
      if (bitStartX > 92) {
        ctx.fillText('BINARIO 16B', 12, bitY + 10);
      }

      for (let i = 0; i < 16; i++) {
        const isOne = binary.bits16[i] === '1';
        const bx = bitStartX + i * (bitBoxW + bitGap);
        ctx.fillStyle = isOne ? 'rgba(56, 189, 248, 0.25)' : 'rgba(15, 23, 42, 0.9)';
        ctx.strokeStyle = isOne ? '#38bdf8' : '#1e293b';
        ctx.lineWidth = 1;
        ctx.fillRect(bx, bitY, bitBoxW, 13);
        ctx.strokeRect(bx, bitY, bitBoxW, 13);
        ctx.fillStyle = isOne ? '#e0f2fe' : '#64748b';
        ctx.font = '10px "IBM Plex Mono", monospace';
        ctx.fillText(binary.bits16[i], bx + 3, bitY + 10);
      }

      ctx.restore();

      if (isPlaying && !prefersReducedMotion) {
        animAngleRef.current += 0.008;
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    renderFrame();
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [vector, binary, sarMedium, sarHz, resonanceHz, isPlaying, phaseOffset, activeKet]);

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setProbe({
      x: Math.round(e.clientX - rect.left - rect.width / 2),
      y: Math.round(-(e.clientY - rect.top - rect.height / 2)),
    });
  };

  return (
    <section className="rounded-xl border border-slate-800 bg-[#0F141E] p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
        <div>
          <h2 className="text-sm font-semibold text-slate-100">
            Prisma Vectorial 5D y Sintonizador Simbólico
          </h2>
          <p className="text-xs text-slate-400">
            Semilla{' '}
            <span className="font-mono text-cyan-400">{seed5D}</span> · Ruta{' '}
            <span className="font-mono text-emerald-400">
              {activeKet.note} ({activeKet.hz.toFixed(2)} Hz) {activeKet.vec}
            </span>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsPlaying((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-cyan-500/60 hover:text-cyan-300 whitespace-nowrap shrink-0"
          >
            {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            <span>{isPlaying ? 'Pausar' : 'Reanudar'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setPhaseOffset(0);
              setActiveKet(KET_STATES[1]);
              onResonanceChange(440);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-slate-500 whitespace-nowrap shrink-0"
            title="Restablecer fase y resonancia a 440 Hz"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reiniciar</span>
          </button>
        </div>
      </div>

      <div className="relative">
        <canvas
          ref={canvasRef}
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setProbe(null)}
          className="block h-[260px] w-full cursor-crosshair rounded-lg border border-slate-800"
        />
        {probe && (
          <div className="pointer-events-none absolute right-2.5 top-2.5 rounded border border-slate-700 bg-slate-950/90 px-2 py-1 font-mono text-[11px] text-slate-300 tabular-nums">
            Sonda Δx:{probe.x} Δy:{probe.y}
          </div>
        )}
      </div>

      {/* 3-Bit Conceptual State Ket Selector */}
      <div className="mt-3 grid grid-cols-4 gap-1.5 sm:grid-cols-8">
        {KET_STATES.map((item, idx) => {
          const isAct = activeKet.ket === item.ket;
          return (
            <button
              key={item.ket}
              type="button"
              onClick={() => {
                setActiveKet(item);
                setPhaseOffset((idx * 45) % 360);
              }}
              className={`rounded-md border px-2 py-1.5 font-mono text-xs font-semibold transition-colors ${
                isAct
                  ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                  : 'border-slate-800 bg-slate-950 text-slate-400 hover:border-slate-600 hover:text-slate-200'
              }`}
            >
              {item.ket}
            </button>
          );
        })}
      </div>

      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-lg border border-slate-800/90 bg-slate-950/60 px-3 py-2">
          <div className="mb-1 flex items-center justify-between text-xs">
            <label htmlFor="phaseSlider" className="font-medium text-slate-300">
              Desfase Angular (Φ)
            </label>
            <span className="font-mono text-cyan-400 tabular-nums">{phaseOffset}°</span>
          </div>
          <input
            id="phaseSlider"
            type="range"
            min={0}
            max={359}
            step={1}
            value={phaseOffset}
            onChange={(e) => setPhaseOffset(Number(e.target.value))}
            className="h-1.5 w-full cursor-pointer accent-cyan-400"
          />
        </div>

        <div className="rounded-lg border border-slate-800/90 bg-slate-950/60 px-3 py-2">
          <div className="mb-1 flex items-center justify-between text-xs">
            <label htmlFor="resonanceSlider" className="font-medium text-slate-300">
              Frecuencia Portadora (440 Hz ±4 Hz)
            </label>
            <span className="font-mono text-emerald-400 tabular-nums">
              {resonanceHz.toFixed(1)} Hz
            </span>
          </div>
          <input
            id="resonanceSlider"
            type="range"
            min={436}
            max={444}
            step={0.5}
            value={resonanceHz}
            onChange={(e) => onResonanceChange(Number(e.target.value))}
            className="h-1.5 w-full cursor-pointer accent-emerald-400"
          />
        </div>
      </div>
    </section>
  );
};
