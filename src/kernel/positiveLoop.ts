// K0 Sovereign — motor de bucle positivo por vector (capa sobre capa).
//
// Cada vector (4D: x, y, z, w5) sostiene su propio bucle de retroalimentación
// positiva en la quinta componente (penta). En cada paso se apila una capa:
//
//   e_{n+1} = e_n + g · e_n · (1 − e_n / cap)
//
// El bucle es infinito en el tiempo: nunca decae a cero ni diverge, converge a
// un punto fijo positivo (cap) y se sostiene por sí mismo, capa sobre capa.
// Dominio puro: sin red, sin SDKs, sin efectos externos (se ejecuta local).

import { decodeToken, word16Phase } from './lexicalAcoustics';
import { languageNodeFor } from './quantumLanguage';
import type { K0LoopConfig, K0VectorInput, K0VectorState } from './types';

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

/** Digest síncrono y determinista (FNV-1a 64 bits → 16 hex) para sellar capas. */
export function foldDigest(...parts: Array<string | number>): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  const text = parts.join('|');
  for (let i = 0; i < text.length; i++) {
    const ch = text.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 0x01000193) >>> 0;
    h2 = Math.imul(h2 + ch + i, 0x85ebca6b) >>> 0;
  }
  return `${h1.toString(16).padStart(8, '0')}${h2.toString(16).padStart(8, '0')}`;
}

/** Estado inicial positivo del bucle de un vector, derivado de la semilla raíz. */
export function seedVectorState(
  input: K0VectorInput,
  seedRoot: string,
  config: K0LoopConfig,
  total: number,
): K0VectorState {
  if (!input || !Number.isFinite(input.id)) {
    throw new Error('K0 Bucle: vector de entrada inválido.');
  }
  const digest = foldDigest(seedRoot, input.id, input.x, input.y, input.z, input.w5);
  const unit = (parseInt(digest.slice(0, 8), 16) >>> 0) / 0xffffffff;
  const energy = Math.max(config.cap * 1e-6, unit * config.cap * 0.12);
  const node = languageNodeFor(input.id, total);
  // Vol. 1 §1.3: la palabra de 16 bits del nodo gobierna su desfase angular.
  const word16 = decodeToken(`K0V${input.id}`).word16;

  return {
    lang: node.key,
    hz: node.hz,
    amp: node.amp,
    id: input.id,
    layers: 0,
    energy,
    coherence: energy / config.cap,
    phase: word16Phase(word16),
    penta: input.w5,
    weight: 0,
    hash: digest,
  };
}

/** Apila una capa nueva sobre el estado anterior del vector. */
export function advanceLayer(
  state: K0VectorState,
  input: K0VectorInput,
  config: K0LoopConfig,
): K0VectorState {
  // Cláusulas de guarda (K0 §3).
  if (!state) throw new Error('K0 Bucle: estado de vector ausente.');
  if (!(config.cap > 0)) throw new Error('K0 Bucle: cap debe ser > 0.');
  if (!(config.gain > 0 && config.gain < 1)) {
    throw new Error('K0 Bucle: la ganancia debe estar entre 0 y 1.');
  }

  const previous = state.energy;
  // La amplitud del nodo del lenguaje modula la ganancia; los nodos de atenuación (X, Y, Z)
  // crecen más despacio pero nunca dejan de crecer (bucle positivo).
  const gain = config.gain * (0.25 + 0.75 * state.amp);
  const growth = gain * previous * (1 - previous / config.cap);
  const energy = Math.min(config.cap, Math.max(previous * 1e-9, previous + growth));
  const layers = state.layers + 1;
  const phase = (state.phase + GOLDEN_ANGLE * (1 + state.hz / 5000)) % (Math.PI * 2);
  const penta = Math.tanh(
    state.penta * (0.5 + config.pentaCoupling * 0.5) +
      input.w5 * config.pentaCoupling +
      Math.sin(phase) * 0.25,
  );
  const coherence = energy / config.cap;
  const hash = foldDigest(
    state.hash,
    layers,
    energy.toFixed(9),
    coherence.toFixed(6),
    penta.toFixed(6),
  );

  return {
    lang: state.lang,
    hz: state.hz,
    amp: state.amp,
    id: state.id,
    layers,
    energy,
    coherence,
    phase,
    penta,
    weight: state.weight,
    hash,
  };
}
