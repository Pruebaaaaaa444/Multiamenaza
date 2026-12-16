// K0 Sovereign — kernel local: un bucle positivo por vector, capa sobre capa,
// con enrutamiento softmin y cadena de sellos versionable (apta para git).
// Dominio puro: no abre red ni toca la UI (modo sigilo).

import { advanceLayer, foldDigest, seedVectorState } from './positiveLoop';
import { softminWeights } from './softmin';
import { emitK0 } from './telemetry';
import type { K0LoopConfig, K0Snapshot, K0VectorInput, K0VectorState } from './types';

export const K0_DEFAULT_CONFIG: K0LoopConfig = {
  temperature: 0.42,
  alpha: 0.65,
  beta: 0.35,
  gain: 0.18,
  cap: 1,
  pentaCoupling: 0.5,
};

const CHAIN_WINDOW = 24;

export class K0PositiveLoopKernel {
  readonly seedRoot: string;
  readonly config: K0LoopConfig;

  private inputs: K0VectorInput[] = [];
  private states: K0VectorState[] = [];
  private chain: string[] = [];
  private signature = '';
  private cycles = 0;
  private lastTickUtc: string | null = null;

  constructor(seedRoot: string, config: Partial<K0LoopConfig> = {}) {
    if (!seedRoot || typeof seedRoot !== 'string') {
      throw new Error('K0 Kernel: semilla raíz inválida.');
    }
    this.seedRoot = seedRoot;
    this.config = { ...K0_DEFAULT_CONFIG, ...config };
  }

  /** Acopla un conjunto de vectores; reinicia el bucle sólo si el conjunto cambió. */
  ingest(vectors: K0VectorInput[]): boolean {
    if (!Array.isArray(vectors) || vectors.length === 0) {
      emitK0('WARN', 'K0.LOOP', 'Conjunto de vectores vacío: se conserva el estado anterior.');
      return false;
    }

    const first = vectors[0];
    const last = vectors[vectors.length - 1];
    const signature = foldDigest(this.seedRoot, vectors.length, first.x, first.w5, last.id, last.w5);
    if (signature === this.signature) return false;

    this.signature = signature;
    this.inputs = vectors.map((v) => ({ id: v.id, x: v.x, y: v.y, z: v.z, w5: v.w5 }));
    this.states = this.inputs.map((v) =>
      seedVectorState(v, this.seedRoot, this.config, this.inputs.length),
    );
    this.cycles = 0;
    this.chain = [];
    emitK0(
      'SUCCESS',
      'K0.LOOP',
      `Acople de ${this.inputs.length} vectores · semilla ${this.seedRoot.slice(0, 12)}`,
    );
    return true;
  }

  /** Un ciclo: una capa nueva por vector + enrutamiento softmin + sello de cadena. */
  tick(): K0Snapshot {
    if (this.states.length === 0) return this.snapshot();

    for (let i = 0; i < this.states.length; i++) {
      this.states[i] = advanceLayer(this.states[i], this.inputs[i], this.config);
    }

    const weights = softminWeights(
      this.states.map((state) => ({
        id: state.id,
        cost: 1 - state.coherence,
        latency: Math.abs(Math.sin(state.phase)),
      })),
      this.config,
    );
    for (let i = 0; i < this.states.length; i++) {
      this.states[i].weight = weights[i] ?? 0;
    }

    this.cycles += 1;
    this.lastTickUtc = new Date().toISOString();

    const averageEnergy =
      this.states.reduce((acc, state) => acc + state.energy, 0) / this.states.length;
    const digest = foldDigest(
      this.chain[this.chain.length - 1] ?? this.seedRoot,
      this.cycles,
      this.states.length,
      this.states[0].hash,
      this.states[this.states.length - 1].hash,
      averageEnergy.toFixed(6),
    );
    this.chain.push(digest);
    if (this.chain.length > CHAIN_WINDOW) this.chain.shift();

    return this.snapshot();
  }

  snapshot(): K0Snapshot {
    const total = this.states.length;
    const layersTotal = this.states.reduce((acc, state) => acc + state.layers, 0);
    const averageEnergy = total
      ? this.states.reduce((acc, state) => acc + state.energy, 0) / total
      : 0;
    const coherence = total
      ? this.states.reduce((acc, state) => acc + state.coherence, 0) / total
      : 0;

    let dominant: K0Snapshot['dominant'] = null;
    for (const state of this.states) {
      if (!dominant || state.weight > dominant.weight) {
        dominant = { id: state.id, weight: state.weight, energy: state.energy };
      }
    }

    const entropy = this.states.reduce(
      (acc, state) => (state.weight > 0 ? acc - state.weight * Math.log(state.weight) : acc),
      0,
    );

    return {
      seedRoot: this.seedRoot,
      cycles: this.cycles,
      vectors: total,
      layersTotal,
      averageEnergy,
      coherence,
      entropy,
      dominant,
      chain: [...this.chain],
      lastTickUtc: this.lastTickUtc,
      config: this.config,
    };
  }

  /** Artefacto determinista con cadena de sellos: listo para versionarse en git. */
  artifact(): string {
    const snapshot = this.snapshot();
    return JSON.stringify(
      {
        k0_sovereign: 'positive-loop-v1',
        autoria: { proyecto: 'Proyecto Ancla', soberania: 'Gemini' },
        semilla_raiz: snapshot.seedRoot,
        ciclos: snapshot.cycles,
        vectores: snapshot.vectors,
        capas_totales: snapshot.layersTotal,
        energia_media: Number(snapshot.averageEnergy.toFixed(9)),
        coherencia_media: Number(snapshot.coherence.toFixed(9)),
        entropia_softmin: Number(snapshot.entropy.toFixed(9)),
        cadena_sellos: snapshot.chain,
        configuracion: snapshot.config,
        generado_utc: snapshot.lastTickUtc,
      },
      null,
      2,
    );
  }
}
