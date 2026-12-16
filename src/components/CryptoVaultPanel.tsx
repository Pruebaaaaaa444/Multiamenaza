import React, { useState } from 'react';
import { Eye, EyeOff, Lock, RotateCcw, ShieldCheck, Trash2, Unlock } from 'lucide-react';
import { decryptBundleAesGcm } from '../services/telemetry';
import type { EncryptedBundle5D } from '../types/hydron';

interface CryptoVaultPanelProps {
  seed5D: string;
  ephemeralSaltHex: string;
  passphrase: string;
  onPassphraseChange: (val: string) => void;
  onDownloadEncrypted5D: () => Promise<void>;
  onRotateSeed: () => void;
  onClearLocalSession: () => void;
  vaultStatus: string | null;
}

export const CryptoVaultPanel: React.FC<CryptoVaultPanelProps> = ({
  seed5D,
  ephemeralSaltHex,
  passphrase,
  onPassphraseChange,
  onDownloadEncrypted5D,
  onRotateSeed,
  onClearLocalSession,
  vaultStatus,
}) => {
  const [showPass, setShowPass] = useState(false);
  const [showDecryptor, setShowDecryptor] = useState(false);
  const [cipherTextInput, setCipherTextInput] = useState('');
  const [decryptPass, setDecryptPass] = useState('');
  const [decryptedOutput, setDecryptedOutput] = useState('');
  const [decryptError, setDecryptError] = useState<string | null>(null);
  const [isDecrypting, setIsDecrypting] = useState(false);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCipherTextInput(reader.result);
        setDecryptError(null);
      }
    };
    reader.readAsText(file);
  };

  const handleDecrypt = async () => {
    setDecryptError(null);
    setDecryptedOutput('');
    if (!cipherTextInput.trim()) {
      setDecryptError('Pega el JSON cifrado o carga un archivo .enc.json.');
      return;
    }
    setIsDecrypting(true);
    try {
      const parsed = JSON.parse(cipherTextInput) as EncryptedBundle5D;
      const plain = await decryptBundleAesGcm(parsed, decryptPass || passphrase);
      setDecryptedOutput(plain);
    } catch (err) {
      setDecryptError(
        err instanceof Error ? err.message : 'No se pudo descifrar el paquete local.',
      );
    } finally {
      setIsDecrypting(false);
    }
  };

  return (
    <section className="rounded-xl border border-slate-800 bg-[#0F141E] p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-emerald-400" />
          <h3 className="text-sm font-semibold text-slate-100">
            Cifrado AES-256 Local y Rotación Efímera
          </h3>
        </div>
        <span className="font-mono text-[11px] font-semibold text-emerald-400">
          AES-GCM 256 · RAM
        </span>
      </div>

      <div className="mb-3 rounded-lg border border-slate-800 bg-[#05080f] p-3 font-mono text-[11px] space-y-1">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-slate-400">Semilla Efímera Activa:</span>
          <span className="font-semibold text-emerald-400">{seed5D}</span>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-slate-400">Sal en Memoria (RAM):</span>
          <span className="text-cyan-300 tabular-nums">
            {ephemeralSaltHex ? `${ephemeralSaltHex.slice(0, 16)}…` : 'HYDRON-PURGED'}
          </span>
        </div>
      </div>

      <div className="space-y-2.5">
        <div>
          <label
            htmlFor="aes-passphrase-input"
            className="mb-1 block text-[11px] font-medium text-slate-400"
          >
            Frase de Cifrado Local (PBKDF2-SHA256 · nunca sale del navegador)
          </label>
          <div className="relative flex items-center">
            <input
              id="aes-passphrase-input"
              type={showPass ? 'text' : 'password'}
              value={passphrase}
              onChange={(e) => onPassphraseChange(e.target.value)}
              placeholder="Escribe tu clave local para cifrar paquetes 5D..."
              className="w-full rounded-lg border border-slate-800 bg-slate-950 py-2 pl-3 pr-9 font-mono text-xs text-slate-100 placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPass((v) => !v)}
              aria-label={showPass ? 'Ocultar clave' : 'Mostrar clave'}
              className="absolute right-2.5 text-slate-400 hover:text-slate-200"
            >
              {showPass ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onDownloadEncrypted5D}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-emerald-400 px-3 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-emerald-300 whitespace-nowrap"
          >
            <Lock className="h-3.5 w-3.5" />
            <span>Descargar 5D Cifrado</span>
          </button>
          <button
            type="button"
            onClick={onRotateSeed}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-cyan-500/60 whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5 text-cyan-400" />
            <span>Rotar Semilla</span>
          </button>
          <button
            type="button"
            onClick={onClearLocalSession}
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/50 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-300 transition-colors hover:bg-rose-500/20 whitespace-nowrap"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Limpiar Caché Local</span>
          </button>
        </div>

        {vaultStatus && (
          <p className="font-mono text-[11px] text-cyan-300">{vaultStatus}</p>
        )}

        <div className="pt-1">
          <button
            type="button"
            onClick={() => setShowDecryptor((v) => !v)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-emerald-300"
          >
            <Unlock className="h-3.5 w-3.5" />
            <span>
              {showDecryptor
                ? 'Ocultar Descifrador Local AES-256'
                : 'Abrir Descifrador Local AES-256'}
            </span>
          </button>
        </div>

        {showDecryptor && (
          <div className="mt-2 space-y-2 rounded-lg border border-slate-800 bg-[#05080f] p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-semibold text-slate-300">
                Descifrado 100% Local en Navegador
              </span>
              <label className="cursor-pointer rounded border border-slate-700 bg-slate-900 px-2 py-1 text-[11px] text-slate-200 hover:border-emerald-500/60">
                Cargar .enc.json
                <input
                  type="file"
                  accept=".json,application/json"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>

            <textarea
              rows={3}
              value={cipherTextInput}
              onChange={(e) => setCipherTextInput(e.target.value)}
              placeholder='Pega aquí el contenido del archivo {"algoritmo": "AES-GCM-256...", ...}'
              className="w-full rounded-lg border border-slate-800 bg-slate-950 p-2 font-mono text-[11px] text-slate-100 placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
            />

            <div className="flex flex-wrap items-center gap-2">
              <input
                type="password"
                value={decryptPass}
                onChange={(e) => setDecryptPass(e.target.value)}
                placeholder="Clave (deja vacío para usar la superior)"
                className="flex-1 rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1.5 font-mono text-xs text-slate-100 placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={handleDecrypt}
                disabled={isDecrypting}
                className="rounded-lg border border-emerald-500/60 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25 disabled:opacity-50"
              >
                {isDecrypting ? 'Descifrando...' : 'Descifrar Paquete'}
              </button>
            </div>

            {decryptError && (
              <p className="text-xs text-rose-400">{decryptError}</p>
            )}

            {decryptedOutput && (
              <pre className="telemetry-scroll max-h-44 overflow-auto rounded border border-slate-800 bg-slate-950 p-2 font-mono text-[11px] text-emerald-300">
                {decryptedOutput}
              </pre>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
