import {
  AUDIT_RULES,
  CONCEPTUAL_EONET_FALLBACK,
  CONCEPTUAL_SATELLITES,
  VALID_MACHINE_REGEX,
  buildConceptualQuakes,
} from '../data/profiles';
import { GLOBAL_BASINS } from '../data/basins';
import type {
  AstroCycleData,
  AuditFinding,
  AuthorMetadata,
  BandMode,
  BasinKey,
  BinaryHydronState,
  ClimateComparison,
  CountryCode,
  CountryProfile,
  DailyInverseStat,
  DepthFilter,
  DimensionMode,
  DiscoveredContactRecord,
  EncryptedBundle5D,
  GeotechBasin,
  GeotechSoilStatus,
  HazardFilter,
  HazardType,
  HypersphereMode,
  HypersphereVector,
  InverseAnalysisResult,
  IptvChannel,
  IptvCountryCode,
  KinematicsSnapshot,
  LandslideModel,
  MachineCoupledFrame,
  MarineTelemetry,
  MirrorPulseState,
  NesmonitorConfig,
  NesmonitorSyncState,
  NewsFeedItem,
  OwnIpDiagnostics,
  QuakeEvent,
  RescueRoute,
  RiskLevel,
  SarMedium,
  SatelliteGroup,
  SatelliteOrbitRaw,
  ScopeMode,
  SosContactsConfig,
  SosPositionPoint,
  SphereDensity,
  TimeWindowDays,
  TransportMode,
  UnifiedNode5D,
  UserLocationState,
  UserTrackPoint,
  Vector5D,
  VolcanoEvent,
} from '../types/hydron';

async function fetchJsonWithTimeout<T>(url: string, timeoutMs = 9000): Promise<T> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    return (await res.json()) as T;
  } finally {
    window.clearTimeout(timer);
  }
}

export function computeSolarLunarCycles(now = new Date()): AstroCycleData {
  const synodicMonth = 29.53058867;
  const knownNewMoon = Date.UTC(2000, 0, 6, 18, 14, 0);
  const daysSince = (now.getTime() - knownNewMoon) / 86400000;
  const cyclePos = ((daysSince % synodicMonth) + synodicMonth) % synodicMonth;
  const cycleFraction = cyclePos / synodicMonth;
  const illumination = Math.round(
    (1 - Math.cos((2 * Math.PI * cyclePos) / synodicMonth)) * 50,
  );

  let phaseName = 'Luna Creciente';
  if (cyclePos < 1.8 || cyclePos > 27.7) phaseName = 'Luna Nueva (Sizigia)';
  else if (cyclePos < 7.4) phaseName = 'Creciente Iluminante';
  else if (cyclePos < 9.2) phaseName = 'Cuarto Creciente';
  else if (cyclePos < 13.8) phaseName = 'Gibosa Creciente';
  else if (cyclePos < 15.8) phaseName = 'Luna Llena (Sizigia)';
  else if (cyclePos < 21.2) phaseName = 'Gibosa Menguante';
  else if (cyclePos < 23.0) phaseName = 'Cuarto Menguante';
  else phaseName = 'Menguante';

  const startOfYear = Date.UTC(now.getUTCFullYear(), 0, 0);
  const dayOfYear = Math.floor((now.getTime() - startOfYear) / 86400000);
  const solarDeclination = (
    -23.44 * Math.cos(((2 * Math.PI) / 365) * (dayOfYear + 10))
  ).toFixed(2);
  const tidalForce = Math.round(
    50 + 50 * Math.abs(Math.cos((Math.PI * cyclePos) / synodicMonth)),
  );

  return {
    phaseName,
    illumination,
    lunarAgeDays: cyclePos.toFixed(1),
    solarDeclination,
    tidalForce,
    cycleFraction,
  };
}

export async function fetchUsgsQuakes(
  scope: ScopeMode,
  lat: number,
  lon: number,
  radiusKm: number,
  days: TimeWindowDays,
  minMag: number,
  conceptualOnly: boolean,
): Promise<{ events: QuakeEvent[]; source: 'live' | 'conceptual'; error?: string }> {
  if (conceptualOnly) {
    return {
      events: buildConceptualQuakes(scope, lat, lon, days, minMag),
      source: 'conceptual',
    };
  }

  try {
    const endDate = new Date();
    const startDate = new Date(endDate.getTime() - days * 24 * 60 * 60 * 1000);
    const startIso = startDate.toISOString();
    const endIso = endDate.toISOString();

    let url = `https://earthquake.usgs.gov/fdsnws/event/1/query?format=geojson&starttime=${encodeURIComponent(
      startIso,
    )}&endtime=${encodeURIComponent(endIso)}&minmagnitude=${encodeURIComponent(
      minMag,
    )}&limit=120&orderby=time`;

    if (scope === 'REGIONAL') {
      url += `&latitude=${encodeURIComponent(lat)}&longitude=${encodeURIComponent(
        lon,
      )}&maxradiuskm=${encodeURIComponent(radiusKm)}`;
    }

    const data = await fetchJsonWithTimeout<{
      features?: Array<{
        id: string;
        properties: { mag?: number | null; place?: string; time?: number; tsunami?: number; url?: string };
        geometry: { coordinates: [number, number, number] };
      }>;
    }>(url);

    const events: QuakeEvent[] = (data.features || []).map((f) => ({
      id: f.id,
      mag: Number(f.properties.mag ?? 0),
      place: f.properties.place || 'Zona Global',
      time: f.properties.time || Date.now(),
      depthKm: Number(f.geometry?.coordinates?.[2] ?? 0),
      lon: Number(f.geometry?.coordinates?.[0] ?? lon),
      lat: Number(f.geometry?.coordinates?.[1] ?? lat),
      tsunami: Number(f.properties.tsunami ?? 0),
      url: f.properties.url,
    }));

    return { events, source: 'live' };
  } catch (err) {
    return {
      events: buildConceptualQuakes(scope, lat, lon, days, minMag),
      source: 'conceptual',
      error: err instanceof Error ? err.message : 'Sin conexión con USGS',
    };
  }
}

export async function fetchEonetMultiHazardEvents(
  conceptualOnly: boolean,
): Promise<{ events: VolcanoEvent[]; source: 'live' | 'conceptual'; error?: string }> {
  if (conceptualOnly) {
    return { events: CONCEPTUAL_EONET_FALLBACK, source: 'conceptual' };
  }

  try {
    const data = await fetchJsonWithTimeout<{
      events?: Array<{
        id: string;
        title: string;
        categories?: Array<{ id: string; title: string }>;
        geometry?: Array<{ date?: string; coordinates?: unknown }>;
      }>;
    }>('https://eonet.gsfc.nasa.gov/api/v3/events?status=open&limit=65');

    const raw = data.events || [];
    const events: VolcanoEvent[] = [];

    raw.forEach((ev) => {
      const catId = ev.categories?.[0]?.id || 'other';
      if (catId !== 'volcanoes' && catId !== 'severeStorms' && catId !== 'landslides') {
        return;
      }
      const geom = ev.geometry?.[ev.geometry.length - 1];
      const coords = Array.isArray(geom?.coordinates) ? geom.coordinates : null;
      const lon = coords && typeof coords[0] === 'number' ? coords[0] : undefined;
      const lat = coords && typeof coords[1] === 'number' ? coords[1] : undefined;

      events.push({
        id: ev.id,
        title: ev.title,
        category: ev.categories?.[0]?.title || 'Evento natural',
        categoryId: catId,
        date: geom?.date,
        lat,
        lon,
      });
    });

    if (events.length === 0) {
      return { events: CONCEPTUAL_EONET_FALLBACK, source: 'conceptual' };
    }

    return { events, source: 'live' };
  } catch (err) {
    return {
      events: CONCEPTUAL_EONET_FALLBACK,
      source: 'conceptual',
      error: err instanceof Error ? err.message : 'Sin conexión con NASA EONET',
    };
  }
}

export interface SatelliteRawNode {
  id: string;
  label: string;
  title: string;
  time: number;
  lat: number;
  lon: number;
  depth: number;
  intensity: number;
}

function projectSatelliteOrbitNodes(
  rawList: SatelliteOrbitRaw[],
  group: SatelliteGroup,
): SatelliteRawNode[] {
  const now = Date.now();
  const tMin = now / 60000;
  return rawList.slice(0, 20).map((s) => {
    const inc = Number(s.INCLINATION) || 51.6;
    const raan = Number(s.RA_OF_ASC_NODE) || 0;
    const mm = Number(s.MEAN_MOTION) || 14.5;
    const ma = Number(s.MEAN_ANOMALY) || 0;

    const uDeg = (ma + mm * 0.25 * (tMin % 1440)) % 360;
    const uRad = (uDeg * Math.PI) / 180;
    const incRad = (inc * Math.PI) / 180;

    const lat = Number(
      ((Math.asin(Math.sin(incRad) * Math.sin(uRad)) * 180) / Math.PI).toFixed(4),
    );
    const lonOffset = (raan + uDeg - ((tMin * 0.25) % 360) + 540) % 360 - 180;
    const lon = Number(lonOffset.toFixed(4));
    const norad = String(s.NORAD_CAT_ID ?? 'LOCAL');

    return {
      id: `SAT-${norad}`,
      label: `SAT · ${s.OBJECT_NAME}`,
      title: `NORAD ${norad} · Grupo: ${group}`,
      time: now,
      lat,
      lon,
      depth: mm < 2 ? 35786 : 550,
      intensity: 4.5,
    };
  });
}

export async function fetchOpenSatellites(
  group: SatelliteGroup,
  conceptualOnly: boolean,
): Promise<{ satellites: SatelliteRawNode[]; source: 'live' | 'conceptual'; error?: string }> {
  if (conceptualOnly) {
    return {
      satellites: projectSatelliteOrbitNodes(CONCEPTUAL_SATELLITES[group], group),
      source: 'conceptual',
    };
  }

  try {
    const url = `https://celestrak.org/NORAD/elements/gp.php?GROUP=${encodeURIComponent(
      group,
    )}&FORMAT=json`;
    const data = await fetchJsonWithTimeout<SatelliteOrbitRaw[]>(url, 8000);
    if (!Array.isArray(data) || data.length === 0) {
      return {
        satellites: projectSatelliteOrbitNodes(CONCEPTUAL_SATELLITES[group], group),
        source: 'conceptual',
      };
    }
    return {
      satellites: projectSatelliteOrbitNodes(data, group),
      source: 'live',
    };
  } catch (err) {
    return {
      satellites: projectSatelliteOrbitNodes(CONCEPTUAL_SATELLITES[group], group),
      source: 'conceptual',
      error: err instanceof Error ? err.message : 'Sin conexión con CelesTrak',
    };
  }
}

