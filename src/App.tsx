import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { LedgerBulletinPanel } from './components/LedgerBulletinPanel';
import { LogicInspectorPanel } from './components/LogicInspectorPanel';
import { OverviewPanel } from './components/OverviewPanel';
import { PWAInstallButton } from './components/PWAInstallButton';
import { SidebarControls } from './components/SidebarControls';
import { SosBeaconPanel } from './components/SosBeaconPanel';
import { GLOBAL_BASINS } from './data/basins';
import {
  CODE_SAMPLES,
  COORDINATE_PRESETS,
  COUNTRY_PROFILES,
} from './data/profiles';
import { useK0StealthLoop } from './hooks/useK0StealthLoop';
import {
  build5DPackageJson,
  buildBulletinText,
  buildLiveNewsFeed,
  buildMachineCoupledFrame,
  buildMirrorPulseCanonicalMessage,
  buildRescueDossierJson,
  buildRescueDossierText,
  buildUnifiedMultiHazardNodes,
  computeInverseDailyAnalysis,
  computeRescueCorridor,
  computeSolarLunarCycles,
  computeSpectrumBars,
  deriveBinaryState,
  deriveVectorAndSeed,
  downloadTextFile,
  encryptBundleAesGcm,
  evaluateRockslideRisk,
  executeMirrorPulsePacket,
  executeNesmonitorRfSync,
  extractEmailsAndPhonesFromText,
  fetchBasinSoilMoistureStatus,
  fetchClimateRealVsInverse,
  fetchEonetMultiHazardEvents,
  fetchMarineTides,
  fetchOpenSatellites,
  fetchUsgsQuakes,
  filterNodesByHazard,
  filterQuakesByDepth,
  haversineMeters,
  inferCountryFromPlace,
  inspectAndSanitizeCode,
  pickDeviceContactsWithPermission,
  resolveBandIsWide,
  rotateEphemeralSeed,
  scanInternalAppBuffers,
  sha256Hex,
  verifyHmacSha256Hex,
} from './services/telemetry';
import type { SatelliteRawNode } from './services/telemetry';
import type {
  AstroCycleData,
  AuthorMetadata,
  BandMode,
  BasinKey,
  ClimateComparison,
  CountryCode,
  DepthFilter,
  DimensionMode,
  DiscoveredContactRecord,
  GeotechSoilStatus,
  HazardFilter,
  HypersphereMode,
  IptvCountryCode,
  LandslideModel,
  LedgerEntry,
  MarineTelemetry,
  MirrorPulseState,
  NesmonitorConfig,
  NesmonitorSyncState,
  QuakeEvent,
  SampleType,
  SarMedium,
  SatelliteGroup,
  ScopeMode,
  SosContactsConfig,
  SphereDensity,
  TabId,
  TimeWindowDays,
  TransportMode,
  UnifiedNode5D,
  UserLocationState,
  UserTrackPoint,
  VolcanoEvent,
} from './types/hydron';

const LEDGER_STORAGE_KEY = 'q5d_unified_ledger';
const TRACK_HISTORY_STORAGE_KEY = 'sar_user_track_history';
const CONTACTS_STORAGE_KEY = 'hydron_sos_contacts';
const OFFLINE_BUNDLE_STORAGE_KEY = 'hydron_offline_bundle_v1';

