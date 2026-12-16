import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import {
  Copy,
  Download,
  Mic,
  Navigation,
  Phone,
  RefreshCw,
  ShieldAlert,
  Trash2,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { COUNTRY_PROFILES, EMERGENCY_PHONES } from '../data/profiles';
import {
  downloadTextFile,
  evaluateKinematicsFromTrack,
  fetchOwnIpDiagnostics,
} from '../services/telemetry';
import type {
  CountryCode,
  GeotechBasin,
  KinematicsSnapshot,
  OwnIpDiagnostics,
  SarMedium,
  SosCapsuleData,
  SosContactsConfig,
  SosPositionPoint,
  UserLocationState,
  UserTrackPoint,
} from '../types/hydron';

const CAPSULE_STORAGE_KEY = 'sos_offline_capsule';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  start: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

interface SosBeaconPanelProps {
  country: CountryCode;
  sarMedium: SarMedium;
  onSarChange: (medium: SarMedium, hz: number) => void;
  conceptualOnly: boolean;
  userLocation: UserLocationState;
  onUpdateUserLocation: (next: UserLocationState) => void;
  onSelectPreset: (presetId: string) => void;
  contacts: SosContactsConfig;
  onContactsChange: (next: SosContactsConfig) => void;
  trackHistory: UserTrackPoint[];
  onRecordTrackPoint: (pt: UserTrackPoint) => void;
  onClearTrackHistory: () => void;
  lastSignalLostAt: string | null;
  activeBasin: GeotechBasin;
  onDownloadRescueDossierJson: () => void;
  onDownloadRescueDossierTxt: () => void;
}

function loadInitialCapsule(): SosCapsuleData | null {
  try {
    const raw = localStorage.getItem(CAPSULE_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as SosCapsuleData;
  } catch {
    return null;
  }
}

export const SosBeaconPanel: React.FC<SosBeaconPanelProps> = ({
  country,
  sarMedium,
  onSarChange,
  conceptualOnly,
  userLocation,
  onUpdateUserLocation,
  onSelectPreset,
  contacts,
  onContactsChange,
  trackHistory,
  onRecordTrackPoint,
  onClearTrackHistory,
  lastSignalLostAt,
  activeBasin,
  onDownloadRescueDossierJson,
  onDownloadRescueDossierTxt,
}) => {
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );
  const [ipDiag, setIpDiag] = useState<OwnIpDiagnostics>({
    ip: 'Consultando...',
    cityRegion: '--',
    isp: '--',
    approxCoord: '--',
    source: conceptualOnly ? 'conceptual' : 'live',
  });
  const [isLoadingIp, setIsLoadingIp] = useState(false);

  const emergencyPhone = contacts.sosPhone;
  const setEmergencyPhone = (num: string) =>
    onContactsChange({ ...contacts, sosPhone: num });
  const [isTrackingGps, setIsTrackingGps] = useState(false);
  const [positions, setPositions] = useState<SosPositionPoint[]>(() => [
    {
      lat: userLocation.lat,
      lon: userLocation.lon,
      time: Date.now(),
      accuracy: 18,
    },
  ]);
  const [bearingDeg, setBearingDeg] = useState(0);
  const [kinematics, setKinematics] = useState<KinematicsSnapshot | null>(() =>
    evaluateKinematicsFromTrack(
      [
        {
          lat: userLocation.lat,
          lon: userLocation.lon,
          time: Date.now(),
          accuracy: 18,
        },
      ],
      0,
    ),
  );
  const [capsule, setCapsule] = useState<SosCapsuleData | null>(loadInitialCapsule);
  const [eventLog, setEventLog] = useState<string[]>([
    `[${new Date().toLocaleTimeString('es-ES')}] Módulo Baliza SOS local inicializado (${COUNTRY_PROFILES[country].name}).`,
  ]);

  const [isListeningVoice, setIsListeningVoice] = useState(false);
  const [voiceTranscript, setVoiceTranscript] = useState('Esperando comando de voz...');
  const [copyFeedback, setCopyFeedback] = useState<string | null>(null);

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const userMarkerRef = useRef<L.CircleMarker | null>(null);
  const pathLineRef = useRef<L.Polyline | null>(null);
  const projLineRef = useRef<L.Polyline | null>(null);
  const watchIdRef = useRef<number | null>(null);

  const appendLog = useCallback((msg: string) => {
    const line = `[${new Date().toLocaleTimeString('es-ES')}] ${msg}`;
    setEventLog((prev) => [line, ...prev].slice(0, 40));
  }, []);

  // Sync default emergency phone when country changes
  useEffect(() => {
    const suggested = EMERGENCY_PHONES[country]?.number;
    if (suggested && suggested !== contacts.sosPhone && (contacts.sosPhone === '123' || contacts.sosPhone === '131' || contacts.sosPhone === '911' || contacts.sosPhone === '119' || contacts.sosPhone === '112')) {
      onContactsChange({ ...contacts, sosPhone: suggested });
    }
  }, [country]);

  // Monitor browser online/offline state
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      appendLog('Conexión de red restablecida.');
    };
    const handleOffline = () => {
      setIsOnline(false);
      appendLog('Sin conexión a red: operando con cápsula local guardada.');
    };
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [appendLog]);

  const runIpLookup = useCallback(async () => {
    setIsLoadingIp(true);
    try {
      const diag = await fetchOwnIpDiagnostics(
        conceptualOnly,
        userLocation.lat,
        userLocation.lon,
      );
      setIpDiag(diag);
      appendLog(`Diagnóstico de red actualizado (${diag.cityRegion}).`);
    } finally {
      setIsLoadingIp(false);
    }
  }, [conceptualOnly, userLocation.lat, userLocation.lon, appendLog]);

  useEffect(() => {
    runIpLookup();
  }, [conceptualOnly]);

  // Initialize dedicated Leaflet map for SOS tracking & projection
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = L.map(mapContainerRef.current, {
      zoomControl: true,
      attributionControl: true,
    }).setView([userLocation.lat, userLocation.lon], 14);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: 'OpenStreetMap',
      maxZoom: 18,
    }).addTo(map);

    const pathLine = L.polyline([], { color: '#22d3ee', weight: 3 }).addTo(map);
    const projLine = L.polyline([], {
      color: '#f59e0b',
      weight: 2.5,
      dashArray: '6 6',
    }).addTo(map);

    const userMarker = L.circleMarker([userLocation.lat, userLocation.lon], {
      radius: 8,
      color: '#ffffff',
      fillColor: '#10b981',
      fillOpacity: 1,
      weight: 2,
    })
      .bindPopup(`<strong>${userLocation.label}</strong>`)
      .addTo(map);

    mapRef.current = map;
    pathLineRef.current = pathLine;
    projLineRef.current = projLine;
    userMarkerRef.current = userMarker;

    window.setTimeout(() => map.invalidateSize(), 80);

    return () => {
      if (watchIdRef.current !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Update map layers & offline capsule whenever positions change
  const recordNewPoint = useCallback(
    (lat: number, lon: number, accuracy: number) => {
      const nextPt: SosPositionPoint = {
        lat,
        lon,
        time: Date.now(),
        accuracy,
      };

      setPositions((prev) => {
        const nextTrack = [...prev, nextPt].slice(-120);
        const snap = evaluateKinematicsFromTrack(nextTrack, bearingDeg);
        if (snap) {
          setBearingDeg(snap.bearingDeg);
          setKinematics(snap);

          const nextCapsule: SosCapsuleData = {
            lat: Number(snap.lat.toFixed(6)),
            lon: Number(snap.lon.toFixed(6)),
            speedKmh: snap.speedKmh,
            mode: snap.modeLabel,
            bearingDeg: snap.bearingDeg,
            projLat: snap.projLat,
            projLon: snap.projLon,
            country,
            sarMedium,
            timestamp: new Date().toISOString(),
          };
          setCapsule(nextCapsule);
          try {
            localStorage.setItem(CAPSULE_STORAGE_KEY, JSON.stringify(nextCapsule));
          } catch {
            // Storage quota ignored cleanly
          }

          onRecordTrackPoint({
            lat: Number(snap.lat.toFixed(6)),
            lon: Number(snap.lon.toFixed(6)),
            accuracyM: Math.round(snap.accuracyM),
            speedKmh: snap.speedKmh,
            mode: snap.modeLabel,
            timestamp: new Date().toISOString(),
            online: typeof navigator !== 'undefined' ? navigator.onLine : true,
          });

          if (mapRef.current && userMarkerRef.current && pathLineRef.current && projLineRef.current) {
            userMarkerRef.current.setLatLng([snap.lat, snap.lon]);
            pathLineRef.current.setLatLngs(
              nextTrack.map((p): [number, number] => [p.lat, p.lon]),
            );
            projLineRef.current.setLatLngs([
              [snap.lat, snap.lon],
              [snap.projLat, snap.projLon],
            ]);
            mapRef.current.setView([snap.lat, snap.lon], Math.max(mapRef.current.getZoom(), 14));
          }
        }
        return nextTrack;
      });

      onUpdateUserLocation({
        lat: Number(lat.toFixed(5)),
        lon: Number(lon.toFixed(5)),
        label: 'Baliza GPS Activa',
        isGps: true,
      });
    },
    [bearingDeg, country, sarMedium, onUpdateUserLocation, onRecordTrackPoint],
  );

  const handleStartGpsTracking = useCallback(() => {
    if (!navigator.geolocation) {
      appendLog('Geolocalización no soportada en este navegador.');
      return;
    }
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
    }
    setIsTrackingGps(true);
    appendLog('Seguimiento GPS propio activado.');
    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        recordNewPoint(pos.coords.latitude, pos.coords.longitude, pos.coords.accuracy);
      },
      (err) => {
        setIsTrackingGps(false);
        appendLog(`Permiso GPS no disponible: ${err.message}`);
      },
      { enableHighAccuracy: true, maximumAge: 5000 },
    );
  }, [appendLog, recordNewPoint]);

  const handleStopGpsTracking = () => {
    if (watchIdRef.current !== null && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setIsTrackingGps(false);
    appendLog('Seguimiento GPS pausado.');
  };

  const handleSimulateLocalStep = () => {
    const last = positions[positions.length - 1] || {
      lat: userLocation.lat,
      lon: userLocation.lon,
      time: Date.now() - 4000,
      accuracy: 12,
    };
    const nextLat = Number((last.lat + 0.0011).toFixed(6));
    const nextLon = Number((last.lon + 0.0008).toFixed(6));
    recordNewPoint(nextLat, nextLon, 10);
    appendLog(`Paso cinemático simulado registrado (${nextLat}, ${nextLon}).`);
  };

  const handleStartVoiceCommand = () => {
    const win = window as unknown as {
      SpeechRecognition?: SpeechRecognitionCtor;
      webkitSpeechRecognition?: SpeechRecognitionCtor;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) {
      setVoiceTranscript('SpeechRecognition no disponible en este navegador.');
      appendLog('Control por voz no soportado en este navegador.');
      return;
    }

    const rec = new SpeechRec();
    rec.lang = country === 'US' ? 'en-US' : 'es-CO';
    rec.interimResults = false;
    setIsListeningVoice(true);
    setVoiceTranscript('Escuchando comando...');

    rec.onresult = (event) => {
      const text = event.results[0]?.[0]?.transcript?.trim() || '';
      setVoiceTranscript(`"${text}"`);
      appendLog(`Comando de voz detectado: "${text}"`);
      const lower = text.toLowerCase();

      if (
        lower.includes('sos') ||
        lower.includes('emergencia') ||
        lower.includes('ayuda') ||
        lower.includes('socorro') ||
        lower.includes('llamar')
      ) {
        handleStartGpsTracking();
        onSarChange(sarMedium, sarMedium === 'AGUA' ? 12000 : sarMedium === 'AIRE' ? 406000000 : 45);
        appendLog('Protocolo SOS por voz activado: rastreo GPS iniciado y enlaces de socorro listos.');
      } else if (lower.includes('agua') || lower.includes('mar')) {
        onSarChange('AGUA', 12000);
        appendLog('Espectro SAR cambiado a AGUA (12 kHz) por voz.');
      } else if (lower.includes('aire') || lower.includes('aéreo')) {
        onSarChange('AIRE', 406000000);
        appendLog('Espectro SAR cambiado a AIRE (406 MHz) por voz.');
      } else if (lower.includes('tierra')) {
        onSarChange('TIERRA', 45);
        appendLog('Espectro SAR cambiado a TIERRA (45 Hz) por voz.');
      } else if (lower.includes('cali')) {
        onSelectPreset('cali');
      } else if (lower.includes('tokio') || lower.includes('japón')) {
        onSelectPreset('tokyo');
      } else if (lower.includes('valparaíso')) {
        onSelectPreset('valparaiso');
      } else if (lower.includes('méxico')) {
        onSelectPreset('cdmx');
      } else if (lower.includes('buenaventura')) {
        onSelectPreset('buenaventura');
      }
    };

    rec.onerror = () => {
      setIsListeningVoice(false);
      appendLog('Lectura de micrófono cancelada o sin permiso.');
    };

    rec.onend = () => {
      setIsListeningVoice(false);
    };

    rec.start();
  };

  const activeLat = kinematics?.lat ?? userLocation.lat;
  const activeLon = kinematics?.lon ?? userLocation.lon;
  const activeSpeed = kinematics?.speedKmh ?? 0;
  const activeMode = kinematics?.modeLabel ?? 'Estático (< 1 km/h)';

  const sosPlainMessage = useMemo(() => {
    return `SOS EMERGENCIA (${contacts.userName || 'Usuario Local'}): Ultima ubicacion ${activeLat.toFixed(
      6,
    )}, ${activeLon.toFixed(6)} (https://maps.google.com/?q=${activeLat.toFixed(
      6,
    )},${activeLon.toFixed(6)}) | Estado: ${activeMode} (${activeSpeed.toFixed(
      1,
    )} km/h) | Cuenca ${activeBasin.name} · Espera Firme [${activeBasin.stagingPoint[0].toFixed(
      4,
    )}, ${activeBasin.stagingPoint[1].toFixed(4)}]`;
  }, [contacts.userName, activeLat, activeLon, activeMode, activeSpeed, activeBasin]);

  const smsHref = `sms:${emergencyPhone.trim() || '123'}?body=${encodeURIComponent(sosPlainMessage)}`;
  const telHref = `tel:${emergencyPhone.trim() || '123'}`;

  const handleCopySos = async () => {
    try {
      await navigator.clipboard.writeText(sosPlainMessage);
      setCopyFeedback('Mensaje SOS y coordenadas copiados al portapapeles.');
      window.setTimeout(() => setCopyFeedback(null), 3000);
    } catch {
      setCopyFeedback('Selecciona y copia el mensaje desde la cápsula.');
    }
  };

  const handleClearCapsule = () => {
    setCapsule(null);
    try {
      localStorage.removeItem(CAPSULE_STORAGE_KEY);
    } catch {
      // Ignore cleanly
    }
    appendLog('Cápsula offline local eliminada.');
  };

  return (
    <div className="space-y-4">
      {/* Header Banner */}
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-[#0F141E] px-4 py-3">
        <div>
          <h2 className="text-sm font-semibold text-slate-100">
            Baliza SOS Personal · Geolocalización, Voz y Cinemática Offline
          </h2>
          <p className="text-xs text-slate-400">
            Basado en permisos explícitos del dispositivo · Respaldo local en almacenamiento sin conexión
          </p>
        </div>
        <div
          className={`flex items-center gap-1.5 font-mono text-xs font-semibold ${
            isOnline ? 'text-emerald-400' : 'text-rose-400'
          }`}
        >
          {isOnline ? <Wifi className="h-3.5 w-3.5" /> : <WifiOff className="h-3.5 w-3.5" />}
          <span>
            {isOnline
              ? '● Conectado en línea'
              : '▲ Modo offline · Usando cápsula local'}
          </span>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        {/* Left Column: Own Network Diagnostics + Voice Control + Emergency Contact */}
        <div className="space-y-4 xl:col-span-4">
          <section className="rounded-xl border border-slate-800 bg-[#0F141E] p-4">
            <div className="mb-3 flex items-center justify-between gap-2 border-b border-slate-800 pb-2">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-cyan-300">
                1. Diagnóstico de Red Propia
              </h3>
              <span className="font-mono text-[11px] text-slate-400">
                {ipDiag.source === 'live'
                  ? 'Sesión IP'
                  : ipDiag.source === 'conceptual'
                    ? 'Local'
                    : 'Offline'}
              </span>
            </div>

            <div className="divide-y divide-slate-800/70 font-mono text-xs tabular-nums">
              <div className="flex justify-between gap-2 py-1.5">
                <span className="text-slate-400">IP Pública:</span>
                <span className="text-slate-100">{ipDiag.ip}</span>
              </div>
              <div className="flex justify-between gap-2 py-1.5">
                <span className="text-slate-400">Ciudad / Región:</span>
                <span className="text-slate-100 text-right">{ipDiag.cityRegion}</span>
              </div>
              <div className="flex justify-between gap-2 py-1.5">
                <span className="text-slate-400">Proveedor (ISP):</span>
                <span className="text-slate-100 truncate max-w-[180px]" title={ipDiag.isp}>
                  {ipDiag.isp}
                </span>
              </div>
              <div className="flex justify-between gap-2 py-1.5">
                <span className="text-slate-400">Coord. Red (Aprox):</span>
                <span className="text-cyan-300">{ipDiag.approxCoord}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={runIpLookup}
              disabled={isLoadingIp}
              className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-100 transition-colors hover:border-cyan-500/60 disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isLoadingIp ? 'animate-spin' : ''}`} />
              <span>Actualizar Diagnóstico de Red</span>
            </button>
          </section>

          <section className="rounded-xl border border-slate-800 bg-[#0F141E] p-4">
            <h3 className="mb-2 border-b border-slate-800 pb-2 text-xs font-semibold uppercase tracking-wide text-cyan-300">
              2. Control por Voz (Manos Libres)
            </h3>
            <p className="mb-3 text-xs leading-relaxed text-slate-400">
              Di <strong className="text-slate-200">&ldquo;SOS&rdquo;</strong> o{' '}
              <strong className="text-slate-200">&ldquo;Emergencia&rdquo;</strong> para iniciar el GPS y sincronizar el espectro SAR, o dicta{' '}
              <strong className="text-slate-200">&ldquo;Agua / Aire / Tierra&rdquo;</strong> o una ciudad.
            </p>
            <button
              type="button"
              onClick={handleStartVoiceCommand}
              className={`flex w-full items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                isListeningVoice
                  ? 'border-amber-400 bg-amber-500/15 text-amber-200'
                  : 'border-cyan-500/60 bg-cyan-500/15 text-cyan-200 hover:bg-cyan-500/25'
              }`}
            >
              <Mic className="h-3.5 w-3.5" />
              <span>
                {isListeningVoice
                  ? 'Escuchando comando de voz...'
                  : 'Activar Micrófono (Comando Voz)'}
              </span>
            </button>
            <div className="mt-2.5 flex justify-between gap-2 rounded-lg border border-slate-800 bg-[#05080f] px-3 py-2 font-mono text-[11px]">
              <span className="text-slate-400 shrink-0">Última frase:</span>
              <span className="text-cyan-300 truncate">{voiceTranscript}</span>
            </div>
          </section>

          <section className="rounded-xl border border-slate-800 bg-[#0F141E] p-4">
            <h3 className="mb-2 border-b border-slate-800 pb-2 text-xs font-semibold uppercase tracking-wide text-cyan-300">
              3. Identidad y Contactos de Socorro
            </h3>

            <label htmlFor="userNameSosInput" className="mb-1 block text-xs text-slate-400">
              Nombre / Identificador del Usuario
            </label>
            <input
              id="userNameSosInput"
              type="text"
              value={contacts.userName}
              onChange={(e) => onContactsChange({ ...contacts, userName: e.target.value })}
              placeholder="Usuario Cali - Comuna 17"
              className="mb-2.5 w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-1.5 font-mono text-xs text-slate-100 focus:border-cyan-500 focus:outline-none"
            />

            <div className="mb-2 grid grid-cols-3 gap-1.5">
              {(Object.keys(EMERGENCY_PHONES) as CountryCode[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setEmergencyPhone(EMERGENCY_PHONES[code].number)}
                  className={`rounded border px-2 py-1 font-mono text-[11px] font-semibold transition-colors ${
                    emergencyPhone === EMERGENCY_PHONES[code].number
                      ? 'border-cyan-400/70 bg-cyan-500/15 text-cyan-200'
                      : 'border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-600'
                  }`}
                  title={EMERGENCY_PHONES[code].label}
                >
                  {code} · {EMERGENCY_PHONES[code].number}
                </button>
              ))}
            </div>

            <div className="mb-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <div>
                <label htmlFor="sosPhoneInput" className="mb-1 block text-xs text-slate-400">
                  Teléfono Socorro
                </label>
                <input
                  id="sosPhoneInput"
                  type="text"
                  value={emergencyPhone}
                  onChange={(e) => setEmergencyPhone(e.target.value)}
                  placeholder="123"
                  className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-1.5 font-mono text-xs text-slate-100 focus:border-cyan-500 focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="familyPhoneInput" className="mb-1 block text-xs text-slate-400">
                  Contacto Familiar / Red
                </label>
                <input
                  id="familyPhoneInput"
                  type="text"
                  value={contacts.familyPhone}
                  onChange={(e) => onContactsChange({ ...contacts, familyPhone: e.target.value })}
                  placeholder="+573000000000"
                  className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-1.5 font-mono text-xs text-slate-100 focus:border-cyan-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-2">
              <a
                href={smsHref}
                className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-rose-600 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-rose-500"
              >
                <ShieldAlert className="h-3.5 w-3.5" />
                <span>Preparar SMS con Coordenadas</span>
              </a>
              <div className="grid grid-cols-2 gap-2">
                <a
                  href={telHref}
                  className="flex items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-100 transition-colors hover:border-cyan-500/60"
                >
                  <Phone className="h-3.5 w-3.5" />
                  <span>Llamar ({emergencyPhone || '123'})</span>
                </a>
                <button
                  type="button"
                  onClick={handleCopySos}
                  className="flex items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-100 transition-colors hover:border-cyan-500/60"
                >
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copiar SOS</span>
                </button>
              </div>
              {copyFeedback && (
                <p className="font-mono text-[11px] text-emerald-400">{copyFeedback}</p>
              )}
            </div>
          </section>
        </div>

        {/* Center Column: Dedicated GPS Map + Kinematics Telemetry */}
        <div className="space-y-4 xl:col-span-5">
          <section className="rounded-xl border border-slate-800 bg-[#0F141E] p-3.5">
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-200">
                Trayectoria GPS y Proyección de Rumbo (15 min)
              </span>
              <span className="font-mono text-[11px] text-amber-300 tabular-nums">
                Puntos: {positions.length} · Rumbo: {kinematics?.bearingDeg ?? 0}°
              </span>
            </div>
            <div
              ref={mapContainerRef}
              className="h-[380px] w-full rounded-lg border border-slate-800 bg-[#04070e]"
            />
          </section>

          <section className="rounded-xl border border-slate-800 bg-[#0F141E] p-4">
            <h3 className="mb-2 border-b border-slate-800 pb-2 text-xs font-semibold uppercase tracking-wide text-cyan-300">
              Telemetría Cinemática del Dispositivo
            </h3>
            <div className="divide-y divide-slate-800/70 font-mono text-xs tabular-nums">
              <div className="flex justify-between gap-2 py-1.5">
                <span className="text-slate-400">Coordenadas GPS Exactas:</span>
                <span className="text-slate-100">
                  {activeLat.toFixed(6)}, {activeLon.toFixed(6)} (±
                  {Math.round(kinematics?.accuracyM ?? 0)} m)
                </span>
              </div>
              <div className="flex justify-between gap-2 py-1.5">
                <span className="text-slate-400">Distancia Recorrida (Tramo):</span>
                <span className="text-slate-100">{kinematics?.totalDistanceM ?? 0} m</span>
              </div>
              <div className="flex justify-between gap-2 py-1.5">
                <span className="text-slate-400">Velocidad Estimada:</span>
                <span className="text-cyan-300">{activeSpeed.toFixed(1)} km/h</span>
              </div>
              <div className="flex justify-between gap-2 py-1.5">
                <span className="text-slate-400">Modo de Desplazamiento:</span>
                <span className="text-emerald-400">{activeMode}</span>
              </div>
              <div className="flex justify-between gap-2 py-1.5">
                <span className="text-slate-400">Proyección 15 min:</span>
                <span className="text-amber-300">
                  {kinematics
                    ? `${kinematics.projLat.toFixed(5)}, ${kinematics.projLon.toFixed(5)} (${kinematics.bearingDeg}°)`
                    : '--'}
                </span>
              </div>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={isTrackingGps ? handleStopGpsTracking : handleStartGpsTracking}
                className={`flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                  isTrackingGps
                    ? 'border border-amber-400 bg-amber-500/20 text-amber-200'
                    : 'bg-emerald-400 text-slate-950 hover:bg-emerald-300'
                }`}
              >
                <Navigation className="h-3.5 w-3.5" />
                <span>
                  {isTrackingGps ? 'Pausar Seguimiento GPS' : 'Activar Seguimiento GPS'}
                </span>
              </button>
              <button
                type="button"
                onClick={handleSimulateLocalStep}
                className="flex items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 transition-colors hover:border-cyan-500/60"
              >
                <span>Simular Paso Cinemático</span>
              </button>
            </div>
          </section>
        </div>

        {/* Right Column: Rescue Dossier + Offline Capsule + Signal-Loss Log */}
        <div className="space-y-4 xl:col-span-3">
          <section className="rounded-xl border border-slate-800 bg-[#0F141E] p-4">
            <h3 className="mb-2 border-b border-slate-800 pb-2 text-xs font-semibold uppercase tracking-wide text-amber-300">
              Expediente Rescate (Offline)
            </h3>
            <p className="mb-2.5 text-xs leading-relaxed text-slate-400">
              Incluye última posición GPS, instante de pérdida de señal, contactos y ruta hacia terreno firme ({activeBasin.key}).
            </p>
            <div className="mb-3 space-y-2">
              <button
                type="button"
                onClick={onDownloadRescueDossierJson}
                className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-amber-400 px-3 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-amber-300"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Descargar Expediente (.json)</span>
              </button>
              <button
                type="button"
                onClick={onDownloadRescueDossierTxt}
                className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-cyan-500/60 bg-cyan-500/15 px-3 py-2 text-xs font-semibold text-cyan-200 transition-colors hover:bg-cyan-500/25"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Descargar Ficha Legible (.txt)</span>
              </button>
            </div>
            <pre className="telemetry-scroll max-h-[140px] overflow-auto rounded-lg border border-slate-800 bg-[#05080f] p-3 font-mono text-[11px] leading-relaxed text-cyan-300">
              {capsule
                ? JSON.stringify(capsule, null, 2)
                : 'Sin cápsula previa. Activa el GPS o simula un paso.'}
            </pre>

            <div className="mt-2.5 grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={!capsule}
                onClick={() =>
                  capsule &&
                  downloadTextFile(
                    `hydron_capsula_offline_${Date.now()}.json`,
                    JSON.stringify(capsule, null, 2),
                    'application/json',
                  )
                }
                className="flex items-center justify-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-slate-200 transition-colors hover:border-cyan-500/60 disabled:opacity-40"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Cápsula</span>
              </button>
              <button
                type="button"
                onClick={handleClearCapsule}
                className="flex items-center justify-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-slate-200 transition-colors hover:border-rose-500/60 hover:text-rose-300"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Borrar</span>
              </button>
            </div>
          </section>

          <section className="rounded-xl border border-slate-800 bg-[#0F141E] p-4">
            <div className="mb-2 flex items-center justify-between gap-2 border-b border-slate-800 pb-2">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-cyan-300">
                Bitácora Rastreo & Pérdida Señal ({trackHistory.length})
              </h3>
              <button
                type="button"
                onClick={onClearTrackHistory}
                className="text-[11px] font-medium text-slate-400 hover:text-rose-300"
              >
                Limpiar
              </button>
            </div>
            {lastSignalLostAt && (
              <p className="mb-2 font-mono text-[11px] text-rose-400">
                Última pérdida señal: {new Date(lastSignalLostAt).toLocaleString('es-ES')}
              </p>
            )}
            <div className="telemetry-scroll max-h-[150px] space-y-1 overflow-y-auto rounded-lg border border-slate-800 bg-[#05080f] p-2.5 font-mono text-[10px] leading-relaxed text-slate-300 tabular-nums">
              {trackHistory
                .slice()
                .reverse()
                .map((pt, idx) => (
                  <div key={`${pt.timestamp}-${idx}`} className="border-b border-slate-800/60 pb-1">
                    <span>
                      [{new Date(pt.timestamp).toLocaleTimeString('es-ES')}] {pt.lat.toFixed(5)},{' '}
                      {pt.lon.toFixed(5)} · {pt.speedKmh.toFixed(1)} km/h
                    </span>
                    {pt.signalLostEvent && (
                      <span className="ml-1 font-semibold text-rose-400">
                        [PÉRDIDA SEÑAL]
                      </span>
                    )}
                  </div>
                ))}
            </div>
            <div className="telemetry-scroll mt-2 max-h-[100px] space-y-1 overflow-y-auto rounded-lg border border-slate-800 bg-[#05080f] p-2 font-mono text-[10px] text-slate-400">
              {eventLog.map((entry, idx) => (
                <div key={idx}>{entry}</div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
