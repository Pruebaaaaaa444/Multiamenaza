// K0 Sovereign — enrutador Softmin.
// Fuente: K0_GLOBAL_DIRECTIVE.md §2:
//   P(i) = exp(-(α·cost_i + β·latency_i)/T) / Σ_j exp(-(α·cost_j + β·latency_j)/T)

import type { K0LoopConfig } from './types';

export interface SoftminCandidate {
  id: number;
  cost: number;
  latency: number;
}

export function softminWeights(
  candidates: SoftminCandidate[],
  config: Pick<K0LoopConfig, 'temperature' | 'alpha' | 'beta'>,
): number[] {
  // Cláusulas de guarda defensivas.
  if (!Array.isArray(candidates) || candidates.length === 0) return [];
  if (!Number.isFinite(config.temperature) || config.temperature <= 0) {
    throw new Error('K0 Softmin: la temperatura debe ser un número > 0.');
  }

  const scores = candidates.map((candidate) => {
    const cost = Number.isFinite(candidate.cost) ? candidate.cost : 1;
    const latency = Number.isFinite(candidate.latency) ? candidate.latency : 1;
    return -(config.alpha * cost + config.beta * latency) / config.temperature;
  });

  // Estabilidad numérica: se resta el máximo antes de exponenciar.
  const max = Math.max(...scores);
  const exps = scores.map((score) => Math.exp(score - max));
  const sum = exps.reduce((acc, value) => acc + value, 0);

  if (!Number.isFinite(sum) || sum <= 0) {
    return candidates.map(() => 1 / candidates.length);
  }
  return exps.map((value) => value / sum);
}
