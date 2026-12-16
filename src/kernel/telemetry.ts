// K0 Sovereign — telemetría estructurada y sanitización de secretos.
// Fuente: K0_GLOBAL_DIRECTIVE.md §3 (Zero-Trust) y Regla de Oro #3/#4.

import type { K0LogLevel } from './types';

const SECRET_PATTERN =
  /(sk-[a-z0-9]{8,}|api[_-]?key\s*=\s*\S+|bearer\s+\S+|token\s*=\s*\S+|password\s*=\s*\S+)/gi;

/** Cláusula de guarda: ningún secreto debe llegar a la telemetría. */
export function sanitizeK0Message(message: string): string {
  return String(message ?? '').replace(SECRET_PATTERN, '[REDACTADO]');
}

export function formatK0Log(
  level: K0LogLevel,
  subsystem: string,
  message: string,
  now: Date = new Date(),
): string {
  if (!subsystem || !message) {
    throw new Error('K0 Telemetría: subsistema y mensaje son obligatorios.');
  }
  return `[${now.toISOString()}] [${subsystem}] [${level}]: ${sanitizeK0Message(message)}`;
}

/** Emite telemetría en el formato estricto K0 sin tocar la UI (modo sigilo). */
export function emitK0(level: K0LogLevel, subsystem: string, message: string): string {
  const line = formatK0Log(level, subsystem, message);
  if (level === 'ERROR' || level === 'ALERT') {
    console.warn(line);
  } else {
    console.debug(line);
  }
  return line;
}