export function buildUnifiedMultiHazardNodes(
  satellites: SatelliteRawNode[],
  quakes: QuakeEvent[],
  eonetEvents: VolcanoEvent[],
): UnifiedNode5D[] {
  const nodes: UnifiedNode5D[] = [];

  const pushNode = (raw: {
    id: string;
    type: HazardType;
    label: string;
    title: string;
    time: number;
    lat: number;
    lon: number;
    depth: number;
    intensity: number;
    tsunami: boolean;
  }) => {
    const idx = nodes.length;
    const invLat = Number((-raw.lat).toFixed(4));
    const invLon = Number((raw.lon >= 0 ? raw.lon - 180 : raw.lon + 180).toFixed(4));
    nodes.push({
      ...raw,
      index: idx,
      invLat,
      invLon,
      invDepth: Number(((raw.depth || 10) * 1.15).toFixed(1)),
      phasePhi: Math.round((Math.abs(raw.lat * 7 + raw.lon * 3) + idx * 19) % 360),
      attenuation: 0,
    });
  };

  satellites.forEach((sat) => {
    pushNode({
      id: sat.id,
      type: 'SAT',
      label: sat.label,
      title: sat.title,
      time: sat.time,
      lat: sat.lat,
      lon: sat.lon,
      depth: sat.depth,
      intensity: sat.intensity,
      tsunami: false,
    });
  });

  quakes.forEach((q) => {
    const isTsunami = q.tsunami === 1;
    pushNode({
      id: q.id,
      type: 'QUAKE',
      label: isTsunami ? `SISMO+TSUNAMI M${q.mag.toFixed(1)}` : `SISMO M${q.mag.toFixed(1)}`,
      title: q.place || 'Sismo Global',
      time: q.time,
      lat: q.lat,
      lon: q.lon,
      depth: q.depthKm,
      intensity: q.mag || 1.0,
      tsunami: isTsunami,
    });
  });

  eonetEvents.forEach((ev) => {
    if (typeof ev.lat !== 'number' || typeof ev.lon !== 'number') return;
    let type: HazardType = 'VOLCANO';
    let label = 'VOLCÁN ACTIVO';
    if (ev.categoryId === 'severeStorms') {
      type = 'CYCLONE';
      label = 'CICLÓN / TORMENTA';
    } else if (ev.categoryId === 'landslides') {
      type = 'LANDSLIDE';
      label = 'DESPLAZAMIENTO ROCA';
    }
    pushNode({
      id: ev.id,
      type,
      label,
      title: ev.title,
      time: ev.date ? new Date(ev.date).getTime() : Date.now(),
      lat: ev.lat,
      lon: ev.lon,
      depth: 0,
      intensity: 5.5,
      tsunami: false,
    });
  });

  return nodes;
}

export function filterQuakesByDepth(
  quakes: QuakeEvent[],
  depthFilter: DepthFilter,
): QuakeEvent[] {
  if (depthFilter === 'ALL') return quakes;
  if (depthFilter === 'SHALLOW') return quakes.filter((q) => q.depthKm < 70);
  if (depthFilter === 'INTERMEDIATE')
    return quakes.filter((q) => q.depthKm >= 70 && q.depthKm <= 300);
  return quakes.filter((q) => q.depthKm > 300);
}

export function filterNodesByHazard(
  nodes: UnifiedNode5D[],
  hazardFilter: HazardFilter,
): UnifiedNode5D[] {
  if (hazardFilter === 'ALL') return nodes;
  return nodes.filter((n) => n.type === hazardFilter);
}

export async function fetchClimateRealVsInverse(
  node: UnifiedNode5D,
  conceptualOnly: boolean,
): Promise<ClimateComparison> {
  if (conceptualOnly) {
    const tempR = Number((28 - Math.abs(node.lat) * 0.42).toFixed(1));
    const tempI = Number((26 - Math.abs(node.invLat) * 0.38).toFixed(1));
    const windR = Number((12 + (Math.abs(node.lon) % 18)).toFixed(1));
    const windI = Number((10 + (Math.abs(node.invLon) % 16)).toFixed(1));
    return {
      status: 'ready',
      real: {
        temperatureC: tempR,
        windSpeedKmh: windR,
        windDirDeg: Math.round(Math.abs(node.lat * 11) % 360),
        pressureHpa: 1012,
      },
      inverse: {
        temperatureC: tempI,
        windSpeedKmh: windI,
        windDirDeg: Math.round(Math.abs(node.invLat * 11) % 360),
        pressureHpa: 1014,
      },
      tempGradientC: Number((tempR - tempI).toFixed(1)),
      windGradientKmh: Number((windR - windI).toFixed(1)),
      source: 'conceptual',
    };
  }

  try {
    const urlReal = `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(
      node.lat,
    )}&longitude=${encodeURIComponent(
      node.lon,
    )}&current=temperature_2m,wind_speed_10m,wind_direction_10m,surface_pressure`;

    const urlInv = `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(
      node.invLat,
    )}&longitude=${encodeURIComponent(
      node.invLon,
    )}&current=temperature_2m,wind_speed_10m,wind_direction_10m,surface_pressure`;

    const [dataR, dataI] = await Promise.all([
      fetchJsonWithTimeout<{
        current?: {
          temperature_2m?: number;
          wind_speed_10m?: number;
          wind_direction_10m?: number;
          surface_pressure?: number;
        };
      }>(urlReal),
      fetchJsonWithTimeout<{
        current?: {
          temperature_2m?: number;
          wind_speed_10m?: number;
          wind_direction_10m?: number;
          surface_pressure?: number;
        };
      }>(urlInv),
    ]);

    const r = dataR.current || {};
    const i = dataI.current || {};
    const tempR = r.temperature_2m ?? null;
    const tempI = i.temperature_2m ?? null;
    const windR = r.wind_speed_10m ?? null;
    const windI = i.wind_speed_10m ?? null;

    return {
      status: 'ready',
      real: {
        temperatureC: tempR,
        windSpeedKmh: windR,
        windDirDeg: r.wind_direction_10m ?? null,
        pressureHpa: r.surface_pressure ?? null,
      },
      inverse: {
        temperatureC: tempI,
        windSpeedKmh: windI,
        windDirDeg: i.wind_direction_10m ?? null,
        pressureHpa: i.surface_pressure ?? null,
      },
      tempGradientC: Number(((tempR ?? 0) - (tempI ?? 0)).toFixed(1)),
      windGradientKmh: Number(((windR ?? 0) - (windI ?? 0)).toFixed(1)),
      source: 'live',
    };
  } catch (err) {
    return {
      status: 'error',
      real: { temperatureC: null, windSpeedKmh: null, windDirDeg: null, pressureHpa: null },
      inverse: { temperatureC: null, windSpeedKmh: null, windDirDeg: null, pressureHpa: null },
      tempGradientC: 0,
      windGradientKmh: 0,
      source: 'conceptual',
      message: err instanceof Error ? err.message : 'Sin conexión atmosférica en este punto',
    };
  }
}

export async function fetchMarineTides(
  lat: number,
  lon: number,
  conceptualOnly: boolean,
): Promise<MarineTelemetry> {
  if (conceptualOnly) {
    const isNearCoast = Math.abs(lon) > 76.9 || Math.abs(lat) > 30;
    if (!isNearCoast) {
      return {
        waveHeight: null,
        wavePeriod: null,
        swellHeight: null,
        status: 'inland',
        message: 'Modo conceptual: coordenada continental sin estación marina directa.',
      };
    }
    return {
      waveHeight: 1.4,
      wavePeriod: 11.2,
      swellHeight: 1.1,
      status: 'coastal',
      message: 'Referencia conceptual costera',
    };
  }

  try {
    const url = `https://marine-api.open-meteo.com/v1/marine?latitude=${encodeURIComponent(
      lat,
    )}&longitude=${encodeURIComponent(lon)}&current=wave_height,wave_period,swell_wave_height`;
    const data = await fetchJsonWithTimeout<{
      current?: {
        wave_height?: number | null;
        wave_period?: number | null;
        swell_wave_height?: number | null;
      };
    }>(url);

    if (data.current && data.current.wave_height !== null && data.current.wave_height !== undefined) {
      return {
        waveHeight: Number(data.current.wave_height),
        wavePeriod: Number(data.current.wave_period ?? 0),
        swellHeight: Number(data.current.swell_wave_height ?? 0),
        status: 'coastal',
      };
    }

    return {
      waveHeight: null,
      wavePeriod: null,
      swellHeight: null,
      status: 'inland',
      message:
        'Coordenadas en zona continental interior. Selecciona un punto costero (ej. Buenaventura 3.88, -77.03) para leer altura de ola.',
    };
  } catch (err) {
    return {
      waveHeight: null,
      wavePeriod: null,
      swellHeight: null,
      status: 'error',
      message: err instanceof Error ? err.message : 'Error al consultar telemetría marina',
    };
  }
}

