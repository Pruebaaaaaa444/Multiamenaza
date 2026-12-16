// K0 Sovereign — contratos del núcleo de bucle positivo (dominio puro, sin SDKs).
// Fuente: K0_GLOBAL_DIRECTIVE.md §1 (Clean Architecture / dominio enriquecido).

export type K0LogLevel = 'INFO' | 'WARN' | 'SUCCESS' | 'ALERT' | 'ERROR' | 'DEBUG';

/** Vector de entrada (4D + penta): x, y, z, w5 y la quinta componente acoplada. */
export interface K0VectorInput {
  id: number;
  x: number;
  y: number;
  z: number;
  w5: number;
}

export interface K0LoopConfig {
  /** Temperatura del enrutador softmin (debe ser > 0). */
  temperature: number;
  /** Peso del coste en la transformación softmin. */
  alpha: number;
  /** Peso de la latencia en la transformación softmin. */
  beta: number;
  /** Ganancia de retroalimentación positiva (0 < gain < 1). */
  gain: number;
  /** Punto fijo positivo donde el bucle se sostiene a sí mismo. */
  cap: number;
  /** Acoplamiento de la quinta dimensión (penta). */
  pentaCoupling: number;
}

/** Estado por vector: cada capa se apoya en la anterior (capa sobre capa). */
export interface K0VectorState {
  id: number;
  layers: number;
  energy: number;
  coherence: number;
  phase: number;
  penta: number;
  weight: number;
  hash: string;
  /** Nodo del Lenguaje Cuántico v2 asignado a este vector (ciclo 960). */
  lang: string;
  hz: number;
  amp: number;
}

export interface K0Snapshot {
  seedRoot: string;
  cycles: number;
  vectors: number;
  layersTotal: number;
  averageEnergy: number;
  coherence: number;
  entropy: number;
  dominant: { id: number; weight: number; energy: number } | null;
  chain: string[];
  lastTickUtc: string | null;
  config: K0LoopConfig;
}
