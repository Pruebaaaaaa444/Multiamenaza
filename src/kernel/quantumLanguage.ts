// Lenguaje Cuántico Consolidado v2 (Vol. 2 tesis UNIAJC) — motor de 27 nodos.
// Matriz A–W (12 notas reales + 12 contrapartes fase 180°) + nodos de atenuación X, Y, Z.
// Ciclo 960: 960 / 24 = 40 vectores por paso de 15°. Caminos binarios 2^3 (|000>..|111>).

export interface LanguageNode {
  key: string;
  hz: number;
  amp: number;
  /** 0 = nota real, 180 = contraparte en fase invertida. */
  phaseDeg: 0 | 180;
  /** Camino binario 0..7 (|000>..|111>). */
  path: number;
}

const REAL_NOTES = [
  261.63, 277.18, 293.66, 311.13, 329.63, 349.23, 369.99, 392.0, 415.3, 440.0, 466.16, 493.88,
];

export const FRECUENCIAS: Record<string, number> = {
  A: 261.63, B: 277.18, C: 293.66, D: 311.13, E: 329.63, F: 349.23, G: 369.99, H: 392.0,
  I: 415.3, J: 440.0, K: 466.16, L: 493.88, M: 261.63, N: 277.18, Ñ: 293.66, O: 311.13,
  P: 329.63, Q: 349.23, R: 369.99, S: 392.0, T: 415.3, U: 440.0, V: 466.16, W: 493.88,
  X: 0.0, Y: 329.63, Z: 523.25,
};

export const AMPLITUDES: Record<string, number> = { X: 0.0, Y: 0.15, Z: 0.25 };

const LETTERS_24 = 'ABCDEFGHIJKLMNOPQRSTUVWX';

/** Paso del ciclo (0..23) para el vector `id` de una esfera de `total` vectores. */
export function languageStep(id: number, total: number): number {
  if (!(total > 0)) throw new Error('Lenguaje Cuántico: total de vectores inválido.');
  return Math.min(23, Math.floor(((((id % total) + total) % total) * 24) / total));
}

/** Nodo del lenguaje asignado a un vector (matriz operativa Algoritmo 24 + Atenuación 27). */
export function languageNodeFor(id: number, total: number): LanguageNode {
  const step = languageStep(id, total);
  const key = LETTERS_24[step];
  const hz = FRECUENCIAS[key];
  const amp = key in AMPLITUDES ? AMPLITUDES[key] : 1.0;
  const phaseDeg: 0 | 180 = step >= 12 && step < 23 ? 180 : 0;
  return { key, hz, amp, phaseDeg, path: step % 8 };
}

export interface WordAnalysis {
  palabra: string;
  pulsos: number;
  mediaHz: number;
  mediaAmp: number;
  pondHz: number;
}

/** Análisis fonético de una palabra (Paso 8: media_hz, pond_hz). */
export function analizarPalabra(palabra: string): WordAnalysis {
  const p = palabra.toUpperCase();
  const freqs = [...p].map((c) => FRECUENCIAS[c] ?? 0);
  const amps = [...p].map((c) => (c in AMPLITUDES ? AMPLITUDES[c] : 1.0));
  const sumAmp = amps.reduce((a, b) => a + b, 0);
  const round2 = (n: number) => Math.round(n * 100) / 100;
  return {
    palabra: p,
    pulsos: freqs.length,
    mediaHz: freqs.length ? round2(freqs.reduce((a, b) => a + b, 0) / freqs.length) : 0,
    mediaAmp: amps.length ? Math.round((sumAmp / amps.length) * 1000) / 1000 : 0,
    pondHz: sumAmp > 0 ? round2(freqs.reduce((a, f, i) => a + f * amps[i], 0) / sumAmp) : 0,
  };
}

/** Similitud armónica (Paso 8): max(0, 100 - delta_hz / 5.2325). */
export function similitudArmonica(hzA: number, hzB: number): number {
  return Math.max(0, 100 - Math.abs(hzA - hzB) / 5.2325);
}

/** Blindaje espectral: toda emisión hacia destinos no autorizados colapsa a 0.00 Hz y espeja 180°. */
export function filtroBlindajeSenales(destinoAutorizado: boolean, vectorEntradaHz: number) {
  if (!destinoAutorizado) {
    return { estado: 'COLAPSO_SEGURIDAD', frecuenciaSalidaHz: 0.0, faseEspejoDeg: 180.0 };
  }
  return { estado: 'VALIDADO_LOCAL', frecuenciaSalidaHz: vectorEntradaHz, faseEspejoDeg: 0.0 };
}

export const REAL_NOTES_HZ = REAL_NOTES;