export async function evaluateRockslideRisk(
  lat: number,
  lon: number,
  quakes: QuakeEvent[],
  conceptualOnly: boolean,
): Promise<LandslideModel> {
  const maxQuakeMag = quakes.reduce((m, q) => Math.max(m, q.mag || 0), 0);

  if (conceptualOnly) {
    const rainMm = 1.2;
    const soilMoisture = 0.24;
    const score = Math.min(100, Math.round(soilMoisture * 120 + rainMm * 4 + maxQuakeMag * 6));
    const risk: RiskLevel = score >= 65 ? 'ALTO' : score >= 40 ? 'MODERADO' : 'BAJO';
    return {
      risk,
      rainMm,
      soilMoisture,
      maxQuakeMag,
      score,
      status: 'ready',
      message: 'Cálculo educativo con parámetros locales simulados.',
    };
  }

  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(
      lat,
    )}&longitude=${encodeURIComponent(lon)}&current=precipitation,rain&hourly=soil_moisture_0_to_7cm&forecast_days=1`;
    const data = await fetchJsonWithTimeout<{
      current?: { rain?: number; precipitation?: number };
      hourly?: { soil_moisture_0_to_7cm?: Array<number | null> };
    }>(url);

    const rainMm = Number(data.current?.rain ?? data.current?.precipitation ?? 0);
    const soilMoisture = Number(data.hourly?.soil_moisture_0_to_7cm?.[0] ?? 0.22);
    const score = Math.min(100, Math.round(soilMoisture * 120 + rainMm * 4 + maxQuakeMag * 6));
    const risk: RiskLevel = score >= 65 ? 'ALTO' : score >= 40 ? 'MODERADO' : 'BAJO';

    return {
      risk,
      rainMm,
      soilMoisture,
      maxQuakeMag,
      score,
      status: 'ready',
    };
  } catch (err) {
    const soilMoisture = 0.22;
    const score = Math.min(100, Math.round(soilMoisture * 120 + maxQuakeMag * 6));
    const risk: RiskLevel = score >= 65 ? 'ALTO' : score >= 40 ? 'MODERADO' : 'BAJO';
    return {
      risk,
      rainMm: 0,
      soilMoisture,
      maxQuakeMag,
      score,
      status: 'error',
      message: err instanceof Error ? err.message : 'Usando humedad base de referencia',
    };
  }
}

export function computeInverseDailyAnalysis(nodes: UnifiedNode5D[]): InverseAnalysisResult {
  const byDay: Record<
    string,
    { count: number; quakesCount: number; hazardsCount: number; maxMag: number; energyMJ: number }
  > = {};
  let totalEnergyMJ = 0;

  nodes.forEach((n) => {
    const dayKey = new Date(n.time).toISOString().split('T')[0];
    const mag = n.type === 'QUAKE' ? n.intensity || 1 : 0;
    const energy = n.type === 'QUAKE' ? Math.pow(10, 1.5 * mag + 4.8) / 1e6 : 0;
    totalEnergyMJ += energy;

    if (!byDay[dayKey]) {
      byDay[dayKey] = { count: 0, quakesCount: 0, hazardsCount: 0, maxMag: 0, energyMJ: 0 };
    }
    byDay[dayKey].count += 1;
    if (n.type === 'QUAKE') {
      byDay[dayKey].quakesCount += 1;
      byDay[dayKey].maxMag = Math.max(byDay[dayKey].maxMag, mag);
      byDay[dayKey].energyMJ += energy;
    } else {
      byDay[dayKey].hazardsCount += 1;
    }
  });

  const sortedDays = Object.keys(byDay).sort().reverse();
  const dailySeries: DailyInverseStat[] = sortedDays.map((day, idx) => {
    const cur = byDay[day];
    const prev = idx < sortedDays.length - 1 ? byDay[sortedDays[idx + 1]] : null;
    const delta = prev ? cur.count - prev.count : 0;
    return {
      day,
      dayIndex: idx,
      count: cur.count,
      quakesCount: cur.quakesCount,
      hazardsCount: cur.hazardsCount,
      delta,
      maxMag: cur.maxMag,
      energyMJ: cur.energyMJ,
    };
  });

  const recent3 = sortedDays.slice(0, 3);
  const recentAvgPerDay =
    recent3.reduce((acc, d) => acc + byDay[d].count, 0) / Math.max(1, recent3.length);
  const quakesOnly = nodes.filter((n) => n.type === 'QUAKE');
  const avgMag =
    quakesOnly.reduce((acc, q) => acc + q.intensity, 0) / Math.max(1, quakesOnly.length);

  const forecastLabel =
    nodes.length === 0
      ? 'Baja actividad (Estable)'
      : `~${Math.max(1, Math.round(recentAvgPerDay))} ev/d · M ${avgMag.toFixed(1)}`;

  return {
    totalCount: nodes.length,
    totalEnergyMJ,
    activeDaysCount: sortedDays.length,
    recentAvgPerDay,
    avgMag,
    forecastLabel,
    dailySeries,
  };
}

export async function sha256Hex(input: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input));
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 0x01000193);
    h2 = Math.imul(h2 ^ (ch + i), 0x85ebca6b);
  }
  const part = (n: number) => (n >>> 0).toString(16).padStart(8, '0');
  return `${part(h1)}${part(h2)}${part(h1 ^ h2)}${part(~h1)}${part(h1 + h2)}${part(h2 >>> 1)}${part(h1 << 1)}${part(h1 ^ 0xa5a5a5a5)}`;
}

export function deriveBinaryState(hexHash: string): BinaryHydronState {
  const word = parseInt(hexHash.slice(0, 4) || 'c018', 16);
  const bits16 = word.toString(2).padStart(16, '0');
  const byteHigh = bits16.slice(0, 8);
  const byteLow = bits16.slice(8, 16);
  const activeBitsCount = bits16.split('').filter((b) => b === '1').length;
  const parity: 'PAR' | 'IMPAR' = activeBitsCount % 2 === 0 ? 'PAR' : 'IMPAR';
  return { bits16, byteHigh, byteLow, parity, activeBitsCount };
}

export function deriveVectorAndSeed(
  hexHash: string,
  country: CountryCode,
  isWide: boolean,
  dimension: DimensionMode,
  scope: ScopeMode,
): { seed5D: string; vector: Vector5D; binary: BinaryHydronState } {
  const scopeTag = scope === 'GLOBAL' ? 'MULTI' : country;
  const seed5D = `HYDRON-${scopeTag}-${dimension}-${isWide ? 'WB' : 'NB'}-${hexHash
    .slice(0, 8)
    .toUpperCase()}`;
  const numSeed = parseInt(hexHash.slice(0, 8) || '0', 16);
  const vector: Vector5D = {
    x: ((numSeed % 1000) / 100).toFixed(2),
    y: (((numSeed >> 4) % 1000) / 100).toFixed(2),
    z: (((numSeed >> 8) % 1000) / 100).toFixed(2),
    phi: numSeed % 360,
  };
  const binary = deriveBinaryState(hexHash);
  return { seed5D, vector, binary };
}

export async function rotateEphemeralSeed(
  contextPayload: string,
): Promise<{ ephemeralSaltHex: string; digestHex: string }> {
  const arr = new Uint8Array(16);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(arr);
  } else {
    for (let i = 0; i < arr.length; i++) {
      arr[i] = Math.floor(Math.random() * 256);
    }
  }
  const ephemeralSaltHex = Array.from(arr)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  const digestHex = await sha256Hex(`${contextPayload}|${ephemeralSaltHex}|${Date.now()}`);
  return { ephemeralSaltHex, digestHex };
}

function uint8ToBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64ToUint8(b64: string): Uint8Array {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export async function encryptBundleAesGcm(
  jsonString: string,
  seed5D: string,
  passphrase: string,
): Promise<EncryptedBundle5D> {
  if (!passphrase.trim()) {
    throw new Error('Ingresa una frase de cifrado local antes de exportar.');
  }
  if (typeof crypto === 'undefined' || !crypto.subtle) {
    throw new Error('Web Crypto API no está disponible en este entorno.');
  }

  const enc = new TextEncoder();
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));

  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    enc.encode(passphrase),
    'PBKDF2',
    false,
    ['deriveKey'],
  );

  const key = await crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt'],
  );

  const encryptedBuf = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    enc.encode(jsonString),
  );

  return {
    algoritmo: 'AES-GCM-256 + PBKDF2-SHA256',
    semilla_5D: seed5D,
    salt_b64: uint8ToBase64(salt),
    iv_b64: uint8ToBase64(iv),
    ciphertext_b64: uint8ToBase64(new Uint8Array(encryptedBuf)),
  };
}

export async function decryptBundleAesGcm(
  bundle: EncryptedBundle5D,
  passphrase: string,
): Promise<string> {
  if (!passphrase.trim()) {
    throw new Error('Ingresa la frase de cifrado para descifrar el paquete.');
  }
  if (typeof crypto === 'undefined' || !crypto.subtle) {
    throw new Error('Web Crypto API no está disponible en este entorno.');
  }
  if (!bundle.salt_b64 || !bundle.iv_b64 || !bundle.ciphertext_b64) {
    throw new Error('Formato de paquete cifrado inválido (faltan campos salt_b64, iv_b64 o ciphertext_b64).');
  }

  const enc = new TextEncoder();
  const salt = base64ToUint8(bundle.salt_b64);
  const iv = base64ToUint8(bundle.iv_b64);
  const ciphertext = base64ToUint8(bundle.ciphertext_b64);

  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    enc.encode(passphrase),
    'PBKDF2',
    false,
    ['deriveKey'],
  );

  const key = await crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: salt as BufferSource, iterations: 100000, hash: 'SHA-256' },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['decrypt'],
  );

  try {
    const plainBuf = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: iv as BufferSource },
      key,
      ciphertext as BufferSource,
    );
    return new TextDecoder().decode(plainBuf);
  } catch {
    throw new Error('Frase de descifrado incorrecta o paquete alterado.');
  }
}

export async function signHmacSha256Hex(
  secretKeySeed: string,
  message: string,
): Promise<string> {
  const enc = new TextEncoder();
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const key = await crypto.subtle.importKey(
      'raw',
      enc.encode(secretKeySeed),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign'],
    );
    const sig = await crypto.subtle.sign('HMAC', key, enc.encode(message));
    return Array.from(new Uint8Array(sig))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return sha256Hex(`${secretKeySeed}::${message}`);
}

export async function verifyHmacSha256Hex(
  secretKeySeed: string,
  message: string,
  expectedHex: string,
): Promise<boolean> {
  const computed = await signHmacSha256Hex(secretKeySeed, message);
  return computed === expectedHex;
}

export function buildMirrorPulseCanonicalMessage(params: {
  pulseCount: number;
  timestampUtc: string;
  mode: HypersphereMode;
  sphereDensity: SphereDensity;
  seed5D: string;
  nodeCount: number;
  resonanceHz: number;
  mirrorSymmetryPct: number;
}): string {
  return `${params.pulseCount}|${params.timestampUtc}|${params.mode}|${params.sphereDensity}|${params.seed5D}|${params.nodeCount}|${params.resonanceHz.toFixed(
    1,
  )}|${params.mirrorSymmetryPct}`;
}

export function generateHypersphereVectors(
  seedHex: string,
  count: SphereDensity = 960,
  mode: HypersphereMode = 'ESFERA_960',
): HypersphereVector[] {
  const seedInt = parseInt(seedHex.slice(0, 8), 16) || 123456;
  const vectors: HypersphereVector[] = [];
  const goldenRatio = (1 + Math.sqrt(5)) / 2;

  for (let i = 0; i < count; i++) {
    const theta = (2 * Math.PI * i) / goldenRatio;
    const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
    const w5 = Math.sin(((seedInt + i) % 360) * (Math.PI / 180));

    let x = Math.cos(theta) * Math.sin(phi);
    let y = Math.sin(theta) * Math.sin(phi);
    const z = Math.cos(phi);

    if (mode === 'TOROIDE_4D') {
      const rMajor = 0.72;
      const rMinor = 0.28;
      x = (rMajor + rMinor * Math.cos(phi * 4)) * Math.cos(theta);
      y = (rMajor + rMinor * Math.cos(phi * 4)) * Math.sin(theta);
    } else if (mode === 'ESPEJO_ANTIPODA') {
      const mirrorSign = i % 2 === 0 ? 1 : -1;
      x *= mirrorSign;
      y *= mirrorSign;
    }

    vectors.push({
      id: i,
      x: Number(x.toFixed(4)),
      y: Number(y.toFixed(4)),
      z: Number(z.toFixed(4)),
      w5: Number(w5.toFixed(4)),
    });
  }

  return vectors;
}

function isLocalhostEndpoint(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    return (
      (parsed.protocol === 'http:' || parsed.protocol === 'https:') &&
      (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1')
    );
  } catch {
    return false;
  }
}

export async function executeMirrorPulsePacket(params: {
  prevPulseCount: number;
  mode: HypersphereMode;
  sphereDensity: SphereDensity;
  ownerLabel: string;
  localEndpoint?: string;
  seed5D: string;
  ephemeralKeySeed: string;
  allNodes: UnifiedNode5D[];
  selectedNode: UnifiedNode5D | null;
  resonanceHz: number;
  astro: AstroCycleData;
  binary: BinaryHydronState;
  vector: Vector5D;
}): Promise<MirrorPulseState> {
  const pulseCount = params.prevPulseCount + 1;
  const timestampUtc = new Date().toISOString();
  const owner = params.ownerLabel.trim() || 'HYDRON-LOCAL-01';
  const activeCount = params.allNodes.filter((n) => n.attenuation < 80).length;
  const totalCount = Math.max(1, params.allNodes.length);
  const mirrorSymmetryPct = Math.round((activeCount / totalCount) * 100);
  const harmonicCoherence = Number(
    (
      Math.max(0.15, 1 - Math.abs(params.resonanceHz - 440) / 10) *
      (0.75 + (params.astro.tidalForce / 100) * 0.25)
    ).toFixed(3),
  );

  const canonical = buildMirrorPulseCanonicalMessage({
    pulseCount,
    timestampUtc,
    mode: params.mode,
    sphereDensity: params.sphereDensity,
    seed5D: params.seed5D,
    nodeCount: params.allNodes.length,
    resonanceHz: params.resonanceHz,
    mirrorSymmetryPct,
  });

  const hmacSha256 = await signHmacSha256Hex(
    `${params.ephemeralKeySeed}|${owner}`,
    canonical,
  );
  const vectors = generateHypersphereVectors(
    hmacSha256,
    params.sphereDensity,
    params.mode,
  );

  const satCount = params.allNodes.filter((n) => n.type === 'SAT').length;
  const highQuakeCount = params.allNodes.filter(
    (n) => n.type === 'QUAKE' && n.intensity >= 5.0,
  ).length;

  let localKernelSync: unknown = undefined;
  let syncModeLabel = `ESFERA ${params.sphereDensity} · LOCAL`;
  const trimmedUrl = params.localEndpoint?.trim() || '';
  if (trimmedUrl && isLocalhostEndpoint(trimmedUrl)) {
    try {
      localKernelSync = await fetchJsonWithTimeout<unknown>(trimmedUrl, 1200);
      syncModeLabel = `LOCALHOST + ${params.sphereDensity}`;
    } catch {
      syncModeLabel = `ESFERA ${params.sphereDensity} · LOCAL`;
    }
  } else if (trimmedUrl) {
    syncModeLabel = 'SOLO LOCALHOST PERMITIDO';
  }

  const previewObj: Record<string, unknown> = {
    marco_conceptual: 'Observatorio Hydron 5D · Módulo Educativo K0',
    propietario_nodo: owner,
    bucle: 'bucle_positivo_preservado',
    pulso_espejo_n: pulseCount,
    marca_utc: timestampUtc,
    hiperesfera: {
      densidad_vectores: params.sphereDensity,
      topologia: params.mode,
      anillos_armonicos: params.sphereDensity === 3001 ? 24 : params.sphereDensity === 960 ? 12 : 8,
      coherencia_referencial: harmonicCoherence,
    },
    estado_telemetria: {
      nodos_totales: params.allNodes.length,
      satelites_abiertos: satCount,
      sismos_m5_plus: highQuakeCount,
      marea_lunar_pct: params.astro.tidalForce,
      simetria_antipodal_pct: mirrorSymmetryPct,
    },
    semilla_simbolica_5D: params.seed5D,
    vector_5D: params.vector,
    estado_binario_16b: `${params.binary.byteHigh} ${params.binary.byteLow} (${params.binary.parity})`,
    sello_hmac_sha256: hmacSha256,
  };

  if (localKernelSync !== undefined) {
    previewObj.respuesta_localhost = localKernelSync;
  }

  return {
    pulseCount,
    timestampUtc,
    mode: params.mode,
    ownerLabel: owner,
    hyperspherePoints: params.sphereDensity,
    vectors,
    activeRings: params.sphereDensity === 3001 ? 24 : params.sphereDensity === 960 ? 12 : 8,
    mirrorSymmetryPct,
    harmonicCoherence,
    seed5D: params.seed5D,
    hmacSha256,
    verified: true,
    syncModeLabel,
    jsonPreview: JSON.stringify(previewObj, null, 2),
  };
}

export function resolveBandIsWide(bandMode: BandMode, code: string): boolean {
  if (bandMode === 'AUTO') {
    return code.length > 180;
  }
  return bandMode === 'WIDE';
}

export function computeSpectrumBars(code: string, freqBase: number, sarHz: number): number[] {
  const bars: number[] = [];
  const len = Math.max(1, code.length);
  const hzFactor = Math.round(Math.log10(Math.max(1, sarHz)) * 17);
  for (let i = 0; i < 24; i++) {
    const ch = code.charCodeAt(i % len) || 70;
    const val = 18 + ((ch * (i + 2) + freqBase + hzFactor) % 82);
    bars.push(val);
  }
  return bars;
}

export function inspectAndSanitizeCode(code: string): {
  validOpcodes: string[];
  findings: AuditFinding[];
  patchedCode: string;
} {
  const validOpcodes = code.match(VALID_MACHINE_REGEX) || [];
  const findings: AuditFinding[] = [];

  AUDIT_RULES.forEach((rule) => {
    const re = new RegExp(rule.regex.source, rule.regex.flags);
    let match: RegExpExecArray | null;
    while ((match = re.exec(code)) !== null) {
      const preceding = code.slice(0, match.index);
      const line = preceding.split('\n').length;
      findings.push({
        id: rule.id,
        sev: rule.sev,
        type: rule.type,
        title: rule.title,
        fix: rule.fix,
        match: match[0],
        line,
      });
      if (!re.global) break;
    }
  });

  const patchedCode = code
    .replace(/http:\/\//gi, 'https://')
    .replace(/\.innerHTML\s*=/gi, '.textContent =')
    .replace(/\beval\s*\(([^)]*)\)/gi, '/* [BUCLE POSITIVO: eval aislado] */ JSON.stringify($1)');

  return { validOpcodes, findings, patchedCode };
}

export function buildBulletinText(params: {
  profile: CountryProfile;
  scope: ScopeMode;
  dimension: DimensionMode;
  windowLabel: string;
  seed5D: string;
  binary: BinaryHydronState;
  vector: Vector5D;
  lat: string;
  lon: string;
  sarMedium: SarMedium;
  sarHz: number;
  resonanceHz: number;
  astro: AstroCycleData;
  climateComparison: ClimateComparison;
  allNodes: UnifiedNode5D[];
  inverse: InverseAnalysisResult;
  landslide: LandslideModel;
  marine: MarineTelemetry;
  sha256: string;
  metadata: AuthorMetadata;
  mirrorPulse?: MirrorPulseState | null;
}): string {
  const {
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
  } = params;

  const satCount = allNodes.filter((n) => n.type === 'SAT').length;
  const activeInverseCount = allNodes.filter((n) => n.attenuation < 80).length;
  const topEvent = allNodes[0]
    ? `${allNodes[0].label} · ${allNodes[0].title}`
    : 'Sin eventos recientes en el alcance configurado';

  const energyText =
    inverse.totalEnergyMJ > 1000
      ? `${(inverse.totalEnergyMJ / 1000).toFixed(2)} GJ`
      : `${inverse.totalEnergyMJ.toFixed(1)} MJ`;

  const lines = [
    '=== BOLETÍN CONCEPTUAL MULTI-AMENAZA HYDRON 5D ===',
    `Marca de Tiempo UTC : ${new Date().toISOString()}`,
    `Autoridad Destino   : ${profile.agency}`,
    `Alcance / Dimensión : ${scope} · Vista ${dimension} · Ventana ${windowLabel}`,
    `Nodos 4D/5D y Órbita: ${allNodes.length} totales (${satCount} satélites abiertos) · ${activeInverseCount} nodos inversos activos (<80% aten.)`,
    `Ciclos Sol y Luna   : ${astro.phaseName} (${astro.illumination}% ilum.) · Marea Grav: ${astro.tidalForce}% · Decl. Solar: ${astro.solarDeclination}°`,
    `Gradiente Climático : ΔTemp Real-Inverso ${climateComparison.tempGradientC} °C · ΔViento ${climateComparison.windGradientKmh} km/h`,
    `Semilla Simbólica   : ${seed5D}`,
    `Estado Binario (16b): ${binary.byteHigh} ${binary.byteLow} (Paridad: ${binary.parity})`,
    `Vector 5D           : [X=${vector.x}, Y=${vector.y}, Z=${vector.z}, Φ=${vector.phi}°]`,
    `Nodo Base           : ${lat}, ${lon}`,
    `Medio y Resonancia  : ${sarMedium} (${sarHz} Hz) · Portadora Ref: ${resonanceHz.toFixed(1)} Hz`,
    `Evento Destacado    : ${topEvent}`,
    `Energía Est. / +24h : ${energyText} · Tendencia: ${inverse.forecastLabel}`,
    `Riesgo de Ladera    : ${landslide.risk} (${landslide.score}/100 · Humedad ${(landslide.soilMoisture * 100).toFixed(1)}%)`,
    `Telemetría Marina   : ${marine.waveHeight !== null ? `${marine.waveHeight} m (Periodo ${marine.wavePeriod} s)` : 'Zona continental interior'}`,
    `Canales SAR         : ${profile.narrow}`,
    `Canales Banda Ancha : ${profile.wide}`,
  ];

  if (mirrorPulse) {
    lines.push(
      `Pulso de Espejo K0  : #${mirrorPulse.pulseCount} · Hiperesfera 960 (${mirrorPulse.mode}) · Simetría ${mirrorPulse.mirrorSymmetryPct}%`,
    );
    lines.push(`Firma HMAC-SHA256   : ${mirrorPulse.hmacSha256}`);
  }

  if (metadata.author || metadata.organization || metadata.referenceId) {
    lines.push('--- Metadatos de Registro Local ---');
    if (metadata.author) lines.push(`Autor / Investigador: ${metadata.author}`);
    if (metadata.organization) lines.push(`Organización / Nodo : ${metadata.organization}`);
    if (metadata.referenceId) lines.push(`Referencia / Lote   : ${metadata.referenceId}`);
  }

  lines.push(`Huella SHA-256      : ${sha256}`);
  lines.push('=================================================');
  return lines.join('\n');
}

