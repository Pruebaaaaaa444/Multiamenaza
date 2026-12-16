// K0 Sovereign + Lenguaje Cuántico v2 + Vol. 5 — acople en modo sigilo con Hydron 5D.
// Toma los vectores que el dashboard ya genera (480 / 960 / 3001), sostiene un bucle
// positivo local por vector (modulado por su nodo del lenguaje) y sella cada ciclo en una
// cadena de espejos HMAC-SHA256 con llave maestra PBKDF2-SHA512. No toca la UI.
// Estado inspeccionable en window.__K0_SOVEREIGN__.

import { useEffect, useRef } from 'react';
import { ANCHOR_PHRASE, deriveMasterKey, MirrorChain } from '../kernel/anchorChain';
import { decodeToken } from '../kernel/lexicalAcoustics';
import type { AcousticSignature } from '../kernel/lexicalAcoustics';
import type { Mirror } from '../kernel/anchorChain';
import { K0PositiveLoopKernel } from '../kernel/kernel';
import { emitK0 } from '../kernel/telemetry';
import type { K0Snapshot } from '../kernel/types';
import type { MirrorPulseState } from '../types/hydron';

const TICK_MS = 2400;
const TELEMETRY_EVERY_CYCLES = 5;

export interface K0StealthHandle {
  snapshot: K0Snapshot;
  artifact: () => string;
  mirrors: { length: number; tail: Mirror[] };
  verifyMirrors: () => Promise<boolean>;
  /** Firma léxico-acústica de la frase ancla (Vol. 1–2). */
  acoustic: AcousticSignature;
}

declare global {
  interface Window {
    __K0_SOVEREIGN__?: K0StealthHandle;
  }
}

export function useK0StealthLoop(mirrorPulse: MirrorPulseState | null): void {
  const kernelRef = useRef<K0PositiveLoopKernel | null>(null);
  const chainRef = useRef<MirrorChain | null>(null);
  const busyRef = useRef(false);
  const seed = mirrorPulse?.hmacSha256 || mirrorPulse?.seed5D || '';

  // Llave maestra Vol. 5 (PBKDF2-SHA512, 100 000 iteraciones) derivada de la semilla del pulso.
  useEffect(() => {
    if (!seed) return;
    let cancelled = false;
    deriveMasterKey(seed)
      .then((key) => {
        if (cancelled) return;
        chainRef.current = new MirrorChain(key, seed);
        emitK0('SUCCESS', 'K0.ANCLA', 'Llave maestra PBKDF2-SHA512 derivada; cadena de espejos activa.');
      })
      .catch((err: unknown) =>
        emitK0('ERROR', 'K0.ANCLA', `No se pudo derivar la llave: ${String(err)}`),
      );
    return () => {
      cancelled = true;
    };
  }, [seed]);

  useEffect(() => {
    if (!mirrorPulse || mirrorPulse.vectors.length === 0) return;
    if (!kernelRef.current) {
      kernelRef.current = new K0PositiveLoopKernel(seed);
    }
    kernelRef.current.ingest(
      mirrorPulse.vectors.map(({ id, x, y, z, w5 }) => ({ id, x, y, z, w5 })),
    );
  }, [mirrorPulse, seed]);

  useEffect(() => {
    const timer = window.setInterval(async () => {
      const kernel = kernelRef.current;
      if (!kernel || busyRef.current) return;
      busyRef.current = true;
      try {
        const snapshot = kernel.tick();
        const chain = chainRef.current;
        if (chain && snapshot.chain.length) {
          await chain.append(
            `ciclo=${snapshot.cycles}|sello=${snapshot.chain[snapshot.chain.length - 1]}|capas=${snapshot.layersTotal}`,
          );
        }
        window.__K0_SOVEREIGN__ = {
          snapshot,
          artifact: () => kernel.artifact(),
          mirrors: { length: chain?.length ?? 0, tail: chain?.tail ?? [] },
          verifyMirrors: () => (chain ? chain.verify() : Promise.resolve(false)),
          acoustic: decodeToken(ANCHOR_PHRASE),
        };

        if (snapshot.cycles % TELEMETRY_EVERY_CYCLES === 0) {
          emitK0(
            'DEBUG',
            'K0.LOOP',
            `ciclo #${snapshot.cycles} · ${snapshot.vectors} vectores · ${snapshot.layersTotal} capas · coherencia ${(snapshot.coherence * 100).toFixed(1)}% · espejos ${chain?.length ?? 0}`,
          );
        }
      } finally {
        busyRef.current = false;
      }
    }, TICK_MS);

    return () => window.clearInterval(timer);
  }, []);
}
