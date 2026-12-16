// Vol. 1 — Fundamentos léxico-acústicos y matriz armónica cuántica.
// Vol. 2 — Extracción fonética, operadores de eje X/Y/Z y versor director.
//
//   Token → normalización → S = Σ ord(c) → [ f(k) = 261.63 · 2^(k/12) Hz | ruta 2^3 | W16 | u ]
//
// k = S mod 12 (escala temperada anclada en Do4), ruta binaria m = S mod 8 (|000>..|111>),
// palabra de 16 bits W16 = (S × 257) mod 65536 (gobierna amplitud, desfase y paridad),
// y versor director u = V / ||V|| con polaridad por literal de eje o bit asociado.

export const DO4_HZ = 261.63;

const VOWELS = new Set(['A', 'E', 'I', 'O', 'U']);

/** Escala cromática temperada Do4 = 261.63 Hz: f(k) = 261.63 · 2^(k/12), valores publicados (Vol. 1). */
export const CHROMATIC_HZ = [
  261.63, 277.18, 293.66, 311.13, 329.63, 349.23, 369.99, 392.0, 415.3, 440.0, 466.16, 493.88,
];

export interface AcousticSignature {
  /** Token normalizado (A–Z, 0–9, Ñ). */
  token: string;
  /** S = Σ ord(c_i). */
  sumOrdinal: number;
  /** k = S mod 12 (semitono respecto a Do4). */
  semitone: number;
  /** f(k) = 261.63 · 2^(k/12). */
  hz: number;
  /** Ruta binaria b2 b1 b0 = S mod 8. */
  binaryRoute: string;
  /** Palabra de 16 bits W16 = (S × 257) mod 65536. */
  word16: number;
  vowels: number;
  consonants: number;
  /** Densidad vocálica ρ_v = |V| / N (expansión radial). */
  vowelDensity: number;
  /** Versor director normalizado (u). */
  versor: [number, number, number];
}

const round = (n: number, digits: number) => {
  const f = 10 ** digits;
  return Math.round(n * f) / f;
};

export function normalizeToken(raw: string): string {
  return raw
    .normalize('NFC')
    .toUpperCase()
    .replace(/[^A-Z0-9Ñ]/g, '');
}

/** Decodificador léxico-acústico (Vol. 1 §1.2–1.4 + Vol. 2 §2.2–2.4). Complejidad O(n). */
export function decodeToken(raw: string): AcousticSignature {
  const token = normalizeToken(raw);
  if (!token) throw new Error('Léxico-acústico: token vacío tras normalizar.');

  let sumOrdinal = 0;
  for (const ch of token) sumOrdinal += ch.codePointAt(0) ?? 0;

  const semitone = sumOrdinal % 12;
  const hz = CHROMATIC_HZ[semitone];

  const binaryRoute = (sumOrdinal % 8).toString(2).padStart(3, '0');
  const word16 = (sumOrdinal * 257) % 65536;

  // V = {A, E, I, O, U}; C = alfabeto \ V (los dígitos no cuentan como consonante).
  const letters = [...token].filter((c) => c >= 'A' && c <= 'Z');
  const vowels = letters.filter((c) => VOWELS.has(c)).length;
  const consonants = letters.length - vowels;

  return {
    token,
    sumOrdinal,
    semitone,
    hz,
    binaryRoute,
    word16,
    vowels,
    consonants,
    vowelDensity: round(vowels / (letters.length || 1), 3),
    versor: axisVersor(token, binaryRoute),
  };
}

/**
 * Versor director (Vol. 2 §2.3): literal de eje presente o bit asociado en 1 → +1.0;
 * si no, polaridad inversa (-1.0 en X/Y, +0.5 en Z). Normalizado por su norma euclidiana.
 */
export function axisVersor(token: string, binaryRoute: string): [number, number, number] {
  const [b2, b1, b0] = binaryRoute.split('').map(Number);
  const axis = (literal: string, bit: number, inverse: number) =>
    token.includes(literal) || bit === 1 ? 1 : inverse;
  const raw3 = [axis('X', b2, -1), axis('Y', b1, -1), axis('Z', b0, 0.5)];
  const norm = Math.hypot(raw3[0], raw3[1], raw3[2]) || 1;
  return raw3.map((v) => round(v / norm, 3)) as [number, number, number];
}

/** Desfase angular (rad) gobernado por la palabra de 16 bits del nodo. */
export function word16Phase(word16: number): number {
  return ((word16 % 65536) / 65536) * Math.PI * 2;
}