export function inferCountryFromPlace(placeStr: string): CountryCode {
  const p = (placeStr || '').toLowerCase();
  if (
    p.includes('colombia') ||
    p.includes('cali') ||
    p.includes('choco') ||
    p.includes('chocó') ||
    p.includes('santander') ||
    p.includes('andino') ||
    p.includes('buenaventura')
  ) {
    return 'CO';
  }
  if (
    p.includes('chile') ||
    p.includes('antofagasta') ||
    p.includes('valparaiso') ||
    p.includes('valparaíso') ||
    p.includes('bio-bio')
  ) {
    return 'CL';
  }
  if (
    p.includes('mexico') ||
    p.includes('méxico') ||
    p.includes('oaxaca') ||
    p.includes('guerrero') ||
    p.includes('chiapas')
  ) {
    return 'MX';
  }
  if (
    p.includes('japan') ||
    p.includes('japón') ||
    p.includes('honshu') ||
    p.includes('tokyo') ||
    p.includes('tokio') ||
    p.includes('sakurajima')
  ) {
    return 'JP';
  }
  if (
    p.includes('california') ||
    p.includes('alaska') ||
    p.includes('hawaii') ||
    p.includes('nevada') ||
    p.includes('oregon')
  ) {
    return 'US';
  }
  return 'GLOBAL';
}

