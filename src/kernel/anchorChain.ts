// Vol. 5 — Criptografía Ancla y bucle positivo de espejos encadenados.
//   K_maestra = PBKDF2-HMAC-SHA512(frase, salt = SHA-256(ancla), 100 000 iter, 256 bits)
//   H_i       = HMAC-SHA256(K_maestra, H_{i-1} || Datos_i || Timestamp_i)
// Todo local (Web Crypto); no se envía nada a la red.

const enc = new TextEncoder();
const toHex = (buf: ArrayBuffer) =>
  [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');

/** Esquema de sellado en uso. Subirlo sólo si se acepta invalidar los sellos previos. */
export const SEAL_SCHEMA = 1;

export const ANCHOR_ID = 'PROYECTO-ANCLA-HYDRON-CALI';
export const ANCHOR_PHRASE = 'Lo Imposible se hace posible';
const PBKDF2_ITERATIONS = 100_000;

export interface Mirror {
  index: number;
  data: string;
  timestamp: string;
  hash: string;
}

export async function deriveMasterKey(
  seedSalt: string,
  anchorId = ANCHOR_ID,
  phrase = ANCHOR_PHRASE,
): Promise<CryptoKey> {
  if (!crypto?.subtle) throw new Error('Web Crypto no disponible.');
  // SELLO CONGELADO (esquema 1): la sal es `${anchorId}|${seedSalt}`. No cambiar esta
  // composición ni el orden de las iteraciones sin subir el esquema: los sellos ya
  // emitidos dejarían de verificar.
  const salt = await crypto.subtle.digest('SHA-256', enc.encode(`${anchorId}|${seedSalt}`));
  const material = await crypto.subtle.importKey('raw', enc.encode(phrase), 'PBKDF2', false, [
    'deriveBits',
  ]);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations: PBKDF2_ITERATIONS, hash: 'SHA-512' },
    material,
    256,
  );
  return crypto.subtle.importKey('raw', bits, { name: 'HMAC', hash: 'SHA-256' }, false, [
    'sign',
  ]);
}

async function sealBlock(key: CryptoKey, prev: string, data: string, timestamp: string) {
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(`${prev}||${data}||${timestamp}`));
  return toHex(sig);
}

export class MirrorChain {
  private mirrors: Mirror[] = [];
  constructor(private readonly key: CryptoKey, private readonly genesis: string) {}

  get length(): number {
    return this.mirrors.length;
  }

  get tail(): Mirror[] {
    return this.mirrors.slice(-12);
  }

  async append(data: string): Promise<Mirror> {
    const prev = this.mirrors.length ? this.mirrors[this.mirrors.length - 1].hash : this.genesis;
    const timestamp = new Date().toISOString();
    const hash = await sealBlock(this.key, prev, data, timestamp);
    const mirror: Mirror = { index: this.mirrors.length, data, timestamp, hash };
    this.mirrors.push(mirror);
    return mirror;
  }

  /** Recalcula toda la cadena: si cualquier espejo fue alterado, devuelve false. */
  async verify(): Promise<boolean> {
    let prev = this.genesis;
    for (const m of this.mirrors) {
      if ((await sealBlock(this.key, prev, m.data, m.timestamp)) !== m.hash) return false;
      prev = m.hash;
    }
    return true;
  }

  /** Para pruebas de inmutabilidad: altera un espejo histórico en memoria. */
  tamperForTest(index: number): void {
    if (this.mirrors[index]) this.mirrors[index] = { ...this.mirrors[index], data: 'ALTERADO' };
  }
}