function loadInitialLedger(): LedgerEntry[] {
  try {
    const raw = localStorage.getItem(LEDGER_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadInitialTrackHistory(): UserTrackPoint[] {
  try {
    const raw = localStorage.getItem(TRACK_HISTORY_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // Ignore cleanly
  }
  return [
    {
      lat: 3.412917,
      lon: -76.527135,
      accuracyM: 18,
      speedKmh: 0,
      mode: 'Estático (Punto Inicial)',
      timestamp: new Date().toISOString(),
      online: typeof navigator !== 'undefined' ? navigator.onLine : true,
    },
  ];
}

function loadInitialContacts(): SosContactsConfig {
  try {
    const raw = localStorage.getItem(CONTACTS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as SosContactsConfig;
      if (parsed && typeof parsed.sosPhone === 'string') return parsed;
    }
  } catch {
    // Ignore cleanly
  }
  return {
    userName: 'Usuario Cali - Comuna 17',
    sosPhone: '123',
    familyPhone: '+573000000000',
  };
}

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [scope, setScope] = useState<ScopeMode>('GLOBAL');
  const [dimension, setDimension] = useState<DimensionMode>('3D');
  const [sphereDensity, setSphereDensity] = useState<SphereDensity>(480);
  const [showMesh1, setShowMesh1] = useState(true);
  const [showMesh2, setShowMesh2] = useState(true);
  const [reliefZ, setReliefZ] = useState(1.3);
  const [days, setDays] = useState<TimeWindowDays>(30);
  const [windowLabel, setWindowLabel] = useState('1 Mes');
  const [utcClock, setUtcClock] = useState(() =>
    new Date().toISOString().slice(11, 19),
  );

  // Controls state
  const [lat, setLat] = useState('3.412917');
  const [lon, setLon] = useState('-76.527135');
  const [country, setCountry] = useState<CountryCode>('CO');
  const [countryAutoMode, setCountryAutoMode] = useState(true);
  const [bandMode, setBandMode] = useState<BandMode>('AUTO');
  const [radiusKm, setRadiusKm] = useState('600');
  const [minMag, setMinMag] = useState('4.0');
  const [depthFilter, setDepthFilter] = useState<DepthFilter>('ALL');
  const [hazardFilter, setHazardFilter] = useState<HazardFilter>('ALL');
  const [sarMedium, setSarMedium] = useState<SarMedium>('TIERRA');
  const [sarHz, setSarHz] = useState(45);
  const [resonanceHz, setResonanceHz] = useState(440);
  const [conceptualOnly, setConceptualOnly] = useState(false);
  const [autoSync, setAutoSync] = useState(true);
  const [userLocation, setUserLocation] = useState<UserLocationState>({
    lat: 3.412917,
    lon: -76.527135,
    label: 'Base Usuario (Cali)',
    isGps: false,
  });
  const [newQuakeNotice, setNewQuakeNotice] = useState<string | null>(null);
  const lastTopQuakeIdRef = useRef<string | null>(null);

  // Code inspector & metadata state
  const [code, setCode] = useState(CODE_SAMPLES.ASM);
  const [metadata, setMetadata] = useState<AuthorMetadata>({
    author: '',
    organization: '',
    referenceId: 'HYDRON-LOCAL-01',
  });

  // Satellite & Telemetry state
  const [satGroup, setSatGroup] = useState<SatelliteGroup>('weather');
  const [rawSatellites, setRawSatellites] = useState<SatelliteRawNode[]>([]);
  const [satSource, setSatSource] = useState<'live' | 'conceptual'>('live');
  const [satError, setSatError] = useState<string | undefined>(undefined);
  const [isSyncing, setIsSyncing] = useState(false);
  const [gpsStatus, setGpsStatus] = useState<string | null>(null);
  const [rawQuakes, setRawQuakes] = useState<QuakeEvent[]>([]);
  const [eonetEvents, setEonetEvents] = useState<VolcanoEvent[]>([]);
  const [quakesSource, setQuakesSource] = useState<'live' | 'conceptual'>('live');
  const [quakesError, setQuakesError] = useState<string | undefined>(undefined);
  const [allNodes, setAllNodes] = useState<UnifiedNode5D[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [globalAttenuation, setGlobalAttenuation] = useState(0);

  // Astro & Climate comparison
  const [astro, setAstro] = useState<AstroCycleData>(() => computeSolarLunarCycles());
  const [climateComparison, setClimateComparison] = useState<ClimateComparison>({
    status: 'loading',
    real: { temperatureC: null, windSpeedKmh: null, windDirDeg: null, pressureHpa: null },
    inverse: { temperatureC: null, windSpeedKmh: null, windDirDeg: null, pressureHpa: null },
    tempGradientC: 0,
    windGradientKmh: 0,
    source: 'conceptual',
  });

  const [marine, setMarine] = useState<MarineTelemetry>({
    waveHeight: null,
    wavePeriod: null,
    swellHeight: null,
    status: 'loading',
  });
  const [landslide, setLandslide] = useState<LandslideModel>({
    risk: 'BAJO',
    rainMm: 0,
    soilMoisture: 0.22,
    maxQuakeMag: 0,
    score: 26,
    status: 'loading',
  });
  const [activeBasinKey, setActiveBasinKey] = useState<BasinKey>('CALI');
  const [iptvCountry, setIptvCountry] = useState<IptvCountryCode>('co');
  const [showLiquefaction, setShowLiquefaction] = useState(true);
  const [showSafeRoutes, setShowSafeRoutes] = useState(true);
  const activeBasin = GLOBAL_BASINS[activeBasinKey];
  const [soilStatus, setSoilStatus] = useState<GeotechSoilStatus>({
    basinKey: 'CALI',
    soilMoisture: 0.3,
    rainMm: 0,
    dynamicLiqIndex: GLOBAL_BASINS.CALI.baseLiqScore,
    source: 'conceptual',
  });
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );
  const [lastSignalLostAt, setLastSignalLostAt] = useState<string | null>(null);
  const [trackHistory, setTrackHistory] = useState<UserTrackPoint[]>(loadInitialTrackHistory);
  const [contacts, setContacts] = useState<SosContactsConfig>(loadInitialContacts);
  const [isListeningVoice, setIsListeningVoice] = useState(false);

  // Cryptographic, ephemeral salt, AES-256 vault & K0 Mirror Pulse state
  const [sha256, setSha256] = useState('');
  const [ephemeralSaltHex, setEphemeralSaltHex] = useState('');
  const [passphrase, setPassphrase] = useState('');
  const [vaultStatus, setVaultStatus] = useState<string | null>(null);
  const [hypersphereMode, setHypersphereMode] = useState<HypersphereMode>('ESFERA_960');
  const [ownerLabel, setOwnerLabel] = useState('HYDRON-LOCAL-01');
  const [localEndpoint, setLocalEndpoint] = useState('');
  const [mirrorPulse, setMirrorPulse] = useState<MirrorPulseState | null>(null);
  const [isPulsing, setIsPulsing] = useState(false);
  const [ledger, setLedger] = useState<LedgerEntry[]>(loadInitialLedger);

  // K0 Sovereign: bucle positivo local por vector, acoplado en modo sigilo
  // (no modifica la UI; el estado vive en window.__K0_SOVEREIGN__).
  useK0StealthLoop(mirrorPulse);

  // NESMONITOR Conceptual Converter + SAR RF Sync + Permission-Gated Contacts
  const [nesmonitorConfig, setNesmonitorConfig] = useState<NesmonitorConfig>({
    deviceId: 'NES-CONV-HYDRON-01',
    stationLabel: 'Estación Sísmica & RF Local',
    intervalSec: 30,
    criticalEventTrigger: true,
    noPublicIpMode: true,
    localConverterEndpoint: '',
    syncRfOnDownload: true,
    internalScanConsent: false,
  });
  const [nesmonitorSync, setNesmonitorSync] = useState<NesmonitorSyncState | null>(null);
  const [isSyncingNes, setIsSyncingNes] = useState(false);
  const [discoveredContacts, setDiscoveredContacts] = useState<DiscoveredContactRecord[]>([]);
  const [scanFeedback, setScanFeedback] = useState<string | null>(null);
  const wasCriticalNesRef = useRef(false);

  // Operational Transport Mode (Offline / Short-Band SAR / Wi-Fi) & PWA Service Worker state
  const [transportMode, setTransportMode] = useState<TransportMode>(() =>
    typeof navigator !== 'undefined' && !navigator.onLine ? 'OFFLINE_LOCAL' : 'WIFI_FULL',
  );
  const [swReady, setSwReady] = useState(false);
  const [offlineSnapshotSavedAt, setOfflineSnapshotSavedAt] = useState<string | null>(() => {
    try {
      const raw = localStorage.getItem(OFFLINE_BUNDLE_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { savedAtUtc?: string };
        return parsed.savedAtUtc || null;
      }
    } catch {
      // Ignored cleanly
    }
    return null;
  });

  useEffect(() => {
    if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
      navigator.serviceWorker.ready
        .then(() => setSwReady(true))
        .catch(() => setSwReady(false));
    }
  }, []);

  // Monitor online/offline state and stamp signal loss event onto last known track point
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setGpsStatus('Conexión de red restablecida.');
    };
    const handleOffline = () => {
      const lostIso = new Date().toISOString();
      setIsOnline(false);
      setLastSignalLostAt(lostIso);
      setTrackHistory((prev) => {
        if (prev.length === 0) return prev;
        const updated = [...prev];
        updated[updated.length - 1] = {
          ...updated[updated.length - 1],
          online: false,
          signalLostEvent: lostIso,
        };
        try {
          localStorage.setItem(TRACK_HISTORY_STORAGE_KEY, JSON.stringify(updated));
        } catch {
          // Ignore storage error cleanly
        }
        return updated;
      });
      setGpsStatus('Sin señal de red: última posición marcada para expediente offline.');
    };
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const handleRecordTrackPoint = useCallback((pt: UserTrackPoint) => {
    setTrackHistory((prev) => {
      const next = [...prev, pt].slice(-100);
      try {
        localStorage.setItem(TRACK_HISTORY_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota cleanly
      }
      return next;
    });
  }, []);

  const handleClearTrackHistory = useCallback(() => {
    setTrackHistory((prev) => {
      const next = prev.slice(-1);
      try {
        localStorage.setItem(TRACK_HISTORY_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore cleanly
      }
      return next;
    });
    setLastSignalLostAt(null);
  }, []);

  const handleContactsChange = useCallback((next: SosContactsConfig) => {
    setContacts(next);
    try {
      localStorage.setItem(CONTACTS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore cleanly
    }
  }, []);

  // Live UTC Clock
  useEffect(() => {
    const id = window.setInterval(() => {
      setUtcClock(new Date().toISOString().slice(11, 19));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const filteredQuakes = useMemo(
    () => filterQuakesByDepth(rawQuakes, depthFilter),
    [rawQuakes, depthFilter],
  );

  // Rebuild unified multi-hazard nodes whenever satellites, filtered quakes, or EONET events update
  useEffect(() => {
    const built = buildUnifiedMultiHazardNodes(
      rawSatellites,
      filteredQuakes,
      eonetEvents,
    ).map((n) => ({
      ...n,
      attenuation: globalAttenuation,
    }));
    setAllNodes(built);
    setSelectedIndex((prev) => (built.length === 0 ? 0 : Math.min(prev, built.length - 1)));
  }, [rawSatellites, filteredQuakes, eonetEvents]);

  const filteredListNodes = useMemo(
    () => filterNodesByHazard(allNodes, hazardFilter),
    [allNodes, hazardFilter],
  );

  const selectedNode = useMemo(
    () => allNodes.find((n) => n.index === selectedIndex) || allNodes[0] || null,
    [allNodes, selectedIndex],
  );

  const rescueRoute = useMemo(
    () => computeRescueCorridor(userLocation, selectedNode, sarMedium),
    [userLocation, selectedNode, sarMedium],
  );

  const newsItems = useMemo(() => buildLiveNewsFeed(allNodes), [allNodes]);

  // Detect user location silently on entry (falls back cleanly to Cali if unavailable)
  useEffect(() => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const nextLat = Number(pos.coords.latitude.toFixed(5));
        const nextLon = Number(pos.coords.longitude.toFixed(5));
        setUserLocation({
          lat: nextLat,
          lon: nextLon,
          label: 'Ubicación Actual del Usuario',
          isGps: true,
        });
      },
      () => {
        // Keeps Cali base fallback cleanly without blocking
      },
      { timeout: 4000 },
    );
  }, []);

  // Auto-detect SAR country when AUTO mode is active
  useEffect(() => {
    if (!countryAutoMode || !selectedNode) return;
    const detected = inferCountryFromPlace(selectedNode.title);
    setCountry(detected);
  }, [countryAutoMode, selectedNode?.id]);

  // Fetch Real vs Inverse Antipodal Climate whenever selectedNode changes
  useEffect(() => {
    if (!selectedNode) return;
    let active = true;
    setClimateComparison((prev) => ({ ...prev, status: 'loading' }));
    fetchClimateRealVsInverse(selectedNode, conceptualOnly).then((res) => {
      if (active) setClimateComparison(res);
    });
    return () => {
      active = false;
    };
  }, [selectedNode?.id, conceptualOnly]);

  // Fetch Soil Moisture & Dynamic Liquefaction Index for active 1950 vs 2026 basin
  useEffect(() => {
    let active = true;
    fetchBasinSoilMoistureStatus(activeBasin, conceptualOnly).then((res) => {
      if (active) setSoilStatus(res);
    });
    return () => {
      active = false;
    };
  }, [activeBasin, conceptualOnly]);

  const profile = COUNTRY_PROFILES[country];
  const isWideBand = useMemo(
    () => resolveBandIsWide(bandMode, code),
    [bandMode, code],
  );

  // Compute SHA-256 digest whenever inputs or ephemeral salt change
  useEffect(() => {
    let active = true;
    const payload = `${code}|${scope}|${country}|${dimension}|${lat},${lon}|${sarMedium}|${resonanceHz.toFixed(1)}|${allNodes.length}|${astro.lunarAgeDays}|${ephemeralSaltHex}`;
    sha256Hex(payload).then((digest) => {
      if (active) setSha256(digest);
    });
    return () => {
      active = false;
    };
  }, [
    code,
    scope,
    country,
    dimension,
    lat,
    lon,
    sarMedium,
    resonanceHz,
    allNodes.length,
    astro.lunarAgeDays,
    ephemeralSaltHex,
  ]);

  const { seed5D, vector, binary } = useMemo(() => {
    if (!sha256) {
      return {
        seed5D: `HYDRON-MULTI-${dimension}-00000000`,
        vector: { x: '0.00', y: '0.00', z: '0.00', phi: 0 },
        binary: deriveBinaryState('c018'),
      };
    }
    return deriveVectorAndSeed(sha256, country, isWideBand, dimension, scope);
  }, [sha256, country, isWideBand, dimension, scope]);

  const spectrumBars = useMemo(
    () => computeSpectrumBars(code, profile.freqBase, sarHz),
    [code, profile.freqBase, sarHz],
  );

  const inspection = useMemo(() => inspectAndSanitizeCode(code), [code]);
  const inverse = useMemo(
    () => computeInverseDailyAnalysis(allNodes),
    [allNodes],
  );
  const machineFrame = useMemo(
    () =>
      buildMachineCoupledFrame({
        transportMode,
        sarMedium,
        sarHz,
        binary,
        basinKey: activeBasinKey,
        dynamicLiqIndex: soilStatus.dynamicLiqIndex,
        seed5D,
      }),
    [
      transportMode,
      sarMedium,
      sarHz,
      binary,
      activeBasinKey,
      soilStatus.dynamicLiqIndex,
      seed5D,
    ],
  );

  const parsedLat = Number.isFinite(parseFloat(lat)) ? parseFloat(lat) : 3.412917;
  const parsedLon = Number.isFinite(parseFloat(lon)) ? parseFloat(lon) : -76.527135;
  const parsedRadius = Number.isFinite(parseFloat(radiusKm))
    ? Math.max(50, parseFloat(radiusKm))
    : 600;
  const parsedMinMag = Number.isFinite(parseFloat(minMag)) ? parseFloat(minMag) : 4.0;

  const handleRotateSeed = useCallback(async () => {
    const context = `${country}|${dimension}|${scope}|${lat},${lon}`;
    const res = await rotateEphemeralSeed(context);
    setEphemeralSaltHex(res.ephemeralSaltHex);
    setSha256(res.digestHex);
    setVaultStatus('Semilla efímera rotada en memoria RAM.');
  }, [country, dimension, scope, lat, lon]);

  const handleExecuteMirrorPulse = useCallback(
    async (overrideDensity?: SphereDensity) => {
      const targetDensity = overrideDensity ?? sphereDensity;
      setIsPulsing(true);
      try {
        const nextPulse = await executeMirrorPulsePacket({
          prevPulseCount: mirrorPulse?.pulseCount ?? 0,
          mode: hypersphereMode,
          sphereDensity: targetDensity,
          ownerLabel,
          localEndpoint,
          seed5D,
          ephemeralKeySeed: ephemeralSaltHex || seed5D,
          allNodes,
          selectedNode,
          resonanceHz,
          astro,
          binary,
          vector,
        });
        setMirrorPulse(nextPulse);
        setGpsStatus(
          `Pulso #${nextPulse.pulseCount} · Esfera ${targetDensity} vectores · HMAC ${nextPulse.hmacSha256.slice(0, 12)}`,
        );
      } finally {
        setIsPulsing(false);
      }
    },
    [
      mirrorPulse?.pulseCount,
      hypersphereMode,
      sphereDensity,
      ownerLabel,
      localEndpoint,
      seed5D,
      ephemeralSaltHex,
      allNodes,
      selectedNode,
      resonanceHz,
      astro,
      binary,
      vector,
    ],
  );

  const handleVerifyHmac = useCallback(async () => {
    if (!mirrorPulse) return;
    const canonical = buildMirrorPulseCanonicalMessage({
      pulseCount: mirrorPulse.pulseCount,
      timestampUtc: mirrorPulse.timestampUtc,
      mode: mirrorPulse.mode,
      sphereDensity: mirrorPulse.hyperspherePoints,
      seed5D: mirrorPulse.seed5D,
      nodeCount: allNodes.length,
      resonanceHz,
      mirrorSymmetryPct: mirrorPulse.mirrorSymmetryPct,
    });
    const ok = await verifyHmacSha256Hex(
      `${ephemeralSaltHex || mirrorPulse.seed5D}|${mirrorPulse.ownerLabel}`,
      canonical,
      mirrorPulse.hmacSha256,
    );
    setMirrorPulse((prev) => (prev ? { ...prev, verified: ok } : prev));
    setGpsStatus(
      ok
        ? 'Integridad HMAC-SHA256 verificada localmente.'
        : 'El estado cambió desde el último pulso; ejecuta un nuevo Pulso de Espejo.',
    );
  }, [mirrorPulse, allNodes.length, resonanceHz, ephemeralSaltHex]);

  // Auto-generate initial sphere pulse once nodes load
  useEffect(() => {
    if (allNodes.length > 0 && !mirrorPulse && sha256) {
      handleExecuteMirrorPulse();
    }
  }, [allNodes.length, mirrorPulse, sha256, handleExecuteMirrorPulse]);

  const syncEnvironmentalData = useCallback(
    async (
      targetScope = scope,
      targetLat = parsedLat,
      targetLon = parsedLon,
      targetRadius = parsedRadius,
      targetDays = days,
      targetMinMag = parsedMinMag,
      useConceptual = conceptualOnly,
      targetSatGroup = satGroup,
    ) => {
      setIsSyncing(true);
      setAstro(computeSolarLunarCycles());
      try {
        const [satRes, quakeRes, eonetRes, marineRes, rotRes] = await Promise.all([
          fetchOpenSatellites(targetSatGroup, useConceptual),
          fetchUsgsQuakes(
            targetScope,
            targetLat,
            targetLon,
            targetRadius,
            targetDays,
            targetMinMag,
            useConceptual,
          ),
          fetchEonetMultiHazardEvents(useConceptual),
          fetchMarineTides(targetLat, targetLon, useConceptual),
          rotateEphemeralSeed(`${country}|${dimension}|${targetScope}`),
        ]);

        setRawSatellites(satRes.satellites);
        setSatSource(satRes.source);
        setSatError(satRes.error);
        if (quakeRes.events.length > 0) {
          const newest = quakeRes.events[0];
          if (lastTopQuakeIdRef.current && lastTopQuakeIdRef.current !== newest.id) {
            setNewQuakeNotice(
              `Nuevo evento M ${newest.mag.toFixed(1)} en ${newest.place}`,
            );
          }
          lastTopQuakeIdRef.current = newest.id;
        }
        setRawQuakes(quakeRes.events);
        setQuakesSource(quakeRes.source);
        setQuakesError(quakeRes.error);
        setEonetEvents(eonetRes.events);
        setMarine(marineRes);
        setEphemeralSaltHex(rotRes.ephemeralSaltHex);

        const slopeRes = await evaluateRockslideRisk(
          targetLat,
          targetLon,
          quakeRes.events,
          useConceptual,
        );
        setLandslide(slopeRes);
      } finally {
        setIsSyncing(false);
      }
    },
    [scope, parsedLat, parsedLon, parsedRadius, days, parsedMinMag, conceptualOnly, satGroup, country, dimension],
  );

  useEffect(() => {
    syncEnvironmentalData();
  }, [scope, conceptualOnly, days, minMag, satGroup]);

  // Auto-Sync 60s interval
  useEffect(() => {
    if (!autoSync) return;
    const id = window.setInterval(() => {
      syncEnvironmentalData();
    }, 60000);
    return () => window.clearInterval(id);
  }, [autoSync, syncEnvironmentalData]);

  const handleSyncNesmonitorRf = useCallback(
    async (reason: 'manual' | 'intervalo_30s' | 'evento_critico' = 'manual') => {
      setIsSyncingNes(true);
      try {
        const nextSync = await executeNesmonitorRfSync({
          prevSyncCount: nesmonitorSync?.syncCount ?? 0,
          triggerReason: reason,
          config: nesmonitorConfig,
          profile,
          sarMedium,
          sarHz,
          resonanceHz,
          binary,
          seed5D,
          activeBasin,
          soilStatus,
          allNodes,
          contacts,
          discoveredContacts,
        });
        setNesmonitorSync(nextSync);
        setGpsStatus(
          `NESMONITOR + RF #${nextSync.syncCount} (${nextSync.rfFrequencyLabel}) · ${nextSync.converterMode}`,
        );
      } finally {
        setIsSyncingNes(false);
      }
    },
    [
      nesmonitorSync?.syncCount,
      nesmonitorConfig,
      profile,
      sarMedium,
      sarHz,
      resonanceHz,
      binary,
      seed5D,
      activeBasin,
      soilStatus,
      allNodes,
      contacts,
      discoveredContacts,
    ],
  );

  // Configurable NESMONITOR Converter Interval (30s / 60s / 120s)
  useEffect(() => {
    if (!autoSync) return;
    const id = window.setInterval(() => {
      handleSyncNesmonitorRf('intervalo_30s');
    }, nesmonitorConfig.intervalSec * 1000);
    return () => window.clearInterval(id);
  }, [autoSync, nesmonitorConfig.intervalSec, handleSyncNesmonitorRf]);

  // Critical Event Trigger for NESMONITOR (M >= 5.0, tsunami, or liquefaction >= 85%)
  useEffect(() => {
    if (!nesmonitorConfig.criticalEventTrigger || allNodes.length === 0) return;
    const hasCriticalQuake = allNodes.some(
      (n) => n.type === 'QUAKE' && (n.intensity >= 5.0 || n.tsunami),
    );
    const isCritical = hasCriticalQuake || soilStatus.dynamicLiqIndex >= 85;
    if (isCritical && !wasCriticalNesRef.current) {
      wasCriticalNesRef.current = true;
      handleSyncNesmonitorRf('evento_critico');
    } else if (!isCritical) {
      wasCriticalNesRef.current = false;
    }
  }, [
    nesmonitorConfig.criticalEventTrigger,
    allNodes,
    soilStatus.dynamicLiqIndex,
    handleSyncNesmonitorRf,
  ]);

  const handleUseDeviceGps = useCallback(() => {
    if (!navigator.geolocation) {
      setGpsStatus('Geolocalización no disponible en este navegador.');
      return;
    }
    setGpsStatus('Solicitando coordenadas locales...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const nextLatNum = Number(pos.coords.latitude.toFixed(6));
        const nextLonNum = Number(pos.coords.longitude.toFixed(6));
        const nextLat = nextLatNum.toFixed(6);
        const nextLon = nextLonNum.toFixed(6);
        setLat(nextLat);
        setLon(nextLon);
        setUserLocation({
          lat: Number(pos.coords.latitude.toFixed(5)),
          lon: Number(pos.coords.longitude.toFixed(5)),
          label: 'Ubicación Actual del Usuario',
          isGps: true,
        });

        const prevPt = trackHistory[trackHistory.length - 1];
        let speedKmh = 0;
        let mode = 'Estático';
        if (prevPt) {
          const dtSec = Math.max(1, (Date.now() - new Date(prevPt.timestamp).getTime()) / 1000);
          const distM = haversineMeters(prevPt.lat, prevPt.lon, nextLatNum, nextLonNum);
          speedKmh = Number(((distM / dtSec) * 3.6).toFixed(1));
          if (speedKmh >= 15) mode = 'En Vehículo';
          else if (speedKmh >= 1.2) mode = 'Caminando';
        }
        handleRecordTrackPoint({
          lat: nextLatNum,
          lon: nextLonNum,
          accuracyM: Math.round(pos.coords.accuracy || 15),
          speedKmh,
          mode,
          timestamp: new Date().toISOString(),
          online: typeof navigator !== 'undefined' ? navigator.onLine : true,
        });

        setScope('REGIONAL');
        setGpsStatus('Coordenadas locales actualizadas y registradas en bitácora.');
        syncEnvironmentalData(
          'REGIONAL',
          parseFloat(nextLat),
          parseFloat(nextLon),
          parsedRadius,
          days,
          parsedMinMag,
          conceptualOnly,
        );
      },
      (err) => {
        setGpsStatus(`No se pudo obtener GPS: ${err.message}`);
      },
      { enableHighAccuracy: true, timeout: 6000 },
    );
  }, [
    trackHistory,
    handleRecordTrackPoint,
    parsedRadius,
    days,
    parsedMinMag,
    conceptualOnly,
    syncEnvironmentalData,
  ]);

  const handleSelectPreset = (presetId: string) => {
    const preset = COORDINATE_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    const nextLat = preset.lat.toFixed(6);
    const nextLon = preset.lon.toFixed(6);
    setLat(nextLat);
    setLon(nextLon);
    setCountryAutoMode(false);
    setCountry(preset.country);
    setScope('REGIONAL');
    setGpsStatus(`Nodo regional cargado: ${preset.label}`);
    syncEnvironmentalData(
      'REGIONAL',
      preset.lat,
      preset.lon,
      parsedRadius,
      days,
      parsedMinMag,
      conceptualOnly,
    );
  };

  const handleCountrySelectChange = (val: 'AUTO' | CountryCode) => {
    if (val === 'AUTO') {
      setCountryAutoMode(true);
      if (selectedNode) {
        setCountry(inferCountryFromPlace(selectedNode.title));
      }
    } else {
      setCountryAutoMode(false);
      setCountry(val);
    }
  };

  const handleSelectNode = (idx: number) => {
    setSelectedIndex(idx);
    const node = allNodes.find((n) => n.index === idx);
    if (!node) return;
    if (countryAutoMode) {
      setCountry(inferCountryFromPlace(node.title));
    }
    if (node.tsunami) {
      setSarMedium('AGUA');
      setSarHz(12000);
    } else if (node.depth > 140) {
      setSarMedium('AIRE');
      setSarHz(406000000);
    } else {
      setSarMedium('TIERRA');
      setSarHz(45);
    }
  };

  const handleSelectSphereMode = (density: SphereDensity, dim: DimensionMode) => {
    setSphereDensity(density);
    setDimension(dim);
    handleExecuteMirrorPulse(density);
  };

  const handleQuickMapJump = (target: 'user' | 'world') => {
    if (target === 'user') {
      setLat(userLocation.lat.toFixed(6));
      setLon(userLocation.lon.toFixed(6));
      setScope('REGIONAL');
      setDimension('2D');
      setGpsStatus(`Área de usuario (${userLocation.label}) y corredor de socorro activados.`);
      syncEnvironmentalData(
        'REGIONAL',
        userLocation.lat,
        userLocation.lon,
        parsedRadius,
        days,
        parsedMinMag,
        conceptualOnly,
      );
    } else {
      setScope('GLOBAL');
      setDimension('2D');
      setGpsStatus('Vista Mundial (2D) activada.');
      syncEnvironmentalData(
        'GLOBAL',
        parsedLat,
        parsedLon,
        parsedRadius,
        days,
        parsedMinMag,
        conceptualOnly,
      );
    }
  };

  const handleActivateGlobalMesh4D = () => {
    setScope('GLOBAL');
    setSphereDensity(960);
    setDimension('4D');
    syncEnvironmentalData(
      'GLOBAL',
      parsedLat,
      parsedLon,
      parsedRadius,
      days,
      parsedMinMag,
      conceptualOnly,
    );
  };

  const handleSelectBasin = (key: BasinKey) => {
    const basin = GLOBAL_BASINS[key];
    setActiveBasinKey(key);
    setIptvCountry(basin.iptvCode);
    const nextLat = basin.center[0].toFixed(6);
    const nextLon = basin.center[1].toFixed(6);
    setLat(nextLat);
    setLon(nextLon);
    setCountryAutoMode(false);
    setCountry(basin.country);
    setScope('REGIONAL');
    setDimension('2D');
    setGpsStatus(`Cuenca geotécnica cargada: ${basin.name} (Vs30 ${basin.vs30} m/s)`);
    syncEnvironmentalData(
      'REGIONAL',
      basin.center[0],
      basin.center[1],
      parsedRadius,
      days,
      parsedMinMag,
      conceptualOnly,
    );
  };

  const handleOpenGeotechMap2D = () => {
    const basin = GLOBAL_BASINS[activeBasinKey];
    setLat(basin.center[0].toFixed(6));
    setLon(basin.center[1].toFixed(6));
    setScope('REGIONAL');
    setDimension('2D');
    setGpsStatus(`Mapa geotécnico 1950 vs 2026 centrado en ${basin.name}`);
    syncEnvironmentalData(
      'REGIONAL',
      basin.center[0],
      basin.center[1],
      parsedRadius,
      days,
      parsedMinMag,
      conceptualOnly,
    );
  };

  const handleTriggerVoiceSos = () => {
    const win = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
        onerror: (() => void) | null;
        onend: (() => void) | null;
        start: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
        onerror: (() => void) | null;
        onend: (() => void) | null;
        start: () => void;
      };
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) {
      setGpsStatus('Reconocimiento de voz no soportado en este navegador; usa la pestaña Baliza SOS.');
      return;
    }

    const rec = new SpeechRec();
    rec.lang = country === 'US' ? 'en-US' : 'es-CO';
    rec.interimResults = false;
    setIsListeningVoice(true);
    setGpsStatus('Voz SOS escuchando ("Ayuda", "Socorro", "SOS")...');

    rec.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript?.trim() || '';
      const lower = transcript.toLowerCase();
      if (
        lower.includes('ayuda') ||
        lower.includes('socorro') ||
        lower.includes('sos') ||
        lower.includes('llamar') ||
        lower.includes('emergencia')
      ) {
        handleUseDeviceGps();
        setActiveTab('sos');
        setGpsStatus(`Comando de voz "${transcript}" detectado: GPS y Baliza SOS activados.`);
      } else {
        setGpsStatus(`Voz detectada: "${transcript}"`);
      }
    };
    rec.onerror = () => {
      setIsListeningVoice(false);
      setGpsStatus('Lectura de micrófono cancelada o sin permiso.');
    };
    rec.onend = () => {
      setIsListeningVoice(false);
    };
    rec.start();
  };

  const handlePickDeviceContacts = async () => {
    if (!nesmonitorConfig.internalScanConsent) {
      setScanFeedback('Activa primero la casilla de permiso explícito local.');
      return;
    }
    const res = await pickDeviceContactsWithPermission();
    if (res.records.length > 0) {
      setDiscoveredContacts((prev) => [...res.records, ...prev].slice(0, 40));
    }
    setScanFeedback(res.message);
  };

  const handleImportLocalContactFile = async (file: File) => {
    if (!nesmonitorConfig.internalScanConsent) {
      setScanFeedback('Activa primero la casilla de permiso explícito local.');
      return;
    }
    try {
      const text = await file.text();
      const extracted = extractEmailsAndPhonesFromText(text);
      if (extracted.emails.length === 0 && extracted.phones.length === 0) {
        setScanFeedback(`No se encontraron correos o teléfonos legibles en "${file.name}".`);
        return;
      }
      const record: DiscoveredContactRecord = {
        id: `file-${Date.now()}`,
        name: `Archivo: ${file.name}`,
        emails: extracted.emails,
        phones: extracted.phones,
        source: 'local_file',
        capturedAt: new Date().toISOString(),
      };
      setDiscoveredContacts((prev) => [record, ...prev].slice(0, 40));
      setScanFeedback(
        `Importados ${extracted.emails.length} correo(s) y ${extracted.phones.length} teléfono(s) desde "${file.name}".`,
      );
    } catch {
      setScanFeedback(`No se pudo leer el archivo "${file.name}".`);
    }
  };

  const handleScanInternalBuffers = () => {
    if (!nesmonitorConfig.internalScanConsent) {
      setScanFeedback('Activa primero la casilla de permiso explícito local.');
      return;
    }
    const found = scanInternalAppBuffers({
      code,
      metadata,
      contacts,
      ownerLabel,
    });
    if (found.length === 0) {
      setScanFeedback('Sin correos ni teléfonos nuevos en los registros internos de la app.');
      return;
    }
    setDiscoveredContacts((prev) => {
      const nonInternal = prev.filter((item) => item.source !== 'internal_app_buffer');
      return [...found, ...nonInternal].slice(0, 40);
    });
    const totalEmails = found.reduce((a, r) => a + r.emails.length, 0);
    const totalPhones = found.reduce((a, r) => a + r.phones.length, 0);
    setScanFeedback(
      `Escaneo interno autorizado completado: ${totalEmails} correo(s) y ${totalPhones} teléfono(s) detectados.`,
    );
  };

  const handleAssignPhoneToSos = (phone: string, target: 'sos' | 'family') => {
    const next: SosContactsConfig =
      target === 'sos'
        ? { ...contacts, sosPhone: phone }
        : { ...contacts, familyPhone: phone };
    handleContactsChange(next);
    setScanFeedback(
      target === 'sos'
        ? `Número ${phone} asignado como Teléfono Socorro.`
        : `Número ${phone} asignado como Contacto Familiar.`,
    );
  };

  const handleDownloadRescueDossierJson = () => {
    const coupleRf = nesmonitorConfig.syncRfOnDownload;
    const json = buildRescueDossierJson({
      contacts,
      trackHistory,
      lastSignalLostAt,
      activeBasin,
      soilStatus,
      sarMedium,
      sarHz: coupleRf ? sarHz : undefined,
      resonanceHz: coupleRf ? resonanceHz : undefined,
      profile: coupleRf ? profile : undefined,
      binary: coupleRf ? binary : undefined,
      seed5D,
      nesmonitorConfig: coupleRf ? nesmonitorConfig : undefined,
      nesmonitorSync: coupleRf ? nesmonitorSync : undefined,
      discoveredContacts,
    });
    downloadTextFile(
      `Expediente_Socorro_RF_NESMONITOR_${Date.now()}.json`,
      json,
      'application/json',
    );
    setGpsStatus('Expediente de Socorro sincronizado con Radiofrecuencias y NESMONITOR descargado.');
  };

  const handleDownloadRescueDossierTxt = () => {
    const coupleRf = nesmonitorConfig.syncRfOnDownload;
    const txt = buildRescueDossierText({
      contacts,
      trackHistory,
      lastSignalLostAt,
      activeBasin,
      soilStatus,
      sarMedium,
      sarHz: coupleRf ? sarHz : undefined,
      resonanceHz: coupleRf ? resonanceHz : undefined,
      profile: coupleRf ? profile : undefined,
      seed5D,
      nesmonitorConfig: coupleRf ? nesmonitorConfig : undefined,
      nesmonitorSync: coupleRf ? nesmonitorSync : undefined,
      discoveredContacts,
    });
    downloadTextFile(
      `Ficha_Rescate_RF_NESMONITOR_${Date.now()}.txt`,
      txt,
      'text/plain;charset=utf-8',
    );
    setGpsStatus('Ficha de Rescate + Radiofrecuencias (.txt) descargada.');
  };

  const handleDownloadNesmonitorRfJson = async () => {
    const latestSync = await executeNesmonitorRfSync({
      prevSyncCount: nesmonitorSync?.syncCount ?? 0,
      triggerReason: 'manual',
      config: nesmonitorConfig,
      profile,
      sarMedium,
      sarHz,
      resonanceHz,
      binary,
      seed5D,
      activeBasin,
      soilStatus,
      allNodes,
      contacts,
      discoveredContacts,
    });
    setNesmonitorSync(latestSync);
    const json = buildRescueDossierJson({
      contacts,
      trackHistory,
      lastSignalLostAt,
      activeBasin,
      soilStatus,
      sarMedium,
      sarHz,
      resonanceHz,
      profile,
      binary,
      seed5D,
      nesmonitorConfig,
      nesmonitorSync: latestSync,
      discoveredContacts,
    });
    downloadTextFile(
      `NESMONITOR_RF_${profile.code}_${sarMedium}_${Date.now()}.json`,
      json,
      'application/json',
    );
    setGpsStatus(`Paquete NESMONITOR + Radiofrecuencias (${latestSync.rfFrequencyLabel}) descargado.`);
  };

  const handleDownloadNesmonitorRfTxt = async () => {
    const latestSync = await executeNesmonitorRfSync({
      prevSyncCount: nesmonitorSync?.syncCount ?? 0,
      triggerReason: 'manual',
      config: nesmonitorConfig,
      profile,
      sarMedium,
      sarHz,
      resonanceHz,
      binary,
      seed5D,
      activeBasin,
      soilStatus,
      allNodes,
      contacts,
      discoveredContacts,
    });
    setNesmonitorSync(latestSync);
    const txt = buildRescueDossierText({
      contacts,
      trackHistory,
      lastSignalLostAt,
      activeBasin,
      soilStatus,
      sarMedium,
      sarHz,
      resonanceHz,
      profile,
      seed5D,
      nesmonitorConfig,
      nesmonitorSync: latestSync,
      discoveredContacts,
    });
    downloadTextFile(
      `Ficha_RF_NESMONITOR_${profile.code}_${Date.now()}.txt`,
      txt,
      'text/plain;charset=utf-8',
    );
    setGpsStatus(`Ficha RF + NESMONITOR (${latestSync.rfFrequencyLabel}) descargada.`);
  };

  const handleSelectTransportMode = (nextMode: TransportMode) => {
    setTransportMode(nextMode);
    if (nextMode === 'OFFLINE_LOCAL') {
      setConceptualOnly(true);
      setBandMode('NARROW');
      setGpsStatus('Modo Offline Total activado: caché local PWA y sin peticiones externas.');
    } else if (nextMode === 'SHORT_BAND_SAR') {
      setConceptualOnly(false);
      setBandMode('NARROW');
      setGpsStatus('Modo Banda Corta SAR activado: perfil compacto VHF/HF/406 MHz.');
    } else {
      setConceptualOnly(false);
      setBandMode('WIDE');
      setGpsStatus('Modo Red Wi-Fi completo activado: satélites, sismos, clima e IPTV.');
    }
  };

  const handleCycleTransportMode = () => {
    const next: TransportMode =
      transportMode === 'WIFI_FULL'
        ? 'SHORT_BAND_SAR'
        : transportMode === 'SHORT_BAND_SAR'
          ? 'OFFLINE_LOCAL'
          : 'WIFI_FULL';
    handleSelectTransportMode(next);
  };

  const handleSaveOfflineSnapshot = () => {
    const savedAtUtc = new Date().toISOString();
    const bundle = {
      savedAtUtc,
      transportMode,
      activeBasinKey,
      soilStatus,
      userLocation,
      sarMedium,
      sarHz,
      resonanceHz,
      seed5D,
      machineFrame,
      contacts,
      discoveredContacts,
      allNodes: allNodes.slice(0, 60),
    };
    try {
      localStorage.setItem(OFFLINE_BUNDLE_STORAGE_KEY, JSON.stringify(bundle));
    } catch {
      // Ignore storage limit cleanly
    }
    setOfflineSnapshotSavedAt(savedAtUtc);
    setGpsStatus('Snapshot Offline (rutas de escape + SAR + lenguaje máquina) guardado localmente.');
  };

  const handleCoupleMachineLanguage = () => {
    setCode(machineFrame.asmCode);
    handleSaveOfflineSnapshot();
    setGpsStatus(
      `Lenguaje de máquina acoplado (${machineFrame.transportFlagHex} · ${machineFrame.sarHzHex} · Checksum ${machineFrame.checksumHex}).`,
    );
  };

  const handleDownloadMachineBundle = () => {
    const payload = JSON.stringify(
      {
        sistema: 'Observatorio Hydron 5D — Núcleo Acoplado Offline / Wi-Fi / Banda Corta',
        modoTransporte: transportMode,
        nucleoMaquina: machineFrame,
        espectroSAR: { country, sarMedium, sarHz, resonanceHz, seed5D },
        cuencaActiva: activeBasin,
        estadoSuelo: soilStatus,
        rutasFirme: activeBasin.firmRoute,
        contactos: contacts,
      },
      null,
      2,
    );
    downloadTextFile(
      `hydron_nucleo_maquina_${transportMode}_${Date.now()}.json`,
      payload,
      'application/json',
    );
    setGpsStatus(`Núcleo en lenguaje de máquina (${machineFrame.checksumHex}) descargado.`);
  };

  const handleSelectTimeWindow = (nextDays: TimeWindowDays, nextLabel: string) => {
    setDays(nextDays);
    setWindowLabel(nextLabel);
  };

  const handleNodeAttenuationChange = (index: number, val: number) => {
    setAllNodes((prev) =>
      prev.map((n) => (n.index === index ? { ...n, attenuation: val } : n)),
    );
  };

  const handleGlobalAttenuationChange = (val: number) => {
    setGlobalAttenuation(val);
    setAllNodes((prev) => prev.map((n) => ({ ...n, attenuation: val })));
  };

  const handleResetAttenuation = () => {
    handleGlobalAttenuationChange(0);
  };

  const handleLoadSample = (sample: SampleType) => {
    setCode(CODE_SAMPLES[sample]);
  };

  const handleRegisterSeed = () => {
    const entry: LedgerEntry = {
      id: `${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
      time: new Date().toLocaleString('es-ES'),
      countryBand: `${scope === 'GLOBAL' ? 'GLOBAL' : country} · ${dimension} · ${isWideBand ? 'Ancha' : 'Corta'}`,
      seed: seed5D,
      binaryBits: `${binary.byteHigh} ${binary.byteLow}`,
      vec: `[${vector.x}, ${vector.y}, ${vector.z}, ${vector.phi}°]`,
      slope: landslide.risk,
      opcodes: inspection.validOpcodes.length,
      medium: sarMedium,
      dimension,
    };
    const next = [entry, ...ledger].slice(0, 40);
    setLedger(next);
    try {
      localStorage.setItem(LEDGER_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Storage quota ignored cleanly
    }
    setGpsStatus(`Semilla ${seed5D} registrada en bitácora local.`);
  };

  const handleClearLedger = () => {
    setLedger([]);
    try {
      localStorage.removeItem(LEDGER_STORAGE_KEY);
    } catch {
      // Ignore cleanly
    }
  };

  const bulletinText = useMemo(
    () =>
      buildBulletinText({
        profile,
        scope,
        dimension,
        windowLabel,
        seed5D,
        binary,
        vector,
        lat,
        lon,
        sarMedium,
        sarHz,
        resonanceHz,
        astro,
        climateComparison,
        allNodes,
        inverse,
        landslide,
        marine,
        sha256,
        metadata,
        mirrorPulse,
      }),
    [
      profile,
      scope,
      dimension,
      windowLabel,
      seed5D,
      binary,
      vector,
      lat,
      lon,
      sarMedium,
      sarHz,
      resonanceHz,
      astro,
      climateComparison,
      allNodes,
      inverse,
      landslide,
      marine,
      sha256,
      metadata,
      mirrorPulse,
    ],
  );

  const handleDownload5DPackage = () => {
    const pkg = build5DPackageJson({
      seed5D,
      sha256,
      scope,
      dimension,
      windowLabel,
      binary,
      vector,
      astro,
      climateComparison,
      allNodes,
      inverseAnalysis: inverse,
      metadata,
      mirrorPulse,
      sarSnapshot: { country, domain: sarMedium, resonanceHz },
      rescueRoute,
      newsItems,
      geotechSnapshot: {
        cuencaActiva: activeBasin,
        estadoSuelo: soilStatus,
        cuencasGlobales: GLOBAL_BASINS,
      },
      nesmonitorSnapshot: nesmonitorConfig.syncRfOnDownload
        ? {
            config: nesmonitorConfig,
            syncState: nesmonitorSync,
            discoveredContacts,
          }
        : undefined,
    });
    downloadTextFile(
      `hydron_5d_multiamenaza_${Date.now()}.json`,
      pkg,
      'application/json',
    );
  };

  const handleDownloadEncrypted5D = async () => {
    try {
      const plainPkg = build5DPackageJson({
        seed5D,
        sha256,
        scope,
        dimension,
        windowLabel,
        binary,
        vector,
        astro,
        climateComparison,
        allNodes,
        inverseAnalysis: inverse,
        metadata,
        mirrorPulse,
        sarSnapshot: { country, domain: sarMedium, resonanceHz },
        rescueRoute,
        newsItems,
        geotechSnapshot: {
          cuencaActiva: activeBasin,
          estadoSuelo: soilStatus,
          cuencasGlobales: GLOBAL_BASINS,
        },
        nesmonitorSnapshot: nesmonitorConfig.syncRfOnDownload
          ? {
              config: nesmonitorConfig,
              syncState: nesmonitorSync,
              discoveredContacts,
            }
          : undefined,
      });
      const encrypted = await encryptBundleAesGcm(plainPkg, seed5D, passphrase);
      downloadTextFile(
        `hydron_5d_cifrado_AES256_${Date.now()}.enc.json`,
        JSON.stringify(encrypted, null, 2),
        'application/json',
      );
      const msg = `Paquete cifrado AES-GCM 256 exportado con semilla ${seed5D}.`;
      setVaultStatus(msg);
      setGpsStatus(msg);
    } catch (err) {
      const errMsg =
        err instanceof Error ? err.message : 'Ingresa una frase de cifrado válida.';
      setVaultStatus(errMsg);
      setGpsStatus(errMsg);
    }
  };

  const handleClearLocalSession = () => {
    try {
      localStorage.clear();
      sessionStorage.clear();
    } catch {
      // Ignored cleanly
    }
    setLedger([]);
    setEphemeralSaltHex('');
    setPassphrase('');
    setSha256('');
    setMirrorPulse(null);
    setNesmonitorSync(null);
    setDiscoveredContacts([]);
    setScanFeedback(null);
    const msg = 'Caché local, bitácora y sesión K0 purgados.';
    setVaultStatus(msg);
    setGpsStatus(msg);
  };

  return (
    <div className="min-h-screen bg-[#07090E] text-slate-100">
      {/* Top Bar: 3-Zone Contract */}
      <header className="sticky top-0 z-[1000] border-b border-slate-800 bg-[#0B0F17]/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-8 px-5 py-3">
          {/* Zone 1: Single-line brand wordmark */}
          <span className="text-base font-bold tracking-tight text-slate-100 whitespace-nowrap shrink-0">
            Observatorio Hydron 5D
          </span>

          {/* Zone 2: Concise navigation tabs */}
          <nav className="flex items-center gap-6 overflow-x-auto text-xs font-semibold">
            <button
              type="button"
              onClick={() => setActiveTab('overview')}
              className={`border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'overview'
                  ? 'border-cyan-400 text-cyan-300'
                  : 'border-transparent text-slate-400 hover:text-slate-100'
              }`}
            >
              Multi-Amenaza 5D
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('inspector')}
              className={`border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'inspector'
                  ? 'border-cyan-400 text-cyan-300'
                  : 'border-transparent text-slate-400 hover:text-slate-100'
              }`}
            >
              Inspector Lógico
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('ledger')}
              className={`border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'ledger'
                  ? 'border-cyan-400 text-cyan-300'
                  : 'border-transparent text-slate-400 hover:text-slate-100'
              }`}
            >
              Semillas y Boletín
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('sos')}
              className={`border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'sos'
                  ? 'border-rose-400 text-rose-300'
                  : 'border-transparent text-slate-400 hover:text-slate-100'
              }`}
            >
              Baliza SOS / Offline
            </button>
          </nav>

          {/* Zone 3: Cross-OS Local Install + Primary Action */}
          <div className="flex items-center gap-2 shrink-0">
            <PWAInstallButton compact label="Instalar Local" />
            <button
              type="button"
              onClick={handleDownloadEncrypted5D}
              className="rounded-lg bg-emerald-400 px-3.5 py-1.5 text-xs font-semibold text-slate-950 transition-colors hover:bg-emerald-300 whitespace-nowrap shrink-0"
            >
              Descargar 5D Cifrado
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] px-5 py-5">
        {/* Clean Workspace Context Ribbon */}
        <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-3 text-xs text-slate-400">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-medium text-slate-200">
              Satélites abiertos, sismos, tsunamis, ciclones, volcanes y clima inverso · Marco conceptual local
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Fuente:{' '}
              {conceptualOnly
                ? 'Simulación interna Hydron'
                : 'CelesTrak / USGS / NASA EONET / Open-Meteo'}
            </span>
            {gpsStatus && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-cyan-300">{gpsStatus}</span>
              </>
            )}
          </div>
          <div className="font-mono text-slate-300 tabular-nums">
            {isOnline ? '● En línea' : '▲ Sin señal'} · UTC {utcClock}Z · {astro.phaseName} ({astro.illumination}%) · {scope}
          </div>
        </div>

        {/* Asymmetric Split Console */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[345px_1fr] lg:items-start">
          <SidebarControls
            scope={scope}
            onScopeChange={setScope}
            lat={lat}
            lon={lon}
            onLatChange={setLat}
            onLonChange={setLon}
            country={country}
            countryAutoMode={countryAutoMode}
            onCountrySelectChange={handleCountrySelectChange}
            bandMode={bandMode}
            onBandModeChange={setBandMode}
            radiusKm={radiusKm}
            onRadiusKmChange={setRadiusKm}
            minMag={minMag}
            onMinMagChange={setMinMag}
            depthFilter={depthFilter}
            onDepthFilterChange={setDepthFilter}
            sarMedium={sarMedium}
            onSarChange={(medium, hz) => {
              setSarMedium(medium);
              setSarHz(hz);
            }}
            conceptualOnly={conceptualOnly}
            onToggleConceptualOnly={setConceptualOnly}
            autoSync={autoSync}
            onToggleAutoSync={() => setAutoSync((v) => !v)}
            isSyncing={isSyncing}
            onSyncEnvironmental={() => syncEnvironmentalData()}
            onUseDeviceGps={handleUseDeviceGps}
            onSelectPreset={handleSelectPreset}
            code={code}
            onCodeChange={setCode}
            onLoadSample={handleLoadSample}
            onAnalyzeAndRegister={handleRegisterSeed}
            metadata={metadata}
            onMetadataChange={setMetadata}
          />

          <div className="min-w-0">
            {activeTab === 'overview' && (
              <OverviewPanel
                scope={scope}
                dimension={dimension}
                onDimensionChange={setDimension}
                sphereDensity={sphereDensity}
                onSelectSphereMode={handleSelectSphereMode}
                showMesh1={showMesh1}
                onToggleMesh1={() => setShowMesh1((v) => !v)}
                showMesh2={showMesh2}
                onToggleMesh2={() => setShowMesh2((v) => !v)}
                reliefZ={reliefZ}
                onReliefZChange={setReliefZ}
                onQuickMapJump={handleQuickMapJump}
                onActivateGlobalMesh4D={handleActivateGlobalMesh4D}
                days={days}
                windowLabel={windowLabel}
                onSelectTimeWindow={handleSelectTimeWindow}
                onRealtimeRefresh={() => syncEnvironmentalData()}
                isSyncing={isSyncing}
                seed5D={seed5D}
                vector={vector}
                binary={binary}
                sha256={sha256}
                sarMedium={sarMedium}
                sarHz={sarHz}
                resonanceHz={resonanceHz}
                onResonanceChange={setResonanceHz}
                centerLat={parsedLat}
                centerLon={parsedLon}
                radiusKm={parsedRadius}
                allNodes={allNodes}
                filteredListNodes={filteredListNodes}
                hazardFilter={hazardFilter}
                onHazardFilterChange={setHazardFilter}
                quakesSource={quakesSource}
                quakesError={quakesError}
                selectedIndex={selectedIndex}
                onSelectNode={handleSelectNode}
                globalAttenuation={globalAttenuation}
                onGlobalAttenuationChange={handleGlobalAttenuationChange}
                onNodeAttenuationChange={handleNodeAttenuationChange}
                onResetAttenuation={handleResetAttenuation}
                onDownload5DPackage={handleDownload5DPackage}
                astro={astro}
                climateComparison={climateComparison}
                inverse={inverse}
                marine={marine}
                landslide={landslide}
                profile={profile}
                isWideBand={isWideBand}
                spectrumBars={spectrumBars}
                validOpcodesCount={inspection.validOpcodes.length}
                findings={inspection.findings}
                onSwitchToInspector={() => setActiveTab('inspector')}
                satGroup={satGroup}
                onSatGroupChange={setSatGroup}
                satSource={satSource}
                satError={satError}
                ephemeralSaltHex={ephemeralSaltHex}
                passphrase={passphrase}
                onPassphraseChange={setPassphrase}
                onDownloadEncrypted5D={handleDownloadEncrypted5D}
                onRotateSeed={handleRotateSeed}
                onClearLocalSession={handleClearLocalSession}
                vaultStatus={vaultStatus}
                hypersphereMode={hypersphereMode}
                onHypersphereModeChange={setHypersphereMode}
                ownerLabel={ownerLabel}
                onOwnerLabelChange={setOwnerLabel}
                localEndpoint={localEndpoint}
                onLocalEndpointChange={setLocalEndpoint}
                mirrorPulse={mirrorPulse}
                onExecuteMirrorPulse={() => handleExecuteMirrorPulse()}
                onVerifyHmac={handleVerifyHmac}
                isPulsing={isPulsing}
                userLocation={userLocation}
                rescueRoute={rescueRoute}
                newsItems={newsItems}
                autoSync={autoSync}
                onToggleAutoSync={() => setAutoSync((v) => !v)}
                newQuakeNotice={newQuakeNotice}
                onDismissNewQuakeNotice={() => setNewQuakeNotice(null)}
                activeBasin={activeBasin}
                soilStatus={soilStatus}
                showLiquefaction={showLiquefaction}
                onToggleLiquefaction={() => setShowLiquefaction((v) => !v)}
                showSafeRoutes={showSafeRoutes}
                onToggleSafeRoutes={() => setShowSafeRoutes((v) => !v)}
                onSelectBasin={handleSelectBasin}
                onOpenGeotechMap2D={handleOpenGeotechMap2D}
                iptvCountry={iptvCountry}
                onIptvCountryChange={setIptvCountry}
                conceptualOnly={conceptualOnly}
                onActivateUserGps={handleUseDeviceGps}
                onTriggerVoiceSos={handleTriggerVoiceSos}
                isListeningVoice={isListeningVoice}
                onDownloadRescueDossierJson={handleDownloadRescueDossierJson}
                onDownloadRescueDossierTxt={handleDownloadRescueDossierTxt}
                nesmonitorConfig={nesmonitorConfig}
                onNesmonitorConfigChange={setNesmonitorConfig}
                nesmonitorSync={nesmonitorSync}
                onSyncNesmonitorRf={handleSyncNesmonitorRf}
                isSyncingNes={isSyncingNes}
                discoveredContacts={discoveredContacts}
                scanFeedback={scanFeedback}
                onPickDeviceContacts={handlePickDeviceContacts}
                onImportLocalContactFile={handleImportLocalContactFile}
                onScanInternalBuffers={handleScanInternalBuffers}
                onClearDiscoveredContacts={() => {
                  setDiscoveredContacts([]);
                  setScanFeedback('Lista temporal de contactos adicionales limpiada.');
                }}
                onAssignPhoneToSos={handleAssignPhoneToSos}
                onDownloadNesmonitorRfJson={handleDownloadNesmonitorRfJson}
                onDownloadNesmonitorRfTxt={handleDownloadNesmonitorRfTxt}
                contacts={contacts}
                onStatusMessage={setGpsStatus}
                transportMode={transportMode}
                onSelectTransportMode={handleSelectTransportMode}
                onCycleTransportMode={handleCycleTransportMode}
                isOnline={isOnline}
                swReady={swReady}
                machineFrame={machineFrame}
                onCoupleMachineLanguage={handleCoupleMachineLanguage}
                onSaveOfflineSnapshot={handleSaveOfflineSnapshot}
                onDownloadMachineBundle={handleDownloadMachineBundle}
                offlineSnapshotSavedAt={offlineSnapshotSavedAt}
              />
            )}

            {activeTab === 'inspector' && (
              <LogicInspectorPanel
                validOpcodes={inspection.validOpcodes}
                findings={inspection.findings}
                patchedCode={inspection.patchedCode}
                seed5D={seed5D}
                binary={binary}
              />
            )}

            {activeTab === 'ledger' && (
              <LedgerBulletinPanel
                bulletinText={bulletinText}
                ledger={ledger}
                onClearLedger={handleClearLedger}
              />
            )}

            {activeTab === 'sos' && (
              <SosBeaconPanel
                country={country}
                sarMedium={sarMedium}
                onSarChange={(medium, hz) => {
                  setSarMedium(medium);
                  setSarHz(hz);
                }}
                conceptualOnly={conceptualOnly}
                userLocation={userLocation}
                onUpdateUserLocation={(nextLoc) => {
                  setUserLocation(nextLoc);
                  setLat(nextLoc.lat.toFixed(6));
                  setLon(nextLoc.lon.toFixed(6));
                }}
                onSelectPreset={handleSelectPreset}
                contacts={contacts}
                onContactsChange={handleContactsChange}
                trackHistory={trackHistory}
                onRecordTrackPoint={handleRecordTrackPoint}
                onClearTrackHistory={handleClearTrackHistory}
                lastSignalLostAt={lastSignalLostAt}
                activeBasin={activeBasin}
                onDownloadRescueDossierJson={handleDownloadRescueDossierJson}
                onDownloadRescueDossierTxt={handleDownloadRescueDossierTxt}
              />
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