export function computeRescueCorridor(
  userLocation: UserLocationState,
  targetNode: UnifiedNode5D | null,
  currentSarDomain: SarMedium,
): RescueRoute | null {
  if (!targetNode) return null;
  const uLat = userLocation.lat;
  const uLon = userLocation.lon;

  const earthRadiusKm = 6371;
  const dLat = ((targetNode.lat - uLat) * Math.PI) / 180;
  const dLon = ((targetNode.lon - uLon) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((uLat * Math.PI) / 180) *
      Math.cos((targetNode.lat * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  const distKm = Math.round(earthRadiusKm * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));

  const stagingLat = Number((uLat + (targetNode.lat - uLat) * 0.85).toFixed(4));
  const stagingLon = Number((uLon + (targetNode.lon - uLon) * 0.85).toFixed(4));

  let recommendedDomain: SarMedium = currentSarDomain;
  let recommendedUnit = 'Unidad Terrestre USAR / Defensa Civil (TIERRA)';

  if (targetNode.tsunami || currentSarDomain === 'AGUA') {
    recommendedDomain = 'AGUA';
    recommendedUnit = 'Guardacostas / Unidades Marítimas (AGUA · Alerta Oleaje/Tsunami)';
  } else if (distKm > 350 || targetNode.depth > 120 || currentSarDomain === 'AIRE') {
    recommendedDomain = 'AIRE';
    recommendedUnit = 'Puente Aéreo / Aeronaves SAR (AIRE · Acceso Rápido)';
  }

  return {
    fromLat: uLat,
    fromLon: uLon,
    fromLabel: userLocation.label,
    stagingLat,
    stagingLon,
    targetLat: targetNode.lat,
    targetLon: targetNode.lon,
    targetTitle: targetNode.title,
    distKm,
    recommendedDomain,
    recommendedUnit,
  };
}

export function buildLiveNewsFeed(nodes: UnifiedNode5D[]): NewsFeedItem[] {
  const items: NewsFeedItem[] = [];
  const quakes = nodes.filter((n) => n.type === 'QUAKE').slice(0, 6);
  const hazards = nodes
    .filter((n) => n.type === 'VOLCANO' || n.type === 'CYCLONE' || n.type === 'LANDSLIDE')
    .slice(0, 4);
  const sats = nodes.filter((n) => n.type === 'SAT').slice(0, 2);

  quakes.forEach((q) => {
    items.push({
      id: `news-${q.id}`,
      tag: q.tsunami ? 'TSUNAMI / SISMO' : 'BOLETÍN USGS',
      title: `Sismo M ${q.intensity.toFixed(1)} en ${q.title} (Prof. ${q.depth.toFixed(1)} km)`,
      time: new Date(q.time).toLocaleTimeString('es-ES'),
      severity: q.tsunami || q.intensity >= 5.5 ? 'alert' : q.intensity >= 4.5 ? 'warn' : 'info',
    });
  });

  hazards.forEach((h) => {
    items.push({
      id: `news-${h.id}`,
      tag: 'NASA EONET',
      title: `${h.title} (${h.label})`,
      time: 'Activo',
      severity: h.type === 'VOLCANO' ? 'alert' : 'warn',
    });
  });

  if (sats.length > 0) {
    items.push({
      id: `news-sat-${sats[0].id}`,
      tag: 'CELESTRAK ÓRBITA',
      title: `Seguimiento orbital sincronizado: ${sats.map((s) => s.label.replace('SAT · ', '')).join(', ')}`,
      time: new Date().toLocaleTimeString('es-ES'),
      severity: 'info',
    });
  }

  return items;
}

export async function fetchBasinSoilMoistureStatus(
  basin: GeotechBasin,
  conceptualOnly: boolean,
): Promise<GeotechSoilStatus> {
  if (conceptualOnly || (typeof navigator !== 'undefined' && !navigator.onLine)) {
    const soilMoisture = 0.31;
    const rainMm = 0.8;
    const dynamicLiqIndex = Math.min(
      99,
      Math.round(basin.baseLiqScore * 0.75 + soilMoisture * 55 + rainMm * 2),
    );
    return {
      basinKey: basin.key,
      soilMoisture,
      rainMm,
      dynamicLiqIndex,
      source: 'conceptual',
    };
  }

  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(
      basin.center[0],
    )}&longitude=${encodeURIComponent(
      basin.center[1],
    )}&current=rain&hourly=soil_moisture_0_to_7cm&forecast_days=1`;
    const data = await fetchJsonWithTimeout<{
      current?: { rain?: number };
      hourly?: { soil_moisture_0_to_7cm?: Array<number | null> };
    }>(url, 6500);

    const soilMoisture = Number(data.hourly?.soil_moisture_0_to_7cm?.[0] ?? 0.3);
    const rainMm = Number(data.current?.rain ?? 0);
    const dynamicLiqIndex = Math.min(
      99,
      Math.round(basin.baseLiqScore * 0.75 + soilMoisture * 55 + rainMm * 2),
    );
    return {
      basinKey: basin.key,
      soilMoisture,
      rainMm,
      dynamicLiqIndex,
      source: 'live',
    };
  } catch {
    return {
      basinKey: basin.key,
      soilMoisture: 0.3,
      rainMm: 0,
      dynamicLiqIndex: basin.baseLiqScore,
      source: 'conceptual',
    };
  }
}

export function build5DPackageJson(params: {
  seed5D: string;
  sha256: string;
  scope: ScopeMode;
  dimension: DimensionMode;
  windowLabel: string;
  binary: BinaryHydronState;
  vector: Vector5D;
  astro: AstroCycleData;
  climateComparison: ClimateComparison;
  allNodes: UnifiedNode5D[];
  inverseAnalysis: InverseAnalysisResult;
  metadata: AuthorMetadata;
  mirrorPulse?: MirrorPulseState | null;
  sarSnapshot?: { country: CountryCode; domain: SarMedium; resonanceHz: number };
  rescueRoute?: RescueRoute | null;
  newsItems?: NewsFeedItem[];
  geotechSnapshot?: {
    cuencaActiva: GeotechBasin;
    estadoSuelo: GeotechSoilStatus;
    cuencasGlobales: Record<string, GeotechBasin>;
  };
  nesmonitorSnapshot?: {
    config: NesmonitorConfig;
    syncState: NesmonitorSyncState | null;
    discoveredContacts: DiscoveredContactRecord[];
  };
}): string {
  const satCount = params.allNodes.filter((n) => n.type === 'SAT').length;
  return JSON.stringify(
    {
      sistema: 'Observatorio Hydron 5D + K0KernelMaestro · Licuación 1950 vs 2026, Espectro SAR, Corredor Socorro, NESMONITOR & Esferas 480/960/3001',
      fecha_utc: new Date().toISOString(),
      semilla_simbolica_5D: params.seed5D,
      estado_binario_16b: params.binary,
      vector_5D: params.vector,
      sello_sha256: params.sha256,
      alcance: params.scope,
      dimension_activa: params.dimension,
      ventana_temporal: params.windowLabel,
      satelites_abiertos_activos: satCount,
      espectro_sar: params.sarSnapshot || null,
      corredor_socorro: params.rescueRoute || null,
      modelo_geotecnico_1950_2026: params.geotechSnapshot || null,
      ecosistema_nesmonitor_rf: params.nesmonitorSnapshot || null,
      noticias_sincronizadas: params.newsItems || [],
      pulso_espejo_k0: params.mirrorPulse
        ? {
            pulso_n: params.mirrorPulse.pulseCount,
            topologia_hiperesfera: params.mirrorPulse.mode,
            puntos_hiperesfera: params.mirrorPulse.hyperspherePoints,
            simetria_antipodal_pct: params.mirrorPulse.mirrorSymmetryPct,
            coherencia_armonica: params.mirrorPulse.harmonicCoherence,
            hmac_sha256: params.mirrorPulse.hmacSha256,
          }
        : null,
      efemerides_sol_luna: params.astro,
      comparacion_climatica_nodo_activo: params.climateComparison,
      analisis_inverso_diario: params.inverseAnalysis,
      eventos_4D_y_nodos_inversos_5D: params.allNodes,
      metadatos: params.metadata,
    },
    null,
    2,
  );
}

export function buildMeshGeoJson(
  nodes: UnifiedNode5D[],
  centerLat: number,
  centerLon: number,
  seed5D: string,
): string {
  const features: Array<Record<string, unknown>> = nodes.map((n) => ({
    type: 'Feature',
    properties: {
      id: n.id,
      type: n.type,
      label: n.label,
      intensity: n.intensity,
      depthKm: n.depth,
      place: n.title,
      timeIso: new Date(n.time).toISOString(),
      tsunami: n.tsunami,
      attenuation: n.attenuation,
      seed5D,
    },
    geometry: {
      type: 'Point',
      coordinates: [n.lon, n.lat, -n.depth],
    },
  }));

  const limit = Math.min(nodes.length, 80);
  for (let i = 0; i < limit; i++) {
    for (let j = i + 1; j < Math.min(limit, i + 4); j++) {
      features.push({
        type: 'Feature',
        properties: {
          kind: 'mesh-4d-edge',
          fromId: nodes[i].id,
          toId: nodes[j].id,
        },
        geometry: {
          type: 'LineString',
          coordinates: [
            [nodes[i].lon, nodes[i].lat, -nodes[i].depth],
            [nodes[j].lon, nodes[j].lat, -nodes[j].depth],
          ],
        },
      });
    }
  }

  return JSON.stringify(
    {
      type: 'FeatureCollection',
      metadata: {
        seed5D,
        center: [centerLon, centerLat],
        generatedAtUtc: new Date().toISOString(),
      },
      features,
    },
    null,
    2,
  );
}

export function buildDxfExport(
  nodes: UnifiedNode5D[],
  dimension: DimensionMode,
  showMesh1: boolean,
  showMesh2: boolean,
): string {
  const lines: string[] = ['0', 'SECTION', '2', 'ENTITIES'];

  nodes.forEach((n) => {
    lines.push(
      '0',
      'POINT',
      '8',
      `NODOS_${n.type}_${dimension}`,
      '10',
      n.lon.toFixed(5),
      '20',
      n.lat.toFixed(5),
      '30',
      (-n.depth).toFixed(2),
    );
  });

  const limit = Math.min(nodes.length, 60);
  if (showMesh1) {
    for (let i = 0; i < limit - 1; i++) {
      lines.push(
        '0',
        'LINE',
        '8',
        'MALLA_1_GEODESICA',
        '10',
        nodes[i].lon.toFixed(5),
        '20',
        nodes[i].lat.toFixed(5),
        '30',
        (-nodes[i].depth).toFixed(2),
        '11',
        nodes[i + 1].lon.toFixed(5),
        '21',
        nodes[i + 1].lat.toFixed(5),
        '31',
        (-nodes[i + 1].depth).toFixed(2),
      );
    }
  }

  if (showMesh2) {
    for (let i = 0; i < limit; i++) {
      lines.push(
        '0',
        'LINE',
        '8',
        'MALLA_2_INVERSA_180',
        '10',
        nodes[i].lon.toFixed(5),
        '20',
        nodes[i].lat.toFixed(5),
        '30',
        (-nodes[i].depth).toFixed(2),
        '11',
        nodes[i].invLon.toFixed(5),
        '21',
        nodes[i].invLat.toFixed(5),
        '31',
        (-nodes[i].invDepth).toFixed(2),
      );
    }
  }

  Object.values(GLOBAL_BASINS).forEach((b) => {
    for (let i = 0; i < b.firmRoute.length - 1; i++) {
      const [lat1, lon1] = b.firmRoute[i];
      const [lat2, lon2] = b.firmRoute[i + 1];
      lines.push(
        '0',
        'LINE',
        '8',
        `RUTA_FIRME_${b.key}`,
        '10',
        lon1.toFixed(5),
        '20',
        lat1.toFixed(5),
        '30',
        '0.00',
        '11',
        lon2.toFixed(5),
        '21',
        lat2.toFixed(5),
        '31',
        '0.00',
      );
    }
    for (let i = 0; i < b.softZonePolygon.length; i++) {
      const [lat1, lon1] = b.softZonePolygon[i];
      const [lat2, lon2] = b.softZonePolygon[(i + 1) % b.softZonePolygon.length];
      lines.push(
        '0',
        'LINE',
        '8',
        `ZONA_LICUACION_1950_${b.key}`,
        '10',
        lon1.toFixed(5),
        '20',
        lat1.toFixed(5),
        '30',
        '0.00',
        '11',
        lon2.toFixed(5),
        '21',
        lat2.toFixed(5),
        '31',
        '0.00',
      );
    }
  });

  lines.push('0', 'ENDSEC', '0', 'EOF');
  return lines.join('\n');
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function buildKmlExport(
  nodes: UnifiedNode5D[],
  dimension: DimensionMode,
  showMesh2: boolean,
): string {
  const placemarks = nodes
    .map(
      (n) =>
        `  <Placemark>\n    <name>${escapeXml(n.label)}</name>\n    <description>${escapeXml(
          `${n.title} | Vista ${dimension} | Inv: [${n.invLat}, ${n.invLon}]`,
        )}</description>\n    <Point><coordinates>${n.lon},${n.lat},${
          -n.depth * 1000
        }</coordinates></Point>\n  </Placemark>`,
    )
    .join('\n');

  const meshLines = showMesh2
    ? nodes
        .slice(0, 40)
        .map(
          (n) =>
            `  <Placemark>\n    <name>${escapeXml(
              `Inversa ${n.label}`,
            )}</name>\n    <LineString><altitudeMode>relativeToGround</altitudeMode><coordinates>${
              n.lon
            },${n.lat},120000 ${n.invLon},${n.invLat},120000</coordinates></LineString>\n  </Placemark>`,
        )
        .join('\n')
    : '';

  const basinKml = Object.values(GLOBAL_BASINS)
    .map((b) => {
      const routeCoords = b.firmRoute.map(([la, lo]) => `${lo},${la},0`).join(' ');
      const polyClosed = [...b.softZonePolygon, b.softZonePolygon[0]]
        .map(([la, lo]) => `${lo},${la},0`)
        .join(' ');
      return (
        `  <Placemark>\n    <name>${escapeXml(`Ruta Firme - ${b.name}`)}</name>\n    <description>${escapeXml(
          b.stagingNote,
        )}</description>\n    <LineString><coordinates>${routeCoords}</coordinates></LineString>\n  </Placemark>\n` +
        `  <Placemark>\n    <name>${escapeXml(`Zona Licuación 1950 - ${b.name}`)}</name>\n    <description>${escapeXml(
          b.hist1950,
        )}</description>\n    <Polygon><outerBoundaryIs><LinearRing><coordinates>${polyClosed}</coordinates></LinearRing></outerBoundaryIs></Polygon>\n  </Placemark>`
      );
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<kml xmlns="http://www.opengis.net/kml/2.2">\n<Document>\n  <name>${escapeXml(
    `Hydron 5D (${dimension}) · Licuación 1950 vs 2026`,
  )}</name>\n${placemarks}\n${meshLines}\n${basinKml}\n</Document>\n</kml>`;
}

export function buildInverseCsv(inverse: InverseAnalysisResult, seed5D: string): string {
  const header =
    'Indice_Inverso,Fecha,Total_Eventos,Sismos,Ciclon_Volcan_Roca,Delta_Diario,Magnitud_Maxima,Energia_MJ,Semilla_5D';
  const rows = inverse.dailySeries.map(
    (d) =>
      `D-${d.dayIndex},${d.day},${d.count},${d.quakesCount},${d.hazardsCount},${d.delta},${d.maxMag.toFixed(
        1,
      )},${d.energyMJ.toFixed(2)},${seed5D}`,
  );
  return [header, ...rows].join('\n');
}

export function haversineMeters(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
): number {
  const R = 6371000;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function computeBearingDeg(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
): number {
  const lat1R = (lat1 * Math.PI) / 180;
  const lat2R = (lat2 * Math.PI) / 180;
  const dLonR = ((lon2 - lon1) * Math.PI) / 180;
  const y = Math.sin(dLonR) * Math.cos(lat2R);
  const x =
    Math.cos(lat1R) * Math.sin(lat2R) -
    Math.sin(lat1R) * Math.cos(lat2R) * Math.cos(dLonR);
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
}

export function destinationPointLatLon(
  lat: number,
  lon: number,
  distMeters: number,
  bearingDeg: number,
): [number, number] {
  const R = 6371000;
  const brng = (bearingDeg * Math.PI) / 180;
  const lat1 = (lat * Math.PI) / 180;
  const lon1 = (lon * Math.PI) / 180;
  const lat2 = Math.asin(
    Math.sin(lat1) * Math.cos(distMeters / R) +
      Math.cos(lat1) * Math.sin(distMeters / R) * Math.cos(brng),
  );
  const lon2 =
    lon1 +
    Math.atan2(
      Math.sin(brng) * Math.sin(distMeters / R) * Math.cos(lat1),
      Math.cos(distMeters / R) - Math.sin(lat1) * Math.sin(lat2),
    );
  return [(lat2 * 180) / Math.PI, (lon2 * 180) / Math.PI];
}

export function evaluateKinematicsFromTrack(
  positions: SosPositionPoint[],
  prevBearingDeg: number,
): KinematicsSnapshot | null {
  if (positions.length === 0) return null;
  const curr = positions[positions.length - 1];
  let speedKmh = 0;
  let totalDistanceM = 0;
  let bearingDeg = prevBearingDeg;
  let modeLabel = 'Estático (< 1 km/h)';

  if (positions.length >= 2) {
    const prev = positions[positions.length - 2];
    const dMeters = haversineMeters(prev.lat, prev.lon, curr.lat, curr.lon);
    const dtSec = Math.max(1, (curr.time - prev.time) / 1000);
    speedKmh = (dMeters / dtSec) * 3.6;

    for (let i = 1; i < positions.length; i++) {
      totalDistanceM += haversineMeters(
        positions[i - 1].lat,
        positions[i - 1].lon,
        positions[i].lat,
        positions[i].lon,
      );
    }

    if (dMeters > 3) {
      bearingDeg = computeBearingDeg(prev.lat, prev.lon, curr.lat, curr.lon);
    }

    if (speedKmh >= 15) modeLabel = 'En Vehículo (> 15 km/h)';
    else if (speedKmh >= 1.2) modeLabel = 'Caminando (1.2 – 15 km/h)';
  }

  const projDistMeters = (speedKmh / 3.6) * (15 * 60);
  const [projLat, projLon] = destinationPointLatLon(
    curr.lat,
    curr.lon,
    projDistMeters,
    bearingDeg,
  );

  return {
    lat: curr.lat,
    lon: curr.lon,
    accuracyM: curr.accuracy,
    totalDistanceM: Math.round(totalDistanceM),
    speedKmh: Number(speedKmh.toFixed(1)),
    bearingDeg: Math.round(bearingDeg),
    modeLabel,
    projLat: Number(projLat.toFixed(5)),
    projLon: Number(projLon.toFixed(5)),
  };
}

export async function fetchOwnIpDiagnostics(
  conceptualOnly: boolean,
  fallbackLat: number,
  fallbackLon: number,
): Promise<OwnIpDiagnostics> {
  if (conceptualOnly || (typeof navigator !== 'undefined' && !navigator.onLine)) {
    return {
      ip: '127.0.0.1 (Local)',
      cityRegion: 'Entorno Local Hydron',
      isp: conceptualOnly ? 'Simulación conceptual sin red' : 'Sin conexión / Offline',
      approxCoord: `${fallbackLat.toFixed(4)}, ${fallbackLon.toFixed(4)}`,
      source: conceptualOnly ? 'conceptual' : 'offline',
    };
  }

  try {
    const data = await fetchJsonWithTimeout<{
      ip?: string;
      city?: string;
      country_name?: string;
      org?: string;
      latitude?: number;
      longitude?: number;
    }>('https://ipapi.co/json/', 6000);

    return {
      ip: data.ip || 'No disponible',
      cityRegion:
        data.city || data.country_name
          ? `${data.city || ''}${data.city && data.country_name ? ', ' : ''}${data.country_name || ''}`
          : 'Sin detalle regional',
      isp: data.org || '--',
      approxCoord:
        typeof data.latitude === 'number' && typeof data.longitude === 'number'
          ? `${data.latitude.toFixed(4)}, ${data.longitude.toFixed(4)}`
          : `${fallbackLat.toFixed(4)}, ${fallbackLon.toFixed(4)}`,
      source: 'live',
    };
  } catch {
    return {
      ip: 'No disponible / Bloqueado',
      cityRegion: 'Modo local de respaldo',
      isp: '--',
      approxCoord: `${fallbackLat.toFixed(4)}, ${fallbackLon.toFixed(4)}`,
      source: 'offline',
    };
  }
}

export async function fetchOpenIptvChannels(
  countryCode: IptvCountryCode,
  conceptualOnly: boolean,
): Promise<{ channels: IptvChannel[]; source: 'live' | 'conceptual' | 'offline'; error?: string }> {
  if (conceptualOnly || (typeof navigator !== 'undefined' && !navigator.onLine)) {
    return {
      channels: [],
      source: conceptualOnly ? 'conceptual' : 'offline',
      error: conceptualOnly
        ? 'Modo conceptual sin red activo: desactívalo para consultar listas M3U abiertas.'
        : 'Sin conexión a internet: sintonizador IPTV en espera.',
    };
  }

  const code = countryCode.toLowerCase() as IptvCountryCode;
  const url = `https://iptv-org.github.io/iptv/countries/${encodeURIComponent(code)}.m3u`;
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 7500);

  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const text = await res.text();
    const lines = text.split('\n');
    const parsed: IptvChannel[] = [];
    const priorityRegex = /news|noticia|institucional|nacional|public|24|tv|info|canal/i;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (line.startsWith('#EXTINF')) {
        const name = (line.split(',').pop() || 'Canal Abierto').trim();
        const streamUrl = (lines[i + 1] || '').trim();
        if (/^https?:\/\//i.test(streamUrl)) {
          parsed.push({
            id: `${code}-${i}-${name.slice(0, 12)}`,
            name,
            url: streamUrl,
            countryCode: code,
            priority: priorityRegex.test(name),
          });
        }
      }
    }

    const sorted = parsed
      .sort((a, b) => (b.priority ? 1 : 0) - (a.priority ? 1 : 0))
      .slice(0, 15);

    return {
      channels: sorted,
      source: 'live',
      error: sorted.length === 0 ? 'Sin canales HLS públicos reportados para este país.' : undefined,
    };
  } catch (err) {
    return {
      channels: [],
      source: 'offline',
      error:
        err instanceof Error
          ? `No se pudo leer lista M3U (${err.message}).`
          : 'Lista M3U no disponible en este entorno.',
    };
  } finally {
    window.clearTimeout(timer);
  }
}

