// K0 Sovereign — acople en modo sigilo con el Observatorio Hydron 5D.
// Toma los vectores que el dashboard ya genera (480 / 960 / 3001) y sostiene un
// bucle positivo local por vector, capa sobre capa, sin tocar la UI.
// El estado queda expuesto en window.__K0_SOVEREIGN__ para inspección local.

import { useEffect, useRef } from 'react';
import { K0PositiveLoopKernel } from '../kernel/kernel';
import { emitK0 } from '../kernel/telemetry';
import type { K0Snapshot } from '../kernel/types';
import type { MirrorPulseState } from '../types/hydron';

const TICK_MS = 2400;
const TELEMETRY_EVERY_CYCLES = 5;

export interface K0StealthHandle {
  snapshot: K0Snapshot;
  artifact: () => string;
}

declare global {
  interface Window {
    __K0_SOVEREIGN__?: K0StealthHandle;
  }
}

export function useK0StealthLoop(mirrorPulse: MirrorPulseState | null): void {
  const kernelRef = useRef<K0PositiveLoopKernel | null>(null);

  useEffect(() => {
    if (!mirrorPulse || mirrorPulse.vectors.length === 0) return;
    if (!kernelRef.current) {
      kernelRef.current = new K0PositiveLoopKernel(mirrorPulse.hmacSha256 || mirrorPulse.seed5D);
    }
    kernelRef.current.ingest(
      mirrorPulse.vectors.map(({ id, x, y, z, w5 }) => ({ id, x, y, z, w5 })),
    );
  }, [mirrorPulse]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      const kernel = kernelRef.current;
      if (!kernel) return;

      const snapshot = kernel.tick();
      window.__K0_SOVEREIGN__ = { snapshot, artifact: () => kernel.artifact() };

      if (snapshot.cycles % TELEMETRY_EVERY_CYCLES === 0) {
        emitK0(
          'DEBUG',
          'K0.LOOP',
          `ciclo #${snapshot.cycles} · ${snapshot.vectors} vectores · ${snapshot.layersTotal} capas · coherencia ${(snapshot.coherence * 100).toFixed(1)}%`,
        );
      }
    }, TICK_MS);

    return () => window.clearInterval(timer);
  }, []);
}