export function buildRescueDossierJson(params: {
  contacts: SosContactsConfig;
  trackHistory: UserTrackPoint[];
  lastSignalLostAt: string | null;
  activeBasin: GeotechBasin;
  soilStatus: GeotechSoilStatus;
  sarMedium: SarMedium;
  sarHz?: number;
  resonanceHz?: number;
  profile?: CountryProfile;
  binary?: BinaryHydronState;
  seed5D: string;
  nesmonitorConfig?: NesmonitorConfig;
  nesmonitorSync?: NesmonitorSyncState | null;
  discoveredContacts?: DiscoveredContactRecord[];
}): string {
  const last = params.trackHistory[params.trackHistory.length - 1] || null;
  return JSON.stringify(
    {
      tipoDocumento: 'EXPEDIENTE DE UBICACIÓN, RADIOFRECUENCIAS Y RESCATE SAR (HYDRON 5D + NESMONITOR)',
      generadoUTC: new Date().toISOString(),
      semillaSimbolica5D: params.seed5D,
      dominioSAR: params.sarMedium,
      sincronizacionRadiofrecuencias: params.profile
        ? {
            pais: params.profile.name,
            medioActivo: params.sarMedium,
            frecuenciaBaseHz: params.sarHz ?? 45,
            portadoraReferenciaHz: params.resonanceHz ?? 440,
            canalMedio:
              params.sarMedium === 'AGUA'
                ? params.profile.sarAgua
                : params.sarMedium === 'AIRE'
                  ? params.profile.sarAire
                  : params.profile.sarTierra,
            bandaCorta: params.profile.narrow,
            bandaAncha: params.profile.wide,
            estadoBinario16b: params.binary
              ? `${params.binary.byteHigh} ${params.binary.byteLow} (${params.binary.parity})`
              : null,
          }
        : null,
      ecosistemaNesmonitor: params.nesmonitorConfig
        ? {
            plataforma: 'NESMONITOR (NES Nová Dubnica s.r.o. · Maqueta Conceptual Local)',
            dispositivoId: params.nesmonitorConfig.deviceId,
            estacion: params.nesmonitorConfig.stationLabel,
            intervaloEnvioSeg: params.nesmonitorConfig.intervalSec,
            sinIpPublica: params.nesmonitorConfig.noPublicIpMode,
            disparoEventoCritico: params.nesmonitorConfig.criticalEventTrigger,
            ultimoPulsoConvertidor: params.nesmonitorSync || null,
          }
        : null,
      usuario: params.contacts.userName,
      telefonosContacto: {
        organismoSocorro: params.contacts.sosPhone,
        contactoFamiliar: params.contacts.familyPhone,
      },
      contactosAdicionalesAutorizados: params.discoveredContacts || [],
      ultimaPosicionConocida: last,
      instantePerdidaSenal:
        params.lastSignalLostAt || 'Señal activa al momento de descarga',
      historialTrayectoriaGPS: params.trackHistory,
      evaluacionTerreno1950vs2026: {
        cuenca: params.activeBasin.name,
        vs30: `${params.activeBasin.vs30} m/s`,
        indiceLicuacionDinamico: `${params.soilStatus.dynamicLiqIndex}%`,
        humedadSuperficial: `${(params.soilStatus.soilMoisture * 100).toFixed(1)}%`,
        rutaEvacuacionTerrenoFirme: params.activeBasin.firmRoute,
        puntoEsperaSocorro: params.activeBasin.stagingPoint,
        instrucciones: params.activeBasin.guidance,
      },
    },
    null,
    2,
  );
}

export function buildRescueDossierText(params: {
  contacts: SosContactsConfig;
  trackHistory: UserTrackPoint[];
  lastSignalLostAt: string | null;
  activeBasin: GeotechBasin;
  soilStatus: GeotechSoilStatus;
  sarMedium: SarMedium;
  sarHz?: number;
  resonanceHz?: number;
  profile?: CountryProfile;
  seed5D: string;
  nesmonitorConfig?: NesmonitorConfig;
  nesmonitorSync?: NesmonitorSyncState | null;
  discoveredContacts?: DiscoveredContactRecord[];
}): string {
  const last = params.trackHistory[params.trackHistory.length - 1];
  const coordStr = last
    ? `${last.lat.toFixed(6)}, ${last.lon.toFixed(6)}`
    : 'Sin registro';
  const mapsStr = last
    ? `https://maps.google.com/?q=${last.lat.toFixed(6)},${last.lon.toFixed(6)}`
    : '--';
  const extraContacts = params.discoveredContacts || [];

  const lines = [
    '====================================================================',
    '  FICHA DE UBICACIÓN, RADIOFRECUENCIAS Y SOCORRO (HYDRON + NESMONITOR)',
    '====================================================================',
    `Fecha Generación UTC : ${new Date().toISOString()}`,
    `Usuario / Nodo       : ${params.contacts.userName || 'Usuario Local'}`,
    `Teléfono Socorro     : ${params.contacts.sosPhone || '123'}`,
    `Contacto Familiar    : ${params.contacts.familyPhone || '--'}`,
    `Dominio SAR / Semilla: ${params.sarMedium} (${params.sarHz ?? 45} Hz · Portadora ${(params.resonanceHz ?? 440).toFixed(1)} Hz) · ${params.seed5D}`,
  ];

  if (params.profile) {
    lines.push(
      `Perfil RF País       : ${params.profile.name}`,
      `Canal SAR Activo     : ${params.sarMedium === 'AGUA' ? params.profile.sarAgua : params.sarMedium === 'AIRE' ? params.profile.sarAire : params.profile.sarTierra}`,
      `Banda Corta / Ancha  : ${params.profile.narrow} | ${params.profile.wide}`,
    );
  }

  if (params.nesmonitorConfig) {
    lines.push(
      '--------------------------------------------------------------------',
      '0. CONVERTIDOR CONCEPTUAL NESMONITOR (SIN IP PÚBLICA)',
      `   Estación / ID     : ${params.nesmonitorConfig.stationLabel} (${params.nesmonitorConfig.deviceId})`,
      `   Intervalo / Evento: Cada ${params.nesmonitorConfig.intervalSec}s · Evento Crítico: ${params.nesmonitorConfig.criticalEventTrigger ? 'Activo' : 'Manual'}`,
      `   Último Pulso Sync : ${params.nesmonitorSync ? `#${params.nesmonitorSync.syncCount} (${params.nesmonitorSync.lastSyncUtc})` : 'Pendiente'}`,
    );
  }

  lines.push(
    '--------------------------------------------------------------------',
    '1. ÚLTIMA POSICIÓN CONOCIDA Y ESTADO DE SEÑAL',
    `   Coordenadas WGS84 : ${coordStr}`,
    `   Mapa Rápido       : ${mapsStr}`,
    `   Desplazamiento    : ${last ? `${last.mode} (${last.speedKmh.toFixed(1)} km/h)` : '--'}`,
    `   Última Marca GPS  : ${last ? last.timestamp : '--'}`,
    `   Pérdida de Señal  : ${params.lastSignalLostAt || 'Señal activa al descargar'}`,
    `   Puntos en Bitácora: ${params.trackHistory.length}`,
    '--------------------------------------------------------------------',
    '2. EVALUACIÓN GEOTÉCNICA (1950 vs 2026) Y CORREDOR FIRME',
    `   Cuenca Activa     : ${params.activeBasin.name}`,
    `   Rigidez (Vs30)    : ${params.activeBasin.vs30} m/s`,
    `   Licuación Dinámica: ${params.soilStatus.dynamicLiqIndex}% (Humedad ${(params.soilStatus.soilMoisture * 100).toFixed(1)}%)`,
    `   Punto Espera Firme: [${params.activeBasin.stagingPoint[0].toFixed(4)}, ${params.activeBasin.stagingPoint[1].toFixed(4)}]`,
    `   Guía Evacuación   : ${params.activeBasin.guidance}`,
  );

  if (extraContacts.length > 0) {
    lines.push(
      '--------------------------------------------------------------------',
      `3. CONTACTOS ADICIONALES AUTORIZADOS (${extraContacts.length})`,
      ...extraContacts.map(
        (c) =>
          `   - ${c.name} [${c.source}]: Tel(${c.phones.join(', ') || '--'}) · Email(${c.emails.join(', ') || '--'})`,
      ),
    );
  }

  lines.push(
    '--------------------------------------------------------------------',
    '4. ÚLTIMOS PUNTOS DE TRAYECTORIA (MÁS RECIENTES PRIMERO)',
    ...params.trackHistory
      .slice(-15)
      .reverse()
      .map(
        (pt) =>
          `   - [${pt.timestamp}] ${pt.lat.toFixed(5)}, ${pt.lon.toFixed(5)} · ${pt.mode} (${pt.speedKmh.toFixed(1)} km/h)${pt.signalLostEvent ? ' [PÉRDIDA SEÑAL]' : ''}`,
      ),
    '====================================================================',
  );

  return lines.join('\n');
}

export function extractEmailsAndPhonesFromText(rawText: string): {
  emails: string[];
  phones: string[];
} {
  const emailRegex = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g;
  const phoneRegex = /(?:\+?\d[\d\s()-]{6,16}\d|\b(?:123|131|911|119|112)\b)/g;

  const emails = Array.from(new Set(rawText.match(emailRegex) || [])).slice(0, 30);
  const phones = Array.from(
    new Set(
      (rawText.match(phoneRegex) || [])
        .map((p) => p.replace(/\s+/g, ' ').trim())
        .filter((p) => {
          const digits = p.replace(/\D/g, '');
          return digits.length === 3 || (digits.length >= 7 && digits.length <= 15);
        }),
    ),
  ).slice(0, 30);

  return { emails, phones };
}

export function scanInternalAppBuffers(params: {
  code: string;
  metadata: AuthorMetadata;
  contacts: SosContactsConfig;
  ownerLabel: string;
}): DiscoveredContactRecord[] {
  const results: DiscoveredContactRecord[] = [];
  const nowIso = new Date().toISOString();

  const workspaceBundle = [
    params.code,
    params.metadata.author,
    params.metadata.organization,
    params.metadata.referenceId,
    params.contacts.userName,
    params.contacts.sosPhone,
    params.contacts.familyPhone,
    params.ownerLabel,
  ].join('\n');

  const primary = extractEmailsAndPhonesFromText(workspaceBundle);
  if (primary.emails.length > 0 || primary.phones.length > 0) {
    results.push({
      id: `app-buf-${Date.now()}`,
      name: 'Registros Internos Hydron / Inspector',
      emails: primary.emails,
      phones: primary.phones,
      source: 'internal_app_buffer',
      capturedAt: nowIso,
    });
  }

  try {
    const localChunks: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key) continue;
      if (
        key.startsWith('hydron_') ||
        key.startsWith('sar_') ||
        key.startsWith('sos_') ||
        key.startsWith('q5d_')
      ) {
        const val = localStorage.getItem(key);
        if (val) localChunks.push(val);
      }
    }
    const stored = extractEmailsAndPhonesFromText(localChunks.join('\n'));
    if (stored.emails.length > 0 || stored.phones.length > 0) {
      results.push({
        id: `app-storage-${Date.now() + 1}`,
        name: 'Cápsulas Locales Guardadas (Browser)',
        emails: stored.emails,
        phones: stored.phones,
        source: 'internal_app_buffer',
        capturedAt: nowIso,
      });
    }
  } catch {
    // Storage access skipped cleanly
  }

  return results;
}

export async function pickDeviceContactsWithPermission(): Promise<{
  records: DiscoveredContactRecord[];
  message: string;
}> {
  const nav = navigator as unknown as {
    contacts?: {
      select?: (
        props: Array<'name' | 'email' | 'tel'>,
        opts?: { multiple?: boolean },
      ) => Promise<Array<{ name?: string[]; email?: string[]; tel?: string[] }>>;
    };
  };

  if (!nav.contacts || typeof nav.contacts.select !== 'function') {
    return {
      records: [],
      message:
        'Contact Picker API no disponible en este navegador de escritorio; usa "Importar Archivo (.vcf / .csv / .txt)" o "Escanear Buffers Internos".',
    };
  }

  try {
    const picked = await nav.contacts.select(['name', 'email', 'tel'], {
      multiple: true,
    });
    const nowIso = new Date().toISOString();
    const records: DiscoveredContactRecord[] = picked.map((item, idx) => ({
      id: `picker-${Date.now()}-${idx}`,
      name: item.name?.[0] || `Contacto #${idx + 1}`,
      emails: (item.email || []).filter(Boolean),
      phones: (item.tel || []).filter(Boolean),
      source: 'contact_picker',
      capturedAt: nowIso,
    }));
    return {
      records,
      message:
        records.length > 0
          ? `${records.length} contacto(s) autorizados desde el selector del dispositivo.`
          : 'Selección cancelada sin cambios.',
    };
  } catch (err) {
    return {
      records: [],
      message:
        err instanceof Error
          ? `Permiso de contactos no concedido (${err.message}).`
          : 'No se otorgó permiso para leer contactos.',
    };
  }
}

export async function executeNesmonitorRfSync(params: {
  prevSyncCount: number;
  triggerReason: 'manual' | 'intervalo_30s' | 'evento_critico';
  config: NesmonitorConfig;
  profile: CountryProfile;
  sarMedium: SarMedium;
  sarHz: number;
  resonanceHz: number;
  binary: BinaryHydronState;
  seed5D: string;
  activeBasin: GeotechBasin;
  soilStatus: GeotechSoilStatus;
  allNodes: UnifiedNode5D[];
  contacts: SosContactsConfig;
  discoveredContacts: DiscoveredContactRecord[];
}): Promise<NesmonitorSyncState> {
  const syncCount = params.prevSyncCount + 1;
  const lastSyncUtc = new Date().toISOString();
  const maxMag = params.allNodes
    .filter((n) => n.type === 'QUAKE')
    .reduce((acc, q) => Math.max(acc, q.intensity), 0);
  const hasTsunami = params.allNodes.some((n) => n.tsunami);
  const criticalFlag =
    hasTsunami || maxMag >= 5.0 || params.soilStatus.dynamicLiqIndex >= 85;

  const rfFrequencyLabel =
    params.sarMedium === 'AGUA'
      ? `AGUA · ${(params.sarHz / 1000).toFixed(0)} kHz`
      : params.sarMedium === 'AIRE'
        ? `AIRE · ${(params.sarHz / 1e6).toFixed(0)} MHz`
        : `TIERRA · ${params.sarHz} Hz`;

  let converterMode = `Convertidor Saliente (${params.config.intervalSec}s · Sin IP Pública)`;
  const trimmedEndpoint = params.config.localConverterEndpoint.trim();
  let localTestResponse: unknown = undefined;

  if (trimmedEndpoint && isLocalhostEndpoint(trimmedEndpoint)) {
    try {
      localTestResponse = await fetchJsonWithTimeout<unknown>(trimmedEndpoint, 1200);
      converterMode = `Localhost Convertidor + RF (${params.config.intervalSec}s)`;
    } catch {
      converterMode = `Maqueta Local Saliente (${params.config.intervalSec}s · Sin IP Pública)`;
    }
  }

  const payload: Record<string, unknown> = {
    ecosistema: 'NESMONITOR (NES Nová Dubnica s.r.o.) + Observatorio Hydron 5D',
    modo: 'conceptual_local_educativo',
    convertidor_comunicacion: {
      dispositivo_id: params.config.deviceId,
      estacion: params.config.stationLabel,
      intervalo_envio_seg: params.config.intervalSec,
      requiere_ip_publica: !params.config.noPublicIpMode ? true : false,
      disparador: params.triggerReason,
      evento_critico_activo: criticalFlag,
      ciclo_sync_n: syncCount,
      utc: lastSyncUtc,
    },
    sincronizacion_radiofrecuencias_sar: {
      pais: params.profile.name,
      dominio: params.sarMedium,
      frecuencia_rf_hz: params.sarHz,
      portadora_referencia_hz: params.resonanceHz,
      banda_corta: params.profile.narrow,
      banda_ancha: params.profile.wide,
      estado_binario_16b: `${params.binary.byteHigh} ${params.binary.byteLow} (${params.binary.parity})`,
      semilla_5D: params.seed5D,
    },
    telemetria_cuenca_y_eventos: {
      cuenca: params.activeBasin.name,
      licuacion_dinamica_pct: params.soilStatus.dynamicLiqIndex,
      magnitud_max_activa: maxMag,
      alerta_tsunami: hasTsunami,
      nodos_activos: params.allNodes.length,
    },
    contactos_y_correos_autorizados: {
      usuario: params.contacts.userName,
      socorro: params.contacts.sosPhone,
      familiar: params.contacts.familyPhone,
      adicionales_con_permiso: params.discoveredContacts.length,
    },
  };

  if (localTestResponse !== undefined) {
    payload.respuesta_convertidor_local = localTestResponse;
  }

  return {
    syncCount,
    lastSyncUtc,
    triggerReason: params.triggerReason,
    rfFrequencyLabel,
    rfHz: params.sarHz,
    converterMode,
    criticalFlag,
    payloadPreview: JSON.stringify(payload, null, 2),
  };
}

export function downloadTextFile(filename: string, content: string, mime = 'text/plain;charset=utf-8'): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function buildMachineCoupledFrame(params: {
  transportMode: TransportMode;
  sarMedium: SarMedium;
  sarHz: number;
  binary: BinaryHydronState;
  basinKey: BasinKey;
  dynamicLiqIndex: number;
  seed5D: string;
}): MachineCoupledFrame {
  const coupledAtUtc = new Date().toISOString();
  const modeVal =
    params.transportMode === 'WIFI_FULL'
      ? 0xff
      : params.transportMode === 'SHORT_BAND_SAR'
        ? 0x0f
        : 0x00;
  const transportFlagHex = `0x${modeVal.toString(16).padStart(2, '0').toUpperCase()}`;

  const sarScaled = Math.max(1, Math.min(0xffff, Math.round(params.sarHz > 65535 ? params.sarHz / 1000 : params.sarHz)));
  const sarHzHex = `0x${sarScaled.toString(16).padStart(4, '0').toUpperCase()}`;

  const basinIdx = Math.max(1, params.basinKey.charCodeAt(0) & 0xff);
  const basinCodeHex = `0x${basinIdx.toString(16).padStart(2, '0').toUpperCase()}`;

  const word16 = parseInt(params.binary.bits16 || '1100000000011000', 2) & 0xffff;
  const liqByte = Math.max(0, Math.min(0xff, Math.round(params.dynamicLiqIndex)));

  const rawBytes = [
    0xb8, (word16 >> 8) & 0xff, word16 & 0xff, // MOV AX, binary16
    0xbb, modeVal, basinIdx,                   // MOV BX, mode + basin
    0xb9, (sarScaled >> 8) & 0xff, sarScaled & 0xff, // MOV CX, sarHz
    0x31, liqByte,                             // XOR reg, liqByte
    0x90,                                      // NOP
    0xc3,                                      // RET
  ];

  const checksum = rawBytes.reduce((acc, b) => (acc + b) & 0xffff, 0);
  const checksumHex = `0x${checksum.toString(16).padStart(4, '0').toUpperCase()}`;
  const hexBytes = rawBytes.map((b) => b.toString(16).padStart(2, '0').toUpperCase()).join(' ');

  const asmCode = [
    `; HYDRON 5D — NÚCLEO ACOPLADO (${params.transportMode})`,
    `; Semilla: ${params.seed5D} · Cuenca: ${params.basinKey} · Medio: ${params.sarMedium}`,
    'SECTION .text',
    'global _hydron_sync',
    '_hydron_sync:',
    `  MOV EAX, 0xC018          ; Portadora simbólica 5D (${params.binary.byteHigh} ${params.binary.byteLow})`,
    `  MOV EBX, ${transportFlagHex}            ; Transporte (${params.transportMode})`,
    `  ADD ECX, ${sarHzHex}          ; Espectro SAR (${params.sarHz} Hz)`,
    `  XOR EDX, 0x${liqByte.toString(16).padStart(2, '0').toUpperCase()}            ; Licuación ${params.dynamicLiqIndex}% / Cuenca ${basinCodeHex}`,
    `  NOP                      ; Verificador ${checksumHex}`,
    '  RET                      ; 0xC3 Fin seguro (Bucle Positivo)',
  ].join('\n');

  return {
    transportMode: params.transportMode,
    transportFlagHex,
    sarHzHex,
    basinCodeHex,
    checksumHex,
    binary16: `${params.binary.byteHigh} ${params.binary.byteLow}`,
    hexBytes,
    asmCode,
    coupledAtUtc,
  };
}

